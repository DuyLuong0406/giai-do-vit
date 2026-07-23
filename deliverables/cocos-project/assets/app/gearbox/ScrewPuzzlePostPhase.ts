import type { EventHub } from '../../game-kit/src/core/EventHub.ts';
import type {
  PhaseError,
  PostPhase,
} from '../../game-kit/src/core/Gearbox.ts';
import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import { createEventToken } from '../../game-kit/src/core/tokens.ts';
import {
  createScrewPuzzleCompletedRun,
  type ScrewPuzzleCompletedRun,
  type ScrewPuzzleRunInput,
  type ScrewPuzzleRunOutput,
} from '../contracts/base-run.ts';
import type { LevelCatalogCapability } from '../contracts/level-catalog.ts';
import {
  validateRecordPassedLevelReceipt,
  type LevelProgressionCapability,
  type RecordPassedLevelReceipt,
} from '../contracts/level-progression.ts';
import { ScrewPuzzleRunAuthority } from './output-context.ts';

export interface ProgressionSaveReceipt {
  readonly persisted: true;
}

export interface ProgressionSaveError {
  readonly code: 'save-failed' | 'runtime-error';
  readonly message: string;
  readonly cause?: unknown;
}

/** Stage 3 trace seam only; no production slot/schema/recovery policy. */
export interface ProgressionSavePort {
  saveProgression(
    receipt: Readonly<RecordPassedLevelReceipt>,
  ): Promise<Result<Readonly<ProgressionSaveReceipt>, ProgressionSaveError>>;
}

export interface GearboxNavigationPort {
  afterProgressionChange(
    receipt: Readonly<RecordPassedLevelReceipt>,
    run: ScrewPuzzleCompletedRun,
  ): void;
}

export interface ScrewPuzzleProgressionChangedEvent {
  readonly receipt: Readonly<RecordPassedLevelReceipt>;
}

export const SCREW_PUZZLE_PROGRESSION_CHANGED =
  createEventToken<ScrewPuzzleProgressionChangedEvent>(
    'giai-do-vit.progression.changed',
  );

export interface ScrewPuzzlePostOutput {
  readonly envelope: ScrewPuzzleCompletedRun;
  readonly disposition:
    | 'factual-failure'
    | 'progression-committed'
    | 'replay';
  readonly progressionReceipt: Readonly<RecordPassedLevelReceipt> | null;
  readonly committed: boolean;
  readonly persisted: boolean;
}

export interface ScrewPuzzlePostCommitFailure {
  readonly committed: true;
  readonly persisted: false;
  readonly envelope: ScrewPuzzleCompletedRun;
  readonly progressionReceipt: Readonly<RecordPassedLevelReceipt>;
  readonly saveError: unknown;
}

/** Canonical pass-only Post orchestration with narrow injected save tracing. */
export class ScrewPuzzlePostPhase implements PostPhase<
  ScrewPuzzleRunInput,
  ScrewPuzzleRunOutput,
  ScrewPuzzlePostOutput
> {
  constructor(
    private readonly catalog: LevelCatalogCapability,
    private readonly progression: LevelProgressionCapability,
    private readonly save: ProgressionSavePort,
    private readonly events: EventHub,
    private readonly navigation: GearboxNavigationPort,
    private readonly authority: ScrewPuzzleRunAuthority,
  ) {}

  async execute(
    candidate: unknown,
  ): Promise<Result<Readonly<ScrewPuzzlePostOutput>, PhaseError>> {
    if (!isRecord(candidate)
      || !hasExactOwnKeys(candidate, [
        'runId', 'input', 'output', 'startedAtMs', 'endedAtMs',
      ])) {
      return err(postError(
        'invalid-run-envelope',
        'Post requires the exact canonical five-key completed envelope.',
      ));
    }
    const authorizedContext = this.authority.resolve(candidate);
    if (!authorizedContext.ok) {
      return err(postError(
        'unauthorized-run-envelope',
        authorizedContext.error.message,
        authorizedContext.error,
      ));
    }
    const envelope = createScrewPuzzleCompletedRun(
      candidate,
      authorizedContext.value,
    );
    if (!envelope.ok) {
      return err(postError(
        'invalid-run-envelope',
        envelope.error.message,
        envelope.error,
      ));
    }

    if (envelope.value.output.outcome.kind === 'failed') {
      return ok(postOutput(
        envelope.value,
        'factual-failure',
        null,
        false,
        false,
      ));
    }

    let commandCandidate: unknown;
    try {
      commandCandidate = await this.progression.recordPassedLevel(
        envelope.value.runId,
        envelope.value.input.levelIndex,
      );
    } catch (cause) {
      return err(postError(
        'progression-command-threw',
        'The progression command threw after a canonical Base pass.',
        Object.freeze({
          commandCommit: 'indeterminate',
          persisted: false,
          envelope: envelope.value,
          commandError: cause,
        }),
      ));
    }
    if (!isResult(commandCandidate)) {
      return err(postError(
        'progression-command-malformed',
        'The progression command returned a malformed Result.',
        Object.freeze({
          commandCommit: 'indeterminate',
          persisted: false,
          envelope: envelope.value,
          commandError: commandCandidate,
        }),
      ));
    }
    if (!commandCandidate.ok) {
      return err(postError(
        'progression-command-failed',
        'The progression command rejected the canonical Base pass.',
        Object.freeze({
          commandCommit: 'not-committed',
          persisted: false,
          envelope: envelope.value,
          commandError: commandCandidate.error,
        }),
      ));
    }

    const receipt = validateRecordPassedLevelReceipt(
      commandCandidate.value,
      this.catalog,
    );
    if (!receipt.ok
      || receipt.value.runId !== envelope.value.runId
      || receipt.value.levelIndex !== envelope.value.input.levelIndex) {
      return err(postError(
        'progression-receipt-invalid',
        'The progression receipt must match the completed run exactly.',
        Object.freeze({
          commandCommit: 'committed',
          persisted: false,
          envelope: envelope.value,
          progressionReceiptError: receipt.ok
            ? 'receipt-identity-mismatch'
            : receipt.error,
        }),
      ));
    }

    if (receipt.value.effect === 'replay') {
      return ok(postOutput(
        envelope.value,
        'replay',
        receipt.value,
        true,
        false,
      ));
    }

    let saveCandidate: unknown;
    try {
      saveCandidate = await this.save.saveProgression(receipt.value);
    } catch (cause) {
      return err(saveFailure(envelope.value, receipt.value, cause));
    }
    if (!isResult(saveCandidate)
      || !saveCandidate.ok
      || !isRecord(saveCandidate.value)
      || !hasExactOwnKeys(saveCandidate.value, ['persisted'])
      || saveCandidate.value.persisted !== true) {
      const saveError = isResult(saveCandidate) && !saveCandidate.ok
        ? saveCandidate.error
        : saveCandidate;
      return err(saveFailure(envelope.value, receipt.value, saveError));
    }

    // Handler failures are normally isolated by EventHub. A throwing logger or
    // substituted hub is still contained without claiming rollback.
    try {
      this.events.publish(SCREW_PUZZLE_PROGRESSION_CHANGED, Object.freeze({
        receipt: receipt.value,
      }));
    } catch (cause) {
      return err(postError(
        'progression-event-publish-failed',
        'Progression was committed and persisted, but event publication threw.',
        Object.freeze({
          committed: true,
          persisted: true,
          envelope: envelope.value,
          progressionReceipt: receipt.value,
          eventError: cause,
        }),
      ));
    }
    try {
      this.navigation.afterProgressionChange(receipt.value, envelope.value);
    } catch (cause) {
      return err(postError(
        'navigation-failed',
        'Navigation failed after progression was committed and persisted.',
        Object.freeze({
          committed: true,
          persisted: true,
          envelope: envelope.value,
          progressionReceipt: receipt.value,
          navigationError: cause,
        }),
      ));
    }

    return ok(postOutput(
      envelope.value,
      'progression-committed',
      receipt.value,
      true,
      true,
    ));
  }
}

function saveFailure(
  envelope: ScrewPuzzleCompletedRun,
  receipt: Readonly<RecordPassedLevelReceipt>,
  saveError: unknown,
): Readonly<PhaseError> {
  const cause: Readonly<ScrewPuzzlePostCommitFailure> = Object.freeze({
    committed: true,
    persisted: false,
    envelope,
    progressionReceipt: receipt,
    saveError,
  });
  return postError(
    'progression-save-failed',
    'Progression committed but the injected save trace did not persist it.',
    cause,
  );
}

function postOutput(
  envelope: ScrewPuzzleCompletedRun,
  disposition: ScrewPuzzlePostOutput['disposition'],
  progressionReceipt: Readonly<RecordPassedLevelReceipt> | null,
  committed: boolean,
  persisted: boolean,
): Readonly<ScrewPuzzlePostOutput> {
  return Object.freeze({
    envelope,
    disposition,
    progressionReceipt,
    committed,
    persisted,
  });
}

function postError(
  code: string,
  message: string,
  cause?: unknown,
): Readonly<PhaseError> {
  return Object.freeze({
    phase: 'post',
    code,
    message,
    ...(cause === undefined ? {} : { cause }),
  });
}

function isResult(
  value: unknown,
): value is Readonly<{
  readonly ok: boolean;
  readonly value?: unknown;
  readonly error?: unknown;
}> {
  if (!isRecord(value) || typeof value.ok !== 'boolean') return false;
  return value.ok
    ? hasExactOwnKeys(value, ['ok', 'value'])
    : hasExactOwnKeys(value, ['ok', 'error']);
}

function isRecord(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactOwnKeys(
  value: object,
  expected: readonly PropertyKey[],
): boolean {
  const keys = Reflect.ownKeys(value);
  return keys.length === expected.length
    && keys.every((key) => expected.includes(key));
}

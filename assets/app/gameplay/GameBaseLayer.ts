import type { Result } from '../../game-kit/src/core/result.ts';
import {
  type PreparedRuntimeLevel,
} from './config/runtime-config.ts';
import {
  type BaseRunCompletion,
  type BaseRunError,
  type ScrewPuzzleRunInput,
} from './contracts/level-catalog.ts';
import {
  ScrewPuzzleDomain,
  type AtomicTapResult,
  type BeginTapResult,
  type CoverageUpdateResult,
  type DomainSnapshot,
  type LifecycleSettlement,
  type PendingLifecycleAction,
  type TransferSettlement,
} from './domain/ScrewPuzzleDomain.ts';
import type { Transform2 } from './domain/geometry.ts';

export interface BaseRunSession {
  readonly level: Readonly<PreparedRuntimeLevel>;
  snapshot(): Readonly<DomainSnapshot>;
  beginTap(holeId: string): BeginTapResult;
  settleTransfer(
    transactionId: string,
    succeeded: boolean,
  ): Readonly<TransferSettlement>;
  pendingLifecycleActions(): readonly PendingLifecycleAction[];
  settleReplacement(
    transactionId: string,
    succeeded: boolean,
  ): Readonly<LifecycleSettlement>;
  settleDrain(
    transactionId: string,
    succeeded: boolean,
  ): Readonly<LifecycleSettlement>;
  updateCoverageContact(
    holeId: string,
    plateId: string,
    contact: boolean,
  ): Readonly<CoverageUpdateResult>;
  updatePlateTransform(plateId: string, transform: Readonly<Transform2>): boolean;
  updatePlateMotion(plateId: string, localY: number, dynamic: boolean): boolean;
  settlePlateMaintenance(
    plateId: string,
    localY: number,
  ): 'removed' | 'retained' | 'ignored';
  tapAndSettleLifecycle(holeId: string): Readonly<AtomicTapResult>;
  legalTapIds(): readonly string[];
}

export type BaseDriverDecision =
  | Readonly<{ readonly kind: 'settled' }>
  | Readonly<{ readonly kind: 'cancelled' }>;

export interface BaseDriverError {
  readonly code: 'driver-error';
  readonly invariant: string;
  readonly message: string;
  readonly cause?: unknown;
}

/**
 * A Cocos/Lab adapter owns presentation and async callbacks, never rules or
 * outcome facts. It requests domain commands through this run-scoped session.
 */
export interface BaseRunDriver {
  execute(
    session: Readonly<BaseRunSession>,
  ): Promise<Result<BaseDriverDecision, BaseDriverError>>;
  cleanup(session: Readonly<BaseRunSession>): Promise<void>;
}

export interface ProductionRuntimeLevelSource {
  prepareForProduction(
    value: unknown,
  ): Result<Readonly<PreparedRuntimeLevel>, BaseRunError>;
}

export class GameBaseLayer {
  #running = false;

  constructor(
    private readonly repository: Readonly<ProductionRuntimeLevelSource>,
    private readonly driver: BaseRunDriver,
  ) {}

  async run(input: Readonly<ScrewPuzzleRunInput>): Promise<BaseRunCompletion> {
    if (this.#running) {
      return failure(runtimeError(
        'single-active-base-run',
        'GameBaseLayer accepts only one active run.',
      ));
    }
    const prepared = this.repository.prepareForProduction(input);
    if (!prepared.ok) return prepared;
    const domain = ScrewPuzzleDomain.fromPrepared(prepared.value);
    const session = createSession(prepared.value, domain);
    this.#running = true;
    let decision: Result<BaseDriverDecision, BaseDriverError> | undefined;
    let executionFailure: Readonly<Extract<
      BaseRunError,
      { readonly code: 'runtime-error' }
    >> | undefined;
    try {
      decision = await this.driver.execute(session);
    } catch (cause) {
      executionFailure = runtimeError(
        'base-driver-exception',
        `Base driver stopped unexpectedly: ${errorMessage(cause)}`,
      );
    }
    let cleanupFailure: Readonly<Extract<
      BaseRunError,
      { readonly code: 'runtime-error' }
    >> | undefined;
    try {
      await this.driver.cleanup(session);
    } catch (cause) {
      cleanupFailure = runtimeError(
        'base-driver-cleanup',
        `Base cleanup failed: ${errorMessage(cause)}`,
      );
    } finally {
      this.#running = false;
    }
    if (cleanupFailure) {
      domain.cancel();
      return failure(cleanupFailure);
    }
    if (executionFailure) {
      domain.cancel();
      return failure(executionFailure);
    }
    if (!decision) {
      domain.cancel();
      return failure(runtimeError(
        'base-driver-decision',
        'Base driver returned no decision.',
      ));
    }
    if (!decision.ok) {
      domain.cancel();
      return failure(runtimeError(
        decision.error.invariant,
        decision.error.message,
      ));
    }
    if (decision.value.kind === 'cancelled') {
      // The typed cleanup fact is created only after adapter cleanup succeeds.
      return domain.cancel();
    }
    return domain.completion();
  }

  get running(): boolean {
    return this.#running;
  }
}

function createSession(
  level: Readonly<PreparedRuntimeLevel>,
  domain: ScrewPuzzleDomain,
): Readonly<BaseRunSession> {
  return Object.freeze({
    level,
    snapshot: () => domain.snapshot(),
    beginTap: (holeId: string) => domain.beginTap(holeId),
    settleTransfer: (transactionId: string, succeeded: boolean) =>
      domain.settleTransfer(transactionId, succeeded),
    pendingLifecycleActions: () => domain.pendingLifecycleActions(),
    settleReplacement: (transactionId: string, succeeded: boolean) =>
      domain.settleReplacement(transactionId, succeeded),
    settleDrain: (transactionId: string, succeeded: boolean) =>
      domain.settleDrain(transactionId, succeeded),
    updateCoverageContact: (holeId: string, plateId: string, contact: boolean) =>
      domain.updateCoverageContact(holeId, plateId, contact),
    updatePlateTransform: (plateId: string, transform: Readonly<Transform2>) =>
      domain.updatePlateTransform(plateId, transform),
    updatePlateMotion: (plateId: string, localY: number, dynamic: boolean) =>
      domain.updatePlateMotion(plateId, localY, dynamic),
    settlePlateMaintenance: (plateId: string, localY: number) =>
      domain.settlePlateMaintenance(plateId, localY),
    tapAndSettleLifecycle: (holeId: string) =>
      domain.tapAndSettleLifecycle(holeId),
    legalTapIds: () => domain.legalTapIds(),
  });
}

function runtimeError(
  invariant: string,
  message: string,
): Readonly<Extract<BaseRunError, { readonly code: 'runtime-error' }>> {
  return Object.freeze({ code: 'runtime-error', invariant, message });
}

function failure<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

function errorMessage(value: unknown): string {
  return value instanceof Error ? value.message : String(value);
}

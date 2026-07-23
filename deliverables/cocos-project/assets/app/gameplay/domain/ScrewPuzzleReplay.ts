import type { Result } from '../../../game-kit/src/core/result.ts';
import type { PreparedRuntimeLevel } from '../config/runtime-config.ts';
import type { ScrewPuzzleRunOutput } from '../contracts/level-catalog.ts';
import { sha256Utf8 } from '../crypto/sha256.ts';
import {
  ScrewPuzzleDomain,
  type DomainActionTraceRow,
} from './ScrewPuzzleDomain.ts';
import {
  SCREW_PUZZLE_SOLVER_ID,
  type SolverArtifact,
} from './ScrewPuzzleSolver.ts';

export interface ReplaySuccess {
  readonly output: Readonly<ScrewPuzzleRunOutput>;
  readonly actionTrace: readonly Readonly<DomainActionTraceRow>[];
  readonly finalChecksum: string;
  readonly outputDigest: string;
}

export interface ReplayError {
  readonly code: 'replay-mismatch';
  readonly invariant:
    | 'artifact-identity'
    | 'initial-checksum'
    | 'action-shape'
    | 'action-before-checksum'
    | 'action-legality'
    | 'action-destination'
    | 'action-after-checksum'
    | 'terminal-checksum'
    | 'output-digest';
  readonly actionIndex?: number;
  readonly message: string;
}

export function replaySolverArtifact(
  level: Readonly<PreparedRuntimeLevel>,
  artifact: Readonly<SolverArtifact>,
): Result<Readonly<ReplaySuccess>, Readonly<ReplayError>> {
  if (artifact.schemaVersion !== 1
    || artifact.solverId !== SCREW_PUZZLE_SOLVER_ID
    || artifact.levelIndex !== level.input.levelIndex
    || artifact.randomSeed !== level.input.randomSeed
    || artifact.catalogDigest !== level.snapshot.identity.catalogDigest
    || artifact.sourceLayoutDigest !== level.board.sourceLayoutDigest
    || artifact.deterministicStartDigest !== level.startFacts.trace.initialStateDigest) {
    return failure(replayError(
      'artifact-identity',
      'Replay artifact does not identify this exact catalog/level/seed/start state.',
    ));
  }
  const domain = ScrewPuzzleDomain.fromPrepared(level);
  if (domain.checksum() !== artifact.initialChecksum) {
    return failure(replayError(
      'initial-checksum',
      'Replay initial checksum differs from the recorded domain state.',
    ));
  }
  for (let index = 0; index < artifact.actions.length; index += 1) {
    const action = artifact.actions[index];
    if (action.sequence !== index || typeof action.holeId !== 'string') {
      return failure(replayError(
        'action-shape',
        'Replay actions must be dense, ordered tap records.',
        index,
      ));
    }
    if (domain.checksum() !== action.beforeChecksum) {
      return failure(replayError(
        'action-before-checksum',
        `State before action ${index} differs from the recorded checksum.`,
        index,
      ));
    }
    const tap = domain.tapAndSettleLifecycle(action.holeId);
    if (tap.begin.kind !== 'accepted' || tap.settlement?.kind !== 'committed') {
      return failure(replayError(
        'action-legality',
        `Recorded tap ${action.holeId} is no longer a legal committed action.`,
        index,
      ));
    }
    if (tap.begin.destination.kind !== action.destination.kind
      || tap.begin.destination.index !== action.destination.index) {
      return failure(replayError(
        'action-destination',
        `Destination for action ${index} differs from the reserved record.`,
        index,
      ));
    }
    if (tap.afterChecksum !== action.afterChecksum) {
      return failure(replayError(
        'action-after-checksum',
        `State after action ${index} differs from the recorded checksum.`,
        index,
      ));
    }
  }
  const finalState = domain.snapshot();
  if (finalState.terminal !== artifact.terminal
    || finalState.checksum !== artifact.finalChecksum) {
    return failure(replayError(
      'terminal-checksum',
      'Replay did not reproduce the settled pass checksum.',
    ));
  }
  const completion = domain.completion();
  if (!completion.ok) {
    return failure(replayError(
      'terminal-checksum',
      `Replay factual completion failed validation: ${completion.error.message}`,
    ));
  }
  const outputDigest = sha256Utf8(JSON.stringify(completion.value));
  if (outputDigest !== artifact.outputDigest) {
    return failure(replayError(
      'output-digest',
      'Replay factual output digest differs from the solver artifact.',
    ));
  }
  return success(Object.freeze({
    output: completion.value,
    actionTrace: domain.actionTrace(),
    finalChecksum: finalState.checksum,
    outputDigest,
  }));
}

function replayError(
  invariant: ReplayError['invariant'],
  message: string,
  actionIndex?: number,
): Readonly<ReplayError> {
  return Object.freeze({
    code: 'replay-mismatch',
    invariant,
    ...(actionIndex === undefined ? {} : { actionIndex }),
    message,
  });
}

function success<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

function failure<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

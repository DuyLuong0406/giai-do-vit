import type { SaveReport } from '../../game-kit/src/core/SaveCoordinator.ts';
import type { Result } from '../../game-kit/src/core/result.ts';
import { createCapabilityToken } from '../../game-kit/src/core/tokens.ts';
import type { LevelIndex, RunId } from './base-run.ts';

/** Public identity used by Post to verify the required SaveCoordinator result. */
export const LEVEL_PROGRESSION_SAVE_SLOT_ID = 'giai-do-vit.level-progression' as const;
export const LEVEL_PROGRESSION_SAVE_SLOT_VERSION = 1 as const;

export interface LevelProgressionView {
  readonly highestUnlockedLevelIndex: LevelIndex;
}

export type RecordPassedLevelReceipt =
  | {
    readonly effect: 'advanced';
    readonly firstClear: true;
    readonly runId: RunId;
    readonly levelIndex: LevelIndex;
    readonly previousHighestUnlockedLevelIndex: LevelIndex;
    readonly currentHighestUnlockedLevelIndex: LevelIndex;
  }
  | {
    readonly effect: 'replay';
    readonly firstClear: false;
    readonly runId: RunId;
    readonly levelIndex: LevelIndex;
    readonly previousHighestUnlockedLevelIndex: LevelIndex;
    readonly currentHighestUnlockedLevelIndex: LevelIndex;
  };

export interface LevelProgressionSaveRequirement {
  readonly required: true;
  readonly slotId: typeof LEVEL_PROGRESSION_SAVE_SLOT_ID;
  readonly reason: 'persist-command-ledger-and-frontier';
}

interface RecordPassedLevelResultBase {
  /** The original domain receipt is identical for an idempotent retry. */
  readonly receipt: Readonly<RecordPassedLevelReceipt>;
  /**
   * Always required on a successful attempt. Post cannot infer that an earlier
   * attempt saved, so a duplicate retry must safely save current owner state again.
   */
  readonly save: LevelProgressionSaveRequirement;
}

export type RecordPassedLevelResult =
  | (RecordPassedLevelResultBase & {
    readonly execution: 'committed';
    /** A new command-ledger entry was committed, even when the frontier replayed. */
    readonly ownerStateChanged: true;
  })
  | (RecordPassedLevelResultBase & {
    readonly execution: 'duplicate';
    /** The same runId/levelIndex returned its stored receipt without another mutation. */
    readonly ownerStateChanged: false;
  });

export type LevelProgressionCommandError =
  | {
    readonly code: 'invalid-command';
    readonly field: 'runId' | 'levelIndex';
    readonly message: string;
    readonly cause?: unknown;
  }
  | {
    readonly code: 'idempotency-conflict';
    readonly runId: RunId;
    readonly originalLevelIndex: LevelIndex;
    readonly attemptedLevelIndex: LevelIndex;
    readonly message: string;
  }
  | {
    readonly code: 'state-error';
    readonly message: string;
    readonly cause?: unknown;
  };

/**
 * Neutral query/command surface. The feature alone owns state and persistence
 * binding; Preparation and Post receive only this injected interface.
 */
export interface LevelProgressionCapability {
  getView(): Readonly<LevelProgressionView>;
  isLevelUnlocked(levelIndex: LevelIndex): boolean;
  /** UI/trace hint only; authoritative first-clear truth comes from the command receipt. */
  isFirstClear(levelIndex: LevelIndex): boolean;
  recordPassedLevel(
    runId: RunId,
    levelIndex: LevelIndex,
  ): Promise<Result<RecordPassedLevelResult, LevelProgressionCommandError>>;
}

export const LEVEL_PROGRESSION = createCapabilityToken<LevelProgressionCapability>(
  'giai-do-vit.level-progression',
);

/**
 * Post uses this after SaveCoordinator.saveAll(). A missing slot success or a
 * save issue is a critical, retryable Post failure; command success alone is not enough.
 */
export function didSaveRequiredLevelProgression(
  result: RecordPassedLevelResult,
  report: SaveReport,
): boolean {
  const slotId = result.save.slotId;
  return result.save.required
    && report.succeeded.includes(slotId)
    && !report.issues.some(
      (issue) => issue.operation === 'save' && issue.slotId === slotId,
    );
}

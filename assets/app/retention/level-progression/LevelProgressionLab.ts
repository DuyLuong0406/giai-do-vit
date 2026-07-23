import type { EventHub } from '../../../game-kit/src/core/EventHub.ts';
import { createRunId } from '../../contracts/base-run.ts';
import type { LevelCatalogCapability } from '../../contracts/level-catalog.ts';
import type { LevelProgressionLevelState, RecordPassedLevelReceipt } from '../../contracts/level-progression.ts';
import {
  createLevelProgressionFeature,
  type LevelProgressionFeature,
  type LevelProgressionPersistenceState,
} from './LevelProgressionFeature.ts';

export interface LevelProgressionLabTrace {
  readonly before: Readonly<LevelProgressionLevelState> | null;
  readonly command: Readonly<RecordPassedLevelReceipt> | null;
  readonly after: Readonly<LevelProgressionLevelState> | null;
  readonly persistence: Readonly<LevelProgressionPersistenceState>;
}

/** Small headless harness exercising the same production API used by callers. */
export class LevelProgressionLab {
  readonly #feature: LevelProgressionFeature;

  private constructor(feature: LevelProgressionFeature) {
    this.#feature = feature;
  }

  static create(
    catalog: LevelCatalogCapability,
    currentPlayableLevelIndex: number,
    events?: EventHub,
  ): LevelProgressionLab {
    const feature = createLevelProgressionFeature({
      catalog,
      initialState: { kind: 'in-progress', currentPlayableLevelIndex },
      events,
    });
    if (!feature.ok) throw new Error(feature.error.message);
    return new LevelProgressionLab(feature.value);
  }

  async pass(levelIndex: number, runId = `lab-pass-${levelIndex}`): Promise<LevelProgressionLabTrace> {
    const beforeResult = this.#feature.getLevelState(levelIndex);
    const id = createRunId(runId);
    const commandResult = id.ok
      ? await this.#feature.recordPassedLevel(id.value, levelIndex)
      : null;
    const afterResult = this.#feature.getLevelState(levelIndex);
    return Object.freeze({
      before: beforeResult.ok ? beforeResult.value : null,
      command: commandResult?.ok ? commandResult.value : null,
      after: afterResult.ok ? afterResult.value : null,
      persistence: this.#feature.readPersistence(),
    });
  }

  feature(): LevelProgressionFeature {
    return this.#feature;
  }
}

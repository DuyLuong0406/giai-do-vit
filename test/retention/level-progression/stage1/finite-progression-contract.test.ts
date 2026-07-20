import assert from 'node:assert/strict';
import test from 'node:test';

import { createRunId, type RunId } from '../../../../assets/app/contracts/base-run.ts';
import {
  CONFIGURED_LEVEL_IDS,
  createLevelCatalogSummary,
  createLevelIndex,
  getLevelCatalogAvailability,
  LEVEL_CATALOG_CONFIG_VERSION,
  LEVEL_CATALOG_DIGEST_ALGORITHM,
  LEVEL_CATALOG_ID,
  LEVEL_DEFINITION_DIGEST_ALGORITHM,
  LEVEL_DEFINITION_REVISION,
  type CanonicalLevelCatalogSummary,
  type LevelIndex,
} from '../../../../assets/app/contracts/level-catalog.ts';
import {
  LEVEL_PROGRESSION_SAVE_SLOT_ID,
  LEVEL_PROGRESSION_SAVE_SLOT_VERSION,
} from '../../../../assets/app/contracts/level-progression.ts';
import { err, ok, type Result } from '../../../../assets/game-kit/src/core/result.ts';

const CATALOG_DIGEST = 'd'.repeat(64);

type CampaignStatus = 'in-progress' | 'catalog-completed';

type FiniteLevelState =
  | Readonly<{ kind: 'locked'; levelIndex: LevelIndex }>
  | Readonly<{ kind: 'current-first-clear'; levelIndex: LevelIndex }>
  | Readonly<{ kind: 'cleared-replayable'; levelIndex: LevelIndex }>;

type FiniteReceipt =
  | Readonly<{
    effect: 'advanced';
    firstClear: true;
    runId: RunId;
    levelIndex: LevelIndex;
    newlyUnlockedLevelIndex: LevelIndex;
  }>
  | Readonly<{
    effect: 'catalog-completed';
    firstClear: true;
    runId: RunId;
    levelIndex: LevelIndex;
  }>
  | Readonly<{
    effect: 'replay';
    firstClear: false;
    runId: RunId;
    levelIndex: LevelIndex;
  }>;

interface PrivateCommandRecordV1 {
  readonly receipt: FiniteReceipt;
  readonly progressionCursorBefore: LevelIndex;
  readonly progressionCursorAfter: LevelIndex;
}

interface PrivateStateV1 {
  readonly progressionCursor: LevelIndex;
  readonly commandLedger: readonly Readonly<PrivateCommandRecordV1>[];
}

interface SaveRequirement {
  readonly required: true;
  readonly slotId: typeof LEVEL_PROGRESSION_SAVE_SLOT_ID;
  readonly reason: 'persist-command-ledger-and-frontier';
}

interface CommandSuccess {
  readonly execution: 'committed' | 'duplicate';
  readonly ownerStateChanged: boolean;
  readonly receipt: FiniteReceipt;
  readonly save: SaveRequirement;
}

type CommandError =
  | Readonly<{
    code: 'invalid-command';
    field: 'runId' | 'levelIndex';
    message: string;
  }>
  | Readonly<{
    code: 'idempotency-conflict';
    runId: RunId;
    originalLevelIndex: LevelIndex;
    attemptedLevelIndex: LevelIndex;
    message: string;
  }>
  | Readonly<{
    code: 'level-not-configured';
    levelIndex: LevelIndex;
    message: string;
  }>
  | Readonly<{
    code: 'level-locked';
    levelIndex: LevelIndex;
    highestPlayableUnlockedLevelIndex: LevelIndex;
    message: string;
  }>;

/**
 * Stage-1 executable contract trace only. It deliberately models the future
 * feature-private state without becoming a production runtime implementation.
 */
class FiniteProgressionContractTrace {
  readonly #catalog: CanonicalLevelCatalogSummary;
  #state: PrivateStateV1;

  constructor(
    progressionCursor: LevelIndex,
    catalog = approvedCatalog(),
    commandLedger: readonly Readonly<PrivateCommandRecordV1>[] = [],
  ) {
    this.#catalog = catalog;
    this.#state = freezeState({ progressionCursor, commandLedger });
  }

  getView(): Readonly<{
    highestPlayableUnlockedLevelIndex: LevelIndex;
    campaignStatus: CampaignStatus;
  }> {
    const completed = this.#state.progressionCursor >= CONFIGURED_LEVEL_IDS.length;
    return Object.freeze({
      highestPlayableUnlockedLevelIndex: completed
        ? levelIndex(CONFIGURED_LEVEL_IDS.length - 1)
        : this.#state.progressionCursor,
      campaignStatus: completed ? 'catalog-completed' : 'in-progress',
    });
  }

  getLevelState(value: unknown): Result<FiniteLevelState, Readonly<{
    code: 'level-not-configured';
    levelIndex: LevelIndex;
    message: string;
  }>> {
    const candidate = createLevelIndex(value);
    if (!candidate.ok) {
      return err(Object.freeze({
        code: 'level-not-configured',
        levelIndex: levelIndex(0),
        message: candidate.error.message,
      }));
    }
    const availability = getLevelCatalogAvailability(this.#catalog, candidate.value);
    if (availability.kind !== 'available') {
      return err(Object.freeze({
        code: 'level-not-configured',
        levelIndex: candidate.value,
        message: `No configured level exists at index ${candidate.value}.`,
      }));
    }

    if (this.#state.progressionCursor >= CONFIGURED_LEVEL_IDS.length
      || candidate.value < this.#state.progressionCursor) {
      return ok(Object.freeze({
        kind: 'cleared-replayable',
        levelIndex: candidate.value,
      }));
    }
    if (candidate.value === this.#state.progressionCursor) {
      return ok(Object.freeze({
        kind: 'current-first-clear',
        levelIndex: candidate.value,
      }));
    }
    return ok(Object.freeze({ kind: 'locked', levelIndex: candidate.value }));
  }

  async recordPassedLevel(
    runIdValue: unknown,
    levelIndexValue: unknown,
  ): Promise<Result<Readonly<CommandSuccess>, CommandError>> {
    // Primitive validation is intentionally before every ledger lookup.
    const runId = createRunId(runIdValue);
    if (!runId.ok) {
      return err(Object.freeze({
        code: 'invalid-command',
        field: 'runId',
        message: runId.error.message,
      }));
    }
    const candidate = createLevelIndex(levelIndexValue);
    if (!candidate.ok) {
      return err(Object.freeze({
        code: 'invalid-command',
        field: 'levelIndex',
        message: candidate.error.message,
      }));
    }

    // Durable idempotency is intentionally before catalog/eligibility checks.
    const existing = this.#state.commandLedger.find(
      (record) => record.receipt.runId === runId.value,
    );
    if (existing) {
      if (existing.receipt.levelIndex === candidate.value) {
        return ok(Object.freeze({
          execution: 'duplicate',
          ownerStateChanged: false,
          receipt: existing.receipt,
          save: saveRequirement(),
        }));
      }
      return err(Object.freeze({
        code: 'idempotency-conflict',
        runId: runId.value,
        originalLevelIndex: existing.receipt.levelIndex,
        attemptedLevelIndex: candidate.value,
        message: 'The runId is already committed for another level.',
      }));
    }

    const availability = getLevelCatalogAvailability(this.#catalog, candidate.value);
    if (availability.kind !== 'available') {
      return err(Object.freeze({
        code: 'level-not-configured',
        levelIndex: candidate.value,
        message: `No configured level exists at index ${candidate.value}.`,
      }));
    }

    const cursorBefore = this.#state.progressionCursor;
    if (cursorBefore < CONFIGURED_LEVEL_IDS.length && candidate.value > cursorBefore) {
      return err(Object.freeze({
        code: 'level-locked',
        levelIndex: candidate.value,
        highestPlayableUnlockedLevelIndex: cursorBefore,
        message: 'The configured level is still locked.',
      }));
    }

    let cursorAfter = cursorBefore;
    let receipt: FiniteReceipt;
    if (cursorBefore < CONFIGURED_LEVEL_IDS.length
      && candidate.value === cursorBefore
      && candidate.value < CONFIGURED_LEVEL_IDS.length - 1) {
      cursorAfter = levelIndex(candidate.value + 1);
      receipt = Object.freeze({
        effect: 'advanced',
        firstClear: true,
        runId: runId.value,
        levelIndex: candidate.value,
        newlyUnlockedLevelIndex: cursorAfter,
      });
    } else if (cursorBefore === CONFIGURED_LEVEL_IDS.length - 1
      && candidate.value === CONFIGURED_LEVEL_IDS.length - 1) {
      cursorAfter = levelIndex(CONFIGURED_LEVEL_IDS.length);
      receipt = Object.freeze({
        effect: 'catalog-completed',
        firstClear: true,
        runId: runId.value,
        levelIndex: candidate.value,
      });
    } else {
      receipt = Object.freeze({
        effect: 'replay',
        firstClear: false,
        runId: runId.value,
        levelIndex: candidate.value,
      });
    }

    const record = Object.freeze({
      receipt,
      progressionCursorBefore: cursorBefore,
      progressionCursorAfter: cursorAfter,
    });
    this.#state = freezeState({
      progressionCursor: cursorAfter,
      commandLedger: [...this.#state.commandLedger, record],
    });
    return ok(Object.freeze({
      execution: 'committed',
      ownerStateChanged: true,
      receipt,
      save: saveRequirement(),
    }));
  }

  /** Test-only persistence adapter; never part of the public capability. */
  snapshotForPersistence(): PrivateStateV1 {
    return freezeState(this.#state);
  }
}

test('RET-CON-001 keeps the one unreleased save schema at slot version 1', () => {
  assert.equal(LEVEL_PROGRESSION_SAVE_SLOT_ID, 'giai-do-vit.level-progression');
  assert.equal(LEVEL_PROGRESSION_SAVE_SLOT_VERSION, 1);
});

test('RET-FIN-001 publishes only an exact finite view and never exposes the raw cursor', () => {
  for (const raw of [10, 12, 16, 51]) {
    const domain = new FiniteProgressionContractTrace(levelIndex(raw));
    const view = domain.getView();
    assert.deepEqual(view, {
      highestPlayableUnlockedLevelIndex: 9,
      campaignStatus: 'catalog-completed',
    });
    assert.deepEqual(Reflect.ownKeys(view), [
      'highestPlayableUnlockedLevelIndex', 'campaignStatus',
    ]);
    assert.equal(Object.isFrozen(view), true);
    assert.equal('progressionCursor' in view, false);
    assert.equal('highestUnlockedLevelIndex' in view, false);
  }

  assert.deepEqual(new FiniteProgressionContractTrace(levelIndex(4)).getView(), {
    highestPlayableUnlockedLevelIndex: 4,
    campaignStatus: 'in-progress',
  });
});

test('RET-FIN-002 reports locked, current-first-clear and cleared-replayable only for 0..9', () => {
  const active = new FiniteProgressionContractTrace(levelIndex(4));
  assert.equal(unwrap(active.getLevelState(3)).kind, 'cleared-replayable');
  assert.equal(unwrap(active.getLevelState(4)).kind, 'current-first-clear');
  assert.equal(unwrap(active.getLevelState(5)).kind, 'locked');
  assert.equal(active.getLevelState(10).ok, false);
  assert.equal(active.getLevelState(51).ok, false);

  const completed = new FiniteProgressionContractTrace(levelIndex(51));
  for (let index = 0; index < 10; index += 1) {
    assert.equal(unwrap(completed.getLevelState(index)).kind, 'cleared-replayable');
  }
});

test('RET-FIN-003 advances only levels 0..8 and names only a configured next level', async () => {
  for (const index of [0, 4, 8]) {
    const domain = new FiniteProgressionContractTrace(levelIndex(index));
    const result = unwrap(await domain.recordPassedLevel(`run-advanced-${index}`, index));
    assert.equal(result.execution, 'committed');
    assert.equal(result.receipt.effect, 'advanced');
    if (result.receipt.effect !== 'advanced') continue;
    assert.equal(result.receipt.newlyUnlockedLevelIndex, index + 1);
    assert.ok(result.receipt.newlyUnlockedLevelIndex >= 1);
    assert.ok(result.receipt.newlyUnlockedLevelIndex <= 9);
    assert.equal(domain.snapshotForPersistence().progressionCursor, index + 1);
    assert.deepEqual(result.save, saveRequirement());
  }
});

test('RET-FIN-003 completes level 9 without manufacturing index 10', async () => {
  const domain = new FiniteProgressionContractTrace(levelIndex(9));
  const result = unwrap(await domain.recordPassedLevel('run-final', 9));
  assert.deepEqual(result.receipt, {
    effect: 'catalog-completed',
    firstClear: true,
    runId: 'run-final',
    levelIndex: 9,
  });
  assert.equal('newlyUnlockedLevelIndex' in result.receipt, false);
  assert.equal(domain.snapshotForPersistence().progressionCursor, 10);
  assert.deepEqual(domain.getView(), {
    highestPlayableUnlockedLevelIndex: 9,
    campaignStatus: 'catalog-completed',
  });
  assert.equal(domain.getLevelState(10).ok, false);
});

test('RET-FIN-003 treats every configured clear after completion as replay and preserves high raw cursor', async () => {
  for (const raw of [10, 12, 16, 51]) {
    const domain = new FiniteProgressionContractTrace(levelIndex(raw));
    const result = unwrap(await domain.recordPassedLevel(`run-replay-${raw}`, 9));
    assert.equal(result.receipt.effect, 'replay');
    assert.equal(result.receipt.firstClear, false);
    assert.equal(domain.snapshotForPersistence().progressionCursor, raw);
    assert.deepEqual(result.save, saveRequirement());
  }
});

test('RET-FIN-004 returns the exact stored receipt for duplicate retries, including after reload', async () => {
  const domain = new FiniteProgressionContractTrace(levelIndex(9));
  const committed = unwrap(await domain.recordPassedLevel('run-durable-final', 9));
  const stateAfterCommit = domain.snapshotForPersistence();

  const duplicate = unwrap(await domain.recordPassedLevel('run-durable-final', 9));
  assert.equal(duplicate.execution, 'duplicate');
  assert.equal(duplicate.ownerStateChanged, false);
  assert.deepEqual(duplicate.receipt, committed.receipt);
  assert.deepEqual(domain.snapshotForPersistence(), stateAfterCommit);
  assert.deepEqual(duplicate.save, saveRequirement());

  const reloaded = new FiniteProgressionContractTrace(
    stateAfterCommit.progressionCursor,
    approvedCatalog(),
    stateAfterCommit.commandLedger,
  );
  const persistedDuplicate = unwrap(
    await reloaded.recordPassedLevel('run-durable-final', 9),
  );
  assert.equal(persistedDuplicate.execution, 'duplicate');
  assert.deepEqual(persistedDuplicate.receipt, committed.receipt);
  assert.deepEqual(reloaded.snapshotForPersistence(), stateAfterCommit);
});

test('RET-FIN-004 validates primitives, then resolves conflict before availability', async () => {
  const domain = new FiniteProgressionContractTrace(levelIndex(9));
  unwrap(await domain.recordPassedLevel('run-conflict', 9));
  const stableState = domain.snapshotForPersistence();

  const invalidRunId = await domain.recordPassedLevel('', 10);
  assert.equal(invalidRunId.ok, false);
  if (!invalidRunId.ok) assert.equal(invalidRunId.error.code, 'invalid-command');

  const invalidLevelIndex = await domain.recordPassedLevel('run-conflict', -1);
  assert.equal(invalidLevelIndex.ok, false);
  if (!invalidLevelIndex.ok) assert.equal(invalidLevelIndex.error.code, 'invalid-command');

  for (const attempted of [10, 51]) {
    const conflict = await domain.recordPassedLevel('run-conflict', attempted);
    assert.equal(conflict.ok, false);
    if (conflict.ok) continue;
    assert.equal(conflict.error.code, 'idempotency-conflict');
    if (conflict.error.code === 'idempotency-conflict') {
      assert.equal(conflict.error.originalLevelIndex, 9);
      assert.equal(conflict.error.attemptedLevelIndex, attempted);
    }
  }
  assert.deepEqual(domain.snapshotForPersistence(), stableState);
});

test('RET-FIN-004/005 reject new unconfigured or locked commands with no ledger append or save', async () => {
  const domain = new FiniteProgressionContractTrace(levelIndex(2));
  for (const [runId, candidate, expectedCode] of [
    ['run-unconfigured-10', 10, 'level-not-configured'],
    ['run-unconfigured-51', 51, 'level-not-configured'],
    ['run-locked', 3, 'level-locked'],
  ] as const) {
    const before = domain.snapshotForPersistence();
    const result = await domain.recordPassedLevel(runId, candidate);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.code, expectedCode);
      assert.equal('save' in result.error, false);
    }
    assert.deepEqual(domain.snapshotForPersistence(), before);
  }
});

test('RET-FIN-005 requires the same slot save for every committed or duplicate success', async () => {
  const cases = [
    { cursor: 0, runId: 'run-save-advanced', level: 0, effect: 'advanced' },
    { cursor: 9, runId: 'run-save-final', level: 9, effect: 'catalog-completed' },
    { cursor: 10, runId: 'run-save-replay', level: 4, effect: 'replay' },
  ] as const;

  for (const scenario of cases) {
    const domain = new FiniteProgressionContractTrace(levelIndex(scenario.cursor));
    const committed = unwrap(
      await domain.recordPassedLevel(scenario.runId, scenario.level),
    );
    const duplicate = unwrap(
      await domain.recordPassedLevel(scenario.runId, scenario.level),
    );
    assert.equal(committed.receipt.effect, scenario.effect);
    assert.equal(committed.execution, 'committed');
    assert.equal(duplicate.execution, 'duplicate');
    assert.deepEqual(committed.save, saveRequirement());
    assert.deepEqual(duplicate.save, saveRequirement());
  }
});

test('RET-FIN-006 retains observed parseInt(value) || 0 for safe non-negative legacy values', () => {
  const cases = [
    [undefined, 0],
    ['', 0],
    ['not-a-number', 0],
    ['0', 0],
    ['-0', 0],
    ['12abc', 12],
    ['  +7tail', 7],
    ['0x10', 16],
    ['51', 51],
  ] as const;
  for (const [raw, expected] of cases) {
    assert.deepEqual(evaluateLegacyCursor(raw), {
      kind: 'ready',
      progressionCursor: expected,
    });
  }
});

test('RET-FIN-006 defers negative, unsafe and non-finite legacy policy with zero mutation', () => {
  for (const raw of ['-1', String(Number.MAX_SAFE_INTEGER + 1), '9'.repeat(400)]) {
    const bootstrap = simulateLegacyBootstrap(raw);
    assert.equal(bootstrap.result.kind, 'deferred');
    if (bootstrap.result.kind === 'deferred') {
      assert.equal(bootstrap.result.error.code, 'legacy-policy-deferred');
    }
    assert.deepEqual(bootstrap.effects, {
      stateInstall: 0,
      versionedSlotWrite: 0,
      legacyRawWrite: 0,
      legacyRawDelete: 0,
    });
  }
});

test('RET-CON-001 keeps the headless capability free of handoff, reward, map and result APIs', () => {
  const domain = new FiniteProgressionContractTrace(levelIndex(0));
  const publicCapability = Object.freeze({
    getView: domain.getView.bind(domain),
    getLevelState: domain.getLevelState.bind(domain),
    recordPassedLevel: domain.recordPassedLevel.bind(domain),
  });
  assert.deepEqual(Reflect.ownKeys(publicCapability), [
    'getView', 'getLevelState', 'recordPassedLevel',
  ]);
  for (const forbidden of [
    'handoff', 'reward', 'wallet', 'energy', 'shop', 'map', 'navigate', 'resultUI',
  ]) {
    assert.equal(forbidden in publicCapability, false);
  }
});

type LegacyEvaluation =
  | Readonly<{ kind: 'ready'; progressionCursor: LevelIndex }>
  | Readonly<{
    kind: 'deferred';
    error: Readonly<{
      code: 'legacy-policy-deferred';
      parsedValue: number;
      message: string;
    }>;
  }>;

function evaluateLegacyCursor(rawValue: unknown): LegacyEvaluation {
  // Intentionally no radix: this is the observed reference compatibility step.
  const parsed = parseInt(String(rawValue));
  const compatibilityValue = parsed || 0;
  if (compatibilityValue === 0) {
    return Object.freeze({ kind: 'ready', progressionCursor: levelIndex(0) });
  }
  if (!Number.isFinite(compatibilityValue)
    || !Number.isSafeInteger(compatibilityValue)
    || compatibilityValue < 0) {
    return Object.freeze({
      kind: 'deferred',
      error: Object.freeze({
        code: 'legacy-policy-deferred',
        parsedValue: compatibilityValue,
        message: 'Negative, unsafe or non-finite legacy policy is deferred.',
      }),
    });
  }
  return Object.freeze({
    kind: 'ready',
    progressionCursor: levelIndex(compatibilityValue),
  });
}

function simulateLegacyBootstrap(rawValue: unknown): Readonly<{
  result: LegacyEvaluation;
  effects: Readonly<{
    stateInstall: number;
    versionedSlotWrite: number;
    legacyRawWrite: number;
    legacyRawDelete: number;
  }>;
}> {
  const result = evaluateLegacyCursor(rawValue);
  return Object.freeze({
    result,
    effects: Object.freeze({
      stateInstall: result.kind === 'ready' ? 1 : 0,
      versionedSlotWrite: result.kind === 'ready' ? 1 : 0,
      legacyRawWrite: 0,
      legacyRawDelete: 0,
    }),
  });
}

function approvedCatalog(): CanonicalLevelCatalogSummary {
  const entries = CONFIGURED_LEVEL_IDS.map((levelId, index) => ({
    levelIndex: index,
    levelId,
    displayNumber: index + 1,
    revision: LEVEL_DEFINITION_REVISION,
    levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
    levelDefinitionDigest: definitionDigest(index),
  }));
  const result = createLevelCatalogSummary({
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest: CATALOG_DIGEST,
    entries,
  }, CATALOG_DIGEST, entries.map((entry) => ({
    levelIndex: entry.levelIndex,
    levelId: entry.levelId,
    levelDefinitionDigestAlgorithm: entry.levelDefinitionDigestAlgorithm,
    levelDefinitionDigest: entry.levelDefinitionDigest,
  })));
  assert.equal(result.ok, true);
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

function freezeState(value: PrivateStateV1): PrivateStateV1 {
  return Object.freeze({
    progressionCursor: value.progressionCursor,
    commandLedger: Object.freeze(value.commandLedger.map((record) => Object.freeze({
      receipt: Object.freeze({ ...record.receipt }) as FiniteReceipt,
      progressionCursorBefore: record.progressionCursorBefore,
      progressionCursorAfter: record.progressionCursorAfter,
    }))),
  });
}

function saveRequirement(): SaveRequirement {
  return Object.freeze({
    required: true,
    slotId: LEVEL_PROGRESSION_SAVE_SLOT_ID,
    reason: 'persist-command-ledger-and-frontier',
  });
}

function unwrap<T, E>(result: Result<T, E>): T {
  assert.equal(result.ok, true);
  if (!result.ok) throw new Error('Expected a successful contract trace.');
  return result.value;
}

function levelIndex(value: number): LevelIndex {
  const result = createLevelIndex(value);
  assert.equal(result.ok, true);
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

function definitionDigest(index: number): string {
  return (index + 1).toString(16).repeat(64);
}

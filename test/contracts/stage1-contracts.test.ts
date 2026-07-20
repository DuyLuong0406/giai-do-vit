import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createLevelIndex,
  createMulberry32Random,
  createRunId,
  createRunSeed,
  createScrewPuzzleCompletedRun,
  createScrewPuzzleRunInput,
  RUN_RANDOM_ALGORITHM,
  RUN_SEED_SOURCE,
  validateScrewPuzzleRunOutput,
  type BaseRunError,
  type LevelIndex,
  type RunId,
  type ScrewPuzzleRunOutput,
} from '../../assets/app/contracts/base-run.ts';
import {
  didSaveRequiredLevelProgression,
  LEVEL_PROGRESSION,
  LEVEL_PROGRESSION_SAVE_SLOT_ID,
  type LevelProgressionCapability,
  type LevelProgressionCommandError,
  type RecordPassedLevelReceipt,
  type RecordPassedLevelResult,
} from '../../assets/app/contracts/level-progression.ts';
import {
  createFirstClearHandoffRequest,
  FIRST_CLEAR_HANDOFF,
  FIRST_CLEAR_HANDOFF_VALUE,
  type FirstClearHandoffReceipt,
} from '../../assets/app/contracts/first-clear-handoff.ts';

test('NC-RUN-001 freezes an input with exactly two allowed keys', () => {
  const input = mustValue(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 0 }));

  assert.deepEqual(Reflect.ownKeys(input), ['levelIndex', 'randomSeed']);
  assert.equal(Object.isFrozen(input), true);

  assert.equal(createScrewPuzzleRunInput({ levelIndex: 0 }).ok, false);
  assert.equal(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 1, layoutId: 'Customs1' }).ok, false);
  assert.equal(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 1, firstClear: true }).ok, false);

  const symbolExtra = { levelIndex: 0, randomSeed: 1 } as Record<PropertyKey, unknown>;
  symbolExtra[Symbol('retention')] = true;
  assert.equal(createScrewPuzzleRunInput(symbolExtra).ok, false);

  const hiddenExtra = { levelIndex: 0, randomSeed: 1 };
  Object.defineProperty(hiddenExtra, 'reward', { value: 2, enumerable: false });
  assert.equal(createScrewPuzzleRunInput(hiddenExtra).ok, false);
});

test('NC-RUN-002 enforces non-negative safe level indices and uint32 seeds', () => {
  for (const valid of [0, 1, Number.MAX_SAFE_INTEGER]) {
    assert.equal(createLevelIndex(valid).ok, true);
  }
  for (const invalid of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Number.POSITIVE_INFINITY, '1']) {
    assert.equal(createLevelIndex(invalid).ok, false);
  }

  for (const valid of [0, 1, 0xffff_ffff]) {
    assert.equal(createRunSeed(valid).ok, true);
  }
  for (const invalid of [-1, 1.5, 0x1_0000_0000, Number.NaN, '1']) {
    assert.equal(createRunSeed(invalid).ok, false);
  }
});

test('NC-RUN-003 freezes mulberry32-v1 identity and deterministic draws', () => {
  assert.equal(RUN_RANDOM_ALGORITHM, 'mulberry32-v1');
  assert.equal(RUN_SEED_SOURCE.debugName, 'giai-do-vit.run-seed-source');

  const first = mustValue(createMulberry32Random(0));
  const second = mustValue(createMulberry32Random(0));
  const expectedUint32 = [1144304738, 1416247, 958946056, 627933444, 2007157716];

  assert.equal(first.algorithm, RUN_RANDOM_ALGORITHM);
  assert.deepEqual(expectedUint32.map(() => first.nextUint32()), expectedUint32);
  assert.deepEqual(expectedUint32.map(() => second.nextUint32()), expectedUint32);
  assert.equal(first.draws, expectedUint32.length);

  const floats = mustValue(createMulberry32Random(0xffff_ffff));
  for (let index = 0; index < 64; index += 1) {
    const draw = floats.nextFloat();
    assert.ok(draw >= 0 && draw < 1);
  }
  assert.equal(createMulberry32Random(0x1_0000_0000).ok, false);
});

test('NC-RUN-004 accepts factual settled pass and fail outputs', () => {
  const passed = mustValue(validateScrewPuzzleRunOutput(passedOutput()));
  const failed = mustValue(validateScrewPuzzleRunOutput(failedOutput()));

  assert.equal(passed.outcome.kind, 'passed');
  assert.equal(failed.outcome.kind, 'failed');
  assert.equal(Object.isFrozen(passed), true);
  assert.equal(Object.isFrozen(passed.remainingByColor), true);
});

test('NC-RUN-004 enforces terminal counters, per-color triples and factual-only shape', () => {
  assertOutputInvariant({ ...passedOutput(), activeTransferCount: 1 }, 'terminal-settled');
  assertOutputInvariant({ ...passedOutput(), completedTargetBoxCount: 4 }, 'completed-box-count');
  assertOutputInvariant({ ...failedOutput(), temporaryTrayCommittedCount: 4 }, 'failed-terminal');

  assertOutputInvariant({
    outcome: { kind: 'failed', reason: 'temporary-tray-full' },
    resolvedLayoutId: 'Customs1',
    totalScrewCount: 15,
    removedScrewCount: 5,
    completedTargetBoxCount: 3,
    remainingByColor: { yellow: 3, green: 3, pink: 0, orange: 0, brown: 0 },
    temporaryTrayCommittedCount: 5,
    outstandingReservationCount: 0,
    activeTransferCount: 0,
  }, 'removed-accounting');

  const mixedColorRemainder = {
    ...failedOutput(),
    completedTargetBoxCount: 4,
    remainingByColor: { yellow: 1, green: 2, pink: 0, orange: 0, brown: 0 },
  };
  assertOutputInvariant(mixedColorRemainder, 'remaining-color-triples');

  assert.equal(validateScrewPuzzleRunOutput({ ...passedOutput(), reward: 2 }).ok, false);
  assert.equal(validateScrewPuzzleRunOutput({ ...passedOutput(), navigation: 'selector' }).ok, false);
});

test('NC-RUN-005 represents confirmed exit as BaseRunError, never RunOutput', () => {
  const cancelled: BaseRunError = {
    code: 'cancelled',
    message: 'Player confirmed exit.',
  };
  assert.equal(cancelled.code, 'cancelled');

  const cancelledAsOutput = {
    ...passedOutput(),
    outcome: { kind: 'cancelled', reason: 'player-exit' },
  };
  assert.equal(validateScrewPuzzleRunOutput(cancelledAsOutput).ok, false);
});

test('NC-RUN-006 canonicalizes only the pinned completed-run envelope', () => {
  const envelope = mustValue(createScrewPuzzleCompletedRun({
    runId: 'run-001',
    input: { levelIndex: 0, randomSeed: 42 },
    output: passedOutput(),
    startedAtMs: 10,
    endedAtMs: 20,
  }));

  assert.deepEqual(
    Reflect.ownKeys(envelope),
    ['runId', 'input', 'output', 'startedAtMs', 'endedAtMs'],
  );
  assert.equal(Object.isFrozen(envelope), true);
  assert.equal(createRunId('run-001').ok, true);
  assert.equal(createRunId('   ').ok, false);
  assert.equal(createScrewPuzzleCompletedRun({ ...envelope, firstClear: true }).ok, false);
  assert.equal(createScrewPuzzleCompletedRun({ ...envelope, endedAtMs: 9 }).ok, false);
});

test('NC-PROG-001 exposes typed queries through one neutral token', () => {
  const level0 = levelIndex(0);
  const mock: LevelProgressionCapability = {
    getView: () => Object.freeze({ highestUnlockedLevelIndex: level0 }),
    isLevelUnlocked: (candidate) => candidate <= level0,
    isFirstClear: (candidate) => candidate === level0,
    async recordPassedLevel(runId, candidate) {
      return { ok: true, value: advancedResult(runId, candidate, levelIndex(1)) };
    },
  };

  assert.equal(LEVEL_PROGRESSION.debugName, 'giai-do-vit.level-progression');
  assert.equal(mock.getView().highestUnlockedLevelIndex, 0);
  assert.equal(mock.isLevelUnlocked(level0), true);
  assert.equal(mock.isFirstClear(level0), true);
});

test('NC-PROG-002 distinguishes advanced, replay, duplicate and conflict facts', () => {
  const runId = runIdentity('run-progress-1');
  const level0 = levelIndex(0);
  const level1 = levelIndex(1);
  const advanced = advancedResult(runId, level0, level1);
  const replay = replayResult(runIdentity('run-replay-1'), level0, level1);
  const duplicate: RecordPassedLevelResult = {
    ...advanced,
    execution: 'duplicate',
    ownerStateChanged: false,
  };
  const conflict: LevelProgressionCommandError = {
    code: 'idempotency-conflict',
    runId,
    originalLevelIndex: level0,
    attemptedLevelIndex: level1,
    message: 'runId was already committed for another level.',
  };

  assert.equal(advanced.receipt.effect, 'advanced');
  assert.equal(advanced.receipt.firstClear, true);
  assert.equal(replay.receipt.effect, 'replay');
  assert.equal(replay.receipt.firstClear, false);
  assert.strictEqual(duplicate.receipt, advanced.receipt);
  assert.equal(duplicate.execution, 'duplicate');
  assert.equal(duplicate.ownerStateChanged, false);
  assert.equal(conflict.code, 'idempotency-conflict');
  assert.equal('save' in conflict, false);
});

test('NC-PROG-003 requires save for first clear, replay and duplicate retry', () => {
  const advanced = advancedResult(runIdentity('run-a'), levelIndex(0), levelIndex(1));
  const replay = replayResult(runIdentity('run-r'), levelIndex(0), levelIndex(1));
  const duplicate: RecordPassedLevelResult = {
    ...replay,
    execution: 'duplicate',
    ownerStateChanged: false,
  };

  for (const result of [advanced, replay, duplicate]) {
    assert.equal(result.save.required, true);
    assert.equal(result.save.slotId, LEVEL_PROGRESSION_SAVE_SLOT_ID);
    assert.equal(didSaveRequiredLevelProgression(result, {
      succeeded: [LEVEL_PROGRESSION_SAVE_SLOT_ID],
      issues: [],
    }), true);
    assert.equal(didSaveRequiredLevelProgression(result, {
      succeeded: [],
      issues: [{
        slotId: LEVEL_PROGRESSION_SAVE_SLOT_ID,
        operation: 'save',
        message: 'Storage write failed.',
      }],
    }), false);
    assert.equal(didSaveRequiredLevelProgression(result, {
      succeeded: [LEVEL_PROGRESSION_SAVE_SLOT_ID],
      issues: [{
        slotId: LEVEL_PROGRESSION_SAVE_SLOT_ID,
        operation: 'save',
        message: 'Contradictory report must fail closed.',
      }],
    }), false);
  }

  assert.equal(replay.receipt.currentHighestUnlockedLevelIndex, 1);
  assert.equal(replay.ownerStateChanged, true, 'first replay execution records its idempotency ledger');
  assert.equal(duplicate.ownerStateChanged, false, 'duplicate retry adds no second ledger entry');
});

test('NC-PROG-004 derives an opaque literal-2, noncritical handoff request', () => {
  const request = createFirstClearHandoffRequest(
    runIdentity('run-handoff-1'),
    levelIndex(7),
  );
  const accepted: FirstClearHandoffReceipt = {
    idempotencyId: request.idempotencyId,
    status: 'accepted',
  };
  const duplicate: FirstClearHandoffReceipt = {
    idempotencyId: request.idempotencyId,
    status: 'duplicate',
  };

  assert.equal(FIRST_CLEAR_HANDOFF_VALUE, 2);
  assert.equal(request.value, 2);
  assert.equal(request.idempotencyId, 'first-clear:run-handoff-1');
  assert.deepEqual(
    Reflect.ownKeys(request),
    ['runId', 'levelIndex', 'idempotencyId', 'value'],
  );
  assert.equal(Object.isFrozen(request), true);
  assert.equal(accepted.status, 'accepted');
  assert.equal(duplicate.status, 'duplicate');
  assert.equal(FIRST_CLEAR_HANDOFF.debugName, 'giai-do-vit.first-clear-handoff');
});

function passedOutput(): ScrewPuzzleRunOutput {
  return {
    outcome: { kind: 'passed', reason: 'all-screws-cleared' },
    resolvedLayoutId: 'Customs1',
    totalScrewCount: 15,
    removedScrewCount: 15,
    completedTargetBoxCount: 5,
    remainingByColor: { yellow: 0, green: 0, pink: 0, orange: 0, brown: 0 },
    temporaryTrayCommittedCount: 0,
    outstandingReservationCount: 0,
    activeTransferCount: 0,
  };
}

function failedOutput(): ScrewPuzzleRunOutput {
  return {
    outcome: { kind: 'failed', reason: 'temporary-tray-full' },
    resolvedLayoutId: 'Customs1',
    totalScrewCount: 15,
    removedScrewCount: 14,
    completedTargetBoxCount: 3,
    remainingByColor: { yellow: 3, green: 3, pink: 0, orange: 0, brown: 0 },
    temporaryTrayCommittedCount: 5,
    outstandingReservationCount: 0,
    activeTransferCount: 0,
  };
}

function assertOutputInvariant(value: unknown, invariant: string): void {
  const result = validateScrewPuzzleRunOutput(value);
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected invariant ${invariant} to fail.`);
  assert.equal(result.error.invariant, invariant);
}

function levelIndex(value: number): LevelIndex {
  return mustValue(createLevelIndex(value));
}

function runIdentity(value: string): RunId {
  return mustValue(createRunId(value));
}

function saveRequirement() {
  return Object.freeze({
    required: true as const,
    slotId: LEVEL_PROGRESSION_SAVE_SLOT_ID,
    reason: 'persist-command-ledger-and-frontier' as const,
  });
}

function advancedResult(
  runId: RunId,
  levelIndexValue: LevelIndex,
  currentHighestUnlockedLevelIndex: LevelIndex,
): RecordPassedLevelResult {
  const receipt: RecordPassedLevelReceipt = Object.freeze({
    effect: 'advanced',
    firstClear: true,
    runId,
    levelIndex: levelIndexValue,
    previousHighestUnlockedLevelIndex: levelIndexValue,
    currentHighestUnlockedLevelIndex,
  });
  return Object.freeze({
    receipt,
    execution: 'committed',
    ownerStateChanged: true,
    save: saveRequirement(),
  });
}

function replayResult(
  runId: RunId,
  levelIndexValue: LevelIndex,
  highestUnlockedLevelIndex: LevelIndex,
): RecordPassedLevelResult {
  const receipt: RecordPassedLevelReceipt = Object.freeze({
    effect: 'replay',
    firstClear: false,
    runId,
    levelIndex: levelIndexValue,
    previousHighestUnlockedLevelIndex: highestUnlockedLevelIndex,
    currentHighestUnlockedLevelIndex: highestUnlockedLevelIndex,
  });
  return Object.freeze({
    receipt,
    execution: 'committed',
    ownerStateChanged: true,
    save: saveRequirement(),
  });
}

function mustValue<T, E>(result: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E }): T {
  if (!result.ok) assert.fail(`Expected success, received ${JSON.stringify(result.error)}.`);
  return result.value;
}

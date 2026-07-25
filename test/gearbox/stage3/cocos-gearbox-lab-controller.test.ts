import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { ok } from '../../../assets/game-kit/src/core/result.ts';
import {
  createScrewPuzzleRunInput,
  validateScrewPuzzleRunOutput,
  type CanonicalScrewPuzzleRunOutputValidationContext,
} from '../../../assets/app/contracts/base-run.ts';
import {
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  type LevelCatalogCapability,
} from '../../../assets/app/contracts/level-catalog.ts';
import {
  DEFAULT_GEARBOX_LAB_SCENARIO,
  createGearboxLabController,
  type GearboxLabBasePort,
  type GearboxLabControllerScenario,
} from '../../../assets/app/gearbox/lab/GearboxLabController.ts';
import { createGearboxOutputValidationContext } from '../../../assets/app/gearbox/output-context.ts';

const catalogValue = JSON.parse(readFileSync(new URL(
  '../../../assets/app/gameplay/config/level-catalog.v2.json',
  import.meta.url,
), 'utf8'));

test('F16-GBX-COLD-BOOT and GBX-S3-COCOS-LAB-001 default fixture starts fresh at playable Level 1 with Level 2 locked and finite bounds', () => {
  const harness = createHarness();
  const initial = harness.controller.state();
  assert.deepEqual(initial.scenario, {
    schemaVersion: 1,
    scenarioId: 'default-fresh-level-1',
    levelIndex: 0,
    randomSeed: 18,
    currentPlayableLevelIndex: 0,
    commandMode: 'success',
    saveMode: 'success',
  });
  assert.equal(initial.selection.selectedLevelIndex, 0);
  assert.equal(initial.selection.selectedLevelLabel.displayNumber, 1);
  assert.equal(initial.selection.stateKind, 'playable');
  assert.equal(initial.selection.challengeEnabled, true);
  assert.equal(initial.selection.arrows.previousAvailable, false);
  assert.equal(initial.selection.arrows.nextAvailable, true);
  assert.equal(initial.mockProgression.currentPlayableLevelIndex, 0);
  assert.equal(harness.controller.previous().ok, false);
  assert.equal(harness.controller.select(1).ok, true);
  assert.equal(harness.controller.state().selection.stateKind, 'locked');
  assert.equal(harness.controller.state().selection.challengeEnabled, false);
  assert.equal(
    harness.controller.state().selection.arrows.previousAvailable,
    true,
  );
  assert.equal(harness.controller.state().selection.arrows.nextAvailable, true);
  assert.equal(harness.controller.select(9).ok, true);
  assert.equal(harness.controller.state().selection.stateKind, 'locked');
  assert.equal(harness.controller.next().ok, false);
  assert.equal(harness.controller.select(10).ok, false);
  assert.deepEqual(
    harness.markers
      .filter((entry) =>
        entry.marker === 'SELECTION' || entry.marker === 'READY')
      .slice(0, 2)
      .map((entry) => entry.marker),
    ['SELECTION', 'READY'],
  );
});

test('GBX-S3-UI-LOCKED-001 locked Challenge reaches the typed core rejection with zero Base/Post effects', async () => {
  const harness = createHarness();
  mustOk(harness.controller.select(1));
  const result = await harness.controller.challenge();
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected locked rejection.');
  assert.equal(result.error.code, 'phase-failed');
  assert.equal(harness.base.calls.length, 0);
  assert.equal(markerCount(harness, 'BASE_ENTER'), 0);
  assert.equal(markerCount(harness, 'LOCKED_BLOCKED'), 1);
  assert.equal(traceKindCount(harness, 'command'), 0);
  assert.equal(traceKindCount(harness, 'save'), 0);
});

test('GBX-S3-UI-CHALLENGE-001 uses exact frozen input and orders advanced Post, then exposes duplicate replay without a second save/event/navigation', async () => {
  const harness = createHarness();
  const first = await harness.controller.challenge();
  assert.equal(first.ok, true);
  if (!first.ok) assert.fail(JSON.stringify(first.error));
  assert.deepEqual(first.value.run.input, {
    levelIndex: 0,
    randomSeed: 18,
  });
  assert.equal(Object.isFrozen(first.value.run.input), true);
  assert.equal(first.value.post.progressionReceipt?.effect, 'advanced');
  assert.equal(harness.controller.state().selection.selectedLevelIndex, 0);
  assert.equal(harness.controller.state().selection.stateKind, 'completed');
  assert.deepEqual(orderedPostTrace(harness), [
    'command',
    'save',
    'progression-event',
    'navigate',
    'gearbox-completed',
  ]);

  const second = await harness.controller.challenge();
  assert.equal(second.ok, true);
  if (!second.ok) assert.fail(JSON.stringify(second.error));
  assert.equal(second.value.post.progressionReceipt?.effect, 'replay');
  assert.equal(traceKindCount(harness, 'command'), 2);
  assert.equal(traceKindCount(harness, 'save'), 1);
  assert.equal(traceKindCount(harness, 'progression-event'), 1);
  assert.equal(traceKindCount(harness, 'navigate'), 1);
});

test('F16-GBX-LIVE-PROGRESSION Level 1 clear makes Level 2 playable and runnable in the same session', async () => {
  const harness = createHarness();
  const level1 = await harness.controller.challenge();
  assert.equal(level1.ok, true);
  if (!level1.ok) assert.fail(JSON.stringify(level1.error));
  assert.equal(level1.value.post.progressionReceipt?.effect, 'advanced');
  assert.equal(
    harness.controller.state().mockProgression.currentPlayableLevelIndex,
    1,
  );

  const level2Projection = mustOk(harness.controller.next());
  assert.equal(level2Projection.selectedLevelIndex, 1);
  assert.equal(level2Projection.selectedLevelLabel.displayNumber, 2);
  assert.equal(level2Projection.stateKind, 'playable');
  assert.equal(level2Projection.challengeEnabled, true);

  const level2 = await harness.controller.challenge();
  assert.equal(level2.ok, true);
  if (!level2.ok) assert.fail(JSON.stringify(level2.error));
  assert.deepEqual(level2.value.run.input, {
    levelIndex: 1,
    randomSeed: 18,
  });
  assert.deepEqual(harness.base.calls, [
    { levelIndex: 0, randomSeed: 18 },
    { levelIndex: 1, randomSeed: 18 },
  ]);
});

test('F16-GBX-RESET and F16-GBX-RECONSTRUCT fresh controllers never retain selection or mock progression', async () => {
  const previousSession = createHarness();
  mustOk(previousSession.controller.select(9));
  mustOk(previousSession.controller.select(0));
  const passed = await previousSession.controller.challenge();
  assert.equal(passed.ok, true);
  assert.equal(
    previousSession.controller.state().mockProgression
      .currentPlayableLevelIndex,
    1,
  );
  mustOk(previousSession.controller.next());
  assert.equal(
    previousSession.controller.state().selection.selectedLevelIndex,
    1,
  );

  for (const freshSession of [createHarness(), createHarness()]) {
    const state = freshSession.controller.state();
    assert.notStrictEqual(
      freshSession.controller,
      previousSession.controller,
    );
    assert.equal(state.selection.selectedLevelIndex, 0);
    assert.equal(state.selection.selectedLevelLabel.displayNumber, 1);
    assert.equal(state.selection.stateKind, 'playable');
    assert.equal(state.selection.challengeEnabled, true);
    assert.equal(state.mockProgression.currentPlayableLevelIndex, 0);
    const level2 = mustOk(freshSession.controller.select(1));
    assert.equal(level2.stateKind, 'locked');
    assert.equal(level2.challengeEnabled, false);
  }
});

test('GBX-S3-COCOS-LAB-002 busy is core-owned and cancel delegates only to the active Base port', async () => {
  const base = deferredCancelledBase();
  const harness = createHarness(DEFAULT_GEARBOX_LAB_SCENARIO, base);
  const running = harness.controller.challenge();
  await waitFor(() => harness.controller.state().view === 'base');
  assert.equal(harness.controller.state().view, 'base');
  const overlap = await harness.controller.challenge();
  assert.equal(overlap.ok, false);
  if (overlap.ok) assert.fail('Expected busy rejection.');
  assert.equal(overlap.error.code, 'busy');
  assert.equal(base.calls.length, 1);
  assert.equal(harness.controller.cancel(), true);
  const cancelled = await running;
  assert.equal(cancelled.ok, false);
  if (cancelled.ok) assert.fail('Expected cancellation.');
  assert.equal(cancelled.error.code, 'phase-failed');
  assert.equal(cancelled.error.error.code, 'base-cancelled');
  assert.equal(harness.controller.state().view, 'selector');
  assert.equal(markerCount(harness, 'CANCELLED'), 1);
});

test('GBX-S3-UI-BASE-RETURN-001 factual failure returns unchanged and has zero progression/save/event/navigation effects', async () => {
  const harness = createHarness(
    DEFAULT_GEARBOX_LAB_SCENARIO,
    deterministicBase('failed'),
  );
  const result = await harness.controller.challenge();
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  assert.deepEqual(result.value.run.output.outcome, {
    kind: 'failed',
    reason: 'temporary-tray-settled-full',
  });
  assert.equal(result.value.post.disposition, 'factual-failure');
  assert.equal(traceKindCount(harness, 'command'), 0);
  assert.equal(traceKindCount(harness, 'save'), 0);
  assert.equal(traceKindCount(harness, 'progression-event'), 0);
  assert.equal(traceKindCount(harness, 'navigate'), 0);
  assert.equal(markerCount(harness, 'RESULT'), 1);
});

test('GBX-S3-COCOS-LAB-003 Base, command and save failures are observable and release busy', async () => {
  const baseFailure = createHarness(
    DEFAULT_GEARBOX_LAB_SCENARIO,
    deterministicBase('runtime-error'),
  );
  const failedBase = await baseFailure.controller.challenge();
  assert.equal(failedBase.ok, false);
  assert.equal(baseFailure.controller.running, false);

  const commandFailure = createHarness({
    ...DEFAULT_GEARBOX_LAB_SCENARIO,
    commandMode: 'fail',
  });
  const failedCommand = await commandFailure.controller.challenge();
  assert.equal(failedCommand.ok, false);
  if (failedCommand.ok) assert.fail('Expected command failure.');
  assert.equal(failedCommand.error.code, 'phase-failed');
  assert.equal(failedCommand.error.error.code, 'progression-command-failed');
  assert.equal(commandFailure.controller.running, false);
  assert.equal(traceKindCount(commandFailure, 'save'), 0);

  const saveFailure = createHarness({
    ...DEFAULT_GEARBOX_LAB_SCENARIO,
    saveMode: 'fail',
  });
  const failedSave = await saveFailure.controller.challenge();
  assert.equal(failedSave.ok, false);
  if (failedSave.ok) assert.fail('Expected save failure.');
  assert.equal(failedSave.error.code, 'phase-failed');
  assert.equal(failedSave.error.error.code, 'progression-save-failed');
  assert.equal(saveFailure.controller.running, false);
  assert.equal(traceKindCount(saveFailure, 'save'), 1);
  assert.equal(traceKindCount(saveFailure, 'progression-event'), 0);
});

test('GBX-S3-UI-CATALOG-001 catalog boundary supports the exact index-9 catalog-completed Post path', async () => {
  const harness = createHarness({
    ...DEFAULT_GEARBOX_LAB_SCENARIO,
    scenarioId: 'catalog-final',
    levelIndex: 9,
    currentPlayableLevelIndex: 9,
  });
  const result = await harness.controller.challenge();
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  assert.equal(result.value.post.progressionReceipt?.effect, 'catalog-completed');
  assert.equal(harness.controller.state().mockProgression.currentPlayableLevelIndex, null);
  assert.equal(harness.controller.state().selection.stateKind, 'completed');
});

function createHarness(
  scenario: Readonly<GearboxLabControllerScenario> =
    DEFAULT_GEARBOX_LAB_SCENARIO,
  base: ReturnType<typeof deterministicBase> = deterministicBase('passed'),
) {
  const catalog = createCatalog();
  const markers: Array<{ marker: string; detail: unknown }> = [];
  const created = createGearboxLabController({
    catalog,
    base,
    markerSink(marker, detail) {
      markers.push({ marker, detail });
    },
  }, scenario);
  assert.equal(created.ok, true, created.ok
    ? undefined
    : JSON.stringify(created.error));
  if (!created.ok) assert.fail(JSON.stringify(created.error));
  return { controller: created.value, catalog, markers, base };
}

function createCatalog(): LevelCatalogCapability {
  const summary = mustOk(createLevelCatalogSummary(catalogValue, sha256));
  return Object.freeze({
    getSummary: () => summary,
    getAvailability: (levelIndex) =>
      getLevelCatalogAvailability(summary, levelIndex),
  });
}

function deterministicBase(
  outcome: 'passed' | 'failed' | 'runtime-error',
) {
  const calls: Array<{ levelIndex: number; randomSeed: number }> = [];
  const catalog = createCatalog();
  const port: GearboxLabBasePort & {
    readonly calls: typeof calls;
  } = {
    calls,
    async runLevel(levelIndex, randomSeed) {
      calls.push({ levelIndex, randomSeed });
      if (outcome === 'runtime-error') {
        return {
          ok: false,
          error: {
            code: 'runtime-error',
            invariant: 'injected-base-failure',
            message: 'Injected Base failure.',
          },
        };
      }
      const input = mustOk(createScrewPuzzleRunInput({
        levelIndex,
        randomSeed,
      }));
      const context = mustOk(
        createGearboxOutputValidationContext(catalog, input),
      );
      const output = validateScrewPuzzleRunOutput(
        outcome === 'passed'
          ? passOutput(context)
          : failedOutput(context),
        context,
      );
      return output.ok ? ok(output.value) : output;
    },
    cancel() {
      return false;
    },
  };
  return port;
}

function deferredCancelledBase() {
  const calls: Array<{ levelIndex: number; randomSeed: number }> = [];
  let settle: ((value: unknown) => void) | null = null;
  let activeLevelIndex = -1;
  const port: GearboxLabBasePort & {
    readonly calls: typeof calls;
  } = {
    calls,
    runLevel(levelIndex, randomSeed) {
      calls.push({ levelIndex, randomSeed });
      activeLevelIndex = levelIndex;
      return new Promise((resolve) => {
        settle = resolve;
      });
    },
    cancel() {
      if (!settle) return false;
      const resolve = settle;
      settle = null;
      resolve({
        ok: false,
        error: {
          code: 'cancelled',
          reason: 'confirmed-exit',
          levelIndex: activeLevelIndex,
          levelId: `level-${String(activeLevelIndex + 1).padStart(2, '0')}`,
          cleanup: 'settled-idempotent',
          message: 'Cancelled by GearboxLab.',
        },
      });
      return true;
    },
  };
  return port;
}

function passOutput(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): unknown {
  const total = context.startFacts.totalScrewCount;
  return {
    outcome: { kind: 'passed', reason: 'board-cleared' },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: context.resolvedLevel.expectedPlateCount,
      totalScrewCount: total,
      removedScrewCount: total,
      matchedScrewCount: total,
      temporaryTrayScrewCount: 0,
      remainingScrewCount: 0,
    },
    byColor: context.startFacts.colorInventory.map((row) => ({
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount: row.totalScrewCount,
      temporaryTrayScrewCount: 0,
      remainingScrewCount: 0,
    })),
    destination: {
      completedTargetBoxCount: context.resolvedLevel.expectedTripleCount,
      targetBoxCommittedScrewCount: total,
      temporaryTrayCommittedScrewCount: 0,
      remainingTargetColorQueueCount: 0,
    },
    settlement: settled(),
  };
}

function failedOutput(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): unknown {
  let matched = 3;
  let temporary = 5;
  const byColor = context.startFacts.colorInventory.map((row) => {
    const matchedScrewCount = Math.min(row.totalScrewCount, matched);
    matched -= matchedScrewCount;
    const temporaryTrayScrewCount = Math.min(
      row.totalScrewCount - matchedScrewCount,
      temporary,
    );
    temporary -= temporaryTrayScrewCount;
    return {
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount,
      temporaryTrayScrewCount,
      remainingScrewCount:
        row.totalScrewCount - matchedScrewCount - temporaryTrayScrewCount,
    };
  });
  return {
    outcome: {
      kind: 'failed',
      reason: 'temporary-tray-settled-full',
    },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: context.resolvedLevel.expectedPlateCount,
      totalScrewCount: context.startFacts.totalScrewCount,
      removedScrewCount: 8,
      matchedScrewCount: 3,
      temporaryTrayScrewCount: 5,
      remainingScrewCount: context.startFacts.totalScrewCount - 8,
    },
    byColor,
    destination: {
      completedTargetBoxCount: 1,
      targetBoxCommittedScrewCount: 3,
      temporaryTrayCommittedScrewCount: 5,
      remainingTargetColorQueueCount:
        context.resolvedLevel.expectedTripleCount - 4,
    },
    settlement: settled(),
  };
}

function settled() {
  return {
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeReplacementCount: 0,
    activeDrainCount: 0,
    pendingTerminalTransactionCount: 0,
  };
}

function orderedPostTrace(
  harness: ReturnType<typeof createHarness>,
): string[] {
  return harness.controller.state().trace
    .filter((entry) => entry.marker === 'TRACE')
    .map((entry) =>
      (entry.detail as { kind?: unknown }).kind)
    .filter((kind): kind is string =>
      typeof kind === 'string'
      && [
        'command',
        'save',
        'progression-event',
        'navigate',
        'gearbox-completed',
      ].includes(kind));
}

function markerCount(
  harness: ReturnType<typeof createHarness>,
  marker: string,
): number {
  return harness.controller.state().trace
    .filter((entry) => entry.marker === marker).length;
}

function traceKindCount(
  harness: ReturnType<typeof createHarness>,
  kind: string,
): number {
  return harness.controller.state().trace
    .filter((entry) => entry.marker === 'TRACE')
    .filter((entry) =>
      (entry.detail as { kind?: unknown }).kind === kind).length;
}

function mustOk<T, E>(
  result: { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: E },
): T {
  assert.equal(
    result.ok,
    true,
    result.ok ? undefined : JSON.stringify(result.error),
  );
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  return result.value;
}

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

async function waitFor(predicate: () => boolean): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (predicate()) return;
    await Promise.resolve();
  }
  assert.fail('Timed out waiting for deterministic controller state.');
}

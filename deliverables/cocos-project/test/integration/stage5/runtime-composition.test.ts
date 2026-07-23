import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { MemoryStorageService } from '../../../assets/game-kit/src/services/storage.ts';
import {
  createCanonicalCatalogCapability,
  createGameRuntime,
} from '../../../assets/app/bootstrap/createGameRuntime.ts';
import { createGearboxOutputValidationContext } from '../../../assets/app/gearbox/output-context.ts';
import { createScrewPuzzleRunInput } from '../../../assets/app/contracts/base-run.ts';
import type { LevelCatalogCapability } from '../../../assets/app/contracts/level-catalog.ts';

const CATALOG_PATH = fileURLToPath(new URL(
  '../../../assets/app/gameplay/config/level-catalog.v2.json',
  import.meta.url,
));

test('INT-S5-001 validates the canonical shipped catalog before composition', () => {
  const result = createCanonicalCatalogCapability(JSON.parse(readFileSync(CATALOG_PATH, 'utf8')));
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.getSummary().entries.length, 10);
});

test('INT-S5-002 composes Base bridge, progression, Gearbox and persistence', async () => {
  const catalog = mustCatalog();
  const storage = new MemoryStorageService();
  const runtime = createGameRuntime({
    catalog,
    basePort: { runLevel: (levelIndex, randomSeed) => fakeBasePass(catalog, levelIndex, randomSeed) },
    storage,
    namespace: 'integration-stage5',
  });
  assert.equal(runtime.configurationError, null);
  assert.ok(runtime.progression);
  assert.ok(runtime.gearbox);

  const selector = mustOk(runtime.gearbox!.openSelector(0));
  assert.equal(selector.challengeEnabled, true);
  const first = await runtime.gearbox!.challenge(selector, {
    requestedAtMs: 1,
    source: 'integration-test',
  });
  assert.equal(first.ok, true);
  if (first.ok) assert.equal(first.value.post.disposition, 'progression-committed');
  assert.equal(mustOk(runtime.progression!.getLevelState(1)).kind, 'playable');
  await runtime.start();

  const reloaded = createGameRuntime({
    catalog,
    basePort: { runLevel: (levelIndex, randomSeed) => fakeBasePass(catalog, levelIndex, randomSeed) },
    storage,
    namespace: 'integration-stage5',
  });
  await reloaded.start();
  assert.equal(mustOk(reloaded.progression!.getLevelState(0)).kind, 'completed');
  assert.equal(mustOk(reloaded.progression!.getLevelState(1)).kind, 'playable');
});

test('INT-S5-003 preserves duplicate pass as replay without a second save effect', async () => {
  const catalog = mustCatalog();
  const runtime = createGameRuntime({
    catalog,
    basePort: { runLevel: (levelIndex, randomSeed) => fakeBasePass(catalog, levelIndex, randomSeed) },
  });
  const selector = mustOk(runtime.gearbox!.openSelector(0));
  const first = await runtime.gearbox!.challenge(selector, { requestedAtMs: 2, source: 'duplicate' });
  assert.equal(first.ok, true);
  const replayProjection = mustOk(runtime.gearbox!.openSelector(0));
  const replay = await runtime.gearbox!.challenge(replayProjection, { requestedAtMs: 3, source: 'duplicate' });
  assert.equal(replay.ok, true);
  if (replay.ok) {
    assert.equal(replay.value.post.disposition, 'replay');
    assert.equal(replay.value.post.persisted, false);
  }
});

test('INT-S5-004 fails explicitly when the required composition is missing', () => {
  const runtime = createGameRuntime();
  assert.equal(runtime.gearbox, null);
  assert.equal(runtime.progression, null);
  assert.equal(runtime.configurationError?.code, 'runtime-not-configured');
});

test('INT-S5-005 contains Base and persistence failures as typed Gearbox outcomes', async () => {
  const catalog = mustCatalog();
  const unavailable = createGameRuntime({
    catalog,
    basePort: { runLevel: async () => ({ ok: false, error: { code: 'runtime-error', invariant: 'unavailable', message: 'Base unavailable.' } }) },
  });
  const unavailableProjection = mustOk(unavailable.gearbox!.openSelector(0));
  const unavailableRun = await unavailable.gearbox!.challenge(unavailableProjection, { requestedAtMs: 4, source: 'failure' });
  assert.equal(unavailableRun.ok, false);

  const failingStorage = {
    async getItem() { return null; },
    async setItem() { throw new Error('storage offline'); },
    async removeItem() { return undefined; },
  };
  const persistence = createGameRuntime({
    catalog,
    basePort: { runLevel: (levelIndex, randomSeed) => fakeBasePass(catalog, levelIndex, randomSeed) },
    storage: failingStorage,
  });
  const persistenceProjection = mustOk(persistence.gearbox!.openSelector(0));
  const persistenceRun = await persistence.gearbox!.challenge(persistenceProjection, { requestedAtMs: 5, source: 'failure' });
  assert.equal(persistenceRun.ok, false);
  if (!persistenceRun.ok) {
    assert.equal(persistenceRun.error.code, 'phase-failed');
    assert.equal(persistenceRun.error.error.code, 'progression-save-failed');
  }
});

function mustCatalog(): LevelCatalogCapability {
  const result = createCanonicalCatalogCapability(JSON.parse(readFileSync(CATALOG_PATH, 'utf8')));
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

function fakeBasePass(catalog: LevelCatalogCapability, levelIndex: number, randomSeed: number) {
  const input = createScrewPuzzleRunInput({ levelIndex, randomSeed });
  if (!input.ok) return Promise.resolve(input);
  const context = createGearboxOutputValidationContext(catalog, input.value);
  if (!context.ok) return Promise.resolve(context);
  const total = context.value.startFacts.totalScrewCount;
  const output = {
    outcome: { kind: 'passed', reason: 'board-cleared' },
    resolvedLevel: context.value.resolvedLevel,
    board: {
      totalPlateCount: context.value.resolvedLevel.expectedPlateCount,
      totalScrewCount: total,
      removedScrewCount: total,
      matchedScrewCount: total,
      temporaryTrayScrewCount: 0,
      remainingScrewCount: 0,
    },
    byColor: context.value.startFacts.colorInventory.map((row) => ({
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount: row.totalScrewCount,
      temporaryTrayScrewCount: 0,
      remainingScrewCount: 0,
    })),
    destination: {
      completedTargetBoxCount: context.value.resolvedLevel.expectedTripleCount,
      targetBoxCommittedScrewCount: total,
      temporaryTrayCommittedScrewCount: 0,
      remainingTargetColorQueueCount: 0,
    },
    settlement: {
      outstandingReservationCount: 0,
      activeTransferCount: 0,
      activeReplacementCount: 0,
      activeDrainCount: 0,
      pendingTerminalTransactionCount: 0,
    },
  };
  return Promise.resolve({ ok: true as const, value: output });
}

function mustOk<T>(result: { readonly ok: boolean; readonly value?: T; readonly error?: unknown }): T {
  if (!result.ok) throw new Error(String(result.error));
  return result.value as T;
}

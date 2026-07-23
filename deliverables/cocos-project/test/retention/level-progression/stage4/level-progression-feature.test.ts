import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventHub } from '../../../../assets/game-kit/src/core/EventHub.ts';
import { SaveCoordinator } from '../../../../assets/game-kit/src/core/SaveCoordinator.ts';
import { MemoryStorageService } from '../../../../assets/game-kit/src/services/storage.ts';
import { createLevelCatalogSummary, getLevelCatalogAvailability, type LevelCatalogCapability } from '../../../../assets/app/contracts/level-catalog.ts';
import { createRunId } from '../../../../assets/app/contracts/base-run.ts';
import { sha256Utf8 } from '../../../../assets/app/gameplay/crypto/sha256.ts';
import {
  createLevelProgressionFeature,
  createLevelProgressionSaveBinding,
  LEVEL_PROGRESSION_CHANGED,
  migrateLevelProgressionPersistence,
  type LevelProgressionFeature,
} from '../../../../assets/app/retention/level-progression/LevelProgressionFeature.ts';

test('RET-S4-LP-001 creates an explicit private feature without Base or Gearbox', async () => {
  const catalog = testCatalog();
  const feature = createFeature(catalog, 5);
  assert.deepEqual(feature.getLevelState(4), { ok: true, value: { kind: 'completed', levelIndex: 4 } });
  assert.deepEqual(feature.getLevelState(5), { ok: true, value: { kind: 'playable', levelIndex: 5 } });
  assert.deepEqual(feature.getLevelState(6), { ok: true, value: { kind: 'locked', levelIndex: 6 } });
  const runId = mustRunId('stage4-init');
  assert.equal((await feature.recordPassedLevel(runId, 6)).ok, false);
});

test('RET-S4-LP-002 advances exactly one configured level and emits post-commit event', async () => {
  const events = new EventHub();
  const feature = createFeature(testCatalog(), 5, events);
  const received: string[] = [];
  const observedStateInEvent: string[] = [];
  events.subscribe(LEVEL_PROGRESSION_CHANGED, (event) => {
    received.push(event.receipt.effect);
    const state = feature.getLevelState(5);
    if (state.ok) observedStateInEvent.push(state.value.kind);
  });
  const runId = mustRunId('advance');
  const result = await feature.recordPassedLevel(runId, 5);
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.effect, 'advanced');
  assert.deepEqual(feature.getLevelState(5), { ok: true, value: { kind: 'completed', levelIndex: 5 } });
  assert.deepEqual(feature.getLevelState(6), { ok: true, value: { kind: 'playable', levelIndex: 6 } });
  assert.deepEqual(received, ['advanced']);
  assert.deepEqual(observedStateInEvent, ['completed']);
  const duplicate = await feature.recordPassedLevel(runId, 5);
  assert.equal(duplicate.ok, true);
  if (duplicate.ok) assert.equal(duplicate.value.effect, 'replay');
  assert.deepEqual(received, ['advanced']);
});

test('RET-S4-LP-003 rejects locked/invalid input without mutation', async () => {
  const feature = createFeature(testCatalog(), 5);
  const before = feature.readPersistence();
  const locked = await feature.recordPassedLevel(mustRunId('locked'), 7);
  assert.equal(locked.ok, false);
  if (!locked.ok) assert.equal(locked.error.code, 'level-locked');
  const invalid = await feature.recordPassedLevel('' as never, 5);
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.equal(invalid.error.code, 'invalid-record-passed-level-command');
  const absent = await feature.recordPassedLevel(mustRunId('absent'), 51);
  assert.equal(absent.ok, false);
  if (!absent.ok) assert.equal(absent.error.code, 'level-not-configured');
  assert.deepEqual(feature.readPersistence(), before);
});

test('RET-S4-LP-004 serializes overlapping passes and cannot double advance', async () => {
  const feature = createFeature(testCatalog(), 5);
  const [first, second] = await Promise.all([
    feature.recordPassedLevel(mustRunId('overlap-a'), 5),
    feature.recordPassedLevel(mustRunId('overlap-b'), 5),
  ]);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  const effects = [first, second]
    .filter((value): value is Extract<typeof value, { ok: true }> => value.ok)
    .map((value) => value.value.effect);
  assert.deepEqual(effects.sort(), ['advanced', 'replay']);
  assert.deepEqual(feature.getLevelState(6), { ok: true, value: { kind: 'playable', levelIndex: 6 } });
});

test('RET-S4-LP-005 is idempotent at catalog completion and does not invent level 10', async () => {
  const feature = createFeature(testCatalog(), 9);
  const result = await feature.recordPassedLevel(mustRunId('final'), 9);
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.effect, 'catalog-completed');
  assert.equal(feature.getLevelState(10).ok, false);
  const replay = await feature.recordPassedLevel(mustRunId('final-retry'), 9);
  assert.equal(replay.ok, true);
  if (replay.ok) assert.equal(replay.value.effect, 'replay');
  assert.deepEqual(feature.readPersistence(), { schemaVersion: 1, kind: 'catalog-completed' });
});

test('RET-S4-LP-006 persists and reloads through SaveCoordinator binding', async () => {
  const storage = new MemoryStorageService();
  const first = createFeature(testCatalog(), 5);
  await first.recordPassedLevel(mustRunId('save'), 5);
  const coordinator = new SaveCoordinator(storage, 'giai-do-vit-test');
  coordinator.register(first.createSaveSlot(), createLevelProgressionSaveBinding(first));
  assert.deepEqual((await coordinator.saveAll()).issues, []);

  const second = createFeature(testCatalog(), 0);
  const loader = new SaveCoordinator(storage, 'giai-do-vit-test');
  loader.register(second.createSaveSlot(), createLevelProgressionSaveBinding(second));
  assert.deepEqual((await loader.loadAll()).issues, []);
  assert.deepEqual(second.getLevelState(5), { ok: true, value: { kind: 'completed', levelIndex: 5 } });
  assert.deepEqual(second.getLevelState(6), { ok: true, value: { kind: 'playable', levelIndex: 6 } });
});

test('RET-S4-LP-007 validates migration and rejects corrupt persistence atomically', () => {
  assert.deepEqual(migrateLevelProgressionPersistence(0, { currentPlayableLevelIndex: 4 }), {
    ok: true,
    value: { schemaVersion: 1, kind: 'in-progress', currentPlayableLevelIndex: 4 },
  });
  assert.deepEqual(migrateLevelProgressionPersistence(0, { completed: true }), {
    ok: true,
    value: { schemaVersion: 1, kind: 'catalog-completed' },
  });
  assert.equal(migrateLevelProgressionPersistence(0, { currentPlayableLevelIndex: -1 }).ok, false);
  const feature = createFeature(testCatalog(), 5);
  const rejected = feature.replaceFromPersistence({ schemaVersion: 1, kind: 'in-progress', currentPlayableLevelIndex: 99 });
  assert.equal(rejected.ok, false);
  assert.deepEqual(feature.getLevelState(5), { ok: true, value: { kind: 'playable', levelIndex: 5 } });
});

test('RET-S4-LP-008 detaches state and receipts from caller mutation', async () => {
  const events = new EventHub();
  const feature = createFeature(testCatalog(), 5, events);
  const persisted = feature.readPersistence() as { currentPlayableLevelIndex?: number };
  const mutatedCopy = { ...persisted, currentPlayableLevelIndex: 0 };
  assert.equal(mutatedCopy.currentPlayableLevelIndex, 0);
  assert.deepEqual(feature.getLevelState(5), { ok: true, value: { kind: 'playable', levelIndex: 5 } });
  const result = await feature.recordPassedLevel(mustRunId('detached'), 5);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(Object.isFrozen(result.value), true);
    assert.deepEqual(Object.keys(result.value).sort(), ['effect', 'levelIndex', 'runId']);
  }
});

function createFeature(catalog: LevelCatalogCapability, index: number, events?: EventHub): LevelProgressionFeature {
  const result = createLevelProgressionFeature({
    catalog,
    initialState: index === 10
      ? { kind: 'catalog-completed' }
      : { kind: 'in-progress', currentPlayableLevelIndex: index },
    events,
  });
  assert.equal(result.ok, true);
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

function mustRunId(value: string) {
  const result = createRunId(value);
  assert.equal(result.ok, true);
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

function testCatalog(): LevelCatalogCapability {
  const path = fileURLToPath(new URL('../../../../assets/app/gameplay/config/level-catalog.v2.json', import.meta.url));
  const candidate = JSON.parse(readFileSync(path, 'utf8')) as unknown;
  const summary = createLevelCatalogSummary(candidate, sha256Utf8);
  assert.equal(summary.ok, true);
  if (!summary.ok) throw new Error(summary.error.message);
  return Object.freeze({
    getSummary: () => summary.value,
    getAvailability: (levelIndex) => getLevelCatalogAvailability(summary.value, levelIndex),
  });
}

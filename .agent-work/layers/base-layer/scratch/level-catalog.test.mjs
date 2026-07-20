import assert from 'node:assert/strict';
import test from 'node:test';
import { validationSummary as summary } from './validate-level-catalog.mjs';

test('source-aligned candidate catalog passes its closed-schema and semantic validator', () => {
  assert.equal(summary.valid, true);
  assert.equal(summary.configVersion, '2.0.0-gate0-candidate-source-aligned');
  assert.equal(summary.status, 'candidate-awaiting-gate0-approval');
  assert.equal(summary.runtimeApproved, false);
  assert.deepEqual(
    {
      levels: summary.levels,
      boards: summary.boards,
      sourceLayouts: summary.sourceLayouts,
      configuredPlates: summary.configuredPlates,
      configuredHoles: summary.configuredHoles,
      configuredTriples: summary.configuredTriples,
      expectedFirstClearSeconds: summary.expectedFirstClearSeconds,
      qualifiedPlayers: summary.qualifiedPlayers,
      seedsPerPlayer: summary.seedsPerPlayer,
      seededBoardChecks: summary.seededBoardChecks,
      seededTargetQueueChecks: summary.seededTargetQueueChecks,
      baseAudioCueCount: summary.baseAudioCueCount,
      semanticNegativeProbes: summary.semanticNegativeProbes,
    },
    {
      levels: 10,
      boards: 10,
      sourceLayouts: 8,
      configuredPlates: 132,
      configuredHoles: 498,
      configuredTriples: 166,
      expectedFirstClearSeconds: 1800,
      qualifiedPlayers: 5,
      seedsPerPlayer: 3,
      seededBoardChecks: 30,
      seededTargetQueueChecks: 30,
      baseAudioCueCount: 5,
      semanticNegativeProbes: 4,
    },
  );
  assert.match(summary.schema, /closed-shape rejection probes/);
  assert.match(summary.catalogCanonicalDigest, /^[a-f0-9]{64}$/);
});

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  createBaseRuntimeError,
  createCancelledRunError,
  createLevelIndex,
  createMulberry32Random,
  createRunId,
  createRunSeed,
  createScrewPuzzleCompletedRun,
  createScrewPuzzleRunInput,
  createScrewPuzzleRunOutputValidationContext,
  RUN_RANDOM_ALGORITHM,
  RUN_SEED_SOURCE,
  validateScrewPuzzleRunOutput,
  type BaseRunError,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type LevelIndex,
  type ScrewPuzzleBaseLayer,
} from '../../assets/app/contracts/base-run.ts';
import {
  CONFIGURED_FIRST_CLEAR_SECONDS,
  CONFIGURED_LEVEL_IDS,
  CONFIGURED_PALETTE_IDS,
  CONFIGURED_SOURCE_LAYOUT_IDS,
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  LEVEL_CATALOG,
  LEVEL_CATALOG_CANONICAL_DIGEST,
  LEVEL_CATALOG_CONFIG_VERSION,
  LEVEL_CATALOG_DIGEST_ALGORITHM,
  LEVEL_CATALOG_ID,
  LEVEL_CATALOG_RUNTIME_APPROVED,
  LEVEL_CATALOG_SCHEMA_VERSION,
  LEVEL_CATALOG_STATUS,
  LEVEL_DEFINITION_REVISION,
  type CanonicalLevelCatalogSummary,
  type LevelCatalogCapability,
  type LevelCatalogContractError,
} from '../../assets/app/contracts/level-catalog.ts';

import {
  LEVEL_PROGRESSION,
  validateGetLevelStateInput,
  validateLevelProgressionLevelState,
  validateRecordPassedLevelInput,
  validateRecordPassedLevelReceipt,
  type LevelProgressionCapability,
  type LevelProgressionCommandError,
  type LevelProgressionContractError,
  type LevelProgressionQueryError,
} from '../../assets/app/contracts/level-progression.ts';


const catalogSourceUrl = new URL(
  '../../docs/base-layer/config/level-catalog.proposed.json',
  import.meta.url,
);
const catalogSourceText = readFileSync(catalogSourceUrl, 'utf8');

test('NC-CATALOG-001 freezes exact v2/revision-3 identity and dense availability', () => {
  for (const valid of [0, 9, 10, 51, Number.MAX_SAFE_INTEGER]) {
    assert.equal(createLevelIndex(valid).ok, true);
  }
  for (const invalid of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Infinity, '1']) {
    assert.equal(createLevelIndex(invalid).ok, false);
  }

  const summary = approvedCatalogSummary();
  assert.equal(summary.schemaVersion, LEVEL_CATALOG_SCHEMA_VERSION);
  assert.equal(summary.catalogId, LEVEL_CATALOG_ID);
  assert.equal(summary.configVersion, LEVEL_CATALOG_CONFIG_VERSION);
  assert.equal(summary.status, LEVEL_CATALOG_STATUS);
  assert.equal(summary.runtimeApproved, LEVEL_CATALOG_RUNTIME_APPROVED);
  assert.equal(summary.catalogDigestAlgorithm, LEVEL_CATALOG_DIGEST_ALGORITHM);
  assert.equal(summary.catalogDigest, LEVEL_CATALOG_CANONICAL_DIGEST);
  assert.equal(summary.entries.length, 10);
  assert.deepEqual(
    summary.entries.map((entry) => entry.levelId),
    CONFIGURED_LEVEL_IDS,
  );
  assert.deepEqual(
    summary.entries.map((entry) => entry.sourceLayoutId),
    CONFIGURED_SOURCE_LAYOUT_IDS,
  );
  assert.deepEqual(
    summary.entries.map((entry) => entry.expectedFirstClearSeconds),
    CONFIGURED_FIRST_CLEAR_SECONDS,
  );
  assert.equal(summary.entries.every((entry) => entry.revision === 3), true);
  assert.equal(summary.entries[8].entryKind, 'explicit-repeat');
  assert.equal(summary.entries[8].reusesLevelId, 'level-03');
  assert.equal(summary.entries[9].reusesLevelId, 'level-04');
  assert.deepEqual(summary.sourceSummary, {
    uniqueAuthoredLayoutCount: 8,
    uniqueAuthoredPlateCount: 104,
    uniqueAuthoredHoleCount: 393,
    uniqueAuthoredTripleCount: 131,
  });
  assert.deepEqual(summary.configuredSummary, {
    explicitLevelCount: 10,
    boardCount: 10,
    configuredPlateCount: 132,
    configuredHoleCount: 498,
    configuredTripleCount: 166,
  });
  assert.equal(Object.isFrozen(summary), true);
  assert.equal(Object.isFrozen(summary.entries), true);
  assert.equal(summary.entries.every(Object.isFrozen), true);

  for (let value = 0; value < 10; value += 1) {
    const availability = getLevelCatalogAvailability(summary, levelIndex(value));
    assert.equal(availability.kind, 'available');
    if (availability.kind === 'available') {
      assert.equal(availability.entry.levelId, CONFIGURED_LEVEL_IDS[value]);
    }
  }
  for (const value of [10, 51]) {
    const scalar = levelIndex(value);
    assert.deepEqual(
      getLevelCatalogAvailability(summary, scalar),
      { kind: 'not-configured', levelIndex: scalar },
    );
  }

  const capability: LevelCatalogCapability = {
    getSummary: () => summary,
    getAvailability: (candidate) =>
      getLevelCatalogAvailability(summary, candidate),
  };
  assert.equal(LEVEL_CATALOG.debugName, 'giai-do-vit.level-catalog');
  assert.equal(capability.getAvailability(levelIndex(9)).kind, 'available');

  const serialized = JSON.stringify(summary);
  for (const forbidden of [
    '"definition"', '"geometry"', '"runtimePath"', '"registries"',
    '"tuningHypothesis"', '"profiles"', '"media"',
  ]) {
    assert.equal(serialized.includes(forbidden), false);
  }
});

test('NC-CATALOG-002 verifies the full catalog canonical digest semantics', () => {
  const source = catalogCandidate();
  const summary = mustValue(createLevelCatalogSummary(source, sha256Text));
  assert.equal(summary.catalogDigest, LEVEL_CATALOG_CANONICAL_DIGEST);

  const reformatted = JSON.parse(JSON.stringify(source, null, 2));
  assert.equal(createLevelCatalogSummary(reformatted, sha256Text).ok, true);

  const reordered = reverseObjectKeyOrder(source);
  assert.equal(createLevelCatalogSummary(reordered, sha256Text).ok, true);

  const semanticDrift = catalogCandidate();
  semanticDrift.levels[0].balance.expectedFirstClearSeconds = 76;
  assertCatalogError(
    createLevelCatalogSummary(semanticDrift, sha256Text),
    'level-config-integrity',
    'catalog-canonical-json',
  );

  const orderedDrift = catalogCandidate();
  [orderedDrift.levels[0], orderedDrift.levels[1]] =
    [orderedDrift.levels[1], orderedDrift.levels[0]];
  assertCatalogError(
    createLevelCatalogSummary(orderedDrift, sha256Text),
    'level-config-integrity',
    'catalog-canonical-json',
  );

  const extra = catalogCandidate();
  extra.generatedDefault = true;
  assertCatalogError(
    createLevelCatalogSummary(extra, sha256Text),
    'invalid-level-config',
    'catalog-shape',
  );

  const hidden = catalogCandidate();
  Object.defineProperty(hidden, 'fallback', { value: true, enumerable: false });
  assertCatalogError(
    createLevelCatalogSummary(hidden, sha256Text),
    'invalid-level-config',
    'catalog-shape',
  );

  const symbol = catalogCandidate();
  symbol[Symbol('runtime')] = true;
  assertCatalogError(
    createLevelCatalogSummary(symbol, sha256Text),
    'invalid-level-config',
    'catalog-shape',
  );
});

test('NC-RUN-001 accepts only exact detached frozen input scalars', () => {
  const source = { levelIndex: 0, randomSeed: 0xffff_ffff };
  const input = mustValue(createScrewPuzzleRunInput(source));
  source.levelIndex = 9;
  assert.deepEqual(input, { levelIndex: 0, randomSeed: 0xffff_ffff });
  assert.equal(Object.isFrozen(input), true);

  for (const invalid of [
    {}, { levelIndex: 0 }, { randomSeed: 0 },
    { levelIndex: -1, randomSeed: 0 },
    { levelIndex: 0.5, randomSeed: 0 },
    { levelIndex: 0, randomSeed: -1 },
    { levelIndex: 0, randomSeed: 0x1_0000_0000 },
    { levelIndex: 0, randomSeed: 0, reward: 50 },
  ]) {
    assert.equal(createScrewPuzzleRunInput(invalid).ok, false);
  }

  const hidden = { levelIndex: 0, randomSeed: 1 };
  Object.defineProperty(hidden, 'config', { value: {}, enumerable: false });
  assert.equal(createScrewPuzzleRunInput(hidden).ok, false);
  const symbol = { levelIndex: 0, randomSeed: 1 };
  symbol[Symbol('route')] = true;
  assert.equal(createScrewPuzzleRunInput(symbol).ok, false);
});

test('NC-RUN-002 exposes only the six exact Base error alternatives and direct success', async () => {
  const errorCodes: BaseRunError['code'][] = [
    'invalid-input',
    'level-not-found',
    'invalid-level-config',
    'level-config-integrity',
    'cancelled',
    'runtime-error',
  ];
  assert.deepEqual(errorCodes, [
    'invalid-input',
    'level-not-found',
    'invalid-level-config',
    'level-config-integrity',
    'cancelled',
    'runtime-error',
  ]);

  const context = approvedOutputContext();
  const output = mustValue(validateScrewPuzzleRunOutput(
    passedOutput(context),
    context,
  ));
  const layer: ScrewPuzzleBaseLayer = {
    async run() {
      return { ok: true, value: output };
    },
  };
  const completion = await layer.run(context.input);
  assert.equal(completion.ok, true);
  if (completion.ok) {
    assert.deepEqual(Reflect.ownKeys(completion.value), [
      'outcome', 'resolvedLevel', 'board', 'byColor', 'destination', 'settlement',
    ]);
    assert.equal('outputValidationContext' in completion.value, false);
    assert.equal('output' in completion.value, false);
  }

  const failedLayer: ScrewPuzzleBaseLayer = {
    async run() {
      return {
        ok: false,
        error: createBaseRuntimeError('mock', 'Mock Base failure.'),
      };
    },
  };
  const failure = await failedLayer.run(context.input);
  assert.equal(failure.ok, false);
  if (!failure.ok) assert.equal(failure.error.code, 'runtime-error');
});

test('NC-RUN-003 pins the one deterministic project-normalized random stream', () => {
  assert.equal(
    RUN_RANDOM_ALGORITHM,
    'mulberry32-v1-project-normalization',
  );
  assert.equal(RUN_SEED_SOURCE.debugName, 'giai-do-vit.run-seed-source');
  assert.equal(createRunSeed(0).ok, true);
  assert.equal(createRunSeed(0xffff_ffff).ok, true);
  assert.equal(createRunSeed(-1).ok, false);

  const left = mustValue(createMulberry32Random(0x1234_5678));
  const right = mustValue(createMulberry32Random(0x1234_5678));
  const different = mustValue(createMulberry32Random(0x1234_5679));
  const leftDraws = Array.from({ length: 8 }, () => left.nextUint32());
  const rightDraws = Array.from({ length: 8 }, () => right.nextUint32());
  const differentDraws = Array.from({ length: 8 }, () => different.nextUint32());
  assert.deepEqual(leftDraws, [
    455919406, 4042750857, 4036713555, 1004527575,
    3885174651, 3342903291, 1200158424, 1464636653,
  ]);
  assert.deepEqual(leftDraws, rightDraws);
  assert.notDeepEqual(leftDraws, differentDraws);
  assert.equal(left.draws, 8);
  assert.equal(Object.isFrozen(left), true);
});

test('NC-RUN-004 binds output proof to exact catalog/input/start inventory', () => {
  const summary = approvedCatalogSummary();
  const input = approvedInput();
  const context = mustValue(createScrewPuzzleRunOutputValidationContext(
    summary,
    input,
    { colorInventory: uniformColorInventory() },
  ));
  assert.equal(context.input, input);
  assert.equal(context.resolvedLevel.levelId, 'level-01');
  assert.equal(context.resolvedLevel.levelRevision, LEVEL_DEFINITION_REVISION);
  assert.equal(context.resolvedLevel.expectedPlateCount, 4);
  assert.equal(context.resolvedLevel.expectedHoleCount, 15);
  assert.equal(context.startFacts.totalScrewCount, 15);
  assert.deepEqual(
    context.startFacts.colorInventory.map((row) => row.paletteId),
    CONFIGURED_PALETTE_IDS,
  );
  assert.equal(Object.isFrozen(context), true);
  assert.equal(Object.isFrozen(context.resolvedLevel), true);
  assert.equal(Object.isFrozen(context.startFacts.colorInventory), true);

  const differentSeedInput = mustValue(createScrewPuzzleRunInput({
    levelIndex: 0,
    randomSeed: 0x1234_5678,
  }));
  assertContextError(createScrewPuzzleRunOutputValidationContext(
    summary,
    differentSeedInput,
    { colorInventory: uniformColorInventory() },
  ), 'output-context-seed-inventory');

  const summaryClone = JSON.parse(JSON.stringify(summary));
  assertContextError(createScrewPuzzleRunOutputValidationContext(
    summaryClone,
    input,
    { colorInventory: uniformColorInventory() },
  ), 'catalog-verification');
  assertContextError(createScrewPuzzleRunOutputValidationContext(
    summary,
    { ...input },
    { colorInventory: uniformColorInventory() },
  ), 'run-input-verification');

  const missingInput = mustValue(createScrewPuzzleRunInput({
    levelIndex: 10,
    randomSeed: 7,
  }));
  const missing = createScrewPuzzleRunOutputValidationContext(
    summary,
    missingInput,
    { colorInventory: uniformColorInventory() },
  );
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.equal(missing.error.code, 'level-not-found');

  const invented = uniformColorInventory();
  invented[4].paletteId = 'invented';
  assertContextError(createScrewPuzzleRunOutputValidationContext(
    summary,
    input,
    { colorInventory: invented },
  ), 'output-context-color-inventory');
});

test('NC-RUN-005 validates exact six-group pass facts and frozen-start conservation', () => {
  const context = approvedOutputContext();
  const mutableSource = passedOutput(context);
  const result = validateScrewPuzzleRunOutput(mutableSource, context);
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail(result.error.message);
  assert.deepEqual(Reflect.ownKeys(result.value), [
    'outcome', 'resolvedLevel', 'board', 'byColor', 'destination', 'settlement',
  ]);
  assert.deepEqual(result.value.outcome, {
    kind: 'passed',
    reason: 'board-cleared',
  });
  assert.equal(result.value.byColor.length, 5);
  assert.equal(result.value.board.totalPlateCount, 4);
  assert.equal(result.value.board.totalScrewCount, 15);
  assert.equal(result.value.destination.completedTargetBoxCount, 5);
  assertDeepFrozen(result.value);

  mutableSource.board.matchedScrewCount = 0;
  mutableSource.byColor[0].matchedScrewCount = 0;
  mutableSource.resolvedLevel.levelId = 'level-10';
  assert.equal(result.value.board.matchedScrewCount, 15);
  assert.equal(result.value.byColor[0].matchedScrewCount, 3);
  assert.equal(result.value.resolvedLevel.levelId, 'level-01');

  const forged = passedOutput(context);
  forged.board.totalScrewCount = 30;
  forged.board.removedScrewCount = 30;
  forged.board.matchedScrewCount = 30;
  forged.byColor = forged.byColor.map((row) => ({
    ...row,
    totalScrewCount: 6,
    matchedScrewCount: 6,
  }));
  forged.destination.targetBoxCommittedScrewCount = 30;
  forged.destination.completedTargetBoxCount = 10;
  assertOutputInvariant(forged, 'board-accounting', context);

  const identityDrift = passedOutput(context);
  identityDrift.resolvedLevel = {
    ...identityDrift.resolvedLevel,
    runtimeApproved: true,
  };
  assertOutputInvariant(identityDrift, 'resolved-level-identity', context);
});

test('NC-RUN-006 keeps the five-key envelope metadata-only and seed-bound', () => {
  const context = approvedOutputContext(0x1234_5678);
  const output = passedOutput(context);
  const envelope = mustValue(createScrewPuzzleCompletedRun({
    runId: 'run-001',
    input: { ...context.input },
    output,
    startedAtMs: 100,
    endedAtMs: 200,
  }, context));
  assert.deepEqual(Reflect.ownKeys(envelope), [
    'runId', 'input', 'output', 'startedAtMs', 'endedAtMs',
  ]);
  assert.equal(Object.isFrozen(envelope), true);
  assert.equal(envelope.input.randomSeed, 0x1234_5678);
  assert.equal('reward' in envelope, false);
  assert.equal('progression' in envelope, false);
  assert.equal('outputValidationContext' in envelope, false);

  const seedDrift = createScrewPuzzleCompletedRun({
    ...envelope,
    input: { levelIndex: 0, randomSeed: 0x1234_5679 },
  }, context);
  assert.equal(seedDrift.ok, false);
  if (!seedDrift.ok) {
    assert.equal(seedDrift.error.invariant, 'input-context-identity');
  }

  assert.equal(createScrewPuzzleCompletedRun({
    ...envelope,
    reward: 50,
  }, context).ok, false);
  assert.equal(createScrewPuzzleCompletedRun({
    ...envelope,
    endedAtMs: 99,
  }, context).ok, false);

  const cancellation = mustValue(createCancelledRunError(context));
  assert.deepEqual(cancellation, {
    code: 'cancelled',
    reason: 'confirmed-exit',
    levelIndex: 0,
    levelId: 'level-01',
    cleanup: 'settled-idempotent',
    message: 'Run cancelled after idempotent Base cleanup; no normal output exists.',
  });
  assert.equal('output' in cancellation, false);
  const cancellationAsOutput = validateScrewPuzzleRunOutput(
    cancellation,
    context,
  );
  assert.equal(cancellationAsOutput.ok, false);
  const cancellationEnvelope = createScrewPuzzleCompletedRun({
    ...envelope,
    output: cancellation,
  }, context);
  assert.equal(cancellationEnvelope.ok, false);
  if (!cancellationEnvelope.ok) {
    assert.equal(cancellationEnvelope.error.invariant, 'output');
  }
});

test('NC-RUN-007 accepts only settled-full five-slot temporary-tray failure', () => {
  const context = approvedOutputContext();
  const failure = validateScrewPuzzleRunOutput(failedOutput(context), context);
  assert.equal(failure.ok, true);
  if (!failure.ok) assert.fail(failure.error.message);
  assert.deepEqual(failure.value.outcome, {
    kind: 'failed',
    reason: 'temporary-tray-settled-full',
  });
  assert.equal(failure.value.board.temporaryTrayScrewCount, 5);
  assert.equal(failure.value.board.remainingScrewCount > 0, true);
  assert.equal(failure.value.destination.temporaryTrayCommittedScrewCount, 5);

  const four = failedOutput(context);
  four.board.removedScrewCount = 7;
  four.board.temporaryTrayScrewCount = 4;
  four.board.remainingScrewCount = 8;
  four.byColor[1] = {
    ...four.byColor[1],
    temporaryTrayScrewCount: 1,
    remainingScrewCount: 2,
  };
  four.destination.temporaryTrayCommittedScrewCount = 4;
  assertOutputInvariant(four, 'failed-terminal', context);
});

test('NC-RUN-008 requires every terminal settlement counter to be zero', () => {
  const context = approvedOutputContext();
  const output = failedOutput(context);
  assert.equal(validateScrewPuzzleRunOutput(output, context).ok, true);
  assert.deepEqual(output.settlement, {
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeReplacementCount: 0,
    activeDrainCount: 0,
    pendingTerminalTransactionCount: 0,
  });

  const unsettled = failedOutput(context);
  unsettled.settlement.activeReplacementCount = 1;
  assertOutputInvariant(unsettled, 'terminal-settlement', context);

  const hidden = failedOutput(context);
  Object.defineProperty(hidden.settlement, 'pendingAnimationCount', {
    value: 0,
    enumerable: false,
  });
  assertOutputInvariant(hidden, 'terminal-settlement', context);
});

test('NC-RUN-009 enforces completed-box, queue-replacement and active-color invariants', () => {
  const context = approvedOutputContext();

  const completedBoxDrift = failedOutput(context);
  completedBoxDrift.destination.completedTargetBoxCount = 0;
  completedBoxDrift.destination.remainingTargetColorQueueCount = 2;
  assertOutputInvariant(
    completedBoxDrift,
    'destination-completed-box-accounting',
    context,
  );

  const replacementDrift = failedOutput(context);
  replacementDrift.destination.remainingTargetColorQueueCount = 2;
  assertOutputInvariant(
    replacementDrift,
    'destination-queue-replacement-accounting',
    context,
  );

  assertOutputInvariant(
    fourPartialColorFailure(context),
    'destination-active-color-capacity',
    context,
  );
});

test('NC-RUN-010 removes stale phase/rack APIs without downstream leakage', async () => {
  const runModule = await import('../../assets/app/contracts/base-run.ts');
  const catalogModule = await import('../../assets/app/contracts/level-catalog.ts');
  for (const forbiddenExport of [
    'createPaletteId',
    'createScrewPuzzleBaseRunCompletion',
    'LEVEL_DEFINITION_DIGEST_ALGORITHM',
  ]) {
    assert.equal(forbiddenExport in runModule, false);
    assert.equal(forbiddenExport in catalogModule, false);
  }

  const context = approvedOutputContext();
  for (const [field, value] of [
    ['reward', 50],
    ['progression', { next: 1 }],
    ['save', { required: true }],
    ['route', 'map'],
    ['trace', { draws: 1 }],
    ['runtimeApprovalClaim', true],
  ] as const) {
    const foreign = passedOutput(context);
    foreign[field] = value;
    assertOutputInvariant(foreign, 'output-shape', context);
  }
  for (const [field, value] of [
    ['geometry', { plates: [] }],
    ['levelDefinition', { id: 'forbidden' }],
  ] as const) {
    const foreign = passedOutput(context);
    foreign.resolvedLevel[field] = value;
    assertOutputInvariant(foreign, 'resolved-level-identity', context);
  }

  const runSource = readFileSync(
    new URL('../../assets/app/contracts/base-run.ts', import.meta.url),
    'utf8',
  );
  const catalogSource = readFileSync(
    new URL('../../assets/app/contracts/level-catalog.ts', import.meta.url),
    'utf8',
  );
  for (const stale of [
    'phaseCount', 'completedPhaseCount', 'rackCommittedScrewCount',
    'byPalette', 'all-phases-cleared', 'rack-full',
    'createScrewPuzzleBaseRunCompletion',
  ]) {
    assert.equal(runSource.includes(stale), false);
  }
  for (const stale of [
    '1.0.1-gate0-approved', 'sha256-exact-packaged-bytes-v1',
    'LEVEL_DEFINITION_DIGEST_ALGORITHM',
  ]) {
    assert.equal(catalogSource.includes(stale), false);
  }

});

test('NC-PROG-FIN-001 validates exact locked, playable, and completed states', () => {
  const catalog = approvedCatalogCapability();
  const cases = [
    { kind: 'completed', levelIndex: 0 },
    { kind: 'playable', levelIndex: 5 },
    { kind: 'locked', levelIndex: 6 },
  ] as const;

  for (const candidate of cases) {
    const state = mustValue(validateLevelProgressionLevelState(candidate, catalog));
    assert.deepEqual(Reflect.ownKeys(state), ['kind', 'levelIndex']);
    assert.deepEqual(state, candidate);
    assert.notEqual(state, candidate);
    assert.equal(Object.isFrozen(state), true);
  }
});

test('NC-PROG-FIN-002 enforces exact catalog boundaries and typed query errors', () => {
  const catalog = approvedCatalogCapability();
  for (let value = 0; value < 10; value += 1) {
    assert.equal(mustValue(validateGetLevelStateInput(value, catalog)), value);
  }

  for (const value of [10, 51, Number.MAX_SAFE_INTEGER]) {
    const result = validateGetLevelStateInput(value, catalog);
    assertProgressionQueryError(result, 'level-not-configured');
    if (!result.ok && result.error.code === 'level-not-configured') {
      assert.equal(result.error.levelIndex, value);
      assert.equal(Object.isFrozen(result.error), true);
    }
  }

  for (const value of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN, Infinity, '1']) {
    const result = validateGetLevelStateInput(value, catalog);
    assertProgressionQueryError(result, 'invalid-level-progression-query');
    if (!result.ok && result.error.code === 'invalid-level-progression-query') {
      assert.equal(result.error.field, 'levelIndex');
    }
  }

  const summary = approvedCatalogSummary();
  const throwing = Object.freeze({
    getSummary: () => summary,
    getAvailability() {
      throw new Error('provider unavailable');
    },
  }) as LevelCatalogCapability;
  assertProgressionContractError(
    validateGetLevelStateInput(0, throwing),
    'catalog-availability',
  );

  const malformed = Object.freeze({
    getSummary: () => summary,
    getAvailability: () => ({ kind: 'available', entry: { levelIndex: 0 } }),
  }) as unknown as LevelCatalogCapability;
  assertProgressionContractError(
    validateGetLevelStateInput(0, malformed),
    'catalog-availability',
  );

  const mismatched = Object.freeze({
    getSummary: () => summary,
    getAvailability: (candidate: LevelIndex) => ({
      kind: 'not-configured',
      levelIndex: candidate,
    }),
  }) as LevelCatalogCapability;
  assertProgressionContractError(
    validateGetLevelStateInput(0, mismatched),
    'catalog-availability',
  );
});

test('NC-PROG-FIN-003 validates pass arguments and rejects a locked level', async () => {
  const catalog = approvedCatalogCapability();
  const valid = mustValue(validateRecordPassedLevelInput('run-006', 6, catalog));
  assert.deepEqual(valid, { runId: 'run-006', levelIndex: 6 });
  assert.equal(Object.isFrozen(valid), true);

  for (const runIdValue of ['', '   ', 42, null]) {
    const result = validateRecordPassedLevelInput(runIdValue, 6, catalog);
    assertProgressionCommandError(result, 'invalid-record-passed-level-command');
    if (!result.ok && result.error.code === 'invalid-record-passed-level-command') {
      assert.equal(result.error.field, 'runId');
    }
  }
  for (const levelIndexValue of [-1, 1.5, Infinity, '6']) {
    const result = validateRecordPassedLevelInput('run-006', levelIndexValue, catalog);
    assertProgressionCommandError(result, 'invalid-record-passed-level-command');
    if (!result.ok && result.error.code === 'invalid-record-passed-level-command') {
      assert.equal(result.error.field, 'levelIndex');
    }
  }
  assertProgressionCommandError(
    validateRecordPassedLevelInput('run-010', 10, catalog),
    'level-not-configured',
  );

  const capability: LevelProgressionCapability = Object.freeze({
    getLevelState(levelIndexValue) {
      const input = validateGetLevelStateInput(levelIndexValue, catalog);
      if (!input.ok) return input;
      return validateLevelProgressionLevelState({
        kind: 'locked',
        levelIndex: input.value,
      }, catalog);
    },
    async recordPassedLevel(runIdValue, levelIndexValue) {
      const input = validateRecordPassedLevelInput(
        runIdValue,
        levelIndexValue,
        catalog,
      );
      if (!input.ok) return input;
      return {
        ok: false,
        error: Object.freeze({
          code: 'level-locked',
          levelIndex: input.value.levelIndex,
          message: `Level ${input.value.levelIndex} is locked.`,
        }),
      };
    },
  });
  const locked = await capability.recordPassedLevel(
    mustValue(createRunId('run-locked')),
    levelIndex(6),
  );
  assertProgressionCommandError(locked, 'level-locked');
  assert.equal(Object.isFrozen(locked.ok ? undefined : locked.error), true);
});

test('NC-PROG-FIN-004 validates advanced, catalog-completed, and replay receipts', () => {
  const catalog = approvedCatalogCapability();
  for (const candidate of [
    { effect: 'advanced', runId: 'run-a0', levelIndex: 0 },
    { effect: 'advanced', runId: 'run-a8', levelIndex: 8 },
    { effect: 'catalog-completed', runId: 'run-c9', levelIndex: 9 },
    { effect: 'replay', runId: 'run-r0', levelIndex: 0 },
    { effect: 'replay', runId: 'run-r9', levelIndex: 9 },
  ] as const) {
    const receipt = mustValue(validateRecordPassedLevelReceipt(candidate, catalog));
    assert.deepEqual(receipt, candidate);
    assert.deepEqual(Reflect.ownKeys(receipt), ['effect', 'runId', 'levelIndex']);
    assert.equal(Object.isFrozen(receipt), true);
    assert.equal('nextLevelIndex' in receipt, false);
  }

  for (const candidate of [
    { effect: 'advanced', runId: 'run-a9', levelIndex: 9 },
    { effect: 'catalog-completed', runId: 'run-c8', levelIndex: 8 },
  ] as const) {
    assertProgressionContractError(
      validateRecordPassedLevelReceipt(candidate, catalog),
      'record-passed-level-receipt',
    );
  }
  assertProgressionCommandError(
    validateRecordPassedLevelReceipt({
      effect: 'replay', runId: 'run-r10', levelIndex: 10,
    }, catalog),
    'level-not-configured',
  );
});

test('NC-PROG-FIN-005 rejects extras and returns detached frozen exact shapes', () => {
  const catalog = approvedCatalogCapability();
  const mutableState: Record<PropertyKey, unknown> = {
    kind: 'playable', levelIndex: 5,
  };
  const state = mustValue(validateLevelProgressionLevelState(mutableState, catalog));
  mutableState.kind = 'locked';
  assert.deepEqual(state, { kind: 'playable', levelIndex: 5 });
  assert.equal(Object.isFrozen(state), true);

  const mutableReceipt: Record<PropertyKey, unknown> = {
    effect: 'replay', runId: 'run-detached', levelIndex: 0,
  };
  const receipt = mustValue(validateRecordPassedLevelReceipt(mutableReceipt, catalog));
  mutableReceipt.effect = 'advanced';
  assert.deepEqual(receipt, {
    effect: 'replay', runId: 'run-detached', levelIndex: 0,
  });
  assert.equal(Object.isFrozen(receipt), true);

  const stateExtras: Record<PropertyKey, unknown>[] = [
    { kind: 'locked', levelIndex: 6, extra: true },
  ];
  const hiddenState: Record<PropertyKey, unknown> = {
    kind: 'locked', levelIndex: 6,
  };
  Object.defineProperty(hiddenState, 'hidden', { value: true, enumerable: false });
  stateExtras.push(hiddenState);
  const symbolState: Record<PropertyKey, unknown> = {
    kind: 'locked', levelIndex: 6,
  };
  symbolState[Symbol('extra')] = true;
  stateExtras.push(symbolState);

  const receiptExtras: Record<PropertyKey, unknown>[] = [
    { effect: 'replay', runId: 'run-extra', levelIndex: 0, extra: true },
  ];
  const hiddenReceipt: Record<PropertyKey, unknown> = {
    effect: 'replay', runId: 'run-extra', levelIndex: 0,
  };
  Object.defineProperty(hiddenReceipt, 'hidden', { value: true, enumerable: false });
  receiptExtras.push(hiddenReceipt);
  const symbolReceipt: Record<PropertyKey, unknown> = {
    effect: 'replay', runId: 'run-extra', levelIndex: 0,
  };
  symbolReceipt[Symbol('extra')] = true;
  receiptExtras.push(symbolReceipt);

  for (const candidate of stateExtras) {
    assertProgressionContractError(
      validateLevelProgressionLevelState(candidate, catalog),
      'level-state',
    );
  }
  for (const candidate of receiptExtras) {
    assertProgressionContractError(
      validateRecordPassedLevelReceipt(candidate, catalog),
      'record-passed-level-receipt',
    );
  }
});

test('NC-PROG-FIN-006 exposes exactly the two-method capability without deferred policy', async () => {
  const catalog = approvedCatalogCapability();
  const capability: LevelProgressionCapability = Object.freeze({
    getLevelState(levelIndexValue) {
      const input = validateGetLevelStateInput(levelIndexValue, catalog);
      if (!input.ok) return input;
      return validateLevelProgressionLevelState({
        kind: 'completed', levelIndex: input.value,
      }, catalog);
    },
    async recordPassedLevel(runIdValue, levelIndexValue) {
      const input = validateRecordPassedLevelInput(
        runIdValue,
        levelIndexValue,
        catalog,
      );
      if (!input.ok) return input;
      return validateRecordPassedLevelReceipt({
        effect: 'replay',
        runId: input.value.runId,
        levelIndex: input.value.levelIndex,
      }, catalog);
    },
  });
  assert.deepEqual(Reflect.ownKeys(capability), [
    'getLevelState', 'recordPassedLevel',
  ]);
  assert.equal(Object.isFrozen(capability), true);
  assert.equal(LEVEL_PROGRESSION.debugName, 'giai-do-vit.level-progression');

  const progressionModule = await import('../../assets/app/contracts/level-progression.ts');
  assert.deepEqual(Object.keys(progressionModule).sort(), [
    'LEVEL_PROGRESSION',
    'validateGetLevelStateInput',
    'validateLevelProgressionLevelState',
    'validateRecordPassedLevelInput',
    'validateRecordPassedLevelReceipt',
  ]);

  const progressionSource = readFileSync(
    new URL('../../assets/app/contracts/level-progression.ts', import.meta.url),
    'utf8',
  );
  for (const forbidden of [
    'createLevelProgressionRequest',
    'createCatalogBackedLevelProgressionCapability',
    'highestPlayableUnlockedLevelIndex',
    'highestUnlockedLevelIndex',
    'progressionCursor',
    'nextLevelIndex',
    'idempotency',
    'SaveCoordinator',
    'SAVE_SLOT',
    'migration',
    'C_Screw',
    'reward',
    'FIRST_CLEAR_HANDOFF',
  ]) {
    assert.equal(progressionSource.includes(forbidden), false);
  }
});

interface MutableCatalogCandidate extends Record<PropertyKey, unknown> {
  levels: Array<{
    balance: { expectedFirstClearSeconds: number };
  }>;
}

interface MutableInventoryRow {
  paletteId: string;
  totalScrewCount: number;
}

interface MutableColorRow extends MutableInventoryRow {
  matchedScrewCount: number;
  temporaryTrayScrewCount: number;
  remainingScrewCount: number;
}

interface MutableRunOutputFixture extends Record<string, unknown> {
  outcome: { kind: string; reason: string };
  resolvedLevel: Record<PropertyKey, unknown>;
  board: {
    totalPlateCount: number;
    totalScrewCount: number;
    removedScrewCount: number;
    matchedScrewCount: number;
    temporaryTrayScrewCount: number;
    remainingScrewCount: number;
  };
  byColor: MutableColorRow[];
  destination: {
    completedTargetBoxCount: number;
    targetBoxCommittedScrewCount: number;
    temporaryTrayCommittedScrewCount: number;
    remainingTargetColorQueueCount: number;
  };
  settlement: MutableSettlementFixture;
}

interface MutableSettlementFixture extends Record<string, number> {
  outstandingReservationCount: number;
  activeTransferCount: number;
  activeReplacementCount: number;
  activeDrainCount: number;
  pendingTerminalTransactionCount: number;
}

function catalogCandidate(): MutableCatalogCandidate {
  return JSON.parse(catalogSourceText) as MutableCatalogCandidate;
}

function approvedCatalogSummary(): CanonicalLevelCatalogSummary {
  return mustValue(createLevelCatalogSummary(catalogCandidate(), sha256Text));
}

function approvedCatalogCapability(
  availabilityCalls: number[] = [],
): LevelCatalogCapability {
  const summary = approvedCatalogSummary();
  return Object.freeze({
    getSummary: () => summary,
    getAvailability(levelIndexValue) {
      availabilityCalls.push(levelIndexValue);
      return getLevelCatalogAvailability(summary, levelIndexValue);
    },
  });
}

function approvedInput(seed = 18) {
  return mustValue(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: seed }));
}

function uniformColorInventory(): MutableInventoryRow[] {
  return CONFIGURED_PALETTE_IDS.map((paletteId) => ({
    paletteId,
    totalScrewCount: 3,
  }));
}

function seededColorInventory(seed: number): MutableInventoryRow[] {
  const totals = new Map<string, number>();
  for (const paletteId of CONFIGURED_PALETTE_IDS) totals.set(paletteId, 0);
  const stream = mustValue(createMulberry32Random(seed));
  for (let tripleIndex = 0; tripleIndex < 5; tripleIndex += 1) {
    const paletteId = CONFIGURED_PALETTE_IDS[
      Math.floor(stream.nextFloat() * CONFIGURED_PALETTE_IDS.length)
    ];
    totals.set(paletteId, (totals.get(paletteId) ?? 0) + 3);
  }
  return CONFIGURED_PALETTE_IDS.map((paletteId) => ({
    paletteId,
    totalScrewCount: totals.get(paletteId),
  }));
}

function approvedOutputContext(
  seed = 18,
): CanonicalScrewPuzzleRunOutputValidationContext {
  return mustValue(createScrewPuzzleRunOutputValidationContext(
    approvedCatalogSummary(),
    approvedInput(seed),
    { colorInventory: seededColorInventory(seed) },
  ));
}

function passedOutput(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): MutableRunOutputFixture {
  return {
    outcome: { kind: 'passed', reason: 'board-cleared' },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: 4,
      totalScrewCount: 15,
      removedScrewCount: 15,
      matchedScrewCount: 15,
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
      completedTargetBoxCount: 5,
      targetBoxCommittedScrewCount: 15,
      temporaryTrayCommittedScrewCount: 0,
      remainingTargetColorQueueCount: 0,
    },
    settlement: zeroSettlement(),
  };
}

function failedOutput(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): MutableRunOutputFixture {
  return {
    outcome: { kind: 'failed', reason: 'temporary-tray-settled-full' },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: 4,
      totalScrewCount: 15,
      removedScrewCount: 8,
      matchedScrewCount: 3,
      temporaryTrayScrewCount: 5,
      remainingScrewCount: 7,
    },
    byColor: [
      { paletteId: 'yellow', totalScrewCount: 3, matchedScrewCount: 3, temporaryTrayScrewCount: 0, remainingScrewCount: 0 },
      { paletteId: 'green', totalScrewCount: 3, matchedScrewCount: 0, temporaryTrayScrewCount: 2, remainingScrewCount: 1 },
      { paletteId: 'pink', totalScrewCount: 3, matchedScrewCount: 0, temporaryTrayScrewCount: 2, remainingScrewCount: 1 },
      { paletteId: 'orange', totalScrewCount: 3, matchedScrewCount: 0, temporaryTrayScrewCount: 1, remainingScrewCount: 2 },
      { paletteId: 'brown', totalScrewCount: 3, matchedScrewCount: 0, temporaryTrayScrewCount: 0, remainingScrewCount: 3 },
    ],
    destination: {
      completedTargetBoxCount: 1,
      targetBoxCommittedScrewCount: 3,
      temporaryTrayCommittedScrewCount: 5,
      remainingTargetColorQueueCount: 1,
    },
    settlement: zeroSettlement(),
  };
}

function fourPartialColorFailure(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): MutableRunOutputFixture {
  return {
    outcome: { kind: 'failed', reason: 'temporary-tray-settled-full' },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: 4,
      totalScrewCount: 15,
      removedScrewCount: 9,
      matchedScrewCount: 4,
      temporaryTrayScrewCount: 5,
      remainingScrewCount: 6,
    },
    byColor: [
      { paletteId: 'yellow', totalScrewCount: 3, matchedScrewCount: 1, temporaryTrayScrewCount: 1, remainingScrewCount: 1 },
      { paletteId: 'green', totalScrewCount: 3, matchedScrewCount: 1, temporaryTrayScrewCount: 1, remainingScrewCount: 1 },
      { paletteId: 'pink', totalScrewCount: 3, matchedScrewCount: 1, temporaryTrayScrewCount: 1, remainingScrewCount: 1 },
      { paletteId: 'orange', totalScrewCount: 3, matchedScrewCount: 1, temporaryTrayScrewCount: 1, remainingScrewCount: 1 },
      { paletteId: 'brown', totalScrewCount: 3, matchedScrewCount: 0, temporaryTrayScrewCount: 1, remainingScrewCount: 2 },
    ],
    destination: {
      completedTargetBoxCount: 0,
      targetBoxCommittedScrewCount: 4,
      temporaryTrayCommittedScrewCount: 5,
      remainingTargetColorQueueCount: 2,
    },
    settlement: zeroSettlement(),
  };
}

function zeroSettlement(): MutableSettlementFixture {
  return {
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeReplacementCount: 0,
    activeDrainCount: 0,
    pendingTerminalTransactionCount: 0,
  };
}

function assertCatalogError<T>(
  result: { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: LevelCatalogContractError },
  code: LevelCatalogContractError['code'],
  detail: string,
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected catalog failure.');
  assert.equal(result.error.code, code);
  if (result.error.code === 'invalid-level-config') {
    assert.equal(result.error.invariant, detail);
  } else {
    assert.equal(result.error.reference, detail);
  }
}

function assertContextError<T>(
  result: { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: BaseRunError },
  invariant: string,
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected context failure.');
  assert.equal('invariant' in result.error && result.error.invariant, invariant);
}

function assertOutputInvariant(
  value: unknown,
  invariant: string,
  context = approvedOutputContext(),
): void {
  const result = validateScrewPuzzleRunOutput(value, context);
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected output invariant failure.');
  assert.equal(result.error.code, 'runtime-error');
  if (result.error.code === 'runtime-error') {
    assert.equal(result.error.invariant, invariant);
  }
}

function assertDeepFrozen(value: unknown): void {
  if (typeof value !== 'object' || value === null) return;
  assert.equal(Object.isFrozen(value), true);
  for (const key of Reflect.ownKeys(value)) {
    assertDeepFrozen((value as Record<PropertyKey, unknown>)[key]);
  }
}

function reverseObjectKeyOrder(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(reverseObjectKeyOrder);
  if (!isObjectRecord(value)) return value;
  return Object.fromEntries(
    Object.entries(value).reverse().map(([key, child]) => [
      key,
      reverseObjectKeyOrder(child),
    ]),
  );
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function levelIndex(value: number): LevelIndex {
  return mustValue(createLevelIndex(value));
}

function assertProgressionQueryError<T>(
  result: { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: LevelProgressionQueryError },
  code: LevelProgressionQueryError['code'],
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected a level progression query failure.');
  assert.equal(result.error.code, code);
}

function assertProgressionCommandError<T>(
  result: { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: LevelProgressionCommandError },
  code: LevelProgressionCommandError['code'],
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected a level progression command failure.');
  assert.equal(result.error.code, code);
}

function assertProgressionContractError<T>(
  result: { readonly ok: true; readonly value: T }
    | {
      readonly ok: false;
      readonly error: LevelProgressionQueryError | LevelProgressionCommandError;
    },
  invariant: LevelProgressionContractError['invariant'],
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected a level progression contract failure.');
  assert.equal(result.error.code, 'level-progression-contract-error');
  if (result.error.code === 'level-progression-contract-error') {
    assert.equal(result.error.invariant, invariant);
  }
}

function sha256Text(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

function mustValue<T, E>(
  result: { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: E },
): T {
  if (!result.ok) {
    assert.fail('Expected success, received ' + JSON.stringify(result.error) + '.');
  }
  return result.value;
}

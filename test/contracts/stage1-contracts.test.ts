import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';

import {
  createLevelIndex,
  createMulberry32Random,
  createPaletteId,
  createRunId,
  createRunSeed,
  createScrewPuzzleBaseRunCompletion,
  createScrewPuzzleCompletedRun,
  createScrewPuzzleRunInput,
  createScrewPuzzleRunOutputValidationContext,
  RUN_RANDOM_ALGORITHM,
  RUN_SEED_SOURCE,
  validateScrewPuzzleRunOutput,
  type BaseRunError,
  type LevelIndex,
  type RunId,
  type ScrewPuzzleBaseRunError,
  type ScrewPuzzleBaseLayer,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type RunOutputValidationContextContractError,
} from '../../assets/app/contracts/base-run.ts';
import {
  CONFIGURED_LEVEL_IDS,
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  LEVEL_CATALOG,
  LEVEL_CATALOG_CONFIG_VERSION,
  LEVEL_CATALOG_DIGEST_ALGORITHM,
  LEVEL_CATALOG_ID,
  LEVEL_DEFINITION_DIGEST_ALGORITHM,
  LEVEL_DEFINITION_REVISION,
  type LevelCatalogCapability,
  type LevelCatalogContractError,
  type CanonicalLevelCatalogSummary,
} from '../../assets/app/contracts/level-catalog.ts';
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

const levelDefinitionBytes = CONFIGURED_LEVEL_IDS.map((levelId, levelIndex) =>
  Buffer.from(`{"levelId":"${levelId}","levelIndex":${levelIndex}}`, 'utf8'));
const manifestBytes = Buffer.from(JSON.stringify(manifestPayload()), 'utf8');
const catalogDigest = sha256(manifestBytes);

test('NC-CATALOG-001 owns scalar LevelIndex and exact frozen ten-entry availability', () => {
  for (const valid of [0, 9, 10, 51, Number.MAX_SAFE_INTEGER]) {
    assert.equal(createLevelIndex(valid).ok, true);
  }
  for (const invalid of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Infinity, '1']) {
    assert.equal(createLevelIndex(invalid).ok, false);
  }

  const summary = approvedCatalogSummary();
  assert.equal(summary.catalogId, LEVEL_CATALOG_ID);
  assert.equal(summary.configVersion, LEVEL_CATALOG_CONFIG_VERSION);
  assert.equal(summary.entries.length, 10);
  assert.equal(Object.isFrozen(summary), true);
  assert.equal(Object.isFrozen(summary.entries), true);
  assert.equal(summary.entries.every(Object.isFrozen), true);
  assert.deepEqual(
    summary.entries.map((entry) => [entry.levelIndex, entry.levelId, entry.displayNumber, entry.revision]),
    CONFIGURED_LEVEL_IDS.map((levelId, index) => [index, levelId, index + 1, 2]),
  );

  for (let index = 0; index < 10; index += 1) {
    const available = getLevelCatalogAvailability(summary, levelIndex(index));
    assert.equal(available.kind, 'available');
    if (available.kind === 'available') {
      assert.equal(available.entry.levelId, CONFIGURED_LEVEL_IDS[index]);
      assert.equal(Object.isFrozen(available), true);
    }
  }
  for (const index of [10, 51]) {
    const scalar = levelIndex(index);
    const unavailable = getLevelCatalogAvailability(summary, scalar);
    assert.deepEqual(unavailable, { kind: 'not-configured', levelIndex: scalar });
    assert.equal(Object.isFrozen(unavailable), true);
  }

  const capability: LevelCatalogCapability = {
    getSummary: () => summary,
    getAvailability: (index) => getLevelCatalogAvailability(summary, index),
  };
  assert.equal(LEVEL_CATALOG.debugName, 'giai-do-vit.level-catalog');
  assert.equal(capability.getAvailability(levelIndex(9)).kind, 'available');
  assert.equal('levelDefinition' in summary, false);
  assert.equal('repository' in summary, false);
  assert.equal('timer' in summary, false);
  assert.equal('progression' in summary, false);
});

test('NC-CATALOG-002 binds exact manifest and independently hashed resource bytes', () => {
  const summary = approvedCatalogSummary();
  assert.equal(summary.catalogDigest, catalogDigest);
  assert.equal(summary.catalogDigestAlgorithm, LEVEL_CATALOG_DIGEST_ALGORITHM);
  assert.equal(summary.entries[0].levelDefinitionDigest, sha256(levelDefinitionBytes[0]));

  const changedManifestDigest = sha256(Buffer.concat([manifestBytes, Buffer.from('\n')]));
  assertCatalogError(
    createLevelCatalogSummary(summaryDescriptor(), changedManifestDigest, actualDigestRecords()),
    'level-catalog-integrity',
  );

  const mutatedBytes = Buffer.from(levelDefinitionBytes[0]);
  mutatedBytes[0] ^= 1;
  const mutatedRecords = actualDigestRecords();
  mutatedRecords[0].levelDefinitionDigest = sha256(mutatedBytes);
  assertCatalogError(
    createLevelCatalogSummary(summaryDescriptor(), catalogDigest, mutatedRecords),
    'level-catalog-integrity',
  );

  const newlineRecords = actualDigestRecords();
  newlineRecords[0].levelDefinitionDigest = sha256(
    Buffer.concat([levelDefinitionBytes[0], Buffer.from('\n')]),
  );
  assertCatalogError(
    createLevelCatalogSummary(summaryDescriptor(), catalogDigest, newlineRecords),
    'level-catalog-integrity',
  );

  const swapped = actualDigestRecords();
  [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
  assertCatalogError(
    createLevelCatalogSummary(summaryDescriptor(), catalogDigest, swapped),
    'invalid-level-catalog-summary',
  );
});

test('NC-CATALOG-002 rejects hidden/symbol extras and every fallback authority', () => {
  const hiddenEntry = summaryDescriptor();
  Object.defineProperty(hiddenEntry.entries[0], 'geometry', { value: {}, enumerable: false });
  assertCatalogError(
    createLevelCatalogSummary(hiddenEntry, catalogDigest, actualDigestRecords()),
    'invalid-level-catalog-summary',
  );

  const symbolSummary = summaryDescriptor() as Record<PropertyKey, unknown>;
  symbolSummary[Symbol('scene')] = true;
  assertCatalogError(
    createLevelCatalogSummary(symbolSummary, catalogDigest, actualDigestRecords()),
    'invalid-level-catalog-summary',
  );

  const arrayExtra = summaryDescriptor();
  Object.defineProperty(arrayExtra.entries, 'fallback', { value: 'level-01' });
  assertCatalogError(
    createLevelCatalogSummary(arrayExtra, catalogDigest, actualDigestRecords()),
    'invalid-level-catalog-summary',
  );

  for (const forbidden of [
    'moduloFallback', 'defaultLevelId', 'generatedLevel', 'screenshotPixels',
    'ocr', 'sceneCapture', 'previousRunOutput',
  ]) {
    const candidate = { ...summaryDescriptor(), [forbidden]: true };
    assertCatalogError(
      createLevelCatalogSummary(candidate, catalogDigest, actualDigestRecords()),
      'invalid-level-catalog-summary',
    );
  }
});

test('NC-RUN-001 freezes input with exactly levelIndex and randomSeed', () => {
  const input = mustValue(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 0 }));
  assert.deepEqual(Reflect.ownKeys(input), ['levelIndex', 'randomSeed']);
  assert.equal(Object.isFrozen(input), true);

  assert.equal(createScrewPuzzleRunInput({ levelIndex: 0 }).ok, false);
  assert.equal(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 1, levelId: 'level-01' }).ok, false);
  assert.equal(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 1, catalog: {} }).ok, false);
  assert.equal(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 1, firstClear: true }).ok, false);

  const symbolExtra = { levelIndex: 0, randomSeed: 1 } as Record<PropertyKey, unknown>;
  symbolExtra[Symbol('retention')] = true;
  assert.equal(createScrewPuzzleRunInput(symbolExtra).ok, false);

  const hiddenExtra = { levelIndex: 0, randomSeed: 1 };
  Object.defineProperty(hiddenExtra, 'reward', { value: 50, enumerable: false });
  assert.equal(createScrewPuzzleRunInput(hiddenExtra).ok, false);
});

test('NC-RUN-002 validates scalars, Base errors and canonical success completion', async () => {
  for (const valid of [0, 1, 10, 51, Number.MAX_SAFE_INTEGER]) {
    assert.equal(createLevelIndex(valid).ok, true);
  }
  for (const valid of [0, 1, 0xffff_ffff]) {
    assert.equal(createRunSeed(valid).ok, true);
  }
  for (const invalid of [-1, 1.5, 0x1_0000_0000, Number.NaN, '1']) {
    assert.equal(createRunSeed(invalid).ok, false);
  }

  const errors: readonly BaseRunError[] = [
    { code: 'level-not-found', levelIndex: levelIndex(10), message: 'not configured' },
    { code: 'invalid-level-config', invariant: 'schema', message: 'invalid' },
    { code: 'level-config-integrity', reference: 'level-01', message: 'digest drift' },
  ];
  const compatibilityAlias: ScrewPuzzleBaseRunError = errors[0];
  assert.deepEqual(errors.map((error) => error.code), [
    'level-not-found', 'invalid-level-config', 'level-config-integrity',
  ]);
  assert.equal(compatibilityAlias.code, 'level-not-found');

  const stablePaletteIds = ['yellow', 'teal-2', 'palette.v2', 'group:blue', 'snake_case'];
  assert.equal(stablePaletteIds.every((value) => createPaletteId(value).ok), true);
  for (const invalid of ['', ' teal', 'teal ', 'te al', 'teal\n', '\u0000teal', 'tÃ©al']) {
    assert.equal(createPaletteId(invalid).ok, false);
  }

  const failingBase: ScrewPuzzleBaseLayer = {
    async run() {
      return { ok: false, error: errors[0] };
    },
  };
  const failed = await failingBase.run(
    mustValue(createScrewPuzzleRunInput({ levelIndex: 10, randomSeed: 1 })),
  );
  assert.equal(failed.ok, false);
  if (!failed.ok) assert.equal(failed.error.code, 'level-not-found');

  const context = approvedOutputContext();
  const completion = mustValue(createScrewPuzzleBaseRunCompletion({
    output: passedOutput(),
    outputValidationContext: context,
  }));
  const successfulBase: ScrewPuzzleBaseLayer = {
    async run() {
      return { ok: true, value: completion };
    },
  };
  const passed = await successfulBase.run(
    mustValue(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 1 })),
  );
  assert.equal(passed.ok, true);
  if (passed.ok) {
    assert.equal(passed.value, completion);
    assert.deepEqual(
      Reflect.ownKeys(passed.value),
      ['output', 'outputValidationContext'],
    );
    assert.equal(Object.isFrozen(passed.value), true);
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

test('NC-RUN-004 canonicalizes an exact frozen-start validation context', () => {
  const summary = approvedCatalogSummary();
  const context = mustValue(createScrewPuzzleRunOutputValidationContext(
    summary, outputContextCandidate(),
  ));
  assert.deepEqual(
    Reflect.ownKeys(context),
    ['resolvedLevel', 'phaseCount', 'paletteInventory'],
  );
  assert.equal(context.resolvedLevel.catalogDigest, catalogDigest);
  assert.equal(context.resolvedLevel.levelDefinitionDigest, sha256(levelDefinitionBytes[0]));
  assert.equal(context.phaseCount, 2);
  assert.deepEqual(
    context.paletteInventory.map((row) => [row.paletteId, row.totalScrewCount]),
    [['yellow', 9], ['teal', 6], ['violet', 3]],
  );
  assert.equal(Object.isFrozen(context), true);
  assert.equal(Object.isFrozen(context.resolvedLevel), true);
  assert.equal(Object.isFrozen(context.paletteInventory), true);
  assert.equal(context.paletteInventory.every(Object.isFrozen), true);

  const structuralSummaryClone = structuredClone(summary) as unknown as CanonicalLevelCatalogSummary;
  assertContextError(createScrewPuzzleRunOutputValidationContext(
    structuralSummaryClone, outputContextCandidate(),
  ), 'catalog-summary');

  const hidden = outputContextCandidate();
  Object.defineProperty(hidden, 'geometry', { value: {}, enumerable: false });
  assertContextError(createScrewPuzzleRunOutputValidationContext(
    summary, hidden,
  ), 'context-shape');

  const symbolRow = outputContextCandidate();
  (symbolRow.paletteInventory[0] as Record<PropertyKey, unknown>)[Symbol('configured')] = true;
  assertContextError(createScrewPuzzleRunOutputValidationContext(
    summary, symbolRow,
  ), 'palette-inventory-row-shape');

  const arrayExtra = outputContextCandidate();
  Object.defineProperty(arrayExtra.paletteInventory, 'defaultPalette', { value: 'yellow' });
  assertContextError(createScrewPuzzleRunOutputValidationContext(
    summary, arrayExtra,
  ), 'palette-inventory-shape');

  assertContextError(createScrewPuzzleRunOutputValidationContext(
    summary, { ...outputContextCandidate(), levelIndex: 10 },
  ), 'level-availability');

  const invalidConfiguredTotal = outputContextCandidate();
  invalidConfiguredTotal.paletteInventory[0].totalScrewCount = 10;
  assertContextError(createScrewPuzzleRunOutputValidationContext(
    summary, invalidConfiguredTotal,
  ), 'palette-inventory-total');
});

test('NC-RUN-004 accepts exact detached pass/fail facts with dynamic palettes', () => {
  const context = approvedOutputContext();
  const mutablePass = passedOutput();
  const passed = mustValue(validateScrewPuzzleRunOutput(mutablePass, context));
  const failed = mustValue(validateScrewPuzzleRunOutput(failedOutput(), context));

  mutablePass.byPalette[0].paletteId = 'mutated';
  mutablePass.resolvedLevel.levelId = 'level-10';
  assert.equal(passed.outcome.reason, 'all-phases-cleared');
  assert.equal(failed.outcome.reason, 'rack-full');
  assert.deepEqual(passed.byPalette.map((row) => row.paletteId), ['yellow', 'teal', 'violet']);
  assert.equal(passed.resolvedLevel.levelId, 'level-01');
  assert.equal(Object.isFrozen(passed), true);
  assert.equal(Object.isFrozen(passed.outcome), true);
  assert.equal(Object.isFrozen(passed.resolvedLevel), true);
  assert.equal(Object.isFrozen(passed.byPalette), true);
  assert.equal(passed.byPalette.every(Object.isFrozen), true);
});

test('NC-RUN-004 canonicalizes only an exact immutable Base success wrapper', () => {
  const context = approvedOutputContext();
  const mutableOutput = passedOutput();
  const completion = mustValue(createScrewPuzzleBaseRunCompletion({
    output: mutableOutput,
    outputValidationContext: context,
  }));

  mutableOutput.resolvedLevel.levelId = 'level-10';
  mutableOutput.byPalette[0].paletteId = 'mutated';
  assert.deepEqual(
    Reflect.ownKeys(completion),
    ['output', 'outputValidationContext'],
  );
  assert.equal(completion.output.resolvedLevel.levelId, 'level-01');
  assert.equal(completion.output.byPalette[0].paletteId, 'yellow');
  assert.equal(completion.outputValidationContext, context);
  assert.equal(Object.isFrozen(completion), true);
  assert.equal(Object.isFrozen(completion.output), true);

  const hidden = { output: passedOutput(), outputValidationContext: context };
  Object.defineProperty(hidden, 'reward', { value: 50, enumerable: false });
  assert.equal(createScrewPuzzleBaseRunCompletion(hidden).ok, false);

  const symbol = { output: passedOutput(), outputValidationContext: context };
  (symbol as Record<PropertyKey, unknown>)[Symbol('handoff')] = true;
  assert.equal(createScrewPuzzleBaseRunCompletion(symbol).ok, false);

  assert.equal(createScrewPuzzleBaseRunCompletion({
    output: passedOutput(),
    outputValidationContext: context,
    firstClear: true,
  }).ok, false);

  const contextClone = structuredClone(context) as CanonicalScrewPuzzleRunOutputValidationContext;
  assert.equal(createScrewPuzzleBaseRunCompletion({
    output: passedOutput(),
    outputValidationContext: contextClone,
  }).ok, false);
});

test('NC-RUN-004 binds identity, phase count and exact palette inventory', () => {
  const context = approvedOutputContext();

  const fakeCatalogDigest = passedOutput();
  fakeCatalogDigest.resolvedLevel.catalogDigest = '0'.repeat(64);
  assertOutputInvariant(fakeCatalogDigest, 'resolved-level-expectation', context);

  const fakeDefinitionDigest = passedOutput();
  fakeDefinitionDigest.resolvedLevel.levelDefinitionDigest = 'f'.repeat(64);
  assertOutputInvariant(fakeDefinitionDigest, 'resolved-level-expectation', context);

  const fakePhase = passedOutput();
  fakePhase.phaseCount = 1;
  fakePhase.completedPhaseCount = 1;
  assertOutputInvariant(fakePhase, 'phase-expectation', context);

  const inventedPalette = passedOutput();
  inventedPalette.byPalette[1].paletteId = 'invented-palette';
  assertOutputInvariant(inventedPalette, 'palette-expectation-identity', context);

  const reordered = passedOutput();
  [reordered.byPalette[0], reordered.byPalette[1]] = [
    reordered.byPalette[1], reordered.byPalette[0],
  ];
  assertOutputInvariant(reordered, 'palette-expectation-identity', context);

  const duplicate = passedOutput();
  duplicate.byPalette[1].paletteId = duplicate.byPalette[0].paletteId;
  assertOutputInvariant(duplicate, 'palette-duplicate', context);

  const missing = passedOutput();
  missing.byPalette.pop();
  assertOutputInvariant(missing, 'palette-shape', context);

  const extra = passedOutput();
  extra.byPalette.push({
    paletteId: 'blue',
    totalScrewCount: 3,
    matchedScrewCount: 3,
    rackCommittedScrewCount: 0,
    remainingScrewCount: 0,
  });
  assertOutputInvariant(extra, 'palette-shape', context);

  const totalDrift = passedOutput();
  totalDrift.byPalette[0].totalScrewCount = 12;
  totalDrift.byPalette[0].matchedScrewCount = 12;
  totalDrift.totalScrewCount = 21;
  totalDrift.matchedScrewCount = 21;
  totalDrift.removedScrewCount = 21;
  assertOutputInvariant(totalDrift, 'palette-expectation-total', context);

  const exploit = onePhaseInventedPaletteExploit();
  assert.equal(validateScrewPuzzleRunOutput(exploit, context).ok, false);
  assert.equal(createScrewPuzzleCompletedRun({
    runId: 'exploit-run',
    input: { levelIndex: 0, randomSeed: 1 },
    output: exploit,
    startedAtMs: 0,
    endedAtMs: 1,
  }, context).ok, false);
});

test('NC-RUN-005 keeps cancellation/config/runtime errors outside output and envelope', () => {
  const context = approvedOutputContext();
  const cancelled: BaseRunError = { code: 'cancelled', message: 'Player confirmed exit.' };
  const notFound: ScrewPuzzleBaseRunError = {
    code: 'level-not-found',
    levelIndex: levelIndex(51),
    message: 'No configured entry.',
  };
  assert.equal(validateScrewPuzzleRunOutput(cancelled, context).ok, false);
  assert.equal(validateScrewPuzzleRunOutput(notFound, context).ok, false);
  assert.equal(createScrewPuzzleCompletedRun({
    runId: 'run-error',
    input: { levelIndex: 0, randomSeed: 1 },
    output: notFound,
    startedAtMs: 0,
    endedAtMs: 1,
  }, context).ok, false);

  assert.equal(validateScrewPuzzleRunOutput({
    ...passedOutput(),
    outcome: { kind: 'cancelled', reason: 'player-exit' },
  }, context).ok, false);
  assert.equal(validateScrewPuzzleRunOutput({
    ...passedOutput(),
    outcome: { kind: 'failed', reason: 'timeout' },
  }, context).ok, false);
});

test('NC-RUN-006 freezes only five envelope keys and matches input/output level', () => {
  const context = approvedOutputContext();
  const validatedOutput = mustValue(validateScrewPuzzleRunOutput(passedOutput(), context));
  const detachedOutput = structuredClone(validatedOutput);
  const envelope = mustValue(createScrewPuzzleCompletedRun({
    runId: 'run-001',
    input: { levelIndex: 0, randomSeed: 42 },
    output: detachedOutput,
    startedAtMs: 10,
    endedAtMs: 20,
  }, context));
  assert.deepEqual(
    Reflect.ownKeys(envelope),
    ['runId', 'input', 'output', 'startedAtMs', 'endedAtMs'],
  );
  assert.equal(Object.isFrozen(envelope), true);
  assert.equal(Object.isFrozen(envelope.input), true);
  assert.equal(Object.isFrozen(envelope.output), true);
  assert.equal(createRunId('run-001').ok, true);
  assert.equal(createRunId('   ').ok, false);
  assert.equal(createScrewPuzzleCompletedRun({ ...envelope, firstClear: true }, context).ok, false);
  assert.equal(createScrewPuzzleCompletedRun({ ...envelope, endedAtMs: 9 }, context).ok, false);

  const levelMismatch = createScrewPuzzleCompletedRun({
    ...envelope,
    input: { levelIndex: 1, randomSeed: 42 },
  }, context);
  assert.equal(levelMismatch.ok, false);
  if (!levelMismatch.ok) assert.equal(levelMismatch.error.field, 'input-output');

  const hidden = { ...envelope };
  Object.defineProperty(hidden, 'save', { value: true, enumerable: false });
  assert.equal(createScrewPuzzleCompletedRun(hidden, context).ok, false);
});

test('NC-RUN-007 enforces global, per-palette and top-level conservation', () => {
  assertOutputInvariant({ ...failedOutput(), totalScrewCount: 19 }, 'total-conservation');
  assertOutputInvariant({ ...failedOutput(), removedScrewCount: 13 }, 'removed-conservation');

  const rowConservation = failedOutput();
  rowConservation.byPalette[0].remainingScrewCount = 2;
  assertOutputInvariant(rowConservation, 'palette-conservation');

  const paletteSums = failedOutput();
  paletteSums.byPalette[0].matchedScrewCount = 3;
  paletteSums.byPalette[0].remainingScrewCount = 4;
  assertOutputInvariant(paletteSums, 'palette-global-sums');

  const matchedTriples = failedOutput();
  matchedTriples.byPalette[0].matchedScrewCount = 5;
  matchedTriples.byPalette[0].remainingScrewCount = 2;
  assertOutputInvariant(matchedTriples, 'palette-triples');

  const duplicate = failedOutput();
  duplicate.byPalette[1].paletteId = 'yellow';
  assertOutputInvariant(duplicate, 'palette-duplicate');

  const negative = failedOutput();
  negative.byPalette[0].rackCommittedScrewCount = -1;
  assertOutputInvariant(negative, 'palette-counter-domain');

  assertOutputInvariant({ ...failedOutput(), completedPhaseCount: 3 }, 'completed-phase-range');
  assertOutputInvariant({ ...failedOutput(), activeTransferCount: 1 }, 'terminal-settled');
  assertOutputInvariant({ ...failedOutput(), activeTripleRemovalCount: 1 }, 'terminal-settled');
  assertOutputInvariant({ ...failedOutput(), outstandingReservationCount: 1 }, 'terminal-settled');
});

test('NC-RUN-008 requires every phase and screw settled for pass', () => {
  assertOutputInvariant({ ...passedOutput(), completedPhaseCount: 1 }, 'passed-terminal');
  assertOutputInvariant({ ...failedOutput(), outcome: passedOutcome() }, 'passed-terminal');

  const identityMismatch = passedOutput();
  identityMismatch.resolvedLevel.levelId = 'level-02';
  assertOutputInvariant(identityMismatch, 'resolved-level-identity');

  const hiddenResolved = passedOutput();
  Object.defineProperty(hiddenResolved.resolvedLevel, 'levelDefinition', {
    value: {}, enumerable: false,
  });
  assertOutputInvariant(hiddenResolved, 'resolved-level-shape');
});

test('NC-RUN-009 requires strict incomplete-phase rack-full failure facts', () => {
  assertOutputInvariant({ ...failedOutput(), completedPhaseCount: 2 }, 'failed-phase');

  const fourRack = failureWithFourRackScrews();
  assertOutputInvariant(fourRack, 'failed-rack');

  const zeroRemaining = failedOutput();
  zeroRemaining.remainingScrewCount = 0;
  assert.equal(validateScrewPuzzleRunOutput(zeroRemaining, approvedOutputContext()).ok, false);

  const pendingTriple = failedOutput();
  pendingTriple.byPalette[0].rackCommittedScrewCount = 3;
  pendingTriple.byPalette[0].remainingScrewCount = 0;
  pendingTriple.byPalette[1].rackCommittedScrewCount = 1;
  pendingTriple.byPalette[1].remainingScrewCount = 2;
  pendingTriple.byPalette[2].rackCommittedScrewCount = 1;
  pendingTriple.byPalette[2].remainingScrewCount = 2;
  assertOutputInvariant(pendingTriple, 'failed-rack-palette');

  const settled = mustValue(validateScrewPuzzleRunOutput(
    failedOutput(), approvedOutputContext(),
  ));
  assert.equal(settled.rackCommittedScrewCount, 5);
  assert.equal(settled.remainingScrewCount > 0, true);
  assert.equal(settled.completedPhaseCount < settled.phaseCount, true);
  assert.equal(settled.byPalette.every((row) => row.rackCommittedScrewCount < 3), true);
});

test('NC-RUN-010 rejects old source fields/reasons and all foreign decisions', async () => {
  const contractModule = await import('../../assets/app/contracts/base-run.ts');
  for (const removedSymbol of [
    'AUTHORED_LAYOUT_IDS', 'SCREW_COLORS', 'AuthoredLayoutId', 'RemainingByColor',
  ]) {
    assert.equal(removedSymbol in contractModule, false);
  }

  const oldOutput = {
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
  assertOutputInvariant(oldOutput, 'output-shape');
  assertOutputInvariant({
    ...failedOutput(),
    outcome: { kind: 'failed', reason: 'temporary-tray-full' },
  }, 'outcome-kind');

  for (const [field, foreignValue] of [
    ['levelDefinition', {}], ['phases', []], ['geometry', {}], ['reward', 50],
    ['firstClear', true], ['nextLevelIndex', 1], ['save', true],
    ['navigation', 'map'], ['actionCount', 3], ['rotationCount', 1], ['lockCount', 1],
  ] as const) {
    assertOutputInvariant({ ...passedOutput(), [field]: foreignValue }, 'output-shape');
  }

  const symbolOutput = passedOutput() as Record<PropertyKey, unknown>;
  symbolOutput[Symbol('wallet')] = 50;
  assertOutputInvariant(symbolOutput, 'output-shape');

  const hiddenPalette = passedOutput();
  Object.defineProperty(hiddenPalette.byPalette[0], 'reward', { value: 50 });
  assertOutputInvariant(hiddenPalette, 'palette-row-shape');

  const arrayExtra = passedOutput();
  Object.defineProperty(arrayExtra.byPalette, 'fixedColors', { value: true });
  assertOutputInvariant(arrayExtra, 'palette-shape');
});

test('NC-PROG-001 preserved queries compile through the LevelIndex re-export', () => {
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

test('NC-PROG-002 preserved evidence distinguishes advanced, replay, duplicate and conflict', () => {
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

test('NC-PROG-003 preserved evidence requires save for first clear, replay and duplicate', () => {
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
  assert.equal(replay.ownerStateChanged, true);
  assert.equal(duplicate.ownerStateChanged, false);
});

test('NC-PROG-004 preserved evidence keeps exact opaque literal-2 handoff behavior', () => {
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

function passedOutcome() {
  return { kind: 'passed' as const, reason: 'all-phases-cleared' as const };
}

function resolvedLevel(level = 0) {
  return {
    levelIndex: level,
    levelId: CONFIGURED_LEVEL_IDS[level],
    levelRevision: LEVEL_DEFINITION_REVISION,
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest,
    levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
    levelDefinitionDigest: sha256(levelDefinitionBytes[level]),
  };
}

interface MutableResolvedLevelFixture {
  levelIndex: number;
  levelId: string;
  levelRevision: number;
  catalogId: string;
  configVersion: string;
  catalogDigestAlgorithm: string;
  catalogDigest: string;
  levelDefinitionDigestAlgorithm: string;
  levelDefinitionDigest: string;
}

interface MutablePaletteAccountingFixture {
  paletteId: string;
  totalScrewCount: number;
  matchedScrewCount: number;
  rackCommittedScrewCount: number;
  remainingScrewCount: number;
}

interface MutableRunOutputFixture {
  outcome: {
    kind: 'passed' | 'failed';
    reason: 'all-phases-cleared' | 'rack-full';
  };
  resolvedLevel: MutableResolvedLevelFixture;
  phaseCount: number;
  completedPhaseCount: number;
  totalScrewCount: number;
  removedScrewCount: number;
  matchedScrewCount: number;
  rackCommittedScrewCount: number;
  remainingScrewCount: number;
  byPalette: MutablePaletteAccountingFixture[];
  outstandingReservationCount: number;
  activeTransferCount: number;
  activeTripleRemovalCount: number;
}

interface MutableOutputContextCandidate {
  levelIndex: number;
  phaseCount: number;
  paletteInventory: Array<{
    paletteId: string;
    totalScrewCount: number;
  }>;
}

function outputContextCandidate(): MutableOutputContextCandidate {
  return {
    levelIndex: 0,
    phaseCount: 2,
    paletteInventory: [
      { paletteId: 'yellow', totalScrewCount: 9 },
      { paletteId: 'teal', totalScrewCount: 6 },
      { paletteId: 'violet', totalScrewCount: 3 },
    ],
  };
}

function passedOutput(): MutableRunOutputFixture {
  return {
    outcome: passedOutcome(),
    resolvedLevel: resolvedLevel(),
    phaseCount: 2,
    completedPhaseCount: 2,
    totalScrewCount: 18,
    removedScrewCount: 18,
    matchedScrewCount: 18,
    rackCommittedScrewCount: 0,
    remainingScrewCount: 0,
    byPalette: [
      { paletteId: 'yellow', totalScrewCount: 9, matchedScrewCount: 9, rackCommittedScrewCount: 0, remainingScrewCount: 0 },
      { paletteId: 'teal', totalScrewCount: 6, matchedScrewCount: 6, rackCommittedScrewCount: 0, remainingScrewCount: 0 },
      { paletteId: 'violet', totalScrewCount: 3, matchedScrewCount: 3, rackCommittedScrewCount: 0, remainingScrewCount: 0 },
    ],
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeTripleRemovalCount: 0,
  };
}

function failedOutput(): MutableRunOutputFixture {
  return {
    outcome: { kind: 'failed', reason: 'rack-full' },
    resolvedLevel: resolvedLevel(),
    phaseCount: 2,
    completedPhaseCount: 1,
    totalScrewCount: 18,
    removedScrewCount: 14,
    matchedScrewCount: 9,
    rackCommittedScrewCount: 5,
    remainingScrewCount: 4,
    byPalette: [
      { paletteId: 'yellow', totalScrewCount: 9, matchedScrewCount: 6, rackCommittedScrewCount: 2, remainingScrewCount: 1 },
      { paletteId: 'teal', totalScrewCount: 6, matchedScrewCount: 3, rackCommittedScrewCount: 2, remainingScrewCount: 1 },
      { paletteId: 'violet', totalScrewCount: 3, matchedScrewCount: 0, rackCommittedScrewCount: 1, remainingScrewCount: 2 },
    ],
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeTripleRemovalCount: 0,
  };
}

function failureWithFourRackScrews(): MutableRunOutputFixture {
  return {
    ...failedOutput(),
    removedScrewCount: 13,
    rackCommittedScrewCount: 4,
    remainingScrewCount: 5,
    byPalette: [
      { paletteId: 'yellow', totalScrewCount: 9, matchedScrewCount: 6, rackCommittedScrewCount: 2, remainingScrewCount: 1 },
      { paletteId: 'teal', totalScrewCount: 6, matchedScrewCount: 3, rackCommittedScrewCount: 1, remainingScrewCount: 2 },
      { paletteId: 'violet', totalScrewCount: 3, matchedScrewCount: 0, rackCommittedScrewCount: 1, remainingScrewCount: 2 },
    ],
  };
}

function onePhaseInventedPaletteExploit(): MutableRunOutputFixture {
  return {
    outcome: passedOutcome(),
    resolvedLevel: {
      ...resolvedLevel(),
      catalogDigest: '0'.repeat(64),
      levelDefinitionDigest: 'f'.repeat(64),
    },
    phaseCount: 1,
    completedPhaseCount: 1,
    totalScrewCount: 3,
    removedScrewCount: 3,
    matchedScrewCount: 3,
    rackCommittedScrewCount: 0,
    remainingScrewCount: 0,
    byPalette: [{
      paletteId: 'invented-palette',
      totalScrewCount: 3,
      matchedScrewCount: 3,
      rackCommittedScrewCount: 0,
      remainingScrewCount: 0,
    }],
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeTripleRemovalCount: 0,
  };
}

function manifestPayload() {
  return {
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    entries: CONFIGURED_LEVEL_IDS.map((levelId, levelIndex) => ({
      levelIndex,
      levelId,
      displayNumber: levelIndex + 1,
      revision: LEVEL_DEFINITION_REVISION,
      levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
      levelDefinitionDigest: sha256(levelDefinitionBytes[levelIndex]),
    })),
  };
}

function summaryDescriptor() {
  const manifest = manifestPayload();
  return {
    ...manifest,
    catalogDigest,
    entries: manifest.entries.map((entry) => ({ ...entry })),
  };
}

function actualDigestRecords() {
  return CONFIGURED_LEVEL_IDS.map((levelId, levelIndex) => ({
    levelIndex,
    levelId,
    levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM as string,
    levelDefinitionDigest: sha256(levelDefinitionBytes[levelIndex]),
  }));
}

function approvedCatalogSummary(): CanonicalLevelCatalogSummary {
  return mustValue(createLevelCatalogSummary(
    summaryDescriptor(), catalogDigest, actualDigestRecords(),
  ));
}

function approvedOutputContext(): CanonicalScrewPuzzleRunOutputValidationContext {
  return mustValue(createScrewPuzzleRunOutputValidationContext(
    approvedCatalogSummary(),
    outputContextCandidate(),
  ));
}

function assertCatalogError<T>(
  result: { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: LevelCatalogContractError },
  code: LevelCatalogContractError['code'],
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected ${code}, received success.`);
  assert.equal(result.error.code, code);
}

function assertContextError<T>(
  result: { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: RunOutputValidationContextContractError },
  invariant: string,
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected context invariant ${invariant} to fail.`);
  assert.equal(result.error.invariant, invariant);
}

function assertOutputInvariant(
  value: unknown,
  invariant: string,
  context = approvedOutputContext(),
): void {
  const result = validateScrewPuzzleRunOutput(value, context);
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

function sha256(value: NodeJS.ArrayBufferView): string {
  return createHash('sha256').update(value).digest('hex');
}

function mustValue<T, E>(
  result: { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: E },
): T {
  if (!result.ok) assert.fail(`Expected success, received ${JSON.stringify(result.error)}.`);
  return result.value;
}

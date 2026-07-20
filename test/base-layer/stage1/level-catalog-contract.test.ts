import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  CONFIGURED_LEVEL_IDS,
  createLevelCatalogContract,
  createRunOutputValidationContextFromSnapshot,
  FORBIDDEN_LEVEL_DATA_SOURCES,
  LEVEL_CATALOG_CONFIG_VERSION,
  LEVEL_CATALOG_DIGEST_ALGORITHM,
  LEVEL_CATALOG_ID,
  LEVEL_CATALOG_STATUS,
  LEVEL_DEFINITION_DIGEST_ALGORITHM,
  resolveLevelSnapshotIdentity,
  type LevelCatalogContract,
  type LevelCatalogError,
  type SeededRunStartFacts,
  type ScrewPuzzleBaseRunError,
} from '../../../assets/app/gameplay/contracts/level-catalog.ts';
import {
  createMulberry32Random,
  createPaletteId,
  createScrewPuzzleBaseRunCompletion,
  createScrewPuzzleCompletedRun,
  createScrewPuzzleRunInput,
  validateScrewPuzzleRunOutput,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type PaletteId,
} from '../../../assets/app/contracts/base-run.ts';

const authoringCatalogBytes = readFileSync('docs/base-layer/config/level-catalog.proposed.json');
const catalogJson = JSON.parse(authoringCatalogBytes.toString('utf8'));
// Test-only packaged payload fixtures; production resources do not exist in Stage 1.
const levelDefinitionFixtureBytes = CONFIGURED_LEVEL_IDS.map((levelId, levelIndex) =>
  Buffer.from(`{"levelId":"${levelId}","levelIndex":${levelIndex}}`, 'utf8'));
const trustedManifestBytes = Buffer.from(JSON.stringify(manifestPayload()), 'utf8');
const catalogDigest = sha256(trustedManifestBytes);

test('Stage 1 freezes the approved catalog lifecycle, identity, and exact-byte digest', () => {
  assert.equal(catalogJson.catalogId, LEVEL_CATALOG_ID);
  assert.equal(catalogJson.configVersion, LEVEL_CATALOG_CONFIG_VERSION);
  assert.equal(catalogJson.status, LEVEL_CATALOG_STATUS);
  assert.equal(catalogJson.levels.length, 10);
  assert.equal(/^[a-f0-9]{64}$/.test(catalogDigest), true);

  const contract = mustValue(createLevelCatalogContract(
    descriptor(), catalogDigest, definitionDigestRecords(),
  ));
  assert.equal(contract.catalogDigestAlgorithm, LEVEL_CATALOG_DIGEST_ALGORITHM);
  assert.equal(contract.catalogDigest, catalogDigest);
  assert.equal(Object.isFrozen(contract), true);
  assert.equal(Object.isFrozen(contract.authorityPolicy), true);
  assert.equal(Object.isFrozen(contract.entries), true);
  assert.equal(contract.entries.every(Object.isFrozen), true);
  assert.equal(contract.entries.every((entry) =>
    entry.levelDefinitionDigestAlgorithm === LEVEL_DEFINITION_DIGEST_ALGORITHM), true);
});

test('Stage 1 resolves only exact indices 0..9 and IDs level-01..level-10', () => {
  const contract = approvedContract();
  for (let index = 0; index < CONFIGURED_LEVEL_IDS.length; index += 1) {
    const identity = mustValue(resolveLevelSnapshotIdentity(contract, index));
    assert.equal(identity.levelIndex, index);
    assert.equal(identity.levelId, CONFIGURED_LEVEL_IDS[index]);
    assert.equal(identity.levelRevision, 2);
    assert.equal(identity.catalogDigest, catalogDigest);
    assert.equal(identity.levelDefinitionDigestAlgorithm, LEVEL_DEFINITION_DIGEST_ALGORITHM);
    assert.equal(identity.levelDefinitionDigest, sha256(levelDefinitionFixtureBytes[index]));
    assert.equal(Object.isFrozen(identity), true);
  }

  assertErrorCode(resolveLevelSnapshotIdentity(contract, 10), 'level-not-found');
  assertErrorCode(resolveLevelSnapshotIdentity(contract, 51), 'level-not-found');

  const missing = descriptor();
  missing.entries.splice(4, 1);
  assertErrorCode(createLevelCatalogContract(
    missing, catalogDigest, definitionDigestRecords(),
  ), 'invalid-level-config');
});

test('Stage 1 rejects digest drift and every modulo/default/output/screenshot fallback', () => {
  const contract = approvedContract();
  assert.deepEqual(contract.authorityPolicy.forbiddenSources, FORBIDDEN_LEVEL_DATA_SOURCES);
  assert.equal(contract.authorityPolicy.lookup, 'exact-level-index');
  assert.equal(contract.authorityPolicy.missingEntry, 'hard-fail-before-interaction');
  assertErrorCode(resolveLevelSnapshotIdentity(contract, 10), 'level-not-found');

  const withFallback = { ...descriptor(), fallbackLevelId: 'level-01' };
  assertErrorCode(createLevelCatalogContract(
    withFallback, catalogDigest, definitionDigestRecords(),
  ), 'invalid-level-config');

  const uppercaseDigest = descriptor();
  uppercaseDigest.catalogDigest = catalogDigest.toUpperCase();
  assertErrorCode(createLevelCatalogContract(
    uppercaseDigest, catalogDigest, definitionDigestRecords(),
  ), 'level-config-integrity');

  const changedBytesDigest = sha256(Buffer.concat([trustedManifestBytes, Buffer.from('\n')]));
  assert.notEqual(changedBytesDigest, catalogDigest);
  assertErrorCode(createLevelCatalogContract(
    descriptor(), changedBytesDigest, definitionDigestRecords(),
  ), 'level-config-integrity');
});

test('Stage 1 rejects mutation/newline drift against manifest-bound expected digests', () => {
  const originalDigest = sha256(levelDefinitionFixtureBytes[0]);
  const mutatedBytes = Buffer.from(levelDefinitionFixtureBytes[0]);
  mutatedBytes[0] ^= 1;
  const newlineBytes = Buffer.concat([levelDefinitionFixtureBytes[0], Buffer.from('\n')]);
  const mutatedDigest = sha256(mutatedBytes);
  const newlineDigest = sha256(newlineBytes);

  assert.notEqual(mutatedDigest, originalDigest);
  assert.notEqual(newlineDigest, originalDigest);
  assert.notEqual(mutatedDigest, newlineDigest);

  const mutatedRecords = definitionDigestRecords();
  mutatedRecords[0].levelDefinitionDigest = mutatedDigest;
  assertErrorCode(createLevelCatalogContract(
    descriptor(), catalogDigest, mutatedRecords,
  ), 'level-config-integrity');

  const newlineRecords = definitionDigestRecords();
  newlineRecords[0].levelDefinitionDigest = newlineDigest;
  assertErrorCode(createLevelCatalogContract(
    descriptor(), catalogDigest, newlineRecords,
  ), 'level-config-integrity');

  const unchangedContract = mustValue(createLevelCatalogContract(
    descriptor(), catalogDigest, definitionDigestRecords(),
  ));
  assert.equal(
    mustValue(resolveLevelSnapshotIdentity(unchangedContract, 0)).levelDefinitionDigest,
    originalDigest,
  );
});

test('Stage 1 rejects missing, misaligned, and malformed definition digest records', () => {
  const missing = definitionDigestRecords();
  missing.pop();
  assertErrorCode(createLevelCatalogContract(
    descriptor(), catalogDigest, missing,
  ), 'invalid-level-config');

  const misaligned = definitionDigestRecords();
  [misaligned[0], misaligned[1]] = [misaligned[1], misaligned[0]];
  assertErrorCode(createLevelCatalogContract(
    descriptor(), catalogDigest, misaligned,
  ), 'invalid-level-config');

  const malformedDigest = definitionDigestRecords();
  malformedDigest[4].levelDefinitionDigest = malformedDigest[4].levelDefinitionDigest.toUpperCase();
  assertErrorCode(createLevelCatalogContract(
    descriptor(), catalogDigest, malformedDigest,
  ), 'level-config-integrity');

  const malformedShape = definitionDigestRecords();
  (malformedShape[2] as Record<string, unknown>).unexpected = true;
  assertErrorCode(createLevelCatalogContract(
    descriptor(), catalogDigest, malformedShape,
  ), 'invalid-level-config');

  const malformedAlgorithm = definitionDigestRecords();
  malformedAlgorithm[7].levelDefinitionDigestAlgorithm = 'sha256-reserialized-json';
  assertErrorCode(createLevelCatalogContract(
    descriptor(), catalogDigest, malformedAlgorithm,
  ), 'invalid-level-config');

  const mismatchedManifest = manifestPayload();
  mismatchedManifest.entries[0].levelDefinitionDigest = sha256(
    Buffer.concat([levelDefinitionFixtureBytes[0], Buffer.from('\n')]),
  );
  const mismatchedManifestBytes = Buffer.from(JSON.stringify(mismatchedManifest), 'utf8');
  const mismatchedManifestDigest = sha256(mismatchedManifestBytes);
  assertErrorCode(createLevelCatalogContract(
    descriptorFromManifestBytes(mismatchedManifestBytes, mismatchedManifestDigest),
    mismatchedManifestDigest,
    definitionDigestRecords(),
  ), 'level-config-integrity');
});

test('Stage 1 canonical identities are detached from mutable authoring objects', () => {
  const mutable = descriptor();
  const mutableDefinitionDigests = definitionDigestRecords();
  const originalLevelDefinitionDigest = mutableDefinitionDigests[0].levelDefinitionDigest;
  const contract = mustValue(createLevelCatalogContract(
    mutable, catalogDigest, mutableDefinitionDigests,
  ));
  const snapshotIdentity = mustValue(resolveLevelSnapshotIdentity(contract, 0));

  mutable.catalogDigest = '0'.repeat(64);
  mutable.entries[0].levelId = 'level-10';
  mutable.entries[0].revision = 999;
  mutable.entries[0].levelDefinitionDigest = 'f'.repeat(64);
  mutable.authorityPolicy.forbiddenSources[0] = 'default-level';
  mutableDefinitionDigests[0].levelDefinitionDigest = '0'.repeat(64);
  mutableDefinitionDigests[0].levelId = 'level-10';

  assert.equal(contract.catalogDigest, catalogDigest);
  assert.equal(contract.entries[0].levelId, 'level-01');
  assert.equal(contract.entries[0].revision, 2);
  assert.equal(contract.entries[0].levelDefinitionDigest, originalLevelDefinitionDigest);
  assert.equal(Object.isFrozen(contract.entries[0]), true);
  assert.equal(contract.authorityPolicy.forbiddenSources[0], 'screenshot-pixels');
  assert.equal(snapshotIdentity.levelId, 'level-01');
  assert.equal(snapshotIdentity.levelRevision, 2);
  assert.equal(snapshotIdentity.levelDefinitionDigest, originalLevelDefinitionDigest);
  assert.equal(Object.isFrozen(snapshotIdentity), true);
});

test('Stage 1 preserves exact two-field RunInput and keeps catalog configuration out of RunInput/RunOutput', () => {
  const input = mustValue(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 0 }));
  assert.deepEqual(Reflect.ownKeys(input), ['levelIndex', 'randomSeed']);
  assert.equal(Object.isFrozen(input), true);

  assert.equal(createScrewPuzzleRunInput({ ...input, catalogId: LEVEL_CATALOG_ID }).ok, false);
  assert.equal(createScrewPuzzleRunInput({ ...input, levelId: 'level-01' }).ok, false);
  assert.equal(createScrewPuzzleRunInput({ ...input, catalogDigest }).ok, false);
  assert.equal(createScrewPuzzleRunInput(approvedContract()).ok, false);

  const context = bridgedContext(0, 0);
  const output = passedOutputForContext(context);
  const validated = mustValue(validateScrewPuzzleRunOutput(output, context));
  assert.equal('outputValidationContext' in validated, false);
  assert.equal('levelDefinition' in validated, false);
  assert.equal('geometry' in validated, false);
  assert.equal(validateScrewPuzzleRunOutput({ ...output, catalogId: LEVEL_CATALOG_ID }, context).ok, false);
  assert.equal(validateScrewPuzzleRunOutput({ ...output, levelDefinition: catalogJson.levels[0] }, context).ok, false);
  assert.equal(validateScrewPuzzleRunOutput(approvedContract(), context).ok, false);
});

test('Stage 1 exposes the game-local typed config error extension without changing game-kit', () => {
  const configError: LevelCatalogError = {
    code: 'level-config-integrity',
    reference: 'catalog-bytes',
    message: 'digest mismatch',
  };
  const baseError: ScrewPuzzleBaseRunError = configError;
  assert.equal(baseError.code, 'level-config-integrity');
});

test('Stage 1 bridges exact level-01 and level-03 seed-0 start facts into Neutral context', () => {
  const catalog = approvedContract();

  const level01Facts = seededRunStartFacts(0, 0);
  assert.equal(level01Facts.phaseCount, 1);
  assert.deepEqual(
    level01Facts.paletteInventory.map((row) => row.totalScrewCount),
    [0, 3, 0, 0, 0],
  );
  const level01Identity = mustValue(resolveLevelSnapshotIdentity(catalog, 0));
  const level01Context = mustValue(createRunOutputValidationContextFromSnapshot(
    catalog, level01Identity, level01Facts,
  ));
  assertResolvedIdentityMatches(level01Context, level01Identity);

  const level03Facts = seededRunStartFacts(2, 0);
  assert.equal(level03Facts.phaseCount, 2);
  assert.deepEqual(
    level03Facts.paletteInventory.map((row) => row.totalScrewCount),
    [15, 24, 12, 6, 0],
  );
  assert.equal(
    level03Facts.paletteInventory.reduce((sum, row) => sum + row.totalScrewCount, 0),
    57,
  );
  const level03Identity = mustValue(resolveLevelSnapshotIdentity(catalog, 2));
  const level03Context = mustValue(createRunOutputValidationContextFromSnapshot(
    catalog, level03Identity, level03Facts,
  ));
  assertResolvedIdentityMatches(level03Context, level03Identity);
  assert.deepEqual(
    Reflect.ownKeys(level03Context),
    ['resolvedLevel', 'phaseCount', 'paletteInventory'],
  );
  assert.deepEqual(
    Reflect.ownKeys(level03Context.resolvedLevel),
    [
      'levelIndex', 'levelId', 'levelRevision', 'catalogId', 'configVersion',
      'catalogDigestAlgorithm', 'catalogDigest', 'levelDefinitionDigestAlgorithm',
      'levelDefinitionDigest',
    ],
  );
  assert.equal(Object.isFrozen(level03Context), true);
  assert.equal(hasOwnKeyDeep(level03Context, 'geometry'), false);
  assert.equal(hasOwnKeyDeep(level03Context, 'definition'), false);
});

test('Stage 1 bridge maps all catalog, snapshot, and seeded-fact failures to Base config errors', () => {
  const catalog = approvedContract();
  const identity = mustValue(resolveLevelSnapshotIdentity(catalog, 2));
  const facts = seededRunStartFacts(2, 0);

  const structuralCatalog = {
    ...catalog,
    authorityPolicy: catalog.authorityPolicy,
    entries: catalog.entries,
  } as Readonly<LevelCatalogContract>;
  assertErrorCode(
    createRunOutputValidationContextFromSnapshot(structuralCatalog, identity, facts),
    'invalid-level-config',
  );

  for (const driftedIdentity of [
    { ...identity, catalogDigest: '0'.repeat(64) },
    { ...identity, levelDefinitionDigest: 'f'.repeat(64) },
  ]) {
    const result = createRunOutputValidationContextFromSnapshot(
      catalog, driftedIdentity, facts,
    );
    assertErrorCode(result, 'invalid-level-config');
    if (!result.ok) assert.equal(result.error.invariant, 'run-start-snapshot-identity');
  }

  const zeroPhase = createRunOutputValidationContextFromSnapshot(
    catalog, identity, { ...facts, phaseCount: 0 },
  );
  assertErrorCode(zeroPhase, 'invalid-level-config');
  if (!zeroPhase.ok) {
    assert.equal(zeroPhase.error.invariant, 'seeded-run-start-phase-count');
    assert.equal(
      (zeroPhase.error.cause as { readonly code?: string } | undefined)?.code,
      'invalid-run-output-validation-context',
    );
  }

  assertErrorCode(createRunOutputValidationContextFromSnapshot(
    catalog, identity, { ...facts, geometry: {} },
  ), 'invalid-level-config');

  const invalidTotal = seededRunStartFacts(2, 0);
  invalidTotal.paletteInventory[0].totalScrewCount = 16;
  const invalidInventory = createRunOutputValidationContextFromSnapshot(
    catalog, identity, invalidTotal,
  );
  assertErrorCode(invalidInventory, 'invalid-level-config');
  if (!invalidInventory.ok) {
    assert.equal(invalidInventory.error.invariant, 'seeded-run-start-palette-inventory-total');
  }
});

test('Stage 1 output validation binds exact identity, phase, palette order, and seeded totals', () => {
  const context = bridgedContext(2, 0);
  assert.equal(validateScrewPuzzleRunOutput(passedOutputForContext(context), context).ok, true);

  const wrongCatalogDigest = passedOutputForContext(context);
  wrongCatalogDigest.resolvedLevel.catalogDigest = '0'.repeat(64);
  assertOutputInvariant(wrongCatalogDigest, context, 'resolved-level-expectation');

  const wrongDefinitionDigest = passedOutputForContext(context);
  wrongDefinitionDigest.resolvedLevel.levelDefinitionDigest = 'f'.repeat(64);
  assertOutputInvariant(wrongDefinitionDigest, context, 'resolved-level-expectation');

  const wrongPhase = passedOutputForContext(context);
  wrongPhase.phaseCount = 1;
  wrongPhase.completedPhaseCount = 1;
  assertOutputInvariant(wrongPhase, context, 'phase-expectation');

  const missingPalette = passedOutputForContext(context);
  missingPalette.byPalette.pop();
  assertOutputInvariant(missingPalette, context, 'palette-shape');

  const extraPalette = passedOutputForContext(context);
  extraPalette.byPalette.push({
    paletteId: 'blue',
    totalScrewCount: 3,
    matchedScrewCount: 3,
    rackCommittedScrewCount: 0,
    remainingScrewCount: 0,
  });
  assertOutputInvariant(extraPalette, context, 'palette-shape');

  const reorderedPalette = passedOutputForContext(context);
  [reorderedPalette.byPalette[0], reorderedPalette.byPalette[1]] = [
    reorderedPalette.byPalette[1], reorderedPalette.byPalette[0],
  ];
  assertOutputInvariant(reorderedPalette, context, 'palette-expectation-identity');

  const wrongPaletteTotal = passedOutputForContext(context);
  wrongPaletteTotal.byPalette[0].totalScrewCount += 3;
  wrongPaletteTotal.byPalette[0].matchedScrewCount += 3;
  wrongPaletteTotal.totalScrewCount += 3;
  wrongPaletteTotal.removedScrewCount += 3;
  wrongPaletteTotal.matchedScrewCount += 3;
  assertOutputInvariant(wrongPaletteTotal, context, 'palette-expectation-total');
});

test('Stage 1 uses one canonical context for the exact Base wrapper and five-key envelope', () => {
  const context = bridgedContext(2, 0);
  const completion = mustValue(createScrewPuzzleBaseRunCompletion({
    output: passedOutputForContext(context),
    outputValidationContext: context,
  }));
  assert.deepEqual(
    Reflect.ownKeys(completion),
    ['output', 'outputValidationContext'],
  );
  assert.equal(completion.outputValidationContext, context);
  assert.equal(Object.isFrozen(completion), true);
  assert.equal(hasOwnKeyDeep(completion.output, 'geometry'), false);
  assert.equal(hasOwnKeyDeep(completion.output, 'definition'), false);

  const envelope = mustValue(createScrewPuzzleCompletedRun({
    runId: 'base-level-03-seed-0',
    input: { levelIndex: 2, randomSeed: 0 },
    output: completion.output,
    startedAtMs: 10,
    endedAtMs: 20,
  }, completion.outputValidationContext));
  assert.deepEqual(
    Reflect.ownKeys(envelope),
    ['runId', 'input', 'output', 'startedAtMs', 'endedAtMs'],
  );
  assert.equal('outputValidationContext' in envelope, false);
  assert.equal('outputValidationContext' in envelope.output, false);
  assert.equal('outputValidationContext' in envelope.input, false);
  assert.equal(hasOwnKeyDeep(envelope, 'geometry'), false);

  assert.equal(createScrewPuzzleBaseRunCompletion({
    output: passedOutputForContext(context),
    outputValidationContext: context,
    geometry: {},
  }).ok, false);
  assert.equal(createScrewPuzzleCompletedRun({
    ...envelope,
    outputValidationContext: context,
  }, context).ok, false);
  assert.equal(createScrewPuzzleCompletedRun({
    ...envelope,
    output: completion.output,
  }, bridgedContext(0, 0)).ok, false);
});

function descriptor() {
  return descriptorFromManifestBytes(trustedManifestBytes, catalogDigest);
}

function descriptorFromManifestBytes(bytes: Buffer, digest: string) {
  const manifest = JSON.parse(bytes.toString('utf8'));
  return {
    ...manifest,
    catalogDigest: digest,
    authorityPolicy: {
      ...manifest.authorityPolicy,
      forbiddenSources: [...manifest.authorityPolicy.forbiddenSources],
    },
    entries: manifest.entries.map((entry: Record<string, unknown>) => ({ ...entry })),
  };
}

function manifestPayload() {
  return {
    catalogId: catalogJson.catalogId,
    configVersion: catalogJson.configVersion,
    status: catalogJson.status,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    authorityPolicy: {
      ...catalogJson.authorityPolicy,
      forbiddenSources: [...catalogJson.authorityPolicy.forbiddenSources],
    },
    entries: catalogJson.levels.map((level: Record<string, unknown>) => ({
      levelIndex: level.levelIndex,
      levelId: level.levelId,
      revision: level.revision,
      levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
      levelDefinitionDigest: sha256(levelDefinitionFixtureBytes[level.levelIndex as number]),
    })),
  };
}

function approvedContract(): Readonly<LevelCatalogContract> {
  return mustValue(createLevelCatalogContract(
    descriptor(), catalogDigest, definitionDigestRecords(),
  ));
}

function definitionDigestRecords() {
  return CONFIGURED_LEVEL_IDS.map((levelId, levelIndex) => ({
    levelIndex,
    levelId,
    levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM as string,
    levelDefinitionDigest: sha256(levelDefinitionFixtureBytes[levelIndex]),
  }));
}

interface MutableSeededRunStartFacts {
  phaseCount: number;
  paletteInventory: Array<{
    paletteId: PaletteId;
    totalScrewCount: number;
  }>;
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

interface MutablePaletteFixture {
  paletteId: string;
  totalScrewCount: number;
  matchedScrewCount: number;
  rackCommittedScrewCount: number;
  remainingScrewCount: number;
}

interface MutableRunOutputFixture {
  outcome: {
    kind: 'passed';
    reason: 'all-phases-cleared';
  };
  resolvedLevel: MutableResolvedLevelFixture;
  phaseCount: number;
  completedPhaseCount: number;
  totalScrewCount: number;
  removedScrewCount: number;
  matchedScrewCount: number;
  rackCommittedScrewCount: number;
  remainingScrewCount: number;
  byPalette: MutablePaletteFixture[];
  outstandingReservationCount: number;
  activeTransferCount: number;
  activeTripleRemovalCount: number;
}

interface CatalogLevelFixture {
  readonly phases: readonly {
    readonly geometry: {
      readonly expectedHoleCount: number;
    };
  }[];
  readonly screws: {
    readonly paletteIds: readonly string[];
    readonly matchSize: number;
  };
}

function seededRunStartFacts(
  levelIndex: number,
  seed: number,
): MutableSeededRunStartFacts {
  const level = catalogJson.levels[levelIndex] as CatalogLevelFixture;
  const stream = mustValue(createMulberry32Random(seed));
  const paletteIds = level.screws.paletteIds.map((id) => mustValue(createPaletteId(id)));
  const totals = new Map<PaletteId, number>(paletteIds.map((id) => [id, 0]));

  for (const phase of level.phases) {
    const holeCount = phase.geometry.expectedHoleCount;
    assert.equal(holeCount % level.screws.matchSize, 0);
    for (let triple = 0; triple < holeCount / level.screws.matchSize; triple += 1) {
      const paletteIndex = Math.floor(stream.nextFloat() * paletteIds.length);
      const paletteId = paletteIds[paletteIndex];
      totals.set(paletteId, mustNumber(totals.get(paletteId)) + level.screws.matchSize);
    }
    // Fisher-Yates changes order, not totals, but its draws advance the single
    // stream before the next configured phase.
    for (let index = holeCount - 1; index > 0; index -= 1) stream.nextFloat();
  }

  const facts = {
    phaseCount: level.phases.length,
    paletteInventory: paletteIds.map((paletteId) => ({
      paletteId,
      totalScrewCount: mustNumber(totals.get(paletteId)),
    })),
  };
  const contractWitness: SeededRunStartFacts = facts;
  assert.equal(contractWitness.phaseCount, level.phases.length);
  return facts;
}

function bridgedContext(
  levelIndex: number,
  seed: number,
): CanonicalScrewPuzzleRunOutputValidationContext {
  const catalog = approvedContract();
  const identity = mustValue(resolveLevelSnapshotIdentity(catalog, levelIndex));
  return mustValue(createRunOutputValidationContextFromSnapshot(
    catalog,
    identity,
    seededRunStartFacts(levelIndex, seed),
  ));
}

function passedOutputForContext(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): MutableRunOutputFixture {
  const byPalette = context.paletteInventory.map((row) => ({
    paletteId: row.paletteId,
    totalScrewCount: row.totalScrewCount,
    matchedScrewCount: row.totalScrewCount,
    rackCommittedScrewCount: 0,
    remainingScrewCount: 0,
  }));
  const totalScrewCount = byPalette.reduce(
    (sum, row) => sum + row.totalScrewCount,
    0,
  );
  return {
    outcome: { kind: 'passed', reason: 'all-phases-cleared' },
    resolvedLevel: { ...context.resolvedLevel },
    phaseCount: context.phaseCount,
    completedPhaseCount: context.phaseCount,
    totalScrewCount,
    removedScrewCount: totalScrewCount,
    matchedScrewCount: totalScrewCount,
    rackCommittedScrewCount: 0,
    remainingScrewCount: 0,
    byPalette,
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeTripleRemovalCount: 0,
  };
}

function assertResolvedIdentityMatches(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
  identity: Readonly<{
    catalogId: string;
    configVersion: string;
    catalogDigestAlgorithm: string;
    catalogDigest: string;
    levelIndex: number;
    levelId: string;
    levelRevision: number;
    levelDefinitionDigestAlgorithm: string;
    levelDefinitionDigest: string;
  }>,
): void {
  assert.deepEqual(context.resolvedLevel, {
    levelIndex: identity.levelIndex,
    levelId: identity.levelId,
    levelRevision: identity.levelRevision,
    catalogId: identity.catalogId,
    configVersion: identity.configVersion,
    catalogDigestAlgorithm: identity.catalogDigestAlgorithm,
    catalogDigest: identity.catalogDigest,
    levelDefinitionDigestAlgorithm: identity.levelDefinitionDigestAlgorithm,
    levelDefinitionDigest: identity.levelDefinitionDigest,
  });
}

function assertOutputInvariant(
  value: unknown,
  context: CanonicalScrewPuzzleRunOutputValidationContext,
  invariant: string,
): void {
  const result = validateScrewPuzzleRunOutput(value, context);
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected output invariant ${invariant} to fail.`);
  assert.equal(result.error.invariant, invariant);
}

function hasOwnKeyDeep(value: unknown, target: string): boolean {
  if (typeof value !== 'object' || value === null) return false;
  if (Reflect.ownKeys(value).includes(target)) return true;
  return Reflect.ownKeys(value).some((key) =>
    hasOwnKeyDeep((value as Record<PropertyKey, unknown>)[key], target));
}

function mustNumber(value: number | undefined): number {
  if (value === undefined) assert.fail('Expected seeded palette total.');
  return value;
}

function sha256(value: NodeJS.ArrayBufferView): string {
  return createHash('sha256').update(value).digest('hex');
}

function assertErrorCode<T>(
  result: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: LevelCatalogError },
  code: LevelCatalogError['code'],
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected ${code}, received success.`);
  assert.equal(result.error.code, code);
}

function mustValue<T, E>(
  result: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E },
): T {
  if (!result.ok) assert.fail(`Expected success, received ${JSON.stringify(result.error)}.`);
  return result.value;
}

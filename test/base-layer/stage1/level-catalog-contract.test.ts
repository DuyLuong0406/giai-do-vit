import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  CONFIGURED_LEVEL_IDS,
  createLevelCatalogContract,
  FORBIDDEN_LEVEL_DATA_SOURCES,
  LEVEL_CATALOG_CONFIG_VERSION,
  LEVEL_CATALOG_DIGEST_ALGORITHM,
  LEVEL_CATALOG_ID,
  LEVEL_CATALOG_STATUS,
  LEVEL_DEFINITION_DIGEST_ALGORITHM,
  resolveLevelSnapshotIdentity,
  type LevelCatalogContract,
  type LevelCatalogError,
  type ScrewPuzzleBaseRunError,
} from '../../../assets/app/gameplay/contracts/level-catalog.ts';
import {
  createScrewPuzzleRunInput,
  validateScrewPuzzleRunOutput,
  type ScrewPuzzleRunOutput,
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

test('Stage 1 preserves exact two-field RunInput and keeps catalog out of RunInput/RunOutput', () => {
  const input = mustValue(createScrewPuzzleRunInput({ levelIndex: 0, randomSeed: 0 }));
  assert.deepEqual(Reflect.ownKeys(input), ['levelIndex', 'randomSeed']);
  assert.equal(Object.isFrozen(input), true);

  assert.equal(createScrewPuzzleRunInput({ ...input, catalogId: LEVEL_CATALOG_ID }).ok, false);
  assert.equal(createScrewPuzzleRunInput({ ...input, levelId: 'level-01' }).ok, false);
  assert.equal(createScrewPuzzleRunInput({ ...input, catalogDigest }).ok, false);
  assert.equal(createScrewPuzzleRunInput(approvedContract()).ok, false);

  assert.equal(validateScrewPuzzleRunOutput({ ...historicalPassOutput(), catalogId: LEVEL_CATALOG_ID }).ok, false);
  assert.equal(validateScrewPuzzleRunOutput({ ...historicalPassOutput(), levelDefinition: catalogJson.levels[0] }).ok, false);
  assert.equal(validateScrewPuzzleRunOutput(approvedContract()).ok, false);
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

function historicalPassOutput(): ScrewPuzzleRunOutput {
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

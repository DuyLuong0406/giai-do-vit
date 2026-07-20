import type { Result } from '../../../game-kit/src/core/result.ts';
import {
  createScrewPuzzleRunOutputValidationContext,
  type BaseRunError,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type InvalidLevelConfigRunError,
  type LevelConfigIntegrityRunError,
  type LevelNotFoundRunError,
  type PaletteScrewInventoryExpectation,
} from '../../contracts/base-run.ts';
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
  type ConfiguredLevelId,
  type ExactPackagedLevelDefinitionDigestRecord,
  type LevelCatalogContractError,
  type LevelCatalogDigest,
  type LevelDefinitionDigest,
  type LevelIndex,
} from '../../contracts/level-catalog.ts';

export {
  CONFIGURED_LEVEL_IDS,
  createLevelIndex,
  LEVEL_CATALOG_CONFIG_VERSION,
  LEVEL_CATALOG_DIGEST_ALGORITHM,
  LEVEL_CATALOG_ID,
  LEVEL_DEFINITION_DIGEST_ALGORITHM,
  LEVEL_DEFINITION_REVISION,
} from '../../contracts/level-catalog.ts';
export type {
  ConfiguredLevelId,
  ExactPackagedLevelDefinitionDigestRecord,
  LevelCatalogDigest,
  LevelDefinitionDigest,
  LevelIndex,
} from '../../contracts/level-catalog.ts';

export const LEVEL_CATALOG_STATUS = 'replacement-gate-0-approved' as const;

export const FORBIDDEN_LEVEL_DATA_SOURCES = Object.freeze([
  'screenshot-pixels',
  'ocr',
  'scene-capture',
  'previous-run-output',
  'implicit-modulo-repeat',
  'generated-missing-level',
] as const);

const canonicalSummaryByBaseCatalog = new WeakMap<
  object,
  CanonicalLevelCatalogSummary
>();

export interface LevelCatalogAuthorityPolicy {
  readonly levelDataSource: 'validated-project-catalog-only';
  readonly lookup: 'exact-level-index';
  readonly missingEntry: 'hard-fail-before-interaction';
  readonly invalidEntry: 'hard-fail-before-interaction';
  readonly forbiddenSources: typeof FORBIDDEN_LEVEL_DATA_SOURCES;
  readonly qcTargetsAreMetadataOnly: true;
}

export interface LevelCatalogEntryIdentity {
  readonly levelIndex: LevelIndex;
  readonly levelId: ConfiguredLevelId;
  readonly revision: typeof LEVEL_DEFINITION_REVISION;
  readonly levelDefinitionDigestAlgorithm: typeof LEVEL_DEFINITION_DIGEST_ALGORITHM;
  readonly levelDefinitionDigest: LevelDefinitionDigest;
}

export interface LevelCatalogIdentity {
  readonly catalogId: typeof LEVEL_CATALOG_ID;
  readonly configVersion: typeof LEVEL_CATALOG_CONFIG_VERSION;
  readonly status: typeof LEVEL_CATALOG_STATUS;
  /**
   * SHA-256 of the exact packaged catalog bytes, before parsing and without
   * newline normalization or JSON reserialization. The digest is transported
   * beside the payload, never embedded inside the bytes it hashes.
   */
  readonly catalogDigestAlgorithm: typeof LEVEL_CATALOG_DIGEST_ALGORITHM;
  readonly catalogDigest: LevelCatalogDigest;
}

export interface LevelCatalogContract extends LevelCatalogIdentity {
  readonly authorityPolicy: Readonly<LevelCatalogAuthorityPolicy>;
  readonly entries: readonly Readonly<LevelCatalogEntryIdentity>[];
}

export interface ResolvedLevelSnapshotIdentity extends LevelCatalogIdentity {
  readonly levelIndex: LevelIndex;
  readonly levelId: ConfiguredLevelId;
  readonly levelRevision: typeof LEVEL_DEFINITION_REVISION;
  readonly levelDefinitionDigestAlgorithm: typeof LEVEL_DEFINITION_DIGEST_ALGORITHM;
  readonly levelDefinitionDigest: LevelDefinitionDigest;
}

export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer Item)[]
    ? readonly DeepReadonly<Item>[]
    : T extends object
      ? { readonly [Key in keyof T]: DeepReadonly<T[Key]> }
      : T;

export interface ResolvedLevelSnapshot<TDefinition extends object> {
  readonly identity: Readonly<ResolvedLevelSnapshotIdentity>;
  /** A detached, recursively immutable Base-private definition. */
  readonly definition: DeepReadonly<TDefinition>;
}

export type LevelNotFoundError = LevelNotFoundRunError;
export type InvalidLevelConfigError = InvalidLevelConfigRunError;
export type LevelConfigIntegrityError = LevelConfigIntegrityRunError;

export type LevelCatalogError =
  | LevelNotFoundError
  | InvalidLevelConfigError
  | LevelConfigIntegrityError;

/** Compatibility name retained without creating a second error authority. */
export type ScrewPuzzleBaseRunError = BaseRunError;

/**
 * Output-relevant facts copied after deterministic construction from the
 * detached frozen Base snapshot. They are captured before interaction and are
 * never reconstructed from terminal output.
 */
export interface SeededRunStartFacts {
  readonly phaseCount: number;
  readonly paletteInventory: readonly Readonly<PaletteScrewInventoryExpectation>[];
}

export type RunStartValidationContextError = LevelCatalogError;

/**
 * Stage 2 implements this against an injected, already packaged catalog. This
 * Stage 1 contract performs no loading and contains no gameplay behavior.
 */
export interface LevelCatalogRepository<TDefinition extends object> {
  readonly identity: Readonly<LevelCatalogIdentity>;
  resolve(
    levelIndex: LevelIndex,
  ): Result<Readonly<ResolvedLevelSnapshot<TDefinition>>, LevelCatalogError>;
}

/**
 * Canonicalizes the approved catalog header after an outer package adapter has
 * computed SHA-256 over the exact raw bytes. No parsing or asset I/O occurs here.
 */
export function createLevelCatalogContract(
  value: unknown,
  exactPackagedBytesDigest: unknown,
  actualExactPackagedLevelDefinitionDigests: unknown,
): Result<Readonly<LevelCatalogContract>, LevelCatalogError> {
  const keys = [
    'catalogId', 'configVersion', 'status', 'catalogDigestAlgorithm',
    'catalogDigest', 'authorityPolicy', 'entries',
  ] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, keys)) {
    return invalidConfig('catalog-shape', `Catalog contract must contain exactly: ${keys.join(', ')}.`);
  }
  if (value.catalogId !== LEVEL_CATALOG_ID
    || value.configVersion !== LEVEL_CATALOG_CONFIG_VERSION
    || value.status !== LEVEL_CATALOG_STATUS
    || value.catalogDigestAlgorithm !== LEVEL_CATALOG_DIGEST_ALGORITHM) {
    return invalidConfig('catalog-identity', 'Catalog ID, version, status, or digest algorithm is not the approved identity.');
  }
  if (!isLowercaseSha256(value.catalogDigest) || !isLowercaseSha256(exactPackagedBytesDigest)) {
    return integrityError('catalog-bytes', 'Catalog digests must be 64-character lowercase SHA-256 hex strings.');
  }
  if (value.catalogDigest !== exactPackagedBytesDigest) {
    return integrityError(
      'catalog-bytes',
      'Claimed catalog digest does not match the SHA-256 of the exact packaged bytes.',
      value.catalogDigest,
      exactPackagedBytesDigest,
    );
  }

  const authorityPolicy = canonicalAuthorityPolicy(value.authorityPolicy);
  if (!authorityPolicy.ok) return authorityPolicy;
  if (!Array.isArray(value.entries)
    || !hasExactArrayElements(value.entries)
    || value.entries.length !== CONFIGURED_LEVEL_IDS.length) {
    return invalidConfig('catalog-entry-count', 'Catalog must contain exactly ten entry identities.');
  }
  const actualLevelDefinitionDigests = canonicalActualLevelDefinitionDigests(
    actualExactPackagedLevelDefinitionDigests,
  );
  if (!actualLevelDefinitionDigests.ok) return actualLevelDefinitionDigests;
  const entries: Readonly<LevelCatalogEntryIdentity>[] = [];
  for (let index = 0; index < CONFIGURED_LEVEL_IDS.length; index += 1) {
    const entry = value.entries[index];
    const entryKeys = [
      'levelIndex', 'levelId', 'revision', 'levelDefinitionDigestAlgorithm',
      'levelDefinitionDigest',
    ] as const;
    if (!isRecord(entry) || !hasExactOwnKeys(entry, entryKeys)) {
      return invalidConfig(
        'catalog-entry-shape',
        `Each trusted manifest entry must contain exactly: ${entryKeys.join(', ')}.`,
        index,
        `entries/${index}`,
      );
    }
    const levelIndex = createLevelIndex(index);
    if (!levelIndex.ok) {
      return invalidConfig('catalog-entry-index', levelIndex.error.message);
    }
    if (entry.levelIndex !== index || entry.levelId !== CONFIGURED_LEVEL_IDS[index]) {
      return invalidConfig('catalog-entry-identity', `Entry ${index} must be ${CONFIGURED_LEVEL_IDS[index]}.`, levelIndex.value, `entries/${index}`);
    }
    if (entry.revision !== LEVEL_DEFINITION_REVISION) {
      return invalidConfig(
        'catalog-entry-revision',
        `Entry revision must be ${LEVEL_DEFINITION_REVISION}.`,
        levelIndex.value,
        `entries/${index}/revision`,
      );
    }
    if (entry.levelDefinitionDigestAlgorithm !== LEVEL_DEFINITION_DIGEST_ALGORITHM) {
      return invalidConfig(
        'catalog-entry-level-definition-digest-algorithm',
        `Manifest entry ${index} must use ${LEVEL_DEFINITION_DIGEST_ALGORITHM}.`,
        levelIndex.value,
        `entries/${index}/levelDefinitionDigestAlgorithm`,
      );
    }
    if (!isLowercaseSha256(entry.levelDefinitionDigest)) {
      return integrityError(
        `${CONFIGURED_LEVEL_IDS[index]}-manifest-digest`,
        `Manifest entry ${index} must contain a 64-character lowercase SHA-256 digest.`,
      );
    }
    const actualRecord = actualLevelDefinitionDigests.value[index];
    if (entry.levelDefinitionDigest !== actualRecord.levelDefinitionDigest) {
      return integrityError(
        `${CONFIGURED_LEVEL_IDS[index]}-bytes`,
        `Packaged bytes for ${CONFIGURED_LEVEL_IDS[index]} do not match the digest bound by the trusted catalog manifest.`,
        entry.levelDefinitionDigest,
        actualRecord.levelDefinitionDigest,
      );
    }
    entries.push(Object.freeze({
      levelIndex: levelIndex.value,
      levelId: CONFIGURED_LEVEL_IDS[index],
      revision: LEVEL_DEFINITION_REVISION,
      levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
      levelDefinitionDigest: entry.levelDefinitionDigest as LevelDefinitionDigest,
    }));
  }

  const canonicalSummary = createLevelCatalogSummary({
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest: value.catalogDigest,
    entries: entries.map((entry) => ({
      levelIndex: entry.levelIndex,
      levelId: entry.levelId,
      displayNumber: entry.levelIndex + 1,
      revision: entry.revision,
      levelDefinitionDigestAlgorithm: entry.levelDefinitionDigestAlgorithm,
      levelDefinitionDigest: entry.levelDefinitionDigest,
    })),
  }, exactPackagedBytesDigest, actualExactPackagedLevelDefinitionDigests);
  if (!canonicalSummary.ok) {
    return fromNeutralCatalogError(canonicalSummary.error);
  }

  const catalog = Object.freeze({
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    status: LEVEL_CATALOG_STATUS,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest: value.catalogDigest as LevelCatalogDigest,
    authorityPolicy: authorityPolicy.value,
    entries: Object.freeze(entries),
  });
  canonicalSummaryByBaseCatalog.set(catalog, canonicalSummary.value);
  return success(catalog);
}

/** Exact lookup only: no modulo, default, generation, screenshot, or output fallback. */
export function resolveLevelSnapshotIdentity(
  catalog: Readonly<LevelCatalogContract>,
  levelIndex: unknown,
): Result<Readonly<ResolvedLevelSnapshotIdentity>, LevelCatalogError> {
  const canonicalSummary = canonicalSummaryByBaseCatalog.get(catalog);
  if (!canonicalSummary) {
    return invalidConfig(
      'catalog-canonical-proof',
      'Catalog lookup requires the verified result of createLevelCatalogContract().',
    );
  }
  const validatedLevelIndex = createLevelIndex(levelIndex);
  if (!validatedLevelIndex.ok) {
    return invalidConfig('level-index-domain', validatedLevelIndex.error.message);
  }
  const availability = getLevelCatalogAvailability(
    canonicalSummary,
    validatedLevelIndex.value,
  );
  if (availability.kind !== 'available') {
    return failure(Object.freeze({
      code: 'level-not-found',
      levelIndex: validatedLevelIndex.value,
      message: `No exact configured level exists at index ${validatedLevelIndex.value}.`,
    }));
  }
  const entry = catalog.entries[validatedLevelIndex.value];
  if (!entry
    || entry.levelIndex !== availability.entry.levelIndex
    || entry.levelId !== availability.entry.levelId
    || entry.revision !== availability.entry.revision
    || entry.levelDefinitionDigestAlgorithm
      !== availability.entry.levelDefinitionDigestAlgorithm
    || entry.levelDefinitionDigest !== availability.entry.levelDefinitionDigest) {
    return invalidConfig(
      'catalog-neutral-identity',
      'Base catalog entry must exactly match the verified canonical neutral identity.',
      validatedLevelIndex.value,
    );
  }
  return success(Object.freeze({
    catalogId: catalog.catalogId,
    configVersion: catalog.configVersion,
    status: catalog.status,
    catalogDigestAlgorithm: catalog.catalogDigestAlgorithm,
    catalogDigest: catalog.catalogDigest,
    levelIndex: entry.levelIndex,
    levelId: entry.levelId,
    levelRevision: entry.revision,
    levelDefinitionDigestAlgorithm: entry.levelDefinitionDigestAlgorithm,
    levelDefinitionDigest: entry.levelDefinitionDigest,
  }));
}

/**
 * Bridges a verified Base catalog, its resolved snapshot identity and seeded
 * run-start accounting into the canonical neutral output-validation context.
 * The returned context contains only nine identity fields, phase count and
 * ordered palette totals; private definitions and geometry never cross it.
 */
export function createRunOutputValidationContextFromSnapshot(
  catalog: Readonly<LevelCatalogContract>,
  snapshotIdentity: unknown,
  seededRunStartFacts: unknown,
): Result<
  CanonicalScrewPuzzleRunOutputValidationContext,
  LevelCatalogError
> {
  const canonicalSummary = canonicalSummaryByBaseCatalog.get(catalog);
  if (!canonicalSummary) {
    return invalidConfig(
      'catalog-canonical-proof',
      'Run-start validation requires the verified result of createLevelCatalogContract().',
    );
  }

  const identityKeys = [
    'catalogId', 'configVersion', 'status', 'catalogDigestAlgorithm',
    'catalogDigest', 'levelIndex', 'levelId', 'levelRevision',
    'levelDefinitionDigestAlgorithm', 'levelDefinitionDigest',
  ] as const;
  if (!isRecord(snapshotIdentity) || !hasExactOwnKeys(snapshotIdentity, identityKeys)) {
    return invalidConfig(
      'run-start-snapshot-identity-shape',
      `Resolved snapshot identity must contain exactly: ${identityKeys.join(', ')}.`,
    );
  }

  const expectedIdentity = resolveLevelSnapshotIdentity(
    catalog,
    snapshotIdentity.levelIndex,
  );
  if (!expectedIdentity.ok) return expectedIdentity;
  for (const key of identityKeys) {
    if (snapshotIdentity[key] !== expectedIdentity.value[key]) {
      return invalidConfig(
        'run-start-snapshot-identity',
        `Resolved snapshot identity field ${key} does not match the verified catalog.`,
        expectedIdentity.value.levelIndex,
        `identity/${key}`,
      );
    }
  }

  const runStartKeys = ['phaseCount', 'paletteInventory'] as const;
  if (!isRecord(seededRunStartFacts)
    || !hasExactOwnKeys(seededRunStartFacts, runStartKeys)) {
    return invalidConfig(
      'seeded-run-start-facts-shape',
      `Seeded run-start facts must contain exactly: ${runStartKeys.join(', ')}.`,
      expectedIdentity.value.levelIndex,
    );
  }

  const context = createScrewPuzzleRunOutputValidationContext(canonicalSummary, {
    levelIndex: expectedIdentity.value.levelIndex,
    phaseCount: seededRunStartFacts.phaseCount,
    paletteInventory: seededRunStartFacts.paletteInventory,
  });
  if (!context.ok) {
    return invalidConfig(
      `seeded-run-start-${context.error.invariant}`,
      context.error.message,
      expectedIdentity.value.levelIndex,
      `seededRunStartFacts/${context.error.invariant}`,
      context.error,
    );
  }
  return context;
}

/**
 * The trusted catalog manifest binds an expected digest to every entry and is
 * itself covered by catalogDigest. Independently, the outer package adapter
 * hashes each individual packaged level-definition resource before parsing and
 * passes this exact-order actual-digest list without newline normalization or
 * reserialization. The manifest and level resources are separate, so neither
 * digest is embedded in the bytes it hashes. This contract compares/copies
 * identities only and performs no I/O.
 */
function canonicalActualLevelDefinitionDigests(
  value: unknown,
): Result<readonly Readonly<ExactPackagedLevelDefinitionDigestRecord>[], LevelCatalogError> {
  if (!Array.isArray(value)
    || !hasExactArrayElements(value)
    || value.length !== CONFIGURED_LEVEL_IDS.length) {
    return invalidConfig(
      'level-definition-digest-count',
      'The package adapter must supply exactly ten level-definition digest records.',
    );
  }
  const records: Readonly<ExactPackagedLevelDefinitionDigestRecord>[] = [];
  for (let index = 0; index < CONFIGURED_LEVEL_IDS.length; index += 1) {
    const levelIndex = createLevelIndex(index);
    if (!levelIndex.ok) {
      return invalidConfig('level-definition-digest-index', levelIndex.error.message);
    }
    const record = value[index];
    const keys = [
      'levelIndex', 'levelId', 'levelDefinitionDigestAlgorithm',
      'levelDefinitionDigest',
    ] as const;
    if (!isRecord(record) || !hasExactOwnKeys(record, keys)) {
      return invalidConfig(
        'level-definition-digest-shape',
        `Digest record ${index} must contain exactly: ${keys.join(', ')}.`,
        levelIndex.value,
        `levelDefinitionDigests/${index}`,
      );
    }
    if (record.levelIndex !== index || record.levelId !== CONFIGURED_LEVEL_IDS[index]) {
      return invalidConfig(
        'level-definition-digest-identity',
        `Digest record ${index} must identify ${CONFIGURED_LEVEL_IDS[index]} in exact order.`,
        levelIndex.value,
        `levelDefinitionDigests/${index}`,
      );
    }
    if (record.levelDefinitionDigestAlgorithm !== LEVEL_DEFINITION_DIGEST_ALGORITHM) {
      return invalidConfig(
        'level-definition-digest-algorithm',
        `Digest record ${index} must use ${LEVEL_DEFINITION_DIGEST_ALGORITHM}.`,
        levelIndex.value,
        `levelDefinitionDigests/${index}/levelDefinitionDigestAlgorithm`,
      );
    }
    if (!isLowercaseSha256(record.levelDefinitionDigest)) {
      return integrityError(
        `${CONFIGURED_LEVEL_IDS[index]}-bytes`,
        `Digest record ${index} must contain a 64-character lowercase SHA-256 digest.`,
      );
    }
    records.push(Object.freeze({
      levelIndex: levelIndex.value,
      levelId: CONFIGURED_LEVEL_IDS[index],
      levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
      levelDefinitionDigest: record.levelDefinitionDigest as LevelDefinitionDigest,
    }));
  }
  return success(Object.freeze(records));
}

function fromNeutralCatalogError(
  error: LevelCatalogContractError,
): Result<never, LevelCatalogError> {
  if (error.code === 'level-catalog-integrity') {
    return integrityError(
      error.reference,
      error.message,
      error.expectedDigest,
      error.actualDigest,
    );
  }
  return invalidConfig(
    `neutral-${error.invariant}`,
    error.message,
    error.entryIndex,
    error.path,
  );
}

function canonicalAuthorityPolicy(
  value: unknown,
): Result<Readonly<LevelCatalogAuthorityPolicy>, LevelCatalogError> {
  const keys = [
    'levelDataSource', 'lookup', 'missingEntry', 'invalidEntry',
    'forbiddenSources', 'qcTargetsAreMetadataOnly',
  ] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, keys)) {
    return invalidConfig('authority-policy-shape', `authorityPolicy must contain exactly: ${keys.join(', ')}.`);
  }
  if (value.levelDataSource !== 'validated-project-catalog-only'
    || value.lookup !== 'exact-level-index'
    || value.missingEntry !== 'hard-fail-before-interaction'
    || value.invalidEntry !== 'hard-fail-before-interaction'
    || value.qcTargetsAreMetadataOnly !== true
    || !Array.isArray(value.forbiddenSources)
    || value.forbiddenSources.length !== FORBIDDEN_LEVEL_DATA_SOURCES.length
    || !FORBIDDEN_LEVEL_DATA_SOURCES.every((source, index) => value.forbiddenSources[index] === source)) {
    return invalidConfig('authority-policy', 'Catalog authority must be exact lookup with every fallback source forbidden.');
  }
  return success(Object.freeze({
    levelDataSource: 'validated-project-catalog-only',
    lookup: 'exact-level-index',
    missingEntry: 'hard-fail-before-interaction',
    invalidEntry: 'hard-fail-before-interaction',
    forbiddenSources: FORBIDDEN_LEVEL_DATA_SOURCES,
    qcTargetsAreMetadataOnly: true,
  }));
}

function invalidConfig(
  invariant: string,
  message: string,
  levelIndex?: number,
  path?: string,
  cause?: unknown,
): Result<never, LevelCatalogError> {
  return failure(Object.freeze({
    code: 'invalid-level-config', invariant, message,
    ...(levelIndex === undefined ? {} : { levelIndex: levelIndex as LevelIndex }),
    ...(path === undefined ? {} : { path }),
    ...(cause === undefined ? {} : { cause }),
  }));
}

function integrityError(
  reference: string,
  message: string,
  expectedDigest?: string,
  actualDigest?: string,
): Result<never, LevelCatalogError> {
  return failure(Object.freeze({
    code: 'level-config-integrity', reference, message,
    ...(expectedDigest === undefined ? {} : { expectedDigest }),
    ...(actualDigest === undefined ? {} : { actualDigest }),
  }));
}

function success<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

function failure<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

function isLowercaseSha256(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactOwnKeys(value: object, expected: readonly string[]): boolean {
  const keys = Reflect.ownKeys(value);
  return keys.length === expected.length
    && keys.every((key) => typeof key === 'string' && expected.includes(key));
}

function hasExactArrayElements(value: readonly unknown[]): boolean {
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1 || !keys.includes('length')) return false;
  for (let index = 0; index < value.length; index += 1) {
    if (!keys.includes(String(index))) return false;
  }
  return true;
}

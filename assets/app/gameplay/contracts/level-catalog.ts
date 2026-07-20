import type { BaseRunError } from '../../../game-kit/src/core/Gearbox.ts';
import type { Result } from '../../../game-kit/src/core/result.ts';
import type { LevelIndex } from '../../contracts/base-run.ts';

declare const LEVEL_CATALOG_DIGEST_BRAND: unique symbol;
declare const LEVEL_DEFINITION_DIGEST_BRAND: unique symbol;

export const LEVEL_CATALOG_ID = 'giai-do-vit.base-levels' as const;
export const LEVEL_CATALOG_CONFIG_VERSION = '1.0.1-gate0-approved' as const;
export const LEVEL_CATALOG_STATUS = 'replacement-gate-0-approved' as const;
export const LEVEL_CATALOG_DIGEST_ALGORITHM = 'sha256-exact-packaged-bytes-v1' as const;
export const LEVEL_DEFINITION_DIGEST_ALGORITHM = 'sha256-exact-packaged-level-definition-bytes-v1' as const;

export const CONFIGURED_LEVEL_IDS = Object.freeze([
  'level-01', 'level-02', 'level-03', 'level-04', 'level-05',
  'level-06', 'level-07', 'level-08', 'level-09', 'level-10',
] as const);

export const FORBIDDEN_LEVEL_DATA_SOURCES = Object.freeze([
  'screenshot-pixels',
  'ocr',
  'scene-capture',
  'previous-run-output',
  'implicit-modulo-repeat',
  'generated-missing-level',
] as const);

export type ConfiguredLevelId = (typeof CONFIGURED_LEVEL_IDS)[number];
export type LevelCatalogDigest = string & {
  readonly [LEVEL_CATALOG_DIGEST_BRAND]: 'LevelCatalogDigest';
};
export type LevelDefinitionDigest = string & {
  readonly [LEVEL_DEFINITION_DIGEST_BRAND]: 'LevelDefinitionDigest';
};

export interface ExactPackagedLevelDefinitionDigestRecord {
  readonly levelIndex: number;
  readonly levelId: ConfiguredLevelId;
  readonly levelDefinitionDigestAlgorithm: typeof LEVEL_DEFINITION_DIGEST_ALGORITHM;
  readonly levelDefinitionDigest: LevelDefinitionDigest;
}

export interface LevelCatalogAuthorityPolicy {
  readonly levelDataSource: 'validated-project-catalog-only';
  readonly lookup: 'exact-level-index';
  readonly missingEntry: 'hard-fail-before-interaction';
  readonly invalidEntry: 'hard-fail-before-interaction';
  readonly forbiddenSources: typeof FORBIDDEN_LEVEL_DATA_SOURCES;
  readonly qcTargetsAreMetadataOnly: true;
}

export interface LevelCatalogEntryIdentity {
  readonly levelIndex: number;
  readonly levelId: ConfiguredLevelId;
  readonly revision: number;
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
  readonly levelIndex: number;
  readonly levelId: ConfiguredLevelId;
  readonly levelRevision: number;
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

export interface LevelNotFoundError {
  readonly code: 'level-not-found';
  readonly levelIndex: number;
  readonly message: string;
}

export interface InvalidLevelConfigError {
  readonly code: 'invalid-level-config';
  readonly invariant: string;
  readonly message: string;
  readonly levelIndex?: number;
  readonly path?: string;
  readonly cause?: unknown;
}

export interface LevelConfigIntegrityError {
  readonly code: 'level-config-integrity';
  readonly reference: string;
  readonly message: string;
  readonly expectedDigest?: string;
  readonly actualDigest?: string;
  readonly cause?: unknown;
}

export type LevelCatalogError =
  | LevelNotFoundError
  | InvalidLevelConfigError
  | LevelConfigIntegrityError;

/** Game-local extension because the pinned game-kit BaseRunError has no config errors. */
export type ScrewPuzzleBaseRunError = BaseRunError | LevelCatalogError;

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
  if (!Array.isArray(value.entries) || value.entries.length !== CONFIGURED_LEVEL_IDS.length) {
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
    if (entry.levelIndex !== index || entry.levelId !== CONFIGURED_LEVEL_IDS[index]) {
      return invalidConfig('catalog-entry-identity', `Entry ${index} must be ${CONFIGURED_LEVEL_IDS[index]}.`, index, `entries/${index}`);
    }
    if (!Number.isSafeInteger(entry.revision) || (entry.revision as number) < 1) {
      return invalidConfig('catalog-entry-revision', 'Entry revision must be a positive safe integer.', index, `entries/${index}/revision`);
    }
    if (entry.levelDefinitionDigestAlgorithm !== LEVEL_DEFINITION_DIGEST_ALGORITHM) {
      return invalidConfig(
        'catalog-entry-level-definition-digest-algorithm',
        `Manifest entry ${index} must use ${LEVEL_DEFINITION_DIGEST_ALGORITHM}.`,
        index,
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
      levelIndex: index,
      levelId: CONFIGURED_LEVEL_IDS[index],
      revision: entry.revision as number,
      levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
      levelDefinitionDigest: entry.levelDefinitionDigest as LevelDefinitionDigest,
    }));
  }

  return success(Object.freeze({
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    status: LEVEL_CATALOG_STATUS,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest: value.catalogDigest as LevelCatalogDigest,
    authorityPolicy: authorityPolicy.value,
    entries: Object.freeze(entries),
  }));
}

/** Exact lookup only: no modulo, default, generation, screenshot, or output fallback. */
export function resolveLevelSnapshotIdentity(
  catalog: Readonly<LevelCatalogContract>,
  levelIndex: unknown,
): Result<Readonly<ResolvedLevelSnapshotIdentity>, LevelCatalogError> {
  if (!Number.isSafeInteger(levelIndex) || (levelIndex as number) < 0) {
    return invalidConfig('level-index-domain', 'levelIndex must be a non-negative safe integer.');
  }
  const numericIndex = levelIndex as number;
  const entry = catalog.entries.find((candidate) => candidate.levelIndex === numericIndex);
  if (!entry) {
    return failure(Object.freeze({
      code: 'level-not-found',
      levelIndex: numericIndex,
      message: `No exact configured level exists at index ${numericIndex}.`,
    }));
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
  if (!Array.isArray(value) || value.length !== CONFIGURED_LEVEL_IDS.length) {
    return invalidConfig(
      'level-definition-digest-count',
      'The package adapter must supply exactly ten level-definition digest records.',
    );
  }
  const records: Readonly<ExactPackagedLevelDefinitionDigestRecord>[] = [];
  for (let index = 0; index < CONFIGURED_LEVEL_IDS.length; index += 1) {
    const record = value[index];
    const keys = [
      'levelIndex', 'levelId', 'levelDefinitionDigestAlgorithm',
      'levelDefinitionDigest',
    ] as const;
    if (!isRecord(record) || !hasExactOwnKeys(record, keys)) {
      return invalidConfig(
        'level-definition-digest-shape',
        `Digest record ${index} must contain exactly: ${keys.join(', ')}.`,
        index,
        `levelDefinitionDigests/${index}`,
      );
    }
    if (record.levelIndex !== index || record.levelId !== CONFIGURED_LEVEL_IDS[index]) {
      return invalidConfig(
        'level-definition-digest-identity',
        `Digest record ${index} must identify ${CONFIGURED_LEVEL_IDS[index]} in exact order.`,
        index,
        `levelDefinitionDigests/${index}`,
      );
    }
    if (record.levelDefinitionDigestAlgorithm !== LEVEL_DEFINITION_DIGEST_ALGORITHM) {
      return invalidConfig(
        'level-definition-digest-algorithm',
        `Digest record ${index} must use ${LEVEL_DEFINITION_DIGEST_ALGORITHM}.`,
        index,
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
      levelIndex: index,
      levelId: CONFIGURED_LEVEL_IDS[index],
      levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
      levelDefinitionDigest: record.levelDefinitionDigest as LevelDefinitionDigest,
    }));
  }
  return success(Object.freeze(records));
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
): Result<never, LevelCatalogError> {
  return failure(Object.freeze({
    code: 'invalid-level-config', invariant, message,
    ...(levelIndex === undefined ? {} : { levelIndex }),
    ...(path === undefined ? {} : { path }),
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

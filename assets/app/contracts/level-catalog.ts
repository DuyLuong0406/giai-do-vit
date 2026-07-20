import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import { createCapabilityToken } from '../../game-kit/src/core/tokens.ts';

declare const LEVEL_INDEX_BRAND: unique symbol;
declare const LEVEL_CATALOG_DIGEST_BRAND: unique symbol;
declare const LEVEL_DEFINITION_DIGEST_BRAND: unique symbol;
declare const CANONICAL_LEVEL_CATALOG_SUMMARY_BRAND: unique symbol;

const canonicalLevelCatalogSummaries = new WeakSet<object>();

/** A validated non-negative safe integer. Availability is a separate fact. */
export type LevelIndex = number & { readonly [LEVEL_INDEX_BRAND]: 'LevelIndex' };

export type LevelCatalogDigest = string & {
  readonly [LEVEL_CATALOG_DIGEST_BRAND]: 'LevelCatalogDigest';
};

export type LevelDefinitionDigest = string & {
  readonly [LEVEL_DEFINITION_DIGEST_BRAND]: 'LevelDefinitionDigest';
};

export const LEVEL_CATALOG_ID = 'giai-do-vit.base-levels' as const;
export const LEVEL_CATALOG_CONFIG_VERSION = '1.0.1-gate0-approved' as const;
export const LEVEL_CATALOG_DIGEST_ALGORITHM = 'sha256-exact-packaged-bytes-v1' as const;
export const LEVEL_DEFINITION_DIGEST_ALGORITHM =
  'sha256-exact-packaged-level-definition-bytes-v1' as const;
export const LEVEL_DEFINITION_REVISION = 2 as const;

export const CONFIGURED_LEVEL_IDS = Object.freeze([
  'level-01', 'level-02', 'level-03', 'level-04', 'level-05',
  'level-06', 'level-07', 'level-08', 'level-09', 'level-10',
] as const);

export type ConfiguredLevelId = (typeof CONFIGURED_LEVEL_IDS)[number];

export interface LevelIndexContractError {
  readonly code: 'invalid-level-index';
  readonly message: string;
  readonly value: unknown;
}

export function isLevelIndex(value: unknown): value is LevelIndex {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

export function createLevelIndex(
  value: unknown,
): Result<LevelIndex, LevelIndexContractError> {
  return isLevelIndex(value)
    ? ok(value)
    : err(Object.freeze({
      code: 'invalid-level-index',
      message: 'levelIndex must be a non-negative safe integer.',
      value,
    }));
}

/** Expected digest record carried by the trusted packaged catalog manifest. */
export interface LevelCatalogEntrySummary {
  readonly levelIndex: LevelIndex;
  readonly levelId: ConfiguredLevelId;
  readonly displayNumber: number;
  readonly revision: typeof LEVEL_DEFINITION_REVISION;
  readonly levelDefinitionDigestAlgorithm: typeof LEVEL_DEFINITION_DIGEST_ALGORITHM;
  readonly levelDefinitionDigest: LevelDefinitionDigest;
}

/** Digest computed independently from one complete packaged level resource. */
export interface ExactPackagedLevelDefinitionDigestRecord {
  readonly levelIndex: LevelIndex;
  readonly levelId: ConfiguredLevelId;
  readonly levelDefinitionDigestAlgorithm: typeof LEVEL_DEFINITION_DIGEST_ALGORITHM;
  readonly levelDefinitionDigest: LevelDefinitionDigest;
}

/**
 * Cross-layer identity and availability only. Geometry, definitions, timer,
 * balance, rewards, progression and route data remain owner-private.
 */
export interface LevelCatalogSummary {
  readonly catalogId: typeof LEVEL_CATALOG_ID;
  readonly configVersion: typeof LEVEL_CATALOG_CONFIG_VERSION;
  readonly catalogDigestAlgorithm: typeof LEVEL_CATALOG_DIGEST_ALGORITHM;
  readonly catalogDigest: LevelCatalogDigest;
  readonly entries: readonly Readonly<LevelCatalogEntrySummary>[];
}

/** Runtime-canonical proof produced only by createLevelCatalogSummary(). */
export type CanonicalLevelCatalogSummary = Readonly<LevelCatalogSummary> & {
  readonly [CANONICAL_LEVEL_CATALOG_SUMMARY_BRAND]: 'CanonicalLevelCatalogSummary';
};

export type LevelCatalogAvailability =
  | {
    readonly kind: 'available';
    readonly entry: Readonly<LevelCatalogEntrySummary>;
  }
  | {
    readonly kind: 'not-configured';
    readonly levelIndex: LevelIndex;
  };

export type LevelCatalogContractError =
  | {
    readonly code: 'invalid-level-catalog-summary';
    readonly invariant: string;
    readonly message: string;
    readonly entryIndex?: number;
    readonly path?: string;
  }
  | {
    readonly code: 'level-catalog-integrity';
    readonly reference: string;
    readonly message: string;
    readonly expectedDigest?: string;
    readonly actualDigest?: string;
  };

export interface LevelCatalogCapability {
  getSummary(): CanonicalLevelCatalogSummary;
  getAvailability(levelIndex: LevelIndex): Readonly<LevelCatalogAvailability>;
}

export const LEVEL_CATALOG = createCapabilityToken<LevelCatalogCapability>(
  'giai-do-vit.level-catalog',
);

/**
 * Canonicalizes a trusted manifest summary after outer adapters independently
 * hash the exact manifest bytes and every exact level-resource byte sequence.
 */
export function createLevelCatalogSummary(
  value: unknown,
  exactPackagedManifestDigest: unknown,
  actualExactPackagedLevelDefinitionDigests: unknown,
): Result<CanonicalLevelCatalogSummary, LevelCatalogContractError> {
  const keys = [
    'catalogId', 'configVersion', 'catalogDigestAlgorithm', 'catalogDigest', 'entries',
  ] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, keys)) {
    return invalidSummary(
      'summary-shape',
      `LevelCatalogSummary must contain exactly: ${keys.join(', ')}.`,
    );
  }
  if (value.catalogId !== LEVEL_CATALOG_ID
    || value.configVersion !== LEVEL_CATALOG_CONFIG_VERSION
    || value.catalogDigestAlgorithm !== LEVEL_CATALOG_DIGEST_ALGORITHM) {
    return invalidSummary(
      'summary-identity',
      'Catalog ID, config version, or catalog digest algorithm is not approved.',
    );
  }
  if (!isLowercaseSha256(value.catalogDigest)
    || !isLowercaseSha256(exactPackagedManifestDigest)) {
    return integrityError(
      'catalog-manifest-bytes',
      'Catalog digests must be 64-character lowercase SHA-256 strings.',
    );
  }
  if (value.catalogDigest !== exactPackagedManifestDigest) {
    return integrityError(
      'catalog-manifest-bytes',
      'Claimed catalog digest does not match the exact packaged manifest bytes.',
      value.catalogDigest,
      exactPackagedManifestDigest,
    );
  }
  if (!Array.isArray(value.entries)
    || !hasExactArrayElements(value.entries)
    || value.entries.length !== CONFIGURED_LEVEL_IDS.length) {
    return invalidSummary(
      'entry-count',
      'LevelCatalogSummary must contain one dense entry for each exact index 0..9.',
    );
  }

  const actualRecords = canonicalActualDigestRecords(
    actualExactPackagedLevelDefinitionDigests,
  );
  if (!actualRecords.ok) return actualRecords;

  const entries: Readonly<LevelCatalogEntrySummary>[] = [];
  for (let index = 0; index < CONFIGURED_LEVEL_IDS.length; index += 1) {
    const entry = value.entries[index];
    const entryKeys = [
      'levelIndex', 'levelId', 'displayNumber', 'revision',
      'levelDefinitionDigestAlgorithm', 'levelDefinitionDigest',
    ] as const;
    if (!isRecord(entry) || !hasExactOwnKeys(entry, entryKeys)) {
      return invalidSummary(
        'entry-shape',
        `Catalog entry ${index} must contain exactly: ${entryKeys.join(', ')}.`,
        index,
        `entries/${index}`,
      );
    }
    if (entry.levelIndex !== index
      || entry.levelId !== CONFIGURED_LEVEL_IDS[index]
      || entry.displayNumber !== index + 1) {
      return invalidSummary(
        'entry-identity',
        `Catalog entry ${index} must identify ${CONFIGURED_LEVEL_IDS[index]} / display ${index + 1}.`,
        index,
        `entries/${index}`,
      );
    }
    if (entry.revision !== LEVEL_DEFINITION_REVISION) {
      return invalidSummary(
        'entry-revision',
        `Catalog entry ${index} must use revision ${LEVEL_DEFINITION_REVISION}.`,
        index,
        `entries/${index}/revision`,
      );
    }
    if (entry.levelDefinitionDigestAlgorithm !== LEVEL_DEFINITION_DIGEST_ALGORITHM) {
      return invalidSummary(
        'entry-digest-algorithm',
        `Catalog entry ${index} must use ${LEVEL_DEFINITION_DIGEST_ALGORITHM}.`,
        index,
        `entries/${index}/levelDefinitionDigestAlgorithm`,
      );
    }
    if (!isLowercaseSha256(entry.levelDefinitionDigest)) {
      return integrityError(
        `${CONFIGURED_LEVEL_IDS[index]}-manifest-digest`,
        `Catalog entry ${index} must bind a lowercase SHA-256 definition digest.`,
      );
    }
    const actual = actualRecords.value[index];
    if (entry.levelDefinitionDigest !== actual.levelDefinitionDigest) {
      return integrityError(
        `${CONFIGURED_LEVEL_IDS[index]}-resource-bytes`,
        `Packaged bytes for ${CONFIGURED_LEVEL_IDS[index]} do not match the manifest-bound digest.`,
        entry.levelDefinitionDigest,
        actual.levelDefinitionDigest,
      );
    }

    entries.push(Object.freeze({
      levelIndex: index as LevelIndex,
      levelId: CONFIGURED_LEVEL_IDS[index],
      displayNumber: index + 1,
      revision: LEVEL_DEFINITION_REVISION,
      levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
      levelDefinitionDigest: entry.levelDefinitionDigest as LevelDefinitionDigest,
    }));
  }

  const summary = Object.freeze({
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest: value.catalogDigest as LevelCatalogDigest,
    entries: Object.freeze(entries),
  }) as CanonicalLevelCatalogSummary;
  canonicalLevelCatalogSummaries.add(summary);
  return ok(summary);
}

/** Exact availability lookup. Scalar-valid indices never imply configuration. */
export function getLevelCatalogAvailability(
  summary: CanonicalLevelCatalogSummary,
  levelIndex: LevelIndex,
): Readonly<LevelCatalogAvailability> {
  const entry = summary.entries.find((candidate) => candidate.levelIndex === levelIndex);
  return entry
    ? Object.freeze({ kind: 'available', entry })
    : Object.freeze({ kind: 'not-configured', levelIndex });
}

/** Runtime proof guard; structural lookalikes are not trusted catalog summaries. */
export function isCanonicalLevelCatalogSummary(
  value: unknown,
): value is CanonicalLevelCatalogSummary {
  return typeof value === 'object'
    && value !== null
    && canonicalLevelCatalogSummaries.has(value);
}

function canonicalActualDigestRecords(
  value: unknown,
): Result<readonly Readonly<ExactPackagedLevelDefinitionDigestRecord>[], LevelCatalogContractError> {
  if (!Array.isArray(value)
    || !hasExactArrayElements(value)
    || value.length !== CONFIGURED_LEVEL_IDS.length) {
    return invalidSummary(
      'actual-digest-count',
      'The package adapter must supply one dense actual-digest record for each index 0..9.',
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
      return invalidSummary(
        'actual-digest-shape',
        `Actual digest record ${index} must contain exactly: ${keys.join(', ')}.`,
        index,
        `actualDigests/${index}`,
      );
    }
    if (record.levelIndex !== index || record.levelId !== CONFIGURED_LEVEL_IDS[index]) {
      return invalidSummary(
        'actual-digest-identity',
        `Actual digest record ${index} must identify ${CONFIGURED_LEVEL_IDS[index]} in exact order.`,
        index,
        `actualDigests/${index}`,
      );
    }
    if (record.levelDefinitionDigestAlgorithm !== LEVEL_DEFINITION_DIGEST_ALGORITHM) {
      return invalidSummary(
        'actual-digest-algorithm',
        `Actual digest record ${index} must use ${LEVEL_DEFINITION_DIGEST_ALGORITHM}.`,
        index,
        `actualDigests/${index}/levelDefinitionDigestAlgorithm`,
      );
    }
    if (!isLowercaseSha256(record.levelDefinitionDigest)) {
      return integrityError(
        `${CONFIGURED_LEVEL_IDS[index]}-resource-bytes`,
        `Actual digest record ${index} must contain a lowercase SHA-256 digest.`,
      );
    }
    records.push(Object.freeze({
      levelIndex: index as LevelIndex,
      levelId: CONFIGURED_LEVEL_IDS[index],
      levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
      levelDefinitionDigest: record.levelDefinitionDigest as LevelDefinitionDigest,
    }));
  }
  return ok(Object.freeze(records));
}

function invalidSummary(
  invariant: string,
  message: string,
  entryIndex?: number,
  path?: string,
): Result<never, LevelCatalogContractError> {
  return err(Object.freeze({
    code: 'invalid-level-catalog-summary',
    invariant,
    message,
    ...(entryIndex === undefined ? {} : { entryIndex }),
    ...(path === undefined ? {} : { path }),
  }));
}

function integrityError(
  reference: string,
  message: string,
  expectedDigest?: string,
  actualDigest?: string,
): Result<never, LevelCatalogContractError> {
  return err(Object.freeze({
    code: 'level-catalog-integrity',
    reference,
    message,
    ...(expectedDigest === undefined ? {} : { expectedDigest }),
    ...(actualDigest === undefined ? {} : { actualDigest }),
  }));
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

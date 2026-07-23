import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import { createCapabilityToken } from '../../game-kit/src/core/tokens.ts';

declare const LEVEL_INDEX_BRAND: unique symbol;
declare const CANONICAL_LEVEL_CATALOG_SUMMARY_BRAND: unique symbol;

export const LEVEL_CATALOG_SCHEMA_VERSION = 2 as const;
export const LEVEL_CATALOG_ID = 'giai-do-vit.base-levels' as const;
export const LEVEL_CATALOG_CONFIG_VERSION =
  '2.0.0-gate0-candidate-source-aligned' as const;
export const LEVEL_CATALOG_STATUS =
  'candidate-awaiting-gate0-approval' as const;
export const LEVEL_CATALOG_RUNTIME_APPROVED = false as const;
export const LEVEL_CATALOG_DIGEST_ALGORITHM =
  'sha256-canonical-json-without-catalogDigest-v1' as const;
export const LEVEL_CATALOG_CANONICAL_DIGEST =
  '757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52' as const;
export const LEVEL_DEFINITION_REVISION = 3 as const;

export const CONFIGURED_LEVEL_IDS = Object.freeze([
  'level-01', 'level-02', 'level-03', 'level-04', 'level-05',
  'level-06', 'level-07', 'level-08', 'level-09', 'level-10',
] as const);

export const CONFIGURED_SOURCE_LAYOUT_IDS = Object.freeze([
  'Customs1', 'Customs2', 'Customs3', 'Customs4', 'Customs5',
  'Customs6', 'Customs7', 'Customs8', 'Customs3', 'Customs4',
] as const);

export const CONFIGURED_FIRST_CLEAR_SECONDS = Object.freeze([
  75, 105, 200, 175, 150, 175, 235, 310, 200, 175,
] as const);

export const CONFIGURED_PALETTE_IDS = Object.freeze([
  'yellow', 'green', 'pink', 'orange', 'brown',
] as const);

export const FORBIDDEN_LEVEL_DATA_SOURCES = Object.freeze([
  'screenshot',
  'ocr',
  'captured-scene',
  'previous-run-output',
  'source-runtime-repeat-formula',
  'generated-default',
] as const);

export type LevelIndex = number & {
  readonly [LEVEL_INDEX_BRAND]: 'LevelIndex';
};
export type ConfiguredLevelId = typeof CONFIGURED_LEVEL_IDS[number];
export type SourceLayoutId = typeof CONFIGURED_SOURCE_LAYOUT_IDS[number];
export type PaletteId = typeof CONFIGURED_PALETTE_IDS[number];
export type Sha256Utf8 = (canonicalJson: string) => string;

export interface LevelIndexContractError {
  readonly code: 'invalid-level-index';
  readonly message: string;
  readonly value: unknown;
}

export interface InvalidLevelConfigError {
  readonly code: 'invalid-level-config';
  readonly invariant: string;
  readonly message: string;
  readonly path?: string;
}

export interface LevelConfigIntegrityError {
  readonly code: 'level-config-integrity';
  readonly reference: string;
  readonly message: string;
  readonly expectedDigest?: string;
  readonly actualDigest?: string;
}

export type LevelCatalogContractError =
  | InvalidLevelConfigError
  | LevelConfigIntegrityError;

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

export interface LevelCatalogIdentity {
  readonly schemaVersion: typeof LEVEL_CATALOG_SCHEMA_VERSION;
  readonly catalogId: typeof LEVEL_CATALOG_ID;
  readonly configVersion: typeof LEVEL_CATALOG_CONFIG_VERSION;
  readonly status: typeof LEVEL_CATALOG_STATUS;
  readonly runtimeApproved: typeof LEVEL_CATALOG_RUNTIME_APPROVED;
  readonly catalogDigestAlgorithm: typeof LEVEL_CATALOG_DIGEST_ALGORITHM;
  readonly catalogDigest: typeof LEVEL_CATALOG_CANONICAL_DIGEST;
}

export interface LevelCatalogAuthorityPolicy {
  readonly levelDataSource: 'validated-project-catalog-only';
  readonly lookup: 'exact-level-index';
  readonly missingEntry: 'typed-failure-before-interaction';
  readonly invalidEntry: 'typed-failure-before-interaction';
  readonly forbiddenSources: typeof FORBIDDEN_LEVEL_DATA_SOURCES;
  readonly productionSeedPolicy:
    'generate-random-seed-outside-base-then-inject-run-input';
  readonly externalQualityMappingIsRuntimeData: false;
}

/** Output-relevant identity only; definitions, geometry and runtime paths stay Base-private. */
export interface LevelCatalogEntrySummary {
  readonly levelIndex: number;
  readonly levelId: ConfiguredLevelId;
  readonly displayNumber: number;
  readonly revision: typeof LEVEL_DEFINITION_REVISION;
  readonly proposalClassification: 'source-aligned-project-candidate';
  readonly proposalDecisionStatus: typeof LEVEL_CATALOG_STATUS;
  readonly sourceAuthority: 'inferred-compiled-build-static';
  readonly entryKind: 'direct-source-layout' | 'explicit-repeat';
  readonly reusesLevelId: ConfiguredLevelId | null;
  readonly sourceLayoutId: SourceLayoutId;
  readonly sourceLayoutSha256: string;
  readonly expectedLayerCount: number;
  readonly expectedPlateCount: number;
  readonly expectedHoleCount: number;
  readonly expectedTripleCount: number;
  readonly expectedFirstClearSeconds: number;
  readonly durationStatus: 'provisional-tuning-hypothesis';
  readonly runtimeTimeLimitAllowed: false;
}

export interface LevelCatalogSummary extends LevelCatalogIdentity {
  readonly authorityPolicy: Readonly<LevelCatalogAuthorityPolicy>;
  readonly sourceSummary: Readonly<{
    readonly uniqueAuthoredLayoutCount: 8;
    readonly uniqueAuthoredPlateCount: 104;
    readonly uniqueAuthoredHoleCount: 393;
    readonly uniqueAuthoredTripleCount: 131;
  }>;
  readonly configuredSummary: Readonly<{
    readonly explicitLevelCount: 10;
    readonly boardCount: 10;
    readonly configuredPlateCount: 132;
    readonly configuredHoleCount: 498;
    readonly configuredTripleCount: 166;
  }>;
  readonly entries: readonly Readonly<LevelCatalogEntrySummary>[];
}

export type CanonicalLevelCatalogSummary = Readonly<LevelCatalogSummary> & {
  readonly [CANONICAL_LEVEL_CATALOG_SUMMARY_BRAND]: true;
};

export type LevelCatalogAvailability =
  | Readonly<{
    readonly kind: 'available';
    readonly entry: Readonly<LevelCatalogEntrySummary>;
  }>
  | Readonly<{
    readonly kind: 'not-configured';
    readonly levelIndex: LevelIndex;
  }>;

export interface LevelCatalogCapability {
  getSummary(): CanonicalLevelCatalogSummary;
  getAvailability(levelIndex: LevelIndex): LevelCatalogAvailability;
}

export const LEVEL_CATALOG = createCapabilityToken<LevelCatalogCapability>(
  'giai-do-vit.level-catalog',
);

interface ExpectedLevel {
  readonly levelIndex: number;
  readonly levelId: ConfiguredLevelId;
  readonly sourceLayoutId: SourceLayoutId;
  readonly sourceDisplayLevel: number;
  readonly sourceLayoutSha256: string;
  readonly layerCount: number;
  readonly plateCount: number;
  readonly holeCount: number;
  readonly tripleCount: number;
  readonly expectedFirstClearSeconds: number;
  readonly entryKind: LevelCatalogEntrySummary['entryKind'];
  readonly reusesLevelId: ConfiguredLevelId | null;
}

const EXPECTED_LEVELS: readonly Readonly<ExpectedLevel>[] = Object.freeze([
  expectedLevel(0, 'level-01', 'Customs1', 1, 'd3f8bf9558c06f13e3aa30644adb3aed3e5f685ee744255783445da2e5e404ea', 1, 4, 15, 5, 75, 'direct-source-layout', null),
  expectedLevel(1, 'level-02', 'Customs2', 2, '5227e027d1950635faaa73ef373281bea3a631e5cba305a67b728a550429ea39', 3, 6, 24, 8, 105, 'direct-source-layout', null),
  expectedLevel(2, 'level-03', 'Customs3', 3, 'aacae19f0a8f9da9819c1948514f810777e78a1b6463dbc2d66c104c9e51ab80', 8, 15, 57, 19, 200, 'direct-source-layout', null),
  expectedLevel(3, 'level-04', 'Customs4', 4, 'ff889e188feecb5d41b15f43dbf90b0d22a43158387d62d715ce108b5eddb3bd', 4, 13, 48, 16, 175, 'direct-source-layout', null),
  expectedLevel(4, 'level-05', 'Customs5', 5, 'b1b4ca25deca8e2d332bc4437723e6656109a318311ce0c2653ba348395f6078', 4, 11, 39, 13, 150, 'direct-source-layout', null),
  expectedLevel(5, 'level-06', 'Customs6', 6, 'f99fe53f3047a423630f39ff83fd48ecbdbf8674e0b027b8363b1d1ecbed6526', 4, 13, 48, 16, 175, 'direct-source-layout', null),
  expectedLevel(6, 'level-07', 'Customs7', 7, 'ded2c974899290509022d77bd644a159198c136bea99365475b69bee6b39e434', 6, 18, 69, 23, 235, 'direct-source-layout', null),
  expectedLevel(7, 'level-08', 'Customs8', 8, 'de782372537908826d2088b3652a0d753818ba6f49a3d001e189a7bab5656483', 8, 24, 93, 31, 310, 'direct-source-layout', null),
  expectedLevel(8, 'level-09', 'Customs3', 3, 'aacae19f0a8f9da9819c1948514f810777e78a1b6463dbc2d66c104c9e51ab80', 8, 15, 57, 19, 200, 'explicit-repeat', 'level-03'),
  expectedLevel(9, 'level-10', 'Customs4', 4, 'ff889e188feecb5d41b15f43dbf90b0d22a43158387d62d715ce108b5eddb3bd', 4, 13, 48, 16, 175, 'explicit-repeat', 'level-04'),
]);

const TOP_LEVEL_KEYS = Object.freeze([
  'schemaVersion', 'catalogId', 'configVersion', 'status', 'runtimeApproved',
  'catalogDigest', 'authorityPolicy', 'sourceSummary', 'configuredSummary',
  'registries', 'tuningHypothesis', 'levels',
] as const);

const canonicalSummaries = new WeakSet<object>();

/**
 * Canonical JSON used by Base revision 3. Only the root catalogDigest member is
 * omitted; object keys are recursively sorted while array order is preserved.
 */
export function canonicalizeCatalogForDigest(
  value: unknown,
): Result<string, InvalidLevelConfigError> {
  if (!isRecord(value)
    || !Object.prototype.hasOwnProperty.call(value, 'catalogDigest')) {
    return err(invalidConfig(
      'catalog-digest-payload',
      'Catalog digest input must be an object with a root catalogDigest member.',
      '/',
    ));
  }
  const payload: Record<string, unknown> = {};
  for (const key of Object.keys(value)) {
    if (key !== 'catalogDigest') payload[key] = value[key];
  }
  return canonicalizeJsonValue(payload, '/');
}

/** Verifies the full catalog digest, then exposes only neutral output identity. */
export function createLevelCatalogSummary(
  value: unknown,
  sha256Utf8: Sha256Utf8,
): Result<CanonicalLevelCatalogSummary, LevelCatalogContractError> {
  if (!isRecord(value) || !hasExactOwnKeys(value, TOP_LEVEL_KEYS)) {
    return err(invalidConfig(
      'catalog-shape',
      `Catalog must contain exactly: ${TOP_LEVEL_KEYS.join(', ')}.`,
      '/',
    ));
  }
  if (value.schemaVersion !== LEVEL_CATALOG_SCHEMA_VERSION
    || value.catalogId !== LEVEL_CATALOG_ID
    || value.configVersion !== LEVEL_CATALOG_CONFIG_VERSION
    || value.status !== LEVEL_CATALOG_STATUS
    || value.runtimeApproved !== LEVEL_CATALOG_RUNTIME_APPROVED) {
    return err(invalidConfig(
      'catalog-identity',
      'Catalog schema, ID, version, candidate status, or runtime approval fact drifted.',
      '/',
    ));
  }

  const digest = value.catalogDigest;
  if (!isRecord(digest)
    || !hasExactOwnKeys(digest, ['algorithm', 'value'])
    || digest.algorithm !== LEVEL_CATALOG_DIGEST_ALGORITHM
    || !isLowercaseSha256(digest.value)) {
    return err(invalidConfig(
      'catalog-digest-shape',
      'catalogDigest must contain the approved canonical algorithm and lowercase SHA-256 value.',
      '/catalogDigest',
    ));
  }

  const canonical = canonicalizeCatalogForDigest(value);
  if (!canonical.ok) return canonical;
  let actualDigest: string;
  try {
    actualDigest = sha256Utf8(canonical.value);
  } catch (cause) {
    return err(integrityError(
      'catalog-canonical-digest-provider',
      `Canonical digest provider failed: ${errorMessage(cause)}`,
    ));
  }
  if (!isLowercaseSha256(actualDigest)) {
    return err(integrityError(
      'catalog-canonical-digest-provider',
      'Canonical digest provider must return lowercase SHA-256 hex.',
    ));
  }
  if (digest.value !== LEVEL_CATALOG_CANONICAL_DIGEST
    || actualDigest !== LEVEL_CATALOG_CANONICAL_DIGEST) {
    return err(integrityError(
      'catalog-canonical-json',
      'Catalog canonical digest does not match the approved corrected Gate 0 candidate.',
      LEVEL_CATALOG_CANONICAL_DIGEST,
      actualDigest,
    ));
  }

  const authorityPolicy = canonicalAuthorityPolicy(value.authorityPolicy);
  if (!authorityPolicy.ok) return authorityPolicy;
  if (!hasExactNumericSummary(value.sourceSummary, {
    uniqueAuthoredLayoutCount: 8,
    uniqueAuthoredPlateCount: 104,
    uniqueAuthoredHoleCount: 393,
    uniqueAuthoredTripleCount: 131,
  })) {
    return err(invalidConfig(
      'source-summary',
      'Source summary must remain 8 layouts / 104 plates / 393 holes / 131 triples.',
      '/sourceSummary',
    ));
  }
  if (!hasExactNumericSummary(value.configuredSummary, {
    explicitLevelCount: 10,
    boardCount: 10,
    configuredPlateCount: 132,
    configuredHoleCount: 498,
    configuredTripleCount: 166,
  })) {
    return err(invalidConfig(
      'configured-summary',
      'Configured summary must remain 10 boards / 132 plates / 498 holes / 166 triples.',
      '/configuredSummary',
    ));
  }
  if (!Array.isArray(value.levels)
    || !hasExactArrayElements(value.levels)
    || value.levels.length !== EXPECTED_LEVELS.length) {
    return err(invalidConfig(
      'catalog-level-count',
      'Catalog must contain exactly ten dense, ordered level definitions.',
      '/levels',
    ));
  }

  const entries: Readonly<LevelCatalogEntrySummary>[] = [];
  for (const expected of EXPECTED_LEVELS) {
    const entry = createEntrySummary(value.levels[expected.levelIndex], expected);
    if (!entry.ok) return entry;
    entries.push(entry.value);
  }

  const summary = Object.freeze({
    schemaVersion: LEVEL_CATALOG_SCHEMA_VERSION,
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    status: LEVEL_CATALOG_STATUS,
    runtimeApproved: LEVEL_CATALOG_RUNTIME_APPROVED,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest: LEVEL_CATALOG_CANONICAL_DIGEST,
    authorityPolicy: authorityPolicy.value,
    sourceSummary: Object.freeze({
      uniqueAuthoredLayoutCount: 8,
      uniqueAuthoredPlateCount: 104,
      uniqueAuthoredHoleCount: 393,
      uniqueAuthoredTripleCount: 131,
    }),
    configuredSummary: Object.freeze({
      explicitLevelCount: 10,
      boardCount: 10,
      configuredPlateCount: 132,
      configuredHoleCount: 498,
      configuredTripleCount: 166,
    }),
    entries: Object.freeze(entries),
  }) as CanonicalLevelCatalogSummary;
  canonicalSummaries.add(summary);
  return ok(summary);
}

export function getLevelCatalogAvailability(
  summary: CanonicalLevelCatalogSummary,
  levelIndex: LevelIndex,
): LevelCatalogAvailability {
  if (!canonicalSummaries.has(summary)) {
    return Object.freeze({ kind: 'not-configured', levelIndex });
  }
  const entry = summary.entries[levelIndex];
  return entry === undefined
    ? Object.freeze({ kind: 'not-configured', levelIndex })
    : Object.freeze({ kind: 'available', entry });
}

export function isCanonicalLevelCatalogSummary(
  value: unknown,
): value is CanonicalLevelCatalogSummary {
  return isRecord(value) && canonicalSummaries.has(value);
}

function createEntrySummary(
  value: unknown,
  expected: Readonly<ExpectedLevel>,
): Result<Readonly<LevelCatalogEntrySummary>, InvalidLevelConfigError> {
  if (!isRecord(value)
    || value.schemaVersion !== LEVEL_CATALOG_SCHEMA_VERSION
    || value.levelIndex !== expected.levelIndex
    || value.levelId !== expected.levelId
    || value.displayNumber !== expected.levelIndex + 1
    || value.revision !== LEVEL_DEFINITION_REVISION) {
    return err(invalidConfig(
      'level-identity',
      `Catalog entry ${expected.levelIndex} must be revision-3 ${expected.levelId}.`,
      `/levels/${expected.levelIndex}`,
    ));
  }
  const provenance = value.provenance;
  if (!isRecord(provenance)
    || provenance.classification !== 'source-aligned-project-candidate'
    || provenance.decisionStatus !== LEVEL_CATALOG_STATUS
    || provenance.sourceAuthority !== 'inferred-compiled-build-static'
    || provenance.entryKind !== expected.entryKind
    || provenance.reusesLevelId !== expected.reusesLevelId) {
    return err(invalidConfig(
      'level-provenance',
      'Each entry must retain exact source/candidate/repeat provenance.',
      `/levels/${expected.levelIndex}/provenance`,
    ));
  }
  const source = value.sourceLayout;
  const geometry = value.geometry;
  if (!isRecord(source)
    || source.id !== expected.sourceLayoutId
    || source.sourceDisplayLevel !== expected.sourceDisplayLevel
    || source.sha256 !== expected.sourceLayoutSha256
    || source.layerCount !== expected.layerCount
    || source.plateCount !== expected.plateCount
    || source.holeCount !== expected.holeCount
    || source.tripleCount !== expected.tripleCount
    || !isRecord(geometry)
    || geometry.sourceLayoutId !== expected.sourceLayoutId
    || geometry.detailSha256 !== expected.sourceLayoutSha256
    || geometry.expectedLayerCount !== expected.layerCount
    || geometry.expectedPlateCount !== expected.plateCount
    || geometry.expectedHoleCount !== expected.holeCount
    || geometry.expectedTripleCount !== expected.tripleCount) {
    return err(invalidConfig(
      'level-source-geometry',
      `${expected.levelId} must retain its complete source-aligned board identity.`,
      `/levels/${expected.levelIndex}`,
    ));
  }
  const balance = value.balance;
  if (!isRecord(balance)
    || balance.expectedFirstClearSeconds !== expected.expectedFirstClearSeconds
    || balance.status !== 'provisional-tuning-hypothesis'
    || balance.runtimeTimeLimitAllowed !== false) {
    return err(invalidConfig(
      'level-duration',
      `${expected.levelId} must retain its provisional non-terminal duration.`,
      `/levels/${expected.levelIndex}/balance`,
    ));
  }
  return ok(Object.freeze({
    levelIndex: expected.levelIndex,
    levelId: expected.levelId,
    displayNumber: expected.levelIndex + 1,
    revision: LEVEL_DEFINITION_REVISION,
    proposalClassification: 'source-aligned-project-candidate',
    proposalDecisionStatus: LEVEL_CATALOG_STATUS,
    sourceAuthority: 'inferred-compiled-build-static',
    entryKind: expected.entryKind,
    reusesLevelId: expected.reusesLevelId,
    sourceLayoutId: expected.sourceLayoutId,
    sourceLayoutSha256: expected.sourceLayoutSha256,
    expectedLayerCount: expected.layerCount,
    expectedPlateCount: expected.plateCount,
    expectedHoleCount: expected.holeCount,
    expectedTripleCount: expected.tripleCount,
    expectedFirstClearSeconds: expected.expectedFirstClearSeconds,
    durationStatus: 'provisional-tuning-hypothesis',
    runtimeTimeLimitAllowed: false,
  }));
}

function expectedLevel(
  levelIndex: number,
  levelId: ConfiguredLevelId,
  sourceLayoutId: SourceLayoutId,
  sourceDisplayLevel: number,
  sourceLayoutSha256: string,
  layerCount: number,
  plateCount: number,
  holeCount: number,
  tripleCount: number,
  expectedFirstClearSeconds: number,
  entryKind: ExpectedLevel['entryKind'],
  reusesLevelId: ConfiguredLevelId | null,
): Readonly<ExpectedLevel> {
  return Object.freeze({
    levelIndex, levelId, sourceLayoutId, sourceDisplayLevel, sourceLayoutSha256,
    layerCount, plateCount, holeCount, tripleCount, expectedFirstClearSeconds,
    entryKind, reusesLevelId,
  });
}

function canonicalAuthorityPolicy(
  value: unknown,
): Result<Readonly<LevelCatalogAuthorityPolicy>, InvalidLevelConfigError> {
  const keys = [
    'levelDataSource', 'lookup', 'missingEntry', 'invalidEntry',
    'forbiddenSources', 'productionSeedPolicy',
    'externalQualityMappingIsRuntimeData',
  ] as const;
  if (!isRecord(value)
    || !hasExactOwnKeys(value, keys)
    || value.levelDataSource !== 'validated-project-catalog-only'
    || value.lookup !== 'exact-level-index'
    || value.missingEntry !== 'typed-failure-before-interaction'
    || value.invalidEntry !== 'typed-failure-before-interaction'
    || value.productionSeedPolicy
      !== 'generate-random-seed-outside-base-then-inject-run-input'
    || value.externalQualityMappingIsRuntimeData !== false
    || !arrayEquals(value.forbiddenSources, FORBIDDEN_LEVEL_DATA_SOURCES)) {
    return err(invalidConfig(
      'authority-policy',
      'Catalog authority must use exact lookup and forbid non-config construction sources.',
      '/authorityPolicy',
    ));
  }
  return ok(Object.freeze({
    levelDataSource: 'validated-project-catalog-only',
    lookup: 'exact-level-index',
    missingEntry: 'typed-failure-before-interaction',
    invalidEntry: 'typed-failure-before-interaction',
    forbiddenSources: FORBIDDEN_LEVEL_DATA_SOURCES,
    productionSeedPolicy:
      'generate-random-seed-outside-base-then-inject-run-input',
    externalQualityMappingIsRuntimeData: false,
  }));
}

function canonicalizeJsonValue(
  value: unknown,
  path: string,
): Result<string, InvalidLevelConfigError> {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return ok(JSON.stringify(value));
  }
  if (typeof value === 'number') {
    return Number.isFinite(value)
      ? ok(JSON.stringify(value))
      : err(invalidConfig('catalog-json-number', 'Canonical JSON accepts only finite numbers.', path));
  }
  if (Array.isArray(value)) {
    if (!hasExactArrayElements(value)) {
      return err(invalidConfig(
        'catalog-json-array',
        'Canonical JSON arrays must be dense and have no extra properties.',
        path,
      ));
    }
    const items: string[] = [];
    for (let index = 0; index < value.length; index += 1) {
      const item = canonicalizeJsonValue(value[index], `${path}/${index}`);
      if (!item.ok) return item;
      items.push(item.value);
    }
    return ok(`[${items.join(',')}]`);
  }
  if (isRecord(value)) {
    const ownKeys = Reflect.ownKeys(value);
    if (!ownKeys.every((key) =>
      typeof key === 'string'
      && Object.prototype.propertyIsEnumerable.call(value, key))) {
      return err(invalidConfig(
        'catalog-json-object',
        'Canonical JSON objects may contain only enumerable string keys.',
        path,
      ));
    }
    const pairs: string[] = [];
    for (const key of Object.keys(value).sort()) {
      const child = canonicalizeJsonValue(value[key], `${path}/${key}`);
      if (!child.ok) return child;
      pairs.push(`${JSON.stringify(key)}:${child.value}`);
    }
    return ok(`{${pairs.join(',')}}`);
  }
  return err(invalidConfig(
    'catalog-json-value',
    'Catalog must contain only JSON values.',
    path,
  ));
}

function hasExactNumericSummary(
  value: unknown,
  expected: Readonly<Record<string, number>>,
): boolean {
  const keys = Object.keys(expected);
  return isRecord(value)
    && hasExactOwnKeys(value, keys)
    && keys.every((key) => value[key] === expected[key]);
}

function invalidConfig(
  invariant: string,
  message: string,
  path?: string,
): Readonly<InvalidLevelConfigError> {
  return Object.freeze({
    code: 'invalid-level-config',
    invariant,
    message,
    ...(path === undefined ? {} : { path }),
  });
}

function integrityError(
  reference: string,
  message: string,
  expectedDigest?: string,
  actualDigest?: string,
): Readonly<LevelConfigIntegrityError> {
  return Object.freeze({
    code: 'level-config-integrity',
    reference,
    message,
    ...(expectedDigest === undefined ? {} : { expectedDigest }),
    ...(actualDigest === undefined ? {} : { actualDigest }),
  });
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

function arrayEquals(value: unknown, expected: readonly unknown[]): boolean {
  return Array.isArray(value)
    && hasExactArrayElements(value)
    && value.length === expected.length
    && expected.every((item, index) => value[index] === item);
}

function isLowercaseSha256(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
}

function errorMessage(value: unknown): string {
  return value instanceof Error ? value.message : String(value);
}

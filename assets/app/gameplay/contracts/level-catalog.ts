import type { Result } from '../../../game-kit/src/core/result.ts';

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
  'level-01',
  'level-02',
  'level-03',
  'level-04',
  'level-05',
  'level-06',
  'level-07',
  'level-08',
  'level-09',
  'level-10',
] as const);

export const CONFIGURED_SOURCE_LAYOUT_IDS = Object.freeze([
  'Customs1',
  'Customs2',
  'Customs3',
  'Customs4',
  'Customs5',
  'Customs6',
  'Customs7',
  'Customs8',
  'Customs3',
  'Customs4',
] as const);

export const CONFIGURED_FIRST_CLEAR_SECONDS = Object.freeze([
  75, 105, 200, 175, 150, 175, 235, 310, 200, 175,
] as const);

export const CONFIGURED_PALETTE_IDS = Object.freeze([
  'yellow',
  'green',
  'pink',
  'orange',
  'brown',
] as const);

export const CONFIGURED_BASE_AUDIO_CUE_IDS = Object.freeze([
  'audio.background',
  'audio.booster-collect',
  'audio.fly-back',
  'audio.treasure-click',
  'audio.ban',
] as const);

export const FORBIDDEN_LEVEL_DATA_SOURCES = Object.freeze([
  'screenshot',
  'ocr',
  'captured-scene',
  'previous-run-output',
  'source-runtime-repeat-formula',
  'generated-default',
] as const);

export const BASE_STAGE1_ACCEPTANCE_IDS = Object.freeze([
  'BL-GD-001',
  'BL-CONFIG-001',
  'BL-CONFIG-002',
  'BL-ELEMENT-001',
  'BL-LEVEL-001',
  'BL-LEVEL-002',
  'BL-DURATION-001',
  'BL-CON-001',
  'BL-CON-002',
  'BL-CON-003',
  'BL-CON-004',
  'BL-CON-005',
  'BL-CON-006',
  'BL-CON-007',
  'BL-CON-008',
  'BL-CON-009',
  'BL-CON-010',
] as const);

/**
 * Workflow approval is deliberately separate from catalog artifact facts.
 * Corrected Gate 0 activates contract refreeze; it does not rewrite the
 * candidate status or grant runtime approval.
 */
export const BASE_CONTRACT_WORKFLOW_AUTHORITY = Object.freeze({
  approvalId: 'PRJ-G0-CORRECTED-APPROVAL-001',
  approvedBaselineCommit: 'ccef8ae43a765806a73e9452bdc178aad60ad9df',
  correctedGate0: 'approved',
  stage1: 'active-contract-refreeze-only',
  gate1: 'closed',
  stage2: 'closed',
  runtimeGameplay: 'closed',
  playerVisibleProduction: 'closed',
  catalogArtifact: Object.freeze({
    status: LEVEL_CATALOG_STATUS,
    runtimeApproved: LEVEL_CATALOG_RUNTIME_APPROVED,
  }),
} as const);

export type ConfiguredLevelId = typeof CONFIGURED_LEVEL_IDS[number];
export type SourceLayoutId = typeof CONFIGURED_SOURCE_LAYOUT_IDS[number];
export type PaletteId = typeof CONFIGURED_PALETTE_IDS[number];
export type LevelIndex = number & { readonly __levelIndex: unique symbol };
export type RunSeed = number & { readonly __runSeed: unique symbol };
export type Sha256Utf8 = (canonicalJson: string) => string;

export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer Item)[]
    ? readonly DeepReadonly<Item>[]
    : T extends object
      ? { readonly [Key in keyof T]: DeepReadonly<T[Key]> }
      : T;

export interface ScrewPuzzleRunInput {
  readonly levelIndex: LevelIndex;
  readonly randomSeed: RunSeed;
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

export interface LevelCatalogEntryIdentity {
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
  readonly sourceDisplayLevel: number;
  readonly expectedLayerCount: number;
  readonly expectedPlateCount: number;
  readonly expectedHoleCount: number;
  readonly expectedTripleCount: number;
  readonly expectedFirstClearSeconds: number;
  readonly durationStatus: 'provisional-tuning-hypothesis';
  readonly runtimeTimeLimitAllowed: false;
}

export interface LevelCatalogContract {
  readonly identity: Readonly<LevelCatalogIdentity>;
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
  readonly entries: readonly Readonly<LevelCatalogEntryIdentity>[];
}

export interface ResolvedLevelSnapshotIdentity extends LevelCatalogIdentity {
  readonly levelIndex: LevelIndex;
  readonly levelId: ConfiguredLevelId;
  readonly levelRevision: typeof LEVEL_DEFINITION_REVISION;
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

export interface ResolvedLevelSnapshot {
  readonly identity: Readonly<ResolvedLevelSnapshotIdentity>;
  /** Detached immutable candidate definition; never sourced from prior output. */
  readonly definition: DeepReadonly<Record<string, unknown>>;
}

export interface ScrewColorAssignment {
  readonly holeIndex: number;
  readonly paletteId: PaletteId;
}

export interface PaletteInventoryFact {
  readonly paletteId: PaletteId;
  readonly totalScrewCount: number;
}

export interface DeterministicConstructionTrace {
  readonly prngId: 'mulberry32-v1-project-normalization';
  readonly assignmentScope: 'whole-board';
  readonly assignmentTraversal: 'reverse-runtime-hole-traversal';
  readonly drawCount: number;
  readonly swapCount: number;
  readonly digestAlgorithm: 'sha256-canonical-json-v1';
  readonly assignmentDigest: string;
  readonly targetColorQueueDigest: string;
  readonly initialStateDigest: string;
}

export interface SeededRunStartFacts {
  readonly randomSeed: RunSeed;
  readonly totalScrewCount: number;
  readonly colorInventory: readonly Readonly<PaletteInventoryFact>[];
  readonly assignments: readonly Readonly<ScrewColorAssignment>[];
  readonly targetColorQueue: readonly PaletteId[];
  readonly initialActiveBoxColors: readonly PaletteId[];
  readonly replacementTargetColorQueue: readonly PaletteId[];
  readonly trace: Readonly<DeterministicConstructionTrace>;
}

export interface BaseRunOutputValidationContext {
  readonly input: Readonly<ScrewPuzzleRunInput>;
  readonly resolvedLevel: Readonly<ResolvedLevelSnapshotIdentity>;
  readonly startFacts: Readonly<SeededRunStartFacts>;
}

export type ScrewPuzzleRunOutcome =
  | Readonly<{ readonly kind: 'passed'; readonly reason: 'board-cleared' }>
  | Readonly<{
    readonly kind: 'failed';
    readonly reason: 'temporary-tray-settled-full';
  }>;

export interface ScrewPuzzleBoardFacts {
  readonly totalPlateCount: number;
  readonly totalScrewCount: number;
  readonly removedScrewCount: number;
  readonly matchedScrewCount: number;
  readonly temporaryTrayScrewCount: number;
  readonly remainingScrewCount: number;
}

export interface ScrewPuzzleColorFacts {
  readonly paletteId: PaletteId;
  readonly totalScrewCount: number;
  readonly matchedScrewCount: number;
  readonly temporaryTrayScrewCount: number;
  readonly remainingScrewCount: number;
}

export interface ScrewPuzzleDestinationFacts {
  readonly completedTargetBoxCount: number;
  readonly targetBoxCommittedScrewCount: number;
  readonly temporaryTrayCommittedScrewCount: number;
  readonly remainingTargetColorQueueCount: number;
}

export interface ScrewPuzzleSettlementFacts {
  readonly outstandingReservationCount: 0;
  readonly activeTransferCount: 0;
  readonly activeReplacementCount: 0;
  readonly activeDrainCount: 0;
  readonly pendingTerminalTransactionCount: 0;
}

export interface ScrewPuzzleRunOutput {
  readonly outcome: ScrewPuzzleRunOutcome;
  readonly resolvedLevel: Readonly<ResolvedLevelSnapshotIdentity>;
  readonly board: Readonly<ScrewPuzzleBoardFacts>;
  readonly byColor: readonly Readonly<ScrewPuzzleColorFacts>[];
  readonly destination: Readonly<ScrewPuzzleDestinationFacts>;
  readonly settlement: Readonly<ScrewPuzzleSettlementFacts>;
}

export interface InvalidRunInputError {
  readonly code: 'invalid-input';
  readonly invariant: string;
  readonly message: string;
  readonly path?: string;
}

export interface LevelNotFoundError {
  readonly code: 'level-not-found';
  readonly levelIndex: LevelIndex;
  readonly message: string;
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

export interface CancelledRunError {
  readonly code: 'cancelled';
  readonly reason: 'confirmed-exit';
  readonly levelIndex: LevelIndex;
  readonly levelId: ConfiguredLevelId;
  readonly cleanup: 'settled-idempotent';
  readonly message: string;
}

export interface BaseRuntimeError {
  readonly code: 'runtime-error';
  readonly invariant: string;
  readonly message: string;
  readonly path?: string;
}

export type LevelCatalogError =
  | InvalidLevelConfigError
  | LevelConfigIntegrityError;

export type BaseRunError =
  | InvalidRunInputError
  | LevelNotFoundError
  | LevelCatalogError
  | CancelledRunError
  | BaseRuntimeError;

export type BaseRunCompletion = Result<
  Readonly<ScrewPuzzleRunOutput>,
  BaseRunError
>;

interface ExpectedLevel {
  readonly levelIndex: number;
  readonly levelId: ConfiguredLevelId;
  readonly displayNumber: number;
  readonly sourceLayoutId: SourceLayoutId;
  readonly sourceDisplayLevel: number;
  readonly sourceLayoutSha256: string;
  readonly layerCount: number;
  readonly plateCount: number;
  readonly holeCount: number;
  readonly tripleCount: number;
  readonly expectedFirstClearSeconds: number;
  readonly entryKind: 'direct-source-layout' | 'explicit-repeat';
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
  'schemaVersion',
  'catalogId',
  'configVersion',
  'status',
  'runtimeApproved',
  'catalogDigest',
  'authorityPolicy',
  'sourceSummary',
  'configuredSummary',
  'registries',
  'tuningHypothesis',
  'levels',
] as const);

const RESOLVED_LEVEL_KEYS = Object.freeze([
  'schemaVersion',
  'catalogId',
  'configVersion',
  'status',
  'runtimeApproved',
  'catalogDigestAlgorithm',
  'catalogDigest',
  'levelIndex',
  'levelId',
  'levelRevision',
  'proposalClassification',
  'proposalDecisionStatus',
  'sourceAuthority',
  'entryKind',
  'reusesLevelId',
  'sourceLayoutId',
  'sourceLayoutSha256',
  'expectedLayerCount',
  'expectedPlateCount',
  'expectedHoleCount',
  'expectedTripleCount',
  'expectedFirstClearSeconds',
  'durationStatus',
  'runtimeTimeLimitAllowed',
] as const);

const definitionsByCatalog = new WeakMap<
  object,
  readonly DeepReadonly<Record<string, unknown>>[]
>();
const verifiedInputs = new WeakSet<object>();
const verifiedSnapshots = new WeakSet<object>();
const startStateByFacts = new WeakMap<
  object,
  Readonly<{
    input: Readonly<ScrewPuzzleRunInput>;
    snapshot: Readonly<ResolvedLevelSnapshot>;
  }>
>();
const stateByOutputContext = new WeakMap<
  object,
  Readonly<{
    input: Readonly<ScrewPuzzleRunInput>;
    snapshot: Readonly<ResolvedLevelSnapshot>;
    startFacts: Readonly<SeededRunStartFacts>;
  }>
>();

/**
 * Canonical JSON for the catalog digest. Only the root catalogDigest member is
 * omitted; object keys are recursively sorted and array order is preserved.
 */
export function canonicalizeCatalogForDigest(
  value: unknown,
): Result<string, InvalidLevelConfigError> {
  if (!isRecord(value)
    || !Object.prototype.hasOwnProperty.call(value, 'catalogDigest')) {
    return failure(invalidConfig(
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

/**
 * Verifies and detaches the exact corrected-Gate-0 candidate. The injected
 * digest function keeps this Cocos-safe while ensuring the contract itself
 * hashes canonical semantic JSON rather than packaged bytes.
 */
export function createLevelCatalogContract(
  value: unknown,
  sha256Utf8: Sha256Utf8,
): Result<Readonly<LevelCatalogContract>, LevelCatalogError> {
  if (!isRecord(value) || !hasExactOwnKeys(value, TOP_LEVEL_KEYS)) {
    return failure(invalidConfig(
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
    return failure(invalidConfig(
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
    return failure(invalidConfig(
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
    return failure(integrityError(
      'catalog-canonical-digest-provider',
      `Canonical digest provider failed: ${errorMessage(cause)}`,
    ));
  }
  if (!isLowercaseSha256(actualDigest)) {
    return failure(integrityError(
      'catalog-canonical-digest-provider',
      'Canonical digest provider must return lowercase SHA-256 hex.',
    ));
  }
  if (digest.value !== LEVEL_CATALOG_CANONICAL_DIGEST
    || actualDigest !== LEVEL_CATALOG_CANONICAL_DIGEST) {
    return failure(integrityError(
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
    return failure(invalidConfig(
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
    return failure(invalidConfig(
      'configured-summary',
      'Configured summary must remain 10 boards / 132 plates / 498 holes / 166 triples.',
      '/configuredSummary',
    ));
  }

  const registriesResult = validateRegistries(value.registries);
  if (!registriesResult.ok) return registriesResult;
  const tuningResult = validateTuningHypothesis(value.tuningHypothesis);
  if (!tuningResult.ok) return tuningResult;
  if (!Array.isArray(value.levels)
    || !hasExactArrayElements(value.levels)
    || value.levels.length !== EXPECTED_LEVELS.length) {
    return failure(invalidConfig(
      'catalog-level-count',
      'Catalog must contain exactly ten dense, ordered level definitions.',
      '/levels',
    ));
  }

  const entries: Readonly<LevelCatalogEntryIdentity>[] = [];
  const definitions: DeepReadonly<Record<string, unknown>>[] = [];
  for (const expected of EXPECTED_LEVELS) {
    const level = value.levels[expected.levelIndex];
    const validated = validateLevel(level, expected);
    if (!validated.ok) return validated;
    entries.push(validated.value);
    definitions.push(freezeJsonClone(level) as DeepReadonly<Record<string, unknown>>);
  }

  const identity = Object.freeze({
    schemaVersion: LEVEL_CATALOG_SCHEMA_VERSION,
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    status: LEVEL_CATALOG_STATUS,
    runtimeApproved: LEVEL_CATALOG_RUNTIME_APPROVED,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest: LEVEL_CATALOG_CANONICAL_DIGEST,
  });
  const contract = Object.freeze({
    identity,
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
  }) satisfies Readonly<LevelCatalogContract>;
  definitionsByCatalog.set(contract, Object.freeze(definitions));
  return success(contract);
}

/** Accepts exactly the two immutable scalar fields authorized for Base. */
export function createScrewPuzzleRunInput(
  value: unknown,
): Result<Readonly<ScrewPuzzleRunInput>, InvalidRunInputError> {
  const keys = ['levelIndex', 'randomSeed'] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, keys)) {
    return failure(invalidInput(
      'run-input-shape',
      `RunInput must contain exactly: ${keys.join(', ')}.`,
      '/',
    ));
  }
  if (!Number.isSafeInteger(value.levelIndex)
    || (value.levelIndex as number) < 0) {
    return failure(invalidInput(
      'level-index-domain',
      'levelIndex must be a non-negative safe integer.',
      '/levelIndex',
    ));
  }
  if (!Number.isInteger(value.randomSeed)
    || (value.randomSeed as number) < 0
    || (value.randomSeed as number) > 0xffff_ffff) {
    return failure(invalidInput(
      'random-seed-domain',
      'randomSeed must be an unsigned 32-bit integer.',
      '/randomSeed',
    ));
  }
  const input = Object.freeze({
    levelIndex: value.levelIndex as LevelIndex,
    randomSeed: value.randomSeed as RunSeed,
  });
  verifiedInputs.add(input);
  return success(input);
}

/** Exact lookup only; absent indices produce a typed pre-interaction failure. */
export function resolveLevelSnapshot(
  catalog: Readonly<LevelCatalogContract>,
  input: Readonly<ScrewPuzzleRunInput>,
): Result<Readonly<ResolvedLevelSnapshot>, BaseRunError> {
  const definitions = definitionsByCatalog.get(catalog);
  if (!definitions) {
    return failure(invalidConfig(
      'catalog-verification',
      'Level lookup requires the verified result of createLevelCatalogContract().',
      '/',
    ));
  }
  if (!verifiedInputs.has(input)) {
    return failure(invalidInput(
      'run-input-verification',
      'Level lookup requires the verified result of createScrewPuzzleRunInput().',
      '/',
    ));
  }
  const entry = catalog.entries[input.levelIndex];
  const definition = definitions[input.levelIndex];
  if (!entry || !definition) {
    return failure(Object.freeze({
      code: 'level-not-found',
      levelIndex: input.levelIndex,
      message: `No exact configured level exists at index ${input.levelIndex}.`,
    }));
  }

  const identity = Object.freeze({
    ...catalog.identity,
    levelIndex: input.levelIndex,
    levelId: entry.levelId,
    levelRevision: entry.revision,
    proposalClassification: entry.proposalClassification,
    proposalDecisionStatus: entry.proposalDecisionStatus,
    sourceAuthority: entry.sourceAuthority,
    entryKind: entry.entryKind,
    reusesLevelId: entry.reusesLevelId,
    sourceLayoutId: entry.sourceLayoutId,
    sourceLayoutSha256: entry.sourceLayoutSha256,
    expectedLayerCount: entry.expectedLayerCount,
    expectedPlateCount: entry.expectedPlateCount,
    expectedHoleCount: entry.expectedHoleCount,
    expectedTripleCount: entry.expectedTripleCount,
    expectedFirstClearSeconds: entry.expectedFirstClearSeconds,
    durationStatus: entry.durationStatus,
    runtimeTimeLimitAllowed: entry.runtimeTimeLimitAllowed,
  }) satisfies Readonly<ResolvedLevelSnapshotIdentity>;
  const snapshot = Object.freeze({ identity, definition });
  verifiedSnapshots.add(snapshot);
  return success(snapshot);
}

/**
 * Builds the approved whole-board inventory and target queue with one injected
 * Mulberry32 stream. This proves deterministic construction, not legal play.
 */
export function createSeededRunStartFacts(
  input: Readonly<ScrewPuzzleRunInput>,
  snapshot: Readonly<ResolvedLevelSnapshot>,
  sha256Utf8: Sha256Utf8,
): Result<Readonly<SeededRunStartFacts>, BaseRunError> {
  if (!verifiedInputs.has(input) || !verifiedSnapshots.has(snapshot)) {
    return failure(createBaseRuntimeError(
      'run-start-verification',
      'Seeded construction requires verified input and resolved snapshot.',
    ));
  }
  if (snapshot.identity.levelIndex !== input.levelIndex) {
    return failure(createBaseRuntimeError(
      'run-start-level-identity',
      'Run input and resolved snapshot must identify the same exact level.',
    ));
  }

  const stream = createMulberry32(input.randomSeed);
  const colors: PaletteId[] = [];
  for (
    let tripleIndex = 0;
    tripleIndex < snapshot.identity.expectedTripleCount;
    tripleIndex += 1
  ) {
    const paletteId = CONFIGURED_PALETTE_IDS[
      Math.floor(stream.nextFloat() * CONFIGURED_PALETTE_IDS.length)
    ];
    colors.push(paletteId, paletteId, paletteId);
  }
  // Compiled C_Customs includes index 0; its final draw records a 0 <-> 0 no-op.
  for (let index = colors.length - 1; index >= 0; index -= 1) {
    const swapIndex = Math.floor(stream.nextFloat() * (index + 1));
    [colors[index], colors[swapIndex]] = [colors[swapIndex], colors[index]];
  }

  const assignments = colors.map((paletteId, index) => Object.freeze({
    holeIndex: colors.length - 1 - index,
    paletteId,
  }));
  const occurrenceCounts = new Map<PaletteId, number>(
    CONFIGURED_PALETTE_IDS.map((paletteId) => [paletteId, 0]),
  );
  const totalCounts = new Map<PaletteId, number>(
    CONFIGURED_PALETTE_IDS.map((paletteId) => [paletteId, 0]),
  );
  const targetColorQueue: PaletteId[] = [];
  for (const assignment of assignments) {
    const occurrence = (occurrenceCounts.get(assignment.paletteId) ?? 0) + 1;
    occurrenceCounts.set(assignment.paletteId, occurrence);
    totalCounts.set(
      assignment.paletteId,
      (totalCounts.get(assignment.paletteId) ?? 0) + 1,
    );
    if ((occurrence - 1) % 3 === 0) {
      targetColorQueue.push(assignment.paletteId);
    }
  }
  if (assignments.length !== snapshot.identity.expectedHoleCount
    || targetColorQueue.length !== snapshot.identity.expectedTripleCount
    || targetColorQueue.length < 3) {
    return failure(createBaseRuntimeError(
      'deterministic-construction-accounting',
      'Whole-board assignments and target queue must match catalog counts.',
    ));
  }

  const colorInventory = CONFIGURED_PALETTE_IDS.map((paletteId) => Object.freeze({
    paletteId,
    totalScrewCount: totalCounts.get(paletteId) ?? 0,
  }));
  const initialActiveBoxColors = targetColorQueue.slice(0, 3);
  const replacementTargetColorQueue = targetColorQueue.slice(3);
  const assignmentDigest = digestTrace(
    assignments,
    sha256Utf8,
    'assignment trace',
  );
  if (!assignmentDigest.ok) return assignmentDigest;
  const targetColorQueueDigest = digestTrace(
    targetColorQueue,
    sha256Utf8,
    'target-color queue trace',
  );
  if (!targetColorQueueDigest.ok) return targetColorQueueDigest;
  const initialStateDigest = digestTrace({
    catalogDigest: snapshot.identity.catalogDigest,
    levelIndex: input.levelIndex,
    sourceLayoutSha256: snapshot.identity.sourceLayoutSha256,
    randomSeed: input.randomSeed,
    colorInventory,
    assignments,
    targetColorQueue,
    initialActiveBoxColors,
    replacementTargetColorQueue,
  }, sha256Utf8, 'initial state trace');
  if (!initialStateDigest.ok) return initialStateDigest;

  const facts = Object.freeze({
    randomSeed: input.randomSeed,
    totalScrewCount: assignments.length,
    colorInventory: Object.freeze(colorInventory),
    assignments: Object.freeze(assignments),
    targetColorQueue: Object.freeze(targetColorQueue),
    initialActiveBoxColors: Object.freeze(initialActiveBoxColors),
    replacementTargetColorQueue: Object.freeze(replacementTargetColorQueue),
    trace: Object.freeze({
      prngId: 'mulberry32-v1-project-normalization',
      assignmentScope: 'whole-board',
      assignmentTraversal: 'reverse-runtime-hole-traversal',
      drawCount: stream.drawCount,
      swapCount: assignments.length,
      digestAlgorithm: 'sha256-canonical-json-v1',
      assignmentDigest: assignmentDigest.value,
      targetColorQueueDigest: targetColorQueueDigest.value,
      initialStateDigest: initialStateDigest.value,
    }),
  }) satisfies Readonly<SeededRunStartFacts>;
  startStateByFacts.set(facts, Object.freeze({ input, snapshot }));
  return success(facts);
}

export function createBaseRunOutputValidationContext(
  input: Readonly<ScrewPuzzleRunInput>,
  snapshot: Readonly<ResolvedLevelSnapshot>,
  startFacts: Readonly<SeededRunStartFacts>,
): Result<Readonly<BaseRunOutputValidationContext>, BaseRunError> {
  const state = startStateByFacts.get(startFacts);
  if (!state || state.input !== input || state.snapshot !== snapshot) {
    return failure(createBaseRuntimeError(
      'output-context-verification',
      'Output validation context must use one verified input/snapshot/start tuple.',
    ));
  }
  const context = Object.freeze({
    input,
    resolvedLevel: snapshot.identity,
    startFacts,
  });
  stateByOutputContext.set(context, Object.freeze({ input, snapshot, startFacts }));
  return success(context);
}

/**
 * Accepts only settled gameplay facts. Cancellation and every error path use
 * BaseRunError and therefore cannot carry a normal RunOutput.
 */
export function validateScrewPuzzleRunOutput(
  value: unknown,
  context: Readonly<BaseRunOutputValidationContext>,
): Result<Readonly<ScrewPuzzleRunOutput>, BaseRunError> {
  const state = stateByOutputContext.get(context);
  if (!state) {
    return failure(createBaseRuntimeError(
      'output-context-verification',
      'Run output validation requires a verified Base context.',
    ));
  }
  const outputKeys = [
    'outcome', 'resolvedLevel', 'board', 'byColor', 'destination', 'settlement',
  ] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, outputKeys)) {
    return outputInvariant(
      'output-shape',
      `RunOutput must contain exactly: ${outputKeys.join(', ')}.`,
      '/',
    );
  }
  if (!resolvedIdentityMatches(value.resolvedLevel, state.snapshot.identity)) {
    return outputInvariant(
      'resolved-level-identity',
      'RunOutput identity must exactly match the frozen start snapshot.',
      '/resolvedLevel',
    );
  }

  const outcome = value.outcome;
  if (!isRecord(outcome)
    || !hasExactOwnKeys(outcome, ['kind', 'reason'])
    || !((outcome.kind === 'passed' && outcome.reason === 'board-cleared')
      || (outcome.kind === 'failed'
        && outcome.reason === 'temporary-tray-settled-full'))) {
    return outputInvariant(
      'outcome',
      'Outcome must be factual board-cleared pass or settled-full-tray failure.',
      '/outcome',
    );
  }

  const board = value.board;
  const boardKeys = [
    'totalPlateCount',
    'totalScrewCount',
    'removedScrewCount',
    'matchedScrewCount',
    'temporaryTrayScrewCount',
    'remainingScrewCount',
  ] as const;
  if (!isRecord(board)
    || !hasExactOwnKeys(board, boardKeys)
    || !boardKeys.every((key) => isNonNegativeSafeInteger(board[key]))) {
    return outputInvariant(
      'board-facts',
      'Every board counter must be a non-negative safe integer in the exact shape.',
      '/board',
    );
  }
  if (board.totalPlateCount !== state.snapshot.identity.expectedPlateCount
    || board.totalScrewCount !== state.startFacts.totalScrewCount
    || board.removedScrewCount
      !== (board.matchedScrewCount as number)
        + (board.temporaryTrayScrewCount as number)
    || board.totalScrewCount
      !== (board.removedScrewCount as number)
        + (board.remainingScrewCount as number)) {
    return outputInvariant(
      'board-accounting',
      'Board counts must match the catalog start and conserve every screw.',
      '/board',
    );
  }

  const destination = value.destination;
  const destinationKeys = [
    'completedTargetBoxCount',
    'targetBoxCommittedScrewCount',
    'temporaryTrayCommittedScrewCount',
    'remainingTargetColorQueueCount',
  ] as const;
  if (!isRecord(destination)
    || !hasExactOwnKeys(destination, destinationKeys)
    || !destinationKeys.every((key) =>
      isNonNegativeSafeInteger(destination[key]))) {
    return outputInvariant(
      'destination-facts',
      'Destination counters must be non-negative safe integers in the exact shape.',
      '/destination',
    );
  }
  if (destination.targetBoxCommittedScrewCount !== board.matchedScrewCount
    || destination.temporaryTrayCommittedScrewCount
      !== board.temporaryTrayScrewCount
    || (destination.completedTargetBoxCount as number)
      > Math.floor((destination.targetBoxCommittedScrewCount as number) / 3)
    || (destination.completedTargetBoxCount as number)
      + (destination.remainingTargetColorQueueCount as number)
      > state.snapshot.identity.expectedTripleCount
    || state.snapshot.identity.expectedTripleCount
      - (destination.completedTargetBoxCount as number)
      - (destination.remainingTargetColorQueueCount as number)
      > 3) {
    return outputInvariant(
      'destination-accounting',
      'Destination facts must agree with board counts, queue and at most three active target colors.',
      '/destination',
    );
  }

  const settlement = value.settlement;
  const settlementKeys = [
    'outstandingReservationCount',
    'activeTransferCount',
    'activeReplacementCount',
    'activeDrainCount',
    'pendingTerminalTransactionCount',
  ] as const;
  if (!isRecord(settlement)
    || !hasExactOwnKeys(settlement, settlementKeys)
    || !settlementKeys.every((key) => settlement[key] === 0)) {
    return outputInvariant(
      'terminal-settlement',
      'Every reservation, transfer, replacement, drain and terminal transaction must settle to zero.',
      '/settlement',
    );
  }

  if (!Array.isArray(value.byColor)
    || !hasExactArrayElements(value.byColor)
    || value.byColor.length !== CONFIGURED_PALETTE_IDS.length) {
    return outputInvariant(
      'color-facts-shape',
      'byColor must contain the five configured colors in canonical order.',
      '/byColor',
    );
  }
  const colorKeys = [
    'paletteId',
    'totalScrewCount',
    'matchedScrewCount',
    'temporaryTrayScrewCount',
    'remainingScrewCount',
  ] as const;
  let total = 0;
  let matched = 0;
  let temporary = 0;
  let remaining = 0;
  let completedTargetBoxesFromColors = 0;
  let partialTargetColorCount = 0;
  for (let index = 0; index < CONFIGURED_PALETTE_IDS.length; index += 1) {
    const row = value.byColor[index];
    const startRow = state.startFacts.colorInventory[index];
    if (!isRecord(row)
      || !hasExactOwnKeys(row, colorKeys)
      || row.paletteId !== CONFIGURED_PALETTE_IDS[index]
      || row.paletteId !== startRow.paletteId
      || row.totalScrewCount !== startRow.totalScrewCount
      || !colorKeys.slice(1).every((key) =>
        isNonNegativeSafeInteger(row[key]))
      || row.totalScrewCount
        !== (row.matchedScrewCount as number)
          + (row.temporaryTrayScrewCount as number)
          + (row.remainingScrewCount as number)) {
      return outputInvariant(
        'color-facts-accounting',
        `Color row ${index} must match seeded inventory and conserve screws.`,
        `/byColor/${index}`,
      );
    }
    total += row.totalScrewCount as number;
    matched += row.matchedScrewCount as number;
    temporary += row.temporaryTrayScrewCount as number;
    remaining += row.remainingScrewCount as number;
    completedTargetBoxesFromColors += Math.floor(
      (row.matchedScrewCount as number) / 3,
    );
    if ((row.matchedScrewCount as number) % 3 !== 0) {
      partialTargetColorCount += 1;
    }
  }
  if (total !== board.totalScrewCount
    || matched !== board.matchedScrewCount
    || temporary !== board.temporaryTrayScrewCount
    || remaining !== board.remainingScrewCount) {
    return outputInvariant(
      'color-facts-totals',
      'Color totals must equal global board and destination totals.',
      '/byColor',
    );
  }
  if (destination.completedTargetBoxCount
    !== completedTargetBoxesFromColors) {
    return outputInvariant(
      'destination-completed-box-accounting',
      'Completed target boxes must equal the sum of complete three-screw color groups.',
      '/destination/completedTargetBoxCount',
    );
  }
  const activeTargetColorCount =
    state.snapshot.identity.expectedTripleCount
      - (destination.completedTargetBoxCount as number)
      - (destination.remainingTargetColorQueueCount as number);
  if ((destination.remainingTargetColorQueueCount as number) > 0
    && activeTargetColorCount !== 3) {
    return outputInvariant(
      'destination-queue-replacement-accounting',
      'A nonempty replacement queue requires exactly three active target colors after settlement.',
      '/destination/remainingTargetColorQueueCount',
    );
  }
  if (partialTargetColorCount > activeTargetColorCount) {
    return outputInvariant(
      'destination-active-color-capacity',
      'Partial target-color groups cannot exceed the derived active target-box count.',
      '/byColor',
    );
  }

  if (outcome.kind === 'passed') {
    if (board.remainingScrewCount !== 0
      || board.temporaryTrayScrewCount !== 0
      || board.matchedScrewCount !== board.totalScrewCount
      || destination.completedTargetBoxCount
        !== state.snapshot.identity.expectedTripleCount
      || destination.remainingTargetColorQueueCount !== 0) {
      return outputInvariant(
        'passed-terminal',
        'Pass requires a fully matched board, empty tray/queue and all boxes completed.',
        '/outcome',
      );
    }
  } else if (board.temporaryTrayScrewCount !== 5
    || board.remainingScrewCount === 0) {
    return outputInvariant(
      'failed-terminal',
      'Failure requires five settled temporary screws while board screws remain.',
      '/outcome',
    );
  }

  return success(
    freezeJsonClone(value) as unknown as Readonly<ScrewPuzzleRunOutput>,
  );
}

export function createCancelledRunError(
  context: Readonly<BaseRunOutputValidationContext>,
): Result<Readonly<CancelledRunError>, BaseRuntimeError> {
  const state = stateByOutputContext.get(context);
  if (!state) {
    return failure(createBaseRuntimeError(
      'cancel-context-verification',
      'Cancellation requires a verified Base run context.',
    ));
  }
  return success(Object.freeze({
    code: 'cancelled',
    reason: 'confirmed-exit',
    levelIndex: state.input.levelIndex,
    levelId: state.snapshot.identity.levelId,
    cleanup: 'settled-idempotent',
    message: 'Run cancelled after idempotent Base cleanup; no normal output exists.',
  }));
}

export function createBaseRuntimeError(
  invariant: string,
  message: string,
  path?: string,
): Readonly<BaseRuntimeError> {
  return Object.freeze({
    code: 'runtime-error',
    invariant,
    message,
    ...(path === undefined ? {} : { path }),
  });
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
    levelIndex,
    levelId,
    displayNumber: levelIndex + 1,
    sourceLayoutId,
    sourceDisplayLevel,
    sourceLayoutSha256,
    layerCount,
    plateCount,
    holeCount,
    tripleCount,
    expectedFirstClearSeconds,
    entryKind,
    reusesLevelId,
  });
}

function canonicalAuthorityPolicy(
  value: unknown,
): Result<Readonly<LevelCatalogAuthorityPolicy>, InvalidLevelConfigError> {
  const keys = [
    'levelDataSource',
    'lookup',
    'missingEntry',
    'invalidEntry',
    'forbiddenSources',
    'productionSeedPolicy',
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
    return failure(invalidConfig(
      'authority-policy',
      'Catalog authority must use exact lookup and forbid every non-config construction source.',
      '/authorityPolicy',
    ));
  }
  return success(Object.freeze({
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

function validateRegistries(
  value: unknown,
): Result<true, InvalidLevelConfigError> {
  if (!isRecord(value)
    || !Array.isArray(value.sourceLayouts)
    || value.sourceLayouts.length !== 8
    || !Array.isArray(value.palette)
    || value.palette.length !== CONFIGURED_PALETTE_IDS.length
    || !Array.isArray(value.assetRefs)
    || value.assetRefs.length !== 10
    || !Array.isArray(value.audioRefs)
    || value.audioRefs.length !== 7) {
    return failure(invalidConfig(
      'registry-shape',
      'Catalog registries must expose eight layouts, five colors, ten assets and seven audio identities.',
      '/registries',
    ));
  }
  for (let index = 0; index < 8; index += 1) {
    const layout = value.sourceLayouts[index];
    const expected = EXPECTED_LEVELS[index];
    if (!isRecord(layout)
      || layout.id !== expected.sourceLayoutId
      || layout.sourceDisplayLevel !== expected.sourceDisplayLevel
      || layout.sha256 !== expected.sourceLayoutSha256
      || layout.layerCount !== expected.layerCount
      || layout.plateCount !== expected.plateCount
      || layout.holeCount !== expected.holeCount
      || layout.tripleCount !== expected.tripleCount) {
      return failure(invalidConfig(
        'source-layout-registry',
        `Source layout registry entry ${index} drifted from compiled-build evidence.`,
        `/registries/sourceLayouts/${index}`,
      ));
    }
  }
  for (let index = 0; index < CONFIGURED_PALETTE_IDS.length; index += 1) {
    const palette = value.palette[index];
    if (!isRecord(palette)
      || palette.id !== CONFIGURED_PALETTE_IDS[index]
      || palette.sourceEnumValue !== index
      || palette.provenance !== 'inferred-compiled-build-static') {
      return failure(invalidConfig(
        'palette-registry',
        'Palette order and source provenance must match compiled-build evidence.',
        `/registries/palette/${index}`,
      ));
    }
  }
  if (![...value.assetRefs, ...value.audioRefs].every((reference) =>
    isRecord(reference) && reference.runtimePath === null)) {
    return failure(invalidConfig(
      'runtime-resource-readiness',
      'Candidate asset/audio runtime paths must remain null until later import approval.',
      '/registries',
    ));
  }
  return success(true);
}

function validateTuningHypothesis(
  value: unknown,
): Result<true, InvalidLevelConfigError> {
  if (!isRecord(value)
    || value.status !== 'provisional-unmeasured'
    || value.expectedTotalFirstClearSeconds !== 1800
    || value.runtimeTimeLimitAllowed !== false
    || !isRecord(value.aggregateAcceptanceSeconds)
    || value.aggregateAcceptanceSeconds.minimum !== 1620
    || value.aggregateAcceptanceSeconds.maximum !== 1980
    || !isRecord(value.measurementProtocol)
    || value.measurementProtocol.minimumQualifiedPlayers !== 5
    || value.measurementProtocol.seedCountPerPlayer !== 3
    || !arrayEquals(
      value.measurementProtocol.seedSet,
      [0, 305419896, 3735928559],
    )
    || value.measurementProtocol.acceptanceRequiresMeasuredEvidence !== true) {
    return failure(invalidConfig(
      'tuning-hypothesis',
      'Duration curve must remain provisional 1,800 seconds with the approved measurement protocol and no runtime limit.',
      '/tuningHypothesis',
    ));
  }
  return success(true);
}

function validateLevel(
  value: unknown,
  expected: Readonly<ExpectedLevel>,
): Result<Readonly<LevelCatalogEntryIdentity>, InvalidLevelConfigError> {
  if (!isRecord(value)
    || value.schemaVersion !== LEVEL_CATALOG_SCHEMA_VERSION
    || value.levelIndex !== expected.levelIndex
    || value.levelId !== expected.levelId
    || value.displayNumber !== expected.displayNumber
    || value.revision !== LEVEL_DEFINITION_REVISION) {
    return failure(invalidConfig(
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
    return failure(invalidConfig(
      'level-provenance',
      'Each entry must distinguish source authority from candidate/repeat proposal facts.',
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
    || geometry.mode !== 'full-source-layout'
    || geometry.sourceLayoutId !== expected.sourceLayoutId
    || geometry.detailSha256 !== expected.sourceLayoutSha256
    || geometry.includeAllLayers !== true
    || geometry.includeAllPlateInstances !== true
    || geometry.preserveLayerOrder !== true
    || geometry.preserveSiblingOrder !== true
    || geometry.preserveSerializedTransforms !== true
    || geometry.expectedLayerCount !== expected.layerCount
    || geometry.expectedPlateCount !== expected.plateCount
    || geometry.expectedHoleCount !== expected.holeCount
    || geometry.expectedTripleCount !== expected.tripleCount) {
    return failure(invalidConfig(
      'level-source-geometry',
      `${expected.levelId} must resolve one complete content-addressed source board.`,
      `/levels/${expected.levelIndex}`,
    ));
  }
  const balance = value.balance;
  if (!isRecord(balance)
    || balance.expectedFirstClearSeconds !== expected.expectedFirstClearSeconds
    || balance.status !== 'provisional-tuning-hypothesis'
    || balance.runtimeTimeLimitAllowed !== false) {
    return failure(invalidConfig(
      'level-duration',
      `${expected.levelId} must retain its provisional non-terminal duration.`,
      `/levels/${expected.levelIndex}/balance`,
    ));
  }
  const media = value.media;
  if (!isRecord(media)
    || !Array.isArray(media.assetIds)
    || media.assetIds.length !== 10
    || new Set(media.assetIds).size !== 10
    || !arrayEquals(media.audioCueIds, CONFIGURED_BASE_AUDIO_CUE_IDS)) {
    return failure(invalidConfig(
      'level-media',
      `${expected.levelId} must reference ten assets and the exact five Base cues.`,
      `/levels/${expected.levelIndex}/media`,
    ));
  }
  return success(Object.freeze({
    levelIndex: expected.levelIndex,
    levelId: expected.levelId,
    displayNumber: expected.displayNumber,
    revision: LEVEL_DEFINITION_REVISION,
    proposalClassification: 'source-aligned-project-candidate',
    proposalDecisionStatus: LEVEL_CATALOG_STATUS,
    sourceAuthority: 'inferred-compiled-build-static',
    entryKind: expected.entryKind,
    reusesLevelId: expected.reusesLevelId,
    sourceLayoutId: expected.sourceLayoutId,
    sourceLayoutSha256: expected.sourceLayoutSha256,
    sourceDisplayLevel: expected.sourceDisplayLevel,
    expectedLayerCount: expected.layerCount,
    expectedPlateCount: expected.plateCount,
    expectedHoleCount: expected.holeCount,
    expectedTripleCount: expected.tripleCount,
    expectedFirstClearSeconds: expected.expectedFirstClearSeconds,
    durationStatus: 'provisional-tuning-hypothesis',
    runtimeTimeLimitAllowed: false,
  }));
}

function digestTrace(
  value: unknown,
  sha256Utf8: Sha256Utf8,
  label: string,
): Result<string, BaseRuntimeError> {
  const canonical = canonicalizeJsonValue(value, '/');
  if (!canonical.ok) {
    return failure(createBaseRuntimeError(
      'deterministic-trace-json',
      `Could not canonicalize ${label}: ${canonical.error.message}`,
    ));
  }
  try {
    const digest = sha256Utf8(canonical.value);
    if (!isLowercaseSha256(digest)) {
      return failure(createBaseRuntimeError(
        'deterministic-trace-digest',
        `Digest provider returned an invalid digest for ${label}.`,
      ));
    }
    return success(digest);
  } catch (cause) {
    return failure(createBaseRuntimeError(
      'deterministic-trace-digest',
      `Digest provider failed for ${label}: ${errorMessage(cause)}`,
    ));
  }
}

function createMulberry32(seed: RunSeed): {
  readonly nextFloat: () => number;
  readonly drawCount: number;
} {
  let state = seed >>> 0;
  let draws = 0;
  return {
    nextFloat(): number {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = state;
      mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      draws += 1;
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 0x1_0000_0000;
    },
    get drawCount(): number {
      return draws;
    },
  };
}

function resolvedIdentityMatches(
  value: unknown,
  expected: Readonly<ResolvedLevelSnapshotIdentity>,
): boolean {
  return isRecord(value)
    && hasExactOwnKeys(value, RESOLVED_LEVEL_KEYS)
    && RESOLVED_LEVEL_KEYS.every((key) => value[key] === expected[key]);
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

function canonicalizeJsonValue(
  value: unknown,
  path: string,
): Result<string, InvalidLevelConfigError> {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return success(JSON.stringify(value));
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return failure(invalidConfig(
        'catalog-json-number',
        'Canonical JSON accepts only finite numbers.',
        path,
      ));
    }
    return success(JSON.stringify(value));
  }
  if (Array.isArray(value)) {
    if (!hasExactArrayElements(value)) {
      return failure(invalidConfig(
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
    return success(`[${items.join(',')}]`);
  }
  if (isRecord(value)) {
    const ownKeys = Reflect.ownKeys(value);
    if (!ownKeys.every((key) =>
      typeof key === 'string'
      && Object.prototype.propertyIsEnumerable.call(value, key))) {
      return failure(invalidConfig(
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
    return success(`{${pairs.join(',')}}`);
  }
  return failure(invalidConfig(
    'catalog-json-value',
    'Catalog must contain only JSON values.',
    path,
  ));
}

function freezeJsonClone(value: unknown): unknown {
  if (Array.isArray(value)) {
    return Object.freeze(value.map((item) => freezeJsonClone(item)));
  }
  if (isRecord(value)) {
    const clone: Record<string, unknown> = {};
    for (const key of Object.keys(value)) {
      clone[key] = freezeJsonClone(value[key]);
    }
    return Object.freeze(clone);
  }
  return value;
}

function invalidInput(
  invariant: string,
  message: string,
  path?: string,
): Readonly<InvalidRunInputError> {
  return Object.freeze({
    code: 'invalid-input',
    invariant,
    message,
    ...(path === undefined ? {} : { path }),
  });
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

function outputInvariant(
  invariant: string,
  message: string,
  path?: string,
): Result<never, BaseRuntimeError> {
  return failure(createBaseRuntimeError(invariant, message, path));
}

function success<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

function failure<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactOwnKeys(
  value: object,
  expected: readonly string[],
): boolean {
  const keys = Reflect.ownKeys(value);
  return keys.length === expected.length
    && keys.every((key) =>
      typeof key === 'string' && expected.includes(key));
}

function hasExactArrayElements(value: readonly unknown[]): boolean {
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1 || !keys.includes('length')) return false;
  for (let index = 0; index < value.length; index += 1) {
    if (!keys.includes(String(index))) return false;
  }
  return true;
}

function arrayEquals(
  value: unknown,
  expected: readonly unknown[],
): boolean {
  return Array.isArray(value)
    && hasExactArrayElements(value)
    && value.length === expected.length
    && expected.every((item, index) => value[index] === item);
}

function isLowercaseSha256(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function errorMessage(value: unknown): string {
  return value instanceof Error ? value.message : String(value);
}

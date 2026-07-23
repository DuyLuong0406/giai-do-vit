import type { Result } from '../../../game-kit/src/core/result.ts';
import {
  createBaseRunOutputValidationContext,
  createLevelCatalogContract,
  createSeededRunStartFacts,
  createScrewPuzzleRunInput,
  resolveLevelSnapshot,
  type BaseRunError,
  type BaseRunOutputValidationContext,
  type LevelCatalogContract,
  type PaletteId,
  type ResolvedLevelSnapshot,
  type SeededRunStartFacts,
  type SourceLayoutId,
  type ScrewPuzzleRunInput,
} from '../contracts/level-catalog.ts';
import { sha256Bytes, sha256Utf8 } from '../crypto/sha256.ts';
import {
  getPlateArchetypeByPrefabUuid,
  holeContactsPlateCoverage,
  type PlateArchetype,
  type PlateArchetypeId,
  type Point2,
  type Transform2,
} from '../domain/geometry.ts';

export interface PackagedTextAsset {
  readonly path: string;
  readonly text: string;
}

export interface PackagedBinaryAsset {
  readonly path: string;
  readonly bytes: Uint8Array;
}

export interface RuntimeConfigBundle {
  readonly catalog: Readonly<PackagedTextAsset>;
  readonly sourceLayouts: readonly Readonly<PackagedTextAsset>[];
  readonly activation?: Readonly<RuntimeCatalogActivation>;
  readonly resourceAssets?: readonly Readonly<PackagedBinaryAsset>[];
}

export const REFERENCE_BUNDLE_CONFIG_SOURCE_ROOT_KEYS = Object.freeze([
  'paths',
  'types',
  'uuids',
  'scenes',
  'redirect',
  'deps',
  'packs',
  'name',
  'importBase',
  'nativeBase',
  'debug',
  'isZip',
  'encrypted',
  'versions',
] as const);

const REFERENCE_BUNDLE_CONFIG_COCOS_ROOT_KEYS = Object.freeze([
  'name',
  'importBase',
  'nativeBase',
  'debug',
  'isZip',
  'encrypted',
  'paths',
  'types',
  'uuids',
  'scenes',
  'redirect',
  'deps',
  'packs',
  'versions',
] as const);

/**
 * Cocos 3.8.8 preserves every nested byte-bearing value in the supplied
 * reference bundle config but imports its root properties in a different
 * order. Integrity verification must reconstruct only that approved source
 * order and reject any schema or importer-order drift.
 */
export function serializeReferenceBundleConfigForIntegrity(value: unknown): string {
  if (!isRecord(value)) {
    throw new Error('Reference bundle config must be one exact root object.');
  }
  const actualKeys = Object.keys(value);
  const exactKeySet = actualKeys.length === REFERENCE_BUNDLE_CONFIG_SOURCE_ROOT_KEYS.length
    && REFERENCE_BUNDLE_CONFIG_SOURCE_ROOT_KEYS.every(
      (key) => Object.prototype.hasOwnProperty.call(value, key),
    );
  if (!exactKeySet) {
    throw new Error('Reference bundle config must contain the exact approved root key set.');
  }
  if (!hasExactKeyOrder(actualKeys, REFERENCE_BUNDLE_CONFIG_SOURCE_ROOT_KEYS)
    && !hasExactKeyOrder(actualKeys, REFERENCE_BUNDLE_CONFIG_COCOS_ROOT_KEYS)) {
    throw new Error(
      'Reference bundle config root key order is not an approved source or pinned Cocos import order.',
    );
  }

  const ordered: Record<string, unknown> = {};
  for (const key of REFERENCE_BUNDLE_CONFIG_SOURCE_ROOT_KEYS) ordered[key] = value[key];
  if (!hasExactKeyOrder(Object.keys(ordered), REFERENCE_BUNDLE_CONFIG_SOURCE_ROOT_KEYS)) {
    throw new Error('Reference bundle config failed to reconstruct approved source root key order.');
  }
  const text = JSON.stringify(ordered);
  if (typeof text !== 'string') {
    throw new Error('Reference bundle config could not be serialized.');
  }
  return text;
}

interface SourceLayoutObjectSchema {
  readonly name: string;
  readonly sourceOrder: readonly string[];
  readonly cocosOrders: readonly (readonly string[])[];
}

const SOURCE_LAYOUT_TRANSFORM_SOURCE_ORDER = Object.freeze([
  'position', 'quaternion', 'rotationZDegrees', 'scale', 'raw',
] as const);
const SOURCE_LAYOUT_TRANSFORM_COCOS_ORDER = Object.freeze([
  'rotationZDegrees', 'position', 'quaternion', 'scale', 'raw',
] as const);
const SOURCE_LAYOUT_NULL_TRANSFORM_COCOS_ORDER = Object.freeze([
  'rotationZDegrees', 'raw', 'position', 'quaternion', 'scale',
] as const);

const SOURCE_LAYOUT_OBJECT_SCHEMAS: readonly Readonly<SourceLayoutObjectSchema>[] =
  Object.freeze([
    schema('root', [
      'schemaVersion', 'provenance', 'authorityBoundary', 'source', 'layout',
    ]),
    schema('source', [
      'packPath', 'packSha256', 'bundleConfigPath', 'bundleConfigSha256', 'packId',
    ]),
    schema('layout', [
      'sourceDisplayLevel', 'prefabName', 'packAssetIndex', 'assetUuid',
      'rootChildOrder', 'layerCount', 'layerNamesInRuntimeOrder', 'plateCount',
      'holeCount', 'tripleCount', 'plateInstances', 'tutorialRoots',
      'rootComponentTypes',
    ], [[
      'sourceDisplayLevel', 'prefabName', 'packAssetIndex', 'assetUuid',
      'layerCount', 'plateCount', 'holeCount', 'tripleCount', 'rootChildOrder',
      'layerNamesInRuntimeOrder', 'plateInstances', 'tutorialRoots',
      'rootComponentTypes',
    ]]),
    schema('plate-instance', [
      'instanceName', 'fileId', 'prefabUuid', 'parentLayerName',
      'parentLayerOrder', 'childOrder', 'holeCapacity', 'transform',
    ]),
    schema('transform', SOURCE_LAYOUT_TRANSFORM_SOURCE_ORDER, [
      SOURCE_LAYOUT_TRANSFORM_COCOS_ORDER,
      SOURCE_LAYOUT_NULL_TRANSFORM_COCOS_ORDER,
    ]),
    schema('vector3', ['x', 'y', 'z']),
    schema('quaternion', ['x', 'y', 'z', 'w']),
    schema('tutorial-node', ['name', 'active', 'transform', 'componentTypes', 'children']),
  ]);

/**
 * Reconstructs the exact approved pretty-printed source-layout bytes from the
 * pinned Cocos 3.8.8 JsonAsset representation. Every nested object must match
 * one approved source schema and either its source order or observed Cocos
 * import order; values and array order are never normalized.
 */
export function serializeSourceLayoutForIntegrity(value: unknown): string {
  const ordered = orderSourceLayoutValue(value, '');
  const text = JSON.stringify(ordered, null, 2);
  if (typeof text !== 'string') {
    throw new Error('Source layout could not be serialized.');
  }
  return `${text}\n`;
}

function orderSourceLayoutValue(value: unknown, path: string): unknown {
  const displayPath = path || '/';
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new Error(`Source layout contains a non-finite number at ${displayPath}.`);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (!hasExactSourceLayoutArrayElements(value)) {
      throw new Error(`Source layout contains a sparse or extended array at ${displayPath}.`);
    }
    return value.map((entry, index) =>
      orderSourceLayoutValue(entry, `${path}/${index}`));
  }
  if (!isRecord(value)) {
    throw new Error(`Source layout contains a non-JSON value at ${displayPath}.`);
  }

  const objectSchema = SOURCE_LAYOUT_OBJECT_SCHEMAS.find((candidate) =>
    hasExactOwnKeys(value, candidate.sourceOrder));
  if (!objectSchema) {
    throw new Error(`Source layout object shape is not approved at ${displayPath}.`);
  }
  const actualOrder = Object.keys(value);
  const acceptedOrder = hasExactKeyOrder(actualOrder, objectSchema.sourceOrder)
    || objectSchema.cocosOrders.some((candidate) => {
      if (objectSchema.name !== 'transform') return hasExactKeyOrder(actualOrder, candidate);
      if (hasExactKeyOrder(candidate, SOURCE_LAYOUT_NULL_TRANSFORM_COCOS_ORDER)) {
        return value.raw === null && hasExactKeyOrder(actualOrder, candidate);
      }
      return value.raw !== null && hasExactKeyOrder(actualOrder, candidate);
    });
  if (!acceptedOrder) {
    throw new Error(
      `Source layout ${objectSchema.name} key order is not approved at ${displayPath}.`,
    );
  }

  const ordered: Record<string, unknown> = {};
  for (const key of objectSchema.sourceOrder) {
    ordered[key] = orderSourceLayoutValue(value[key], `${path}/${key}`);
  }
  return ordered;
}

function schema(
  name: string,
  sourceOrder: readonly string[],
  cocosOrders: readonly (readonly string[])[] = [],
): Readonly<SourceLayoutObjectSchema> {
  return Object.freeze({
    name,
    sourceOrder: Object.freeze(Array.from(sourceOrder)),
    cocosOrders: Object.freeze(cocosOrders.map((order) =>
      Object.freeze(Array.from(order)))),
  });
}

function hasExactKeyOrder(
  actual: readonly string[],
  expected: readonly string[],
): boolean {
  return actual.length === expected.length
    && expected.every((key, index) => actual[index] === key);
}

function hasExactSourceLayoutArrayElements(value: readonly unknown[]): boolean {
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1 || !keys.includes('length')) return false;
  for (let index = 0; index < value.length; index += 1) {
    if (!keys.includes(String(index))) return false;
  }
  return true;
}

export interface RuntimeCatalogActivationArtifact {
  readonly runtimePath: string;
  readonly contentSha256: string;
}

export interface RuntimeCatalogActivationResource {
  readonly id: string;
  readonly artifacts: readonly Readonly<RuntimeCatalogActivationArtifact>[];
}

export interface RuntimeResourcePreflightApproval {
  readonly qualityCheckId: 'qc-stage2-base-layer-ten-levels';
  readonly qualityState: 'ready-for-implementation';
  readonly resourceStatus: 'pass';
  readonly resourceDisposition: 'PASS_RESOURCE_PREFLIGHT';
  readonly resourceManifestPath:
    'docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-MANIFEST.json';
  readonly resourceManifestSha256: string;
  readonly resourceReportPath:
    'docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-REPORT.md';
  readonly resourceReportSha256: string;
  readonly visualReviewStatus: 'not-yet-reviewed';
  readonly gate2Status: 'not-approved';
}

export interface RuntimeCatalogActivation {
  readonly schemaVersion: 2;
  readonly status: 'resource-preflight-approved';
  readonly approval: Readonly<RuntimeResourcePreflightApproval>;
  readonly catalogDigest: string;
  readonly resources: readonly Readonly<RuntimeCatalogActivationResource>[];
}

export interface RuntimeActivationSummary {
  readonly qualityCheckId: 'qc-stage2-base-layer-ten-levels';
  readonly resourceDisposition: 'PASS_RESOURCE_PREFLIGHT';
  readonly visualReviewStatus: 'not-yet-reviewed';
  readonly gate2Status: 'not-approved';
  readonly catalogDigest: string;
  readonly resourceCount: number;
  readonly artifactCount: number;
}

export interface RuntimeHoleDefinition {
  readonly id: string;
  readonly holeIndex: number;
  readonly plateId: string;
  readonly layerIndex: number;
  readonly localCenter: Readonly<Point2>;
  readonly paletteId: PaletteId;
  readonly blockingPlateIds: readonly string[];
}

export interface RuntimePlateDefinition {
  readonly id: string;
  readonly sourceFileId: string;
  readonly archetypeId: PlateArchetypeId;
  readonly layerIndex: number;
  readonly childOrder: number;
  readonly transform: Readonly<Transform2>;
  readonly holeIds: readonly string[];
}

export interface RuntimeTutorialRootDefinition {
  readonly name: string;
  readonly active: boolean;
  readonly transform: Readonly<Transform2>;
}

export interface RuntimeBoardDefinition {
  readonly sourceLayoutId: SourceLayoutId;
  readonly sourceLayoutDigest: string;
  readonly rootOffsetX: number;
  readonly layerCount: number;
  readonly plates: readonly Readonly<RuntimePlateDefinition>[];
  readonly holes: readonly Readonly<RuntimeHoleDefinition>[];
  readonly tutorialRoots: readonly Readonly<RuntimeTutorialRootDefinition>[];
}

export interface PreparedRuntimeLevel {
  readonly input: Readonly<ScrewPuzzleRunInput>;
  readonly snapshot: Readonly<ResolvedLevelSnapshot>;
  readonly startFacts: Readonly<SeededRunStartFacts>;
  readonly outputContext: Readonly<BaseRunOutputValidationContext>;
  readonly board: Readonly<RuntimeBoardDefinition>;
}

interface ParsedLayout {
  readonly sourceLayoutId: SourceLayoutId;
  readonly sourceLayoutDigest: string;
  readonly layerCount: number;
  readonly rootOffsetX: number;
  readonly plates: readonly Readonly<ParsedPlate>[];
  readonly tutorialRoots: readonly Readonly<RuntimeTutorialRootDefinition>[];
}

interface ParsedPlate {
  readonly id: string;
  readonly sourceFileId: string;
  readonly archetype: Readonly<PlateArchetype>;
  readonly layerIndex: number;
  readonly childOrder: number;
  readonly transform: Readonly<Transform2>;
}

export class RuntimeLevelRepository {
  readonly catalog: Readonly<LevelCatalogContract>;
  readonly runtimeActivation: Readonly<RuntimeActivationSummary> | null;
  readonly #layouts: ReadonlyMap<SourceLayoutId, Readonly<ParsedLayout>>;

  private constructor(
    catalog: Readonly<LevelCatalogContract>,
    layouts: ReadonlyMap<SourceLayoutId, Readonly<ParsedLayout>>,
    runtimeActivation: Readonly<RuntimeActivationSummary> | null,
  ) {
    this.catalog = catalog;
    this.#layouts = layouts;
    this.runtimeActivation = runtimeActivation;
  }

  static create(
    bundle: Readonly<RuntimeConfigBundle>,
  ): Result<Readonly<RuntimeLevelRepository>, BaseRunError> {
    return RuntimeLevelRepository.#create(bundle, true);
  }

  /** Explicit evidence-only path; GameBaseLayer refuses this repository. */
  static createVerificationFixture(
    bundle: Readonly<RuntimeConfigBundle>,
  ): Result<Readonly<RuntimeLevelRepository>, BaseRunError> {
    return RuntimeLevelRepository.#create(bundle, false);
  }

  static #create(
    bundle: Readonly<RuntimeConfigBundle>,
    requireRuntimeActivation: boolean,
  ): Result<Readonly<RuntimeLevelRepository>, BaseRunError> {
    const catalogJson = parseJson(bundle.catalog, 'catalog-json');
    if (!catalogJson.ok) return catalogJson;
    const contract = createLevelCatalogContract(catalogJson.value, sha256Utf8);
    if (!contract.ok) return contract;
    const activation = requireRuntimeActivation
      ? validateRuntimeActivation(
        catalogJson.value,
        bundle.activation,
        bundle.resourceAssets,
      )
      : success(null);
    if (!activation.ok) return activation;

    const expectedByLayout = new Map<SourceLayoutId, {
      readonly digest: string;
      readonly layers: number;
      readonly plates: number;
      readonly holes: number;
    }>();
    for (const entry of contract.value.entries) {
      const prior = expectedByLayout.get(entry.sourceLayoutId);
      const expected = {
        digest: entry.sourceLayoutSha256,
        layers: entry.expectedLayerCount,
        plates: entry.expectedPlateCount,
        holes: entry.expectedHoleCount,
      };
      if (prior && JSON.stringify(prior) !== JSON.stringify(expected)) {
        return failure(runtimeError(
          'source-layout-repeat-identity',
          `Repeated ${entry.sourceLayoutId} entries disagree.`,
        ));
      }
      expectedByLayout.set(entry.sourceLayoutId, expected);
    }
    if (bundle.sourceLayouts.length !== expectedByLayout.size) {
      return failure(runtimeError(
        'source-layout-bundle-count',
        `Expected ${expectedByLayout.size} packaged source layouts.`,
      ));
    }

    const layouts = new Map<SourceLayoutId, Readonly<ParsedLayout>>();
    for (const asset of bundle.sourceLayouts) {
      const parsedJson = parseJson(asset, 'source-layout-json');
      if (!parsedJson.ok) return parsedJson;
      const sourceLayoutId = readSourceLayoutId(parsedJson.value);
      if (!sourceLayoutId.ok) return sourceLayoutId;
      if (layouts.has(sourceLayoutId.value)) {
        return failure(runtimeError(
          'source-layout-duplicate',
          `Packaged layout ${sourceLayoutId.value} appears more than once.`,
          asset.path,
        ));
      }
      const expected = expectedByLayout.get(sourceLayoutId.value);
      if (!expected) {
        return failure(runtimeError(
          'source-layout-unconfigured',
          `Packaged layout ${sourceLayoutId.value} is not catalog-owned.`,
          asset.path,
        ));
      }
      const actualDigest = sha256Utf8(asset.text);
      if (actualDigest !== expected.digest) {
        return failure(Object.freeze({
          code: 'level-config-integrity' as const,
          reference: asset.path,
          message: `Packaged ${sourceLayoutId.value} bytes do not match the approved source-layout digest.`,
          expectedDigest: expected.digest,
          actualDigest,
        }));
      }
      const parsed = parseLayout(parsedJson.value, expected, actualDigest);
      if (!parsed.ok) return parsed;
      layouts.set(sourceLayoutId.value, parsed.value);
    }
    for (const sourceLayoutId of expectedByLayout.keys()) {
      if (!layouts.has(sourceLayoutId)) {
        return failure(runtimeError(
          'source-layout-missing',
          `Packaged layout ${sourceLayoutId} is missing.`,
        ));
      }
    }
    return success(Object.freeze(new RuntimeLevelRepository(
      contract.value,
      layouts,
      activation.value,
    )));
  }

  prepareForProduction(
    value: unknown,
  ): Result<Readonly<PreparedRuntimeLevel>, BaseRunError> {
    if (!this.runtimeActivation) {
      return failure(invalidConfig(
        'runtime-activation-missing',
        'Production Base runs require a separately approved runtime catalog activation with every Base resource path.',
        '/activation',
      ));
    }
    return this.#prepare(value);
  }

  prepareForVerification(
    value: unknown,
  ): Result<Readonly<PreparedRuntimeLevel>, BaseRunError> {
    return this.#prepare(value);
  }

  #prepare(value: unknown): Result<Readonly<PreparedRuntimeLevel>, BaseRunError> {
    const input = createScrewPuzzleRunInput(value);
    if (!input.ok) return input;
    const snapshot = resolveLevelSnapshot(this.catalog, input.value);
    if (!snapshot.ok) return snapshot;
    const startFacts = createSeededRunStartFacts(
      input.value,
      snapshot.value,
      sha256Utf8,
    );
    if (!startFacts.ok) return startFacts;
    const context = createBaseRunOutputValidationContext(
      input.value,
      snapshot.value,
      startFacts.value,
    );
    if (!context.ok) return context;
    const parsedLayout = this.#layouts.get(snapshot.value.identity.sourceLayoutId);
    if (!parsedLayout) {
      return failure(runtimeError(
        'source-layout-resolution',
        `No packaged layout exists for ${snapshot.value.identity.sourceLayoutId}.`,
      ));
    }
    const board = buildRuntimeBoard(parsedLayout, startFacts.value);
    if (!board.ok) return board;
    return success(Object.freeze({
      input: input.value,
      snapshot: snapshot.value,
      startFacts: startFacts.value,
      outputContext: context.value,
      board: board.value,
    }));
  }
}

function validateRuntimeActivation(
  catalogJson: unknown,
  value: unknown,
  resourceAssets: readonly Readonly<PackagedBinaryAsset>[] | undefined,
): Result<Readonly<RuntimeActivationSummary>, BaseRunError> {
  if (value === undefined) {
    return failure(invalidConfig(
      'runtime-activation-missing',
      'The authoring candidate is verification-only until a separate runtime activation is approved.',
      '/activation',
    ));
  }
  const keys = ['schemaVersion', 'status', 'approval', 'catalogDigest', 'resources'];
  if (!isRecord(value)
    || !hasExactOwnKeys(value, keys)
    || value.schemaVersion !== 2
    || value.status !== 'resource-preflight-approved'
    || typeof value.catalogDigest !== 'string'
    || !Array.isArray(value.resources)) {
    return failure(invalidConfig(
      'runtime-activation-shape',
      'Runtime activation must be an exact resource-preflight manifest with QC evidence, catalog digest and resource mappings.',
      '/activation',
    ));
  }
  if (!matchesResourcePreflightApproval(value.approval)) {
    return failure(invalidConfig(
      'runtime-activation-qc-preflight',
      'Runtime activation must bind the exact Stage 2 QC resource-preflight evidence without claiming visual review or Gate 2.',
      '/activation/approval',
    ));
  }
  if (!isRecord(catalogJson)
    || !isRecord(catalogJson.catalogDigest)
    || value.catalogDigest !== catalogJson.catalogDigest.value) {
    return failure(invalidConfig(
      'runtime-activation-catalog-digest',
      'Runtime activation must bind the exact verified authoring catalog digest.',
      '/activation/catalogDigest',
    ));
  }
  const packagedResources = indexPackagedResourceAssets(resourceAssets);
  if (!packagedResources.ok) return packagedResources;
  const requiredResourceIds = requiredBaseResourceIds(catalogJson);
  if (!requiredResourceIds.ok) return requiredResourceIds;
  if (value.resources.length !== requiredResourceIds.value.length) {
    return failure(invalidConfig(
      'runtime-activation-resource-count',
      `Runtime activation must map exactly ${requiredResourceIds.value.length} Base resources.`,
      '/activation/resources',
    ));
  }
  const seen = new Set<string>();
  const declaredArtifacts = new Map<string, string>();
  for (let index = 0; index < value.resources.length; index += 1) {
    const resource = value.resources[index];
    if (!isRecord(resource)
      || !hasExactOwnKeys(resource, ['id', 'artifacts'])
      || typeof resource.id !== 'string'
      || !Array.isArray(resource.artifacts)
      || resource.artifacts.length === 0
      || !requiredResourceIds.value.includes(resource.id)
      || seen.has(resource.id)) {
      return failure(invalidConfig(
        'runtime-activation-resource',
        'Every required Base resource ID must have one non-empty artifact closure.',
        `/activation/resources/${index}`,
      ));
    }
    seen.add(resource.id);
    const localPaths = new Set<string>();
    for (let artifactIndex = 0; artifactIndex < resource.artifacts.length; artifactIndex += 1) {
      const artifact = resource.artifacts[artifactIndex];
      if (!isRecord(artifact)
        || !hasExactOwnKeys(artifact, ['runtimePath', 'contentSha256'])
        || typeof artifact.runtimePath !== 'string'
        || !artifact.runtimePath.startsWith(RUNTIME_RESOURCE_PREFIX)
        || typeof artifact.contentSha256 !== 'string'
        || !SHA256_PATTERN.test(artifact.contentSha256)
        || localPaths.has(artifact.runtimePath)) {
        return failure(invalidConfig(
          'runtime-activation-artifact',
          'Every activation artifact must have one unique project resource path and lowercase SHA-256.',
          `/activation/resources/${index}/artifacts/${artifactIndex}`,
        ));
      }
      localPaths.add(artifact.runtimePath);
      const priorDigest = declaredArtifacts.get(artifact.runtimePath);
      if (priorDigest !== undefined && priorDigest !== artifact.contentSha256) {
        return failure(invalidConfig(
          'runtime-activation-artifact-conflict',
          'A shared project resource path cannot declare conflicting digests.',
          `/activation/resources/${index}/artifacts/${artifactIndex}`,
        ));
      }
      declaredArtifacts.set(artifact.runtimePath, artifact.contentSha256);
      const packaged = packagedResources.value.get(artifact.runtimePath);
      if (!packaged) {
        return failure(invalidConfig(
          'runtime-activation-artifact-missing',
          'An activation artifact is not present in the packaged Base resource bytes.',
          artifact.runtimePath,
        ));
      }
      const actualDigest = sha256Bytes(packaged.bytes);
      if (actualDigest !== artifact.contentSha256) {
        return failure(Object.freeze({
          code: 'level-config-integrity' as const,
          reference: artifact.runtimePath,
          message: 'Packaged Base resource bytes do not match the resource-preflight activation digest.',
          expectedDigest: artifact.contentSha256,
          actualDigest,
        }));
      }
    }
  }
  if (requiredResourceIds.value.some((id) => !seen.has(id))) {
    return failure(invalidConfig(
      'runtime-activation-resource-closure',
      'Runtime activation is missing one or more catalog-referenced Base resources.',
      '/activation/resources',
    ));
  }
  if (packagedResources.value.size !== declaredArtifacts.size
    || Array.from(packagedResources.value.keys())
      .some((path) => !declaredArtifacts.has(path))) {
    return failure(invalidConfig(
      'runtime-activation-artifact-closure',
      'Packaged Base resource bytes must exactly match the activation artifact closure.',
      '/resourceAssets',
    ));
  }
  return success(Object.freeze({
    qualityCheckId: STAGE2_RESOURCE_PREFLIGHT_APPROVAL.qualityCheckId,
    resourceDisposition: STAGE2_RESOURCE_PREFLIGHT_APPROVAL.resourceDisposition,
    visualReviewStatus: STAGE2_RESOURCE_PREFLIGHT_APPROVAL.visualReviewStatus,
    gate2Status: STAGE2_RESOURCE_PREFLIGHT_APPROVAL.gate2Status,
    catalogDigest: value.catalogDigest,
    resourceCount: value.resources.length,
    artifactCount: declaredArtifacts.size,
  }));
}

const RUNTIME_RESOURCE_PREFIX = 'db://assets/app/gameplay/resources/';
const SHA256_PATTERN = /^[a-f0-9]{64}$/;

const STAGE2_RESOURCE_PREFLIGHT_APPROVAL = Object.freeze({
  qualityCheckId: 'qc-stage2-base-layer-ten-levels',
  qualityState: 'ready-for-implementation',
  resourceStatus: 'pass',
  resourceDisposition: 'PASS_RESOURCE_PREFLIGHT',
  resourceManifestPath:
    'docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-MANIFEST.json',
  resourceManifestSha256:
    '42a8b6245aafa8a7048f0bb8e34e610ba9c08334af4359b67e421e3654e2e328',
  resourceReportPath:
    'docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-REPORT.md',
  resourceReportSha256:
    'bf7e598488b91408e5915bafd738d1ebf114b10b3febd1c3ae4732a6c92bdecf',
  visualReviewStatus: 'not-yet-reviewed',
  gate2Status: 'not-approved',
} as const satisfies RuntimeResourcePreflightApproval);

function matchesResourcePreflightApproval(value: unknown): boolean {
  if (!isRecord(value)
    || !hasExactOwnKeys(value, Object.keys(STAGE2_RESOURCE_PREFLIGHT_APPROVAL))) {
    return false;
  }
  return Object.entries(STAGE2_RESOURCE_PREFLIGHT_APPROVAL).every(
    ([key, expected]) => value[key] === expected,
  );
}

function indexPackagedResourceAssets(
  value: readonly Readonly<PackagedBinaryAsset>[] | undefined,
): Result<ReadonlyMap<string, Readonly<PackagedBinaryAsset>>, BaseRunError> {
  if (!Array.isArray(value) || value.length === 0) {
    return failure(invalidConfig(
      'runtime-activation-resource-bytes',
      'Production activation requires the copied project resource bytes for integrity verification.',
      '/resourceAssets',
    ));
  }
  const indexed = new Map<string, Readonly<PackagedBinaryAsset>>();
  for (let index = 0; index < value.length; index += 1) {
    const asset = value[index];
    if (!asset
      || typeof asset.path !== 'string'
      || !asset.path.startsWith(RUNTIME_RESOURCE_PREFIX)
      || !(asset.bytes instanceof Uint8Array)
      || indexed.has(asset.path)) {
      return failure(invalidConfig(
        'runtime-activation-resource-bytes',
        'Packaged resource bytes require unique project resource paths and Uint8Array content.',
        `/resourceAssets/${index}`,
      ));
    }
    indexed.set(asset.path, asset);
  }
  return success(indexed);
}

function requiredBaseResourceIds(
  catalogJson: unknown,
): Result<readonly string[], BaseRunError> {
  if (!isRecord(catalogJson) || !Array.isArray(catalogJson.levels)
    || catalogJson.levels.length === 0) {
    return failure(invalidConfig(
      'runtime-activation-catalog-media',
      'Verified catalog must expose level media before runtime activation.',
      '/levels',
    ));
  }
  const ids = new Set<string>();
  for (const level of catalogJson.levels) {
    if (!isRecord(level) || !isRecord(level.media)
      || !Array.isArray(level.media.assetIds)
      || !Array.isArray(level.media.audioCueIds)
      || ![...level.media.assetIds, ...level.media.audioCueIds].every(
        (id) => typeof id === 'string',
      )) {
      return failure(invalidConfig(
        'runtime-activation-catalog-media',
        'Every catalog entry must expose Base asset/audio IDs.',
        '/levels',
      ));
    }
    for (const id of [...level.media.assetIds, ...level.media.audioCueIds]) {
      ids.add(id as string);
    }
  }
  return success(Object.freeze(Array.from(ids).sort()));
}

function buildRuntimeBoard(
  layout: Readonly<ParsedLayout>,
  startFacts: Readonly<SeededRunStartFacts>,
): Result<Readonly<RuntimeBoardDefinition>, BaseRunError> {
  const assignmentByHole = new Map(
    startFacts.assignments.map((assignment) => [assignment.holeIndex, assignment.paletteId]),
  );
  const plateRows: Array<{
    readonly parsed: Readonly<ParsedPlate>;
    readonly holeIds: string[];
  }> = [];
  const holeDrafts: Array<{
    readonly id: string;
    readonly holeIndex: number;
    readonly plateId: string;
    readonly layerIndex: number;
    readonly localCenter: Readonly<Point2>;
    readonly paletteId: PaletteId;
    readonly owner: Readonly<ParsedPlate>;
  }> = [];
  let holeIndex = 0;
  for (const parsed of layout.plates) {
    const holeIds: string[] = [];
    parsed.archetype.holeCenters.forEach((localCenter, localIndex) => {
      const paletteId = assignmentByHole.get(holeIndex);
      if (!paletteId) return;
      const id = `${parsed.id}:hole-${localIndex}`;
      holeIds.push(id);
      holeDrafts.push({
        id,
        holeIndex,
        plateId: parsed.id,
        layerIndex: parsed.layerIndex,
        localCenter,
        paletteId,
        owner: parsed,
      });
      holeIndex += 1;
    });
    plateRows.push({ parsed, holeIds });
  }
  if (holeIndex !== startFacts.totalScrewCount
    || assignmentByHole.size !== startFacts.totalScrewCount) {
    return failure(runtimeError(
      'runtime-hole-assignment-accounting',
      'Runtime hole traversal must consume every deterministic color assignment exactly once.',
    ));
  }

  const holes = holeDrafts.map((hole) => {
    const blockingPlateIds = layout.plates
      .filter((plate) => plate.layerIndex > hole.layerIndex)
      .filter((plate) => holeContactsPlateCoverage(
        hole.localCenter,
        hole.owner.transform,
        plate.archetype,
        plate.transform,
      ))
      .map((plate) => plate.id);
    return Object.freeze({
      id: hole.id,
      holeIndex: hole.holeIndex,
      plateId: hole.plateId,
      layerIndex: hole.layerIndex,
      localCenter: hole.localCenter,
      paletteId: hole.paletteId,
      blockingPlateIds: Object.freeze(blockingPlateIds),
    });
  });
  const plates = plateRows.map(({ parsed, holeIds }) => Object.freeze({
    id: parsed.id,
    sourceFileId: parsed.sourceFileId,
    archetypeId: parsed.archetype.id,
    layerIndex: parsed.layerIndex,
    childOrder: parsed.childOrder,
    transform: parsed.transform,
    holeIds: Object.freeze(holeIds),
  }));
  return success(Object.freeze({
    sourceLayoutId: layout.sourceLayoutId,
    sourceLayoutDigest: layout.sourceLayoutDigest,
    rootOffsetX: layout.rootOffsetX,
    layerCount: layout.layerCount,
    plates: Object.freeze(plates),
    holes: Object.freeze(holes),
    tutorialRoots: layout.tutorialRoots,
  }));
}

function parseLayout(
  value: unknown,
  expected: Readonly<{
    digest: string;
    layers: number;
    plates: number;
    holes: number;
  }>,
  digest: string,
): Result<Readonly<ParsedLayout>, BaseRunError> {
  if (!isRecord(value) || !isRecord(value.layout)) {
    return failure(runtimeError('source-layout-shape', 'Source layout must contain a layout object.'));
  }
  const layout = value.layout;
  if (typeof layout.prefabName !== 'string'
    || !Array.isArray(layout.layerNamesInRuntimeOrder)
    || !Array.isArray(layout.plateInstances)
    || !Array.isArray(layout.tutorialRoots)
    || layout.layerCount !== expected.layers
    || layout.plateCount !== expected.plates
    || layout.holeCount !== expected.holes
    || layout.layerNamesInRuntimeOrder.length !== expected.layers
    || layout.plateInstances.length !== expected.plates) {
    return failure(runtimeError(
      'source-layout-counts',
      'Source layout identity and layer/plate/hole counts must match the catalog.',
    ));
  }
  const sourceLayoutId = layout.prefabName as SourceLayoutId;
  const rootOffsetX = sourceLayoutId === 'Customs8' ? -26 : 0;
  const tutorialRoots: RuntimeTutorialRootDefinition[] = [];
  for (const candidate of layout.tutorialRoots) {
    if (!isRecord(candidate)
      || typeof candidate.name !== 'string'
      || typeof candidate.active !== 'boolean'
      || !isRecord(candidate.transform)
      || !isRecord(candidate.transform.position)
      || !isRecord(candidate.transform.scale)) {
      return failure(runtimeError(
        'source-tutorial-shape',
        'Every source tutorial root must contain identity, active state and transform.',
      ));
    }
    const position = candidate.transform.position;
    const scale = candidate.transform.scale;
    const rotationDegrees = candidate.transform.rotationZDegrees;
    if (![position.x, position.y, scale.x, scale.y, rotationDegrees].every(isFiniteNumber)
      || scale.x === 0 || scale.y === 0) {
      return failure(runtimeError(
        'source-tutorial-transform',
        `Tutorial root ${candidate.name} has an invalid transform.`,
      ));
    }
    tutorialRoots.push(Object.freeze({
      name: candidate.name,
      active: candidate.active,
      transform: Object.freeze({
        x: position.x as number,
        y: position.y as number,
        rotationDegrees: rotationDegrees as number,
        scaleX: scale.x as number,
        scaleY: scale.y as number,
      }),
    }));
  }
  const parsedPlates: ParsedPlate[] = [];
  const occupiedOrders = new Set<string>();
  for (const candidate of layout.plateInstances) {
    if (!isRecord(candidate)
      || typeof candidate.instanceName !== 'string'
      || typeof candidate.fileId !== 'string'
      || typeof candidate.prefabUuid !== 'string'
      || !Number.isInteger(candidate.parentLayerOrder)
      || !Number.isInteger(candidate.childOrder)
      || typeof candidate.parentLayerName !== 'string'
      || !isRecord(candidate.transform)
      || !isRecord(candidate.transform.position)
      || !isRecord(candidate.transform.scale)) {
      return failure(runtimeError('source-plate-shape', 'Every source plate must contain a serialized identity and transform.'));
    }
    const archetype = getPlateArchetypeByPrefabUuid(candidate.prefabUuid);
    if (!archetype || candidate.holeCapacity !== archetype.holeCenters.length) {
      return failure(runtimeError(
        'source-plate-archetype',
        `Unsupported or capacity-drifted plate ${candidate.instanceName}.`,
      ));
    }
    const layerIndex = candidate.parentLayerOrder as number;
    const childOrder = candidate.childOrder as number;
    if (layerIndex < 0 || layerIndex >= expected.layers
      || layout.layerNamesInRuntimeOrder[layerIndex] !== candidate.parentLayerName
      || childOrder < 0) {
      return failure(runtimeError('source-plate-order', 'Serialized plate layer/sibling order is invalid.'));
    }
    const orderKey = `${layerIndex}:${childOrder}`;
    if (occupiedOrders.has(orderKey)) {
      return failure(runtimeError('source-plate-order', `Duplicate serialized plate order ${orderKey}.`));
    }
    occupiedOrders.add(orderKey);
    const position = candidate.transform.position;
    const scale = candidate.transform.scale;
    const rotationDegrees = candidate.transform.rotationZDegrees;
    if (![position.x, position.y, scale.x, scale.y, rotationDegrees].every(isFiniteNumber)
      || scale.x === 0 || scale.y === 0) {
      return failure(runtimeError('source-plate-transform', 'Plate transforms must be finite and non-degenerate.'));
    }
    const id = `${sourceLayoutId}:layer-${layerIndex}:plate-${childOrder}:${candidate.fileId}`;
    parsedPlates.push(Object.freeze({
      id,
      sourceFileId: candidate.fileId,
      archetype,
      layerIndex,
      childOrder,
      transform: Object.freeze({
        x: position.x as number,
        y: position.y as number,
        rotationDegrees: rotationDegrees as number,
        scaleX: scale.x as number,
        scaleY: scale.y as number,
      }),
    }));
  }
  parsedPlates.sort((first, second) =>
    first.layerIndex - second.layerIndex || first.childOrder - second.childOrder);
  const holeCount = parsedPlates.reduce(
    (sum, plate) => sum + plate.archetype.holeCenters.length,
    0,
  );
  if (holeCount !== expected.holes) {
    return failure(runtimeError('source-layout-hole-count', 'Plate archetypes do not reproduce the catalog hole count.'));
  }
  return success(Object.freeze({
    sourceLayoutId,
    sourceLayoutDigest: digest,
    layerCount: expected.layers,
    rootOffsetX,
    plates: Object.freeze(parsedPlates),
    tutorialRoots: Object.freeze(tutorialRoots),
  }));
}

function readSourceLayoutId(value: unknown): Result<SourceLayoutId, BaseRunError> {
  if (!isRecord(value) || !isRecord(value.layout)
    || typeof value.layout.prefabName !== 'string'
    || !/^Customs[1-8]$/.test(value.layout.prefabName)) {
    return failure(runtimeError('source-layout-identity', 'Packaged layout must identify Customs1 through Customs8.'));
  }
  return success(value.layout.prefabName as SourceLayoutId);
}

function parseJson(
  asset: Readonly<PackagedTextAsset>,
  invariant: string,
): Result<unknown, BaseRunError> {
  try {
    return success(JSON.parse(asset.text) as unknown);
  } catch (cause) {
    return failure(runtimeError(
      invariant,
      `Could not parse ${asset.path}: ${cause instanceof Error ? cause.message : String(cause)}`,
      asset.path,
    ));
  }
}

function runtimeError(invariant: string, message: string, path?: string) {
  return Object.freeze({
    code: 'runtime-error' as const,
    invariant,
    message,
    ...(path === undefined ? {} : { path }),
  });
}

function invalidConfig(invariant: string, message: string, path?: string) {
  return Object.freeze({
    code: 'invalid-level-config' as const,
    invariant,
    message,
    ...(path === undefined ? {} : { path }),
  });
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

function hasExactOwnKeys(value: object, expected: readonly string[]): boolean {
  const keys = Reflect.ownKeys(value);
  return keys.length === expected.length
    && keys.every((key) => typeof key === 'string' && expected.includes(key));
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { loadCompiledPack } from '../../reference/scratch/decode-cocos2-compiled.mjs';

const projectRoot = process.cwd();
const sourceRoot = 'inputs/game-reference/web/game.choingay.vn/screw-puzzle';
const mainRoot = `${sourceRoot}/assets/main`;
const packPath = path.join(projectRoot, mainRoot, 'import/0f/0fbac74ab.25e1b.json');
const configPath = path.join(projectRoot, mainRoot, 'config.5c69d.json');
const censusPath = path.join(projectRoot, 'docs/reference/product/file-census.json');
const outputPath = path.join(
  projectRoot,
  'docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-MANIFEST.json',
);

const sha256Buffer = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const sha256File = (filePath) => sha256Buffer(fs.readFileSync(filePath));
const normalize = (value) => String(value).replaceAll('\\', '/');

function plain(value) {
  if (!value || typeof value !== 'object') return value ?? null;
  const result = {};
  for (const [key, item] of Object.entries(value)) {
    if (key === '__type') continue;
    result[key] = item;
  }
  return result;
}

function parsePng(filePath) {
  const bytes = fs.readFileSync(filePath);
  const signature = bytes.subarray(0, 8).toString('hex');
  if (signature !== '89504e470d0a1a0a') throw new Error(`Not PNG: ${filePath}`);
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  const bitDepth = bytes[24];
  const colorType = bytes[25];
  let hasTransparencyChunk = false;
  let cursor = 8;
  while (cursor + 12 <= bytes.length) {
    const length = bytes.readUInt32BE(cursor);
    const type = bytes.subarray(cursor + 4, cursor + 8).toString('ascii');
    if (type === 'tRNS') hasTransparencyChunk = true;
    cursor += 12 + length;
    if (type === 'IEND') break;
  }
  const hasAlpha = colorType === 4 || colorType === 6 || hasTransparencyChunk;
  return {
    width,
    height,
    bitDepth,
    colorType,
    hasTransparencyChunk,
    alpha: hasAlpha ? 'present' : 'opaque',
  };
}

const baseSpriteIndices = new Set([
  3, 4, 8, 24, 25, 27, 29, 39, 41, 47, 54, 57, 61, 62, 66, 67, 69, 70, 73, 77, 78, 90,
]);
const preparationSpriteIndices = new Set([9, 15, 18, 22, 42, 58, 72, 79, 87]);
const basePrefabIndices = new Set([0, 11, 20, 26, 28, 37, 44, 56, 63, 64, 65, 68, 80, 81, 86]);
const baseAnimationIndices = new Set([49]);
const baseAudioNames = new Set(['ban', 'fly_back', 'bg', 'booster_collect', 'treasurebox_click']);

const spriteCategoryByIndex = new Map([
  [3, 'plate-surface'], [4, 'plate-surface'], [24, 'plate-surface'], [54, 'plate-surface'],
  [25, 'screw-color'], [57, 'screw-color'], [69, 'screw-color'], [70, 'screw-color'], [73, 'screw-color'],
  [8, 'target-box-frame'], [27, 'target-box-frame'], [29, 'target-box-frame'], [39, 'target-box-frame'],
  [67, 'target-box-frame'], [77, 'target-box-frame'], [41, 'tutorial-hand'], [47, 'background-primitive'],
  [62, 'background-primitive'], [61, 'hole'], [66, 'close-control'], [78, 'progress'], [90, 'progress'],
]);
const visualColorByIndex = new Map([
  [70, 'pink'], [73, 'yellow'], [69, 'orange'], [25, 'green'], [57, 'brown'],
  [67, 'pink'], [77, 'yellow'], [29, 'orange'], [27, 'green'], [39, 'brown'], [8, 'cyan-unassigned-fallback'],
]);

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const census = JSON.parse(fs.readFileSync(censusPath, 'utf8'));
const censusRows = census.entries.map(([relativePath, sha256, bytes, fileClass]) => ({
  path: `inputs/game-reference/${relativePath}`,
  sha256,
  bytes,
  class: fileClass,
}));
const nativeVersionByUuidIndex = new Map();
for (let cursor = 0; cursor < config.versions.native.length; cursor += 2) {
  nativeVersionByUuidIndex.set(config.versions.native[cursor], config.versions.native[cursor + 1]);
}

function nativeRecordForUuid(uuid) {
  const uuidIndex = config.uuids.indexOf(uuid);
  if (uuidIndex < 0) throw new Error(`Unknown source UUID ${uuid}`);
  const version = nativeVersionByUuidIndex.get(uuidIndex);
  if (!version) throw new Error(`No native version for UUID ${uuid} at ${uuidIndex}`);
  const suffix = `.${version}.`;
  const row = censusRows.find((entry) => entry.path.includes('/assets/main/native/') && entry.path.includes(suffix));
  if (!row) throw new Error(`No native census row for UUID ${uuid}, version ${version}`);
  return { uuidIndex, version, ...row };
}

const { pack, decodeAsset } = loadCompiledPack(packPath);
const packedUuidIndices = config.packs['0fbac74ab'];
if (!packedUuidIndices || packedUuidIndices.length !== pack[5].length) {
  throw new Error('Main pack/config UUID cardinality mismatch.');
}

const sprites = [];
const prefabs = [];
const animations = [];
const audio = [];
const otherSerializedAssets = [];

for (let assetIndex = 0; assetIndex < pack[5].length; assetIndex += 1) {
  const decoded = decodeAsset(assetIndex);
  const asset = decoded.root;
  const type = asset?.__type ?? 'unknown';
  const assetUuid = config.uuids[packedUuidIndices[assetIndex]];
  const name = asset?._name ?? asset?.data?._name ?? asset?.__custom?.name ?? null;

  if (type === 'cc.SpriteFrame') {
    const spriteData = asset?.__custom ?? {};
    const textureUuid = asset?._textureSetter?.__uuid ?? asset?._texture?.__uuid;
    const native = nativeRecordForUuid(textureUuid);
    const absoluteNativePath = path.join(projectRoot, native.path);
    const image = parsePng(absoluteNativePath);
    const owner = baseSpriteIndices.has(assetIndex)
      ? 'base-layer'
      : preparationSpriteIndices.has(assetIndex)
        ? 'gearbox-preparation'
        : 'gearbox-post-or-unopened-non-base';
    const decision = owner === 'base-layer'
      ? 'required-byte-preserving-import-for-stage2'
      : 'defer-do-not-import-for-stage2-base';
    sprites.push({
      assetIndex,
      id: `sprite-frame-${String(assetIndex).padStart(2, '0')}`,
      name,
      type,
      assetUuid,
      textureUuid,
      sourcePath: normalize(native.path),
      sha256: native.sha256,
      bytes: native.bytes,
      canvas: image,
      spriteFrame: {
        rect: Array.isArray(spriteData.rect)
          ? { x: spriteData.rect[0], y: spriteData.rect[1], width: spriteData.rect[2], height: spriteData.rect[3] }
          : plain(asset?._rect),
        offset: Array.isArray(spriteData.offset)
          ? { x: spriteData.offset[0], y: spriteData.offset[1] }
          : plain(asset?._offset),
        originalSize: Array.isArray(spriteData.originalSize)
          ? { width: spriteData.originalSize[0], height: spriteData.originalSize[1] }
          : plain(asset?._originalSize),
        capInsets: Array.isArray(spriteData.capInsets)
          ? spriteData.capInsets
          : Array.isArray(asset?._capInsets) ? asset._capInsets : null,
        rotated: spriteData.rotated ?? asset?._rotated ?? false,
        pivotSource: 'consumer-node-anchorPoint-in-serialized-prefab',
      },
      importContract: {
        mipmaps: false,
        minFilter: 9729,
        magFilter: 9729,
        wrapS: 33071,
        wrapT: 33071,
        premultiplyAlpha: false,
        flipY: false,
        packable: true,
        preserveTrimOffsetOriginalSizeAndCapInsets: true,
      },
      owner,
      category: spriteCategoryByIndex.get(assetIndex) ?? 'non-base-source-art',
      sourceRuntimeVisualColor: visualColorByIndex.get(assetIndex) ?? null,
      decision,
      plannedRuntimePath: owner === 'base-layer'
        ? `assets/app/gameplay/resources/source/textures/${path.basename(native.path)}`
        : null,
      readiness: owner === 'base-layer'
        ? 'source-complete-stage2-import-required'
        : 'audited-deferred-outside-stage2-base',
    });
    continue;
  }

  if (type === 'cc.Prefab') {
    const owner = basePrefabIndices.has(assetIndex) ? 'base-layer' : 'gearbox-or-unopened-non-base';
    prefabs.push({
      assetIndex,
      name,
      type,
      assetUuid,
      owner,
      decision: owner === 'base-layer'
        ? 'reconstruct-as-cocos-3-prefab-from-serialized-source'
        : 'audited-deferred-outside-stage2-base',
      plannedRuntimePath: owner === 'base-layer'
        ? `assets/app/gameplay/presentation/prefabs/${name}.prefab`
        : null,
    });
    continue;
  }

  if (type === 'cc.AnimationClip') {
    const owner = baseAnimationIndices.has(assetIndex) ? 'base-layer' : 'gearbox-post';
    animations.push({
      assetIndex,
      name,
      type,
      assetUuid,
      durationSeconds: asset?._duration ?? asset?.duration ?? null,
      speed: asset?.speed ?? asset?._speed ?? null,
      wrapMode: asset?.wrapMode ?? asset?._wrapMode ?? null,
      owner,
      decision: owner === 'base-layer'
        ? 'rebuild-cocos-3-animation-clip-from-serialized-timeline'
        : 'audited-deferred-outside-stage2-base',
    });
    continue;
  }

  if (type === 'cc.AudioClip') {
    const native = nativeRecordForUuid(assetUuid);
    const owner = baseAudioNames.has(name) ? 'base-layer' : 'gearbox-post';
    audio.push({
      assetIndex,
      name,
      type,
      assetUuid,
      sourcePath: normalize(native.path),
      sha256: native.sha256,
      bytes: native.bytes,
      format: path.extname(native.path).slice(1),
      durationSeconds: asset?._duration ?? asset?.duration ?? null,
      owner,
      decision: owner === 'base-layer'
        ? 'required-byte-preserving-import-for-stage2'
        : 'audited-deferred-outside-stage2-base',
      plannedRuntimePath: owner === 'base-layer'
        ? `assets/app/gameplay/resources/source/audio/${path.basename(native.path)}`
        : null,
    });
    continue;
  }

  otherSerializedAssets.push({ assetIndex, name, type, assetUuid });
}

const levelCatalog = JSON.parse(fs.readFileSync(
  path.join(projectRoot, 'docs/base-layer/config/level-catalog.proposed.json'),
  'utf8',
));
const sourceLayouts = levelCatalog.registries.sourceLayouts.map((layout) => ({
  ...layout,
  evidencePath: normalize(layout.evidencePath),
}));
const levels = levelCatalog.levels.map((level) => ({
  index: level.levelIndex,
  displayLevel: level.displayNumber,
  sourceLayoutId: level.geometry.sourceLayoutId,
  sourceLayoutSha256: level.geometry.detailSha256,
  geometryDetailPath: normalize(level.geometry.detailPath),
  geometryDetailSha256: level.geometry.detailSha256,
  expectedLayerCount: level.geometry.expectedLayerCount,
  expectedPlateCount: level.geometry.expectedPlateCount,
  expectedHoleCount: level.geometry.expectedHoleCount,
  expectedTripleCount: level.geometry.expectedTripleCount,
  estimatedFirstClearSeconds: level.balance.expectedFirstClearSeconds,
  tutorialProfileId: level.tutorial.profileId,
}));

for (const level of levels) {
  const sourceLayout = sourceLayouts.find((layout) => layout.id === level.sourceLayoutId);
  if (!sourceLayout || sourceLayout.sha256 !== level.sourceLayoutSha256) {
    throw new Error(`Configured level ${level.index} does not bind its exact source-layout hash.`);
  }
  if (sourceLayout.layerCount !== level.expectedLayerCount ||
      sourceLayout.plateCount !== level.expectedPlateCount ||
      sourceLayout.holeCount !== level.expectedHoleCount ||
      sourceLayout.tripleCount !== level.expectedTripleCount) {
    throw new Error(`Configured level ${level.index} geometry counts disagree with source registry.`);
  }
}

const resourceManifest = {
  schemaVersion: 1,
  qualityCheckId: 'qc-stage2-base-layer-ten-levels',
  producerTaskId: 'stage2-implement-base-layer-ten-levels',
  generatedAt: '2026-07-21',
  disposition: 'PASS_RESOURCE_PREFLIGHT',
  importantMissing: [],
  synthesisAuthorized: false,
  authority: {
    canonicalInputRoot: 'inputs/game-reference',
    canonicalPackageTreeSha256: census.treeSha256,
    canonicalPackageFileCount: census.fileCount,
    playableTreeSha256: '4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3',
    artTreeSha256: '6bca6c682302f78092525968703b23be178a5eaf927a0398726c9ce29739d6d7',
    compiledBundleSha256: '3b90957c69888322c8bd029e4f3b7f5958fd2bfb6a24fb181647ac8da9554907',
    serializedMainPackPath: normalize(path.relative(projectRoot, packPath)),
    serializedMainPackSha256: sha256File(packPath),
    mainConfigPath: normalize(path.relative(projectRoot, configPath)),
    mainConfigSha256: sha256File(configPath),
    providerArchiveZipSha256: '2204f538ece872e2b608cb51d14bd2d3c7868ae57b1ecac9b99b9c1bef75d631',
    providerArchiveComparisonSetSha256: '46a3916d7a8b25936db181d2b7e24d9e0658667663af3068785d03e72fe656a0',
    excludedReference: {
      id: 'game-reference-supplement-20260720',
      policy: 'withdrawn-never-use-as-current-authority-or-runtime-input',
    },
    userPortraitScreenshots: 'qc-comparison-only-never-runtime-assets-or-config',
  },
  counts: {
    sourcePng: censusRows.filter((entry) => entry.class === 'PART').length,
    spriteFrames: sprites.length,
    baseSpriteFrames: sprites.filter((entry) => entry.owner === 'base-layer').length,
    deferredSpriteFrames: sprites.filter((entry) => entry.owner !== 'base-layer').length,
    serializedPrefabs: prefabs.length,
    basePrefabs: prefabs.filter((entry) => entry.owner === 'base-layer').length,
    deferredPrefabs: prefabs.filter((entry) => entry.owner !== 'base-layer').length,
    animationClips: animations.length,
    baseAnimationClips: animations.filter((entry) => entry.owner === 'base-layer').length,
    audioClips: audio.length,
    baseAudioClips: audio.filter((entry) => entry.owner === 'base-layer').length,
    deferredAudioClips: audio.filter((entry) => entry.owner !== 'base-layer').length,
    standaloneFontFiles: 0,
    configuredLevels: levels.length,
    uniqueSourceLayouts: sourceLayouts.length,
  },
  sourceRuntimeColorBinding: [
    { sourceEnumValue: 0, frozenLogicalPaletteId: 'yellow', visualColor: 'pink', screwAssetIndex: 70, targetBoxAssetIndex: 67 },
    { sourceEnumValue: 1, frozenLogicalPaletteId: 'green', visualColor: 'yellow', screwAssetIndex: 73, targetBoxAssetIndex: 77 },
    { sourceEnumValue: 2, frozenLogicalPaletteId: 'pink', visualColor: 'orange', screwAssetIndex: 69, targetBoxAssetIndex: 29 },
    { sourceEnumValue: 3, frozenLogicalPaletteId: 'orange', visualColor: 'green', screwAssetIndex: 25, targetBoxAssetIndex: 27 },
    { sourceEnumValue: 4, frozenLogicalPaletteId: 'brown', visualColor: 'brown', screwAssetIndex: 57, targetBoxAssetIndex: 39 },
  ],
  font: {
    standaloneFilePresent: false,
    classification: 'not-missing-source-uses-cocos-system-default-font',
    observedLabels: [
      { text: 'Cấp độ 1', fontSize: 30, horizontalAlign: 'center' },
      { text: 'Tiến độ 0%', fontSize: 30, horizontalAlign: 'center', boldFlagObserved: true },
    ],
    productionContract: 'use-Cocos-system-default-font-and-validate-Vietnamese-glyph-rasterization-in-Chrome',
  },
  sprites,
  audio,
  prefabs,
  animations,
  otherSerializedAssets,
  serializedGeometry: {
    gameScrewView: {
      designSize: { width: 720, height: 1280 },
      rootPosition: { x: 360, y: 640 },
      backgroundSize: { width: 720, height: 1280 },
      hudPanel: { position: { x: 0, y: 415 }, size: { width: 720, height: 550 } },
      targetBoxes: {
        containerPosition: { x: 0, y: -34.265 },
        containerSize: { width: 524, height: 200 },
        boxX: [-178, 0, 178],
        boxNodeSize: { width: 168, height: 100 },
        frameSize: { width: 84, height: 240 },
        holePositions: [{ x: -40, y: -26 }, { x: 40, y: -26 }, { x: 0, y: 26 }],
        holeSize: { width: 40, height: 40 },
      },
      temporaryTray: {
        position: { x: 0, y: -213.51 },
        size: { width: 336, height: 40 },
        slotX: [-128, -64, 0, 64, 128],
        slotSize: { width: 40, height: 40 },
      },
      close: { position: { x: -311.933, y: 163.205 }, size: { width: 70, height: 70 } },
      levelTitleBackground: { position: { x: 0, y: 132.238 }, size: { width: 200, height: 40 } },
      progress: {
        position: { x: 278.305, y: -214.864 },
        size: { width: 148, height: 96 },
        barChild: { position: { x: 0, y: -48 }, anchor: { x: 0.5, y: 0 } },
        labelPosition: { x: -11, y: -37.591 },
      },
      gameContentPosition: { x: 0, y: -163.187 },
    },
    plateArchetypes: [
      { assetIndex: 63, id: 'Plate3H1', spriteAssetIndex: 24, holes: [{ x: 0, y: -34 }, { x: -44, y: 34 }, { x: 44, y: 34 }], rootPhysicsBoxColliders: 11, coverageBoxColliders: 6, rigidBody: { gravityScale: 2, angularDamping: 0.2 } },
      { assetIndex: 81, id: 'Plate3H2', spriteAssetIndex: 54, holes: [{ x: 0, y: -60 }, { x: -50, y: 40 }, { x: 50, y: 40 }], rootPhysicsBoxColliders: 13, coverageBoxColliders: 11 },
      { assetIndex: 56, id: 'Plate4H1', spriteAssetIndex: 3, holes: [{ x: -95, y: -95 }, { x: -95, y: 95 }, { x: 95, y: 95 }, { x: 95, y: -95 }], rootPhysicsBoxColliders: 11, coverageBoxColliders: 9 },
      { assetIndex: 37, id: 'Plate5H1', spriteAssetIndex: 4, holes: [{ x: -95, y: -95 }, { x: -95, y: 95 }, { x: 95, y: 95 }, { x: 95, y: -95 }, { x: 0, y: 0 }], rootPhysicsBoxColliders: 12, coverageBoxColliders: 9 },
    ],
  },
  levels: {
    configPath: 'docs/base-layer/config/level-catalog.proposed.json',
    configSha256: sha256File(path.join(projectRoot, 'docs/base-layer/config/level-catalog.proposed.json')),
    sourceLayouts,
    configured: levels,
    configuredTotals: { plates: 132, holes: 498, triples: 166, estimatedFirstClearSeconds: 1800 },
    deterministicSeeds: [0, 305419896, 3735928559],
  },
  excludedOrDeferred: {
    sourceSplash: `${sourceRoot}/splash.85cfd.png`,
    sourceFavicon: `${sourceRoot}/favicon.8de18.ico`,
    generatedInternalWhiteTexture: `${sourceRoot}/assets/internal/native/02/0275e94c-56a7-410f-bd1a-fc7483f7d14a.cea68.png`,
    externalPortalImages: 'unclassified-forbidden-for-use',
    selectorAndResultArt: 'audited-but-deferred-to-Gearbox-owned-stages',
    userScreenshots: 'comparison-only-never-import',
  },
  nonBlockingRuntimeQcRisks: [
    'system-default Vietnamese glyph rasterization differs across Chrome/OS',
    'audio volume overlap looping and final mix were not audibly isolated in source evidence',
    'Cocos Creator 3 physics/contact routing and plate fall feel require Browser Preview validation',
    'gameplay screenshots are incomplete for Level 5 and absent for Levels 6-10',
    'responsive safe-area behavior is not source-backed beyond the 720x1280 primary profile',
  ],
};

if (resourceManifest.counts.sourcePng !== 61 || resourceManifest.counts.spriteFrames !== 61) {
  throw new Error(`Expected 61 PNG and 61 SpriteFrames; got ${resourceManifest.counts.sourcePng}/${resourceManifest.counts.spriteFrames}`);
}
if (resourceManifest.counts.baseSpriteFrames !== 22 || resourceManifest.counts.deferredSpriteFrames !== 39) {
  throw new Error('Unexpected Base/deferred SpriteFrame split.');
}
if (resourceManifest.counts.serializedPrefabs !== 21 || resourceManifest.counts.basePrefabs !== 15) {
  throw new Error('Unexpected prefab split.');
}
if (resourceManifest.counts.animationClips !== 2 || resourceManifest.counts.baseAnimationClips !== 1) {
  throw new Error('Unexpected animation split.');
}
if (resourceManifest.counts.audioClips !== 7 || resourceManifest.counts.baseAudioClips !== 5) {
  throw new Error('Unexpected audio split.');
}

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(resourceManifest, null, 2)}\n`, 'utf8');
process.stdout.write(`${JSON.stringify({
  outputPath: normalize(path.relative(projectRoot, outputPath)),
  outputSha256: sha256File(outputPath),
  counts: resourceManifest.counts,
  importantMissing: resourceManifest.importantMissing,
}, null, 2)}\n`);

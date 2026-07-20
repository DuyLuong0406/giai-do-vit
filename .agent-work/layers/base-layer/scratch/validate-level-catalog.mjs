import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

const projectRoot = process.cwd();
const schemaPath = path.join(projectRoot, 'docs/base-layer/config/level-config.schema.json');
const catalogPath = path.join(projectRoot, 'docs/base-layer/config/level-catalog.proposed.json');

const schemaText = fs.readFileSync(schemaPath, 'utf8');
const catalogText = fs.readFileSync(catalogPath, 'utf8');
const schema = JSON.parse(schemaText);
const catalog = JSON.parse(catalogText);
const assertions = [];

function check(condition, message) {
  if (!condition) throw new Error(message);
  assertions.push(message);
}

function unique(values, label) {
  check(new Set(values).size === values.length, `${label} are unique`);
}

function sha256Bytes(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function sha256File(filePath) {
  return sha256Bytes(fs.readFileSync(filePath));
}

function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function clone(value) {
  return structuredClone(value);
}

function collectKeys(value, output = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectKeys(item, output);
    return output;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      output.push(key);
      collectKeys(child, output);
    }
  }
  return output;
}

function finiteTransform(transform, label) {
  const values = [
    ...Object.values(transform.position),
    ...Object.values(transform.quaternion),
    transform.rotationZDegrees,
    ...Object.values(transform.scale),
  ];
  check(values.every(Number.isFinite), `${label} serialized transform is finite`);
}

function createMulberry32(seed) {
  let state = seed >>> 0;
  let draws = 0;
  return {
    nextFloat() {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = state;
      mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      draws += 1;
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 0x1_0000_0000;
    },
    get draws() {
      return draws;
    },
  };
}

function buildWholeBoardAssignments(level, seed) {
  const colors = [];
  const palette = levelCatalogProfiles.colors.paletteIds;
  const matchSize = levelCatalogProfiles.colors.matchSize;
  const stream = createMulberry32(seed);
  for (let tripleIndex = 0; tripleIndex < level.sourceLayout.tripleCount; tripleIndex += 1) {
    const color = palette[Math.floor(stream.nextFloat() * palette.length)];
    for (let copy = 0; copy < matchSize; copy += 1) colors.push(color);
  }
  for (let index = colors.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(stream.nextFloat() * (index + 1));
    [colors[index], colors[swapIndex]] = [colors[swapIndex], colors[index]];
  }
  const reverseHoleOrder = Array.from({ length: level.sourceLayout.holeCount }, (_, index) => index).reverse();
  const assignments = reverseHoleOrder.map((holeIndex, index) => ({ holeIndex, color: colors[index] }));
  const occurrences = Object.fromEntries(palette.map((color) => [color, 0]));
  const targetColorQueue = [];
  for (const assignment of assignments) {
    occurrences[assignment.color] += 1;
    if ((occurrences[assignment.color] - 1) % matchSize === 0) targetColorQueue.push(assignment.color);
  }
  return {
    seed,
    draws: stream.draws,
    assignments,
    colorCounts: Object.fromEntries(palette.map((color) => [color, colors.filter((entry) => entry === color).length])),
    targetColorQueue,
    initialActiveBoxes: targetColorQueue.slice(0, 3),
    replacementQueue: targetColorQueue.slice(3),
  };
}

const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
if (!validate(catalog)) {
  throw new Error(`AJV validation failed:\n${JSON.stringify(validate.errors, null, 2)}`);
}
check(true, 'catalog passes strict AJV draft 2020-12');

const topLevelExtra = clone(catalog);
topLevelExtra.unexpected = true;
check(!validate(topLevelExtra), 'closed schema rejects an unknown top-level property');
const levelExtra = clone(catalog);
levelExtra.levels[0].unexpected = true;
check(!validate(levelExtra), 'closed schema rejects an unknown level property');
const nestedExtra = clone(catalog);
nestedExtra.levels[0].sourceLayout.unexpected = true;
check(!validate(nestedExtra), 'closed schema rejects an unknown nested property');

check(catalog.schemaVersion === 2, 'catalog schema version is 2');
check(catalog.configVersion === '2.0.0-gate0-candidate-source-aligned', 'catalog version is the source-aligned candidate identity');
check(catalog.status === 'candidate-awaiting-gate0-approval', 'catalog status awaits Gate 0 approval');
check(catalog.runtimeApproved === false, 'catalog is not runtime approved');

const digestPayload = clone(catalog);
delete digestPayload.catalogDigest;
const canonicalDigest = sha256Bytes(canonicalJson(digestPayload));
check(catalog.catalogDigest.algorithm === 'sha256-canonical-json-without-catalogDigest-v1', 'catalog digest algorithm is explicit and non-self-referential');
check(catalog.catalogDigest.value === canonicalDigest, 'catalog canonical digest matches');

check(catalog.levels.length === 10, 'catalog has exactly ten explicit entries');
check(catalog.sourceSummary.uniqueAuthoredLayoutCount === 8, 'source summary retains eight unique authored layouts');
check(catalog.sourceSummary.uniqueAuthoredPlateCount === 104, 'source summary retains 104 unique authored plates');
check(catalog.sourceSummary.uniqueAuthoredHoleCount === 393, 'source summary retains 393 unique authored holes');
check(catalog.sourceSummary.uniqueAuthoredTripleCount === 131, 'source summary retains 131 unique authored triples');

const expectedLevels = [
  { index: 0, id: 'level-01', display: 1, source: 'Customs1', layers: 1, plates: 4, holes: 15, triples: 5, seconds: 75, kind: 'direct-source-layout', reuse: null, tutorial: true },
  { index: 1, id: 'level-02', display: 2, source: 'Customs2', layers: 3, plates: 6, holes: 24, triples: 8, seconds: 105, kind: 'direct-source-layout', reuse: null, tutorial: false },
  { index: 2, id: 'level-03', display: 3, source: 'Customs3', layers: 8, plates: 15, holes: 57, triples: 19, seconds: 200, kind: 'direct-source-layout', reuse: null, tutorial: true },
  { index: 3, id: 'level-04', display: 4, source: 'Customs4', layers: 4, plates: 13, holes: 48, triples: 16, seconds: 175, kind: 'direct-source-layout', reuse: null, tutorial: true },
  { index: 4, id: 'level-05', display: 5, source: 'Customs5', layers: 4, plates: 11, holes: 39, triples: 13, seconds: 150, kind: 'direct-source-layout', reuse: null, tutorial: false },
  { index: 5, id: 'level-06', display: 6, source: 'Customs6', layers: 4, plates: 13, holes: 48, triples: 16, seconds: 175, kind: 'direct-source-layout', reuse: null, tutorial: false },
  { index: 6, id: 'level-07', display: 7, source: 'Customs7', layers: 6, plates: 18, holes: 69, triples: 23, seconds: 235, kind: 'direct-source-layout', reuse: null, tutorial: false },
  { index: 7, id: 'level-08', display: 8, source: 'Customs8', layers: 8, plates: 24, holes: 93, triples: 31, seconds: 310, kind: 'direct-source-layout', reuse: null, tutorial: false },
  { index: 8, id: 'level-09', display: 9, source: 'Customs3', layers: 8, plates: 15, holes: 57, triples: 19, seconds: 200, kind: 'explicit-repeat', reuse: 'level-03', tutorial: true },
  { index: 9, id: 'level-10', display: 10, source: 'Customs4', layers: 4, plates: 13, holes: 48, triples: 16, seconds: 175, kind: 'explicit-repeat', reuse: 'level-04', tutorial: true },
];

const expectedSourceLayouts = [
  { id: 'Customs1', sourceDisplayLevel: 1, evidencePath: 'docs/reference/base-layer/source-layouts/level-01.json', sha256: 'd3f8bf9558c06f13e3aa30644adb3aed3e5f685ee744255783445da2e5e404ea', layerCount: 1, plateCount: 4, holeCount: 15, tripleCount: 5 },
  { id: 'Customs2', sourceDisplayLevel: 2, evidencePath: 'docs/reference/base-layer/source-layouts/level-02.json', sha256: '5227e027d1950635faaa73ef373281bea3a631e5cba305a67b728a550429ea39', layerCount: 3, plateCount: 6, holeCount: 24, tripleCount: 8 },
  { id: 'Customs3', sourceDisplayLevel: 3, evidencePath: 'docs/reference/base-layer/source-layouts/level-03.json', sha256: 'aacae19f0a8f9da9819c1948514f810777e78a1b6463dbc2d66c104c9e51ab80', layerCount: 8, plateCount: 15, holeCount: 57, tripleCount: 19 },
  { id: 'Customs4', sourceDisplayLevel: 4, evidencePath: 'docs/reference/base-layer/source-layouts/level-04.json', sha256: 'ff889e188feecb5d41b15f43dbf90b0d22a43158387d62d715ce108b5eddb3bd', layerCount: 4, plateCount: 13, holeCount: 48, tripleCount: 16 },
  { id: 'Customs5', sourceDisplayLevel: 5, evidencePath: 'docs/reference/base-layer/source-layouts/level-05.json', sha256: 'b1b4ca25deca8e2d332bc4437723e6656109a318311ce0c2653ba348395f6078', layerCount: 4, plateCount: 11, holeCount: 39, tripleCount: 13 },
  { id: 'Customs6', sourceDisplayLevel: 6, evidencePath: 'docs/reference/base-layer/source-layouts/level-06.json', sha256: 'f99fe53f3047a423630f39ff83fd48ecbdbf8674e0b027b8363b1d1ecbed6526', layerCount: 4, plateCount: 13, holeCount: 48, tripleCount: 16 },
  { id: 'Customs7', sourceDisplayLevel: 7, evidencePath: 'docs/reference/base-layer/source-layouts/level-07.json', sha256: 'ded2c974899290509022d77bd644a159198c136bea99365475b69bee6b39e434', layerCount: 6, plateCount: 18, holeCount: 69, tripleCount: 23 },
  { id: 'Customs8', sourceDisplayLevel: 8, evidencePath: 'docs/reference/base-layer/source-layouts/level-08.json', sha256: 'de782372537908826d2088b3652a0d753818ba6f49a3d001e189a7bab5656483', layerCount: 8, plateCount: 24, holeCount: 93, tripleCount: 31 },
];

const expectedAssets = [
  { id: 'prefab.plate-3h-a', kind: 'prefab', sourceIdentity: 'asset:63/uuid:b4Bp8tLORLTofQnG0nO+J8' },
  { id: 'prefab.plate-3h-b', kind: 'prefab', sourceIdentity: 'asset:81/uuid:e5mL2qnXlM+bH3Xu2sz89m' },
  { id: 'prefab.plate-4h-a', kind: 'prefab', sourceIdentity: 'asset:56/uuid:a54lE2EwVPxI6mvN7mta4N' },
  { id: 'prefab.plate-5h-a', kind: 'prefab', sourceIdentity: 'asset:37/uuid:5aJgF++lNFHqN7+mISpMRi' },
  { id: 'sprite.screw-source-family', kind: 'sprite-family', sourceIdentity: 'C_Screw/C_SwitchFrame five-frame family' },
  { id: 'ui.source-gameplay-view', kind: 'serialized-ui', sourceIdentity: 'GameScrewView' },
  { id: 'ui.source-target-box', kind: 'serialized-ui', sourceIdentity: 'C_Box' },
  { id: 'ui.source-temporary-tray', kind: 'serialized-ui', sourceIdentity: 'C_SpBox' },
  { id: 'ui.source-progress', kind: 'progress-ui', sourceIdentity: 'GameScrewView progress bar and label refs' },
  { id: 'ui.source-tutorial', kind: 'tutorial-ui', sourceIdentity: 'GodFinger roots in source layouts' },
];

const expectedAudio = [
  { id: 'audio.ban', sourceUuid: '245CbgAYpPerBL5wpvaMQ+', format: 'mp3', durationSeconds: 0.287347, owner: 'base' },
  { id: 'audio.fly-back', sourceUuid: '4eWgK+31tIUJdAKVhqqiZv', format: 'mp3', durationSeconds: 0.365167, owner: 'base' },
  { id: 'audio.background', sourceUuid: '58FnbJY2FNI5j/4gl2sbcm', format: 'mp3', durationSeconds: 89.82, owner: 'base' },
  { id: 'audio.lose', sourceUuid: '997R5mF3NFUrI5qKFU27CR', format: 'ogg', durationSeconds: 1.854694, owner: 'gearbox-post' },
  { id: 'audio.booster-collect', sourceUuid: 'd9ZuG7R19C2KO4Gav+S5Dh', format: 'mp3', durationSeconds: 1.274, owner: 'base' },
  { id: 'audio.treasure-click', sourceUuid: 'daKRhDQZNHFahWkoMZDZFh', format: 'mp3', durationSeconds: 0.521667, owner: 'base' },
  { id: 'audio.win', sourceUuid: 'e9dBjeGL1KIY2Hk2s0tjqO', format: 'ogg', durationSeconds: 3.108571, owner: 'gearbox-post' },
];

const expectedBaseAudioCueIds = [
  'audio.background',
  'audio.booster-collect',
  'audio.fly-back',
  'audio.treasure-click',
  'audio.ban',
];

function correlationErrors(candidate) {
  const errors = [];
  const sourceRecords = candidate.registries.sourceLayouts;
  if (sourceRecords.length !== expectedSourceLayouts.length) errors.push('source layout registry length');
  expectedSourceLayouts.forEach((expected, index) => {
    const actual = sourceRecords[index];
    for (const [key, value] of Object.entries(expected)) {
      if (actual?.[key] !== value) errors.push(`sourceLayouts[${index}].${key}`);
    }
  });
  candidate.levels.forEach((level, index) => {
    const source = sourceRecords.find((record) => record.id === level.sourceLayout.id);
    if (!source || level.sourceLayout.sourceDisplayLevel !== source.sourceDisplayLevel) errors.push(`levels[${index}].sourceLayout.sourceDisplayLevel`);
    if (JSON.stringify(level.media.audioCueIds) !== JSON.stringify(expectedBaseAudioCueIds)) errors.push(`levels[${index}].media.audioCueIds`);
  });
  if (candidate.registries.assetRefs.length !== expectedAssets.length) errors.push('asset registry length');
  expectedAssets.forEach((expected, index) => {
    const actual = candidate.registries.assetRefs[index];
    for (const [key, value] of Object.entries(expected)) {
      if (actual?.[key] !== value) errors.push(`assetRefs[${index}].${key}`);
    }
  });
  if (candidate.registries.audioRefs.length !== expectedAudio.length) errors.push('audio registry length');
  expectedAudio.forEach((expected, index) => {
    const actual = candidate.registries.audioRefs[index];
    for (const [key, value] of Object.entries(expected)) {
      if (actual?.[key] !== value) errors.push(`audioRefs[${index}].${key}`);
    }
  });
  return errors;
}

check(correlationErrors(catalog).length === 0, 'source, asset, audio and level-cue correlations match the immutable census');
let semanticNegativeProbes = 0;
const wrongDisplay = clone(catalog);
wrongDisplay.levels[0].sourceLayout.sourceDisplayLevel = 2;
check(correlationErrors(wrongDisplay).includes('levels[0].sourceLayout.sourceDisplayLevel'), 'semantic validator rejects a mismatched source display level');
semanticNegativeProbes += 1;
const wrongAssetIdentity = clone(catalog);
wrongAssetIdentity.registries.assetRefs[0].sourceIdentity = 'wrong-source-identity';
check(correlationErrors(wrongAssetIdentity).includes('assetRefs[0].sourceIdentity'), 'semantic validator rejects an arbitrary asset source identity');
semanticNegativeProbes += 1;
const wrongAudioUuid = clone(catalog);
wrongAudioUuid.registries.audioRefs[0].sourceUuid = 'wrong-audio-uuid';
check(correlationErrors(wrongAudioUuid).includes('audioRefs[0].sourceUuid'), 'semantic validator rejects an arbitrary audio UUID');
semanticNegativeProbes += 1;
const wrongCueSet = clone(catalog);
wrongCueSet.levels[0].media.audioCueIds[0] = 'audio.lose';
check(correlationErrors(wrongCueSet).includes('levels[0].media.audioCueIds'), 'semantic validator rejects a wrong five-cue Base audio set');
semanticNegativeProbes += 1;

unique(catalog.levels.map((level) => level.levelId), 'level IDs');
unique(catalog.levels.map((level) => level.levelIndex), 'level indices');

const sourceLayouts = new Map();
for (const record of catalog.registries.sourceLayouts) {
  const evidencePath = path.join(projectRoot, record.evidencePath);
  check(fs.existsSync(evidencePath), `${record.id} source geometry exists`);
  check(sha256File(evidencePath) === record.sha256, `${record.id} source geometry hash matches`);
  const evidence = JSON.parse(fs.readFileSync(evidencePath, 'utf8')).layout;
  check(evidence.prefabName === record.id, `${record.id} source identity matches`);
  check(evidence.layerCount === record.layerCount, `${record.id} source layer count matches`);
  check(evidence.plateCount === record.plateCount, `${record.id} source plate count matches`);
  check(evidence.holeCount === record.holeCount, `${record.id} source hole count matches`);
  check(record.tripleCount === record.holeCount / 3, `${record.id} source triple count matches holes`);
  check(evidence.plateInstances.length === record.plateCount, `${record.id} enumerates every plate instance`);
  evidence.plateInstances.forEach((plate, index) => finiteTransform(plate.transform, `${record.id}/plate-${index}`));
  sourceLayouts.set(record.id, { record, evidence });
}
check(sourceLayouts.size === 8, 'all eight source layouts resolve');

const registryArrays = Object.entries(catalog.registries).filter(([, value]) => Array.isArray(value));
for (const [name, records] of registryArrays) {
  if (records.every((record) => record && typeof record.id === 'string')) unique(records.map((record) => record.id), `${name} IDs`);
}

const profileIdSets = Object.fromEntries(
  Object.entries(catalog.registries)
    .filter(([name, value]) => name.endsWith('Profiles') && Array.isArray(value))
    .map(([name, value]) => [name, new Set(value.map((record) => record.id))]),
);
const assetIds = new Set(catalog.registries.assetRefs.map((record) => record.id));
const audioIds = new Set(catalog.registries.audioRefs.map((record) => record.id));
const paletteIds = catalog.registries.palette.map((record) => record.id);
const levelCatalogProfiles = {
  colors: catalog.registries.colorGenerationProfiles[0],
};

check(JSON.stringify(paletteIds) === JSON.stringify(['yellow', 'green', 'pink', 'orange', 'brown']), 'palette preserves the five source colors in enum order');
check(JSON.stringify(levelCatalogProfiles.colors.paletteIds) === JSON.stringify(paletteIds), 'color profile uses the full source palette');
check(levelCatalogProfiles.colors.matchSize === 3, 'color profile preserves match size three');
check(levelCatalogProfiles.colors.assignmentScope === 'whole-board', 'color generation covers one whole board');
check(levelCatalogProfiles.colors.tripleConstruction === 'choose-one-palette-color-per-triple-append-three-equal-values', 'color generation builds complete triples');
check(levelCatalogProfiles.colors.shuffle === 'fisher-yates', 'color generation uses Fisher-Yates');
check(levelCatalogProfiles.colors.assignmentTraversal === 'reverse-runtime-hole-traversal', 'color assignment uses reverse runtime hole traversal');
check(levelCatalogProfiles.colors.targetColorQueue.derivationTraversal === 'reverse-runtime-hole-traversal', 'target-color queue uses reverse runtime hole traversal');
check(levelCatalogProfiles.colors.targetColorQueue.emissionRule === 'emit-color-on-per-color-occurrence-1-4-7-and-so-on', 'target-color queue emits on per-color occurrences 1, 4, 7 and onward');
check(levelCatalogProfiles.colors.targetColorQueue.queueLength === 'hole-count-divided-by-three', 'target-color queue length equals board triple count');
check(levelCatalogProfiles.colors.targetColorQueue.initialActiveBoxFill === 'shift-first-three-queue-colors-in-serialized-box-order', 'initial three target boxes shift queue colors in serialized order');
check(levelCatalogProfiles.colors.targetColorQueue.replacementFill === 'shift-next-queue-color-into-first-inactive-box-in-serialized-order', 'replacement boxes shift the next queue color in serialized order');
check(levelCatalogProfiles.colors.prng === 'mulberry32-v1-project-normalization', 'deterministic PRNG normalization is explicit');
check(levelCatalogProfiles.colors.seedSource === 'run-input.randomSeed', 'deterministic seed comes from RunInput');
check(levelCatalogProfiles.colors.productionRandomSeedAllowed === true, 'production may inject a freshly generated random seed');

const destination = catalog.registries.destinationProfiles[0];
check(destination.activeTargetBoxes.count === 3 && destination.activeTargetBoxes.slotsPerBox === 3, 'destination keeps three active target boxes with three slots each');
check(destination.activeTargetBoxes.serializedOrderOwnsInitializationAndReplacement === true, 'serialized target-box order owns initialization and replacement');
check(destination.temporaryTray.slotCount === 5, 'destination keeps the five-slot temporary tray');
check(destination.reservation.exclusive === true && destination.reservation.timing === 'before-source-removal', 'destination reservation is exclusive and precedes source removal');
check(destination.replacement === 'completed-box-departs-next-required-color-box-enters', 'completed target boxes are replaced');
check(destination.drain === 'after-commit-or-replacement-scan-temporary-tray-and-move-first-compatible-screw', 'compatible temporary screws drain deterministically');

const motion = catalog.registries.motionProfiles[0];
check(JSON.stringify(motion.fullBox.shakeOffsets) === JSON.stringify([4, -8, 4]), 'full-box shake offsets are exact');
check(JSON.stringify(motion.fullBox.shakeSegmentSeconds) === JSON.stringify([0.05, 0.1, 0.05]), 'full-box shake segment times are exact');
check(motion.fullBox.shakeRepeatCount === 3, 'full-box shake repeats three times');
check(motion.fullBox.completedBoxDepartureStartY === 0 && motion.fullBox.completedBoxDepartureTargetY === 500, 'completed box departs from y=0 to y=500');
check(motion.fullBox.departureSeconds === 0.3 && motion.fullBox.replacementDelaySeconds === 0.1, 'full-box departure and replacement delay are exact');
check(motion.fullBox.replacementStartY === 500 && motion.fullBox.replacementEndY === 0, 'replacement box enters from y=500 to y=0');
check(motion.fullBox.replacementEnterSeconds === 0.1 && motion.fullBox.replacementActivationSeconds === 0.1, 'replacement entry and activation timing are exact');

check(catalog.registries.audioRefs.filter((record) => record.owner === 'base').length === 5, 'audio registry classifies exactly five Base cues');
check(JSON.stringify(catalog.registries.audioRefs.filter((record) => record.owner === 'base').map((record) => record.id).sort()) === JSON.stringify([...expectedBaseAudioCueIds].sort()), 'Base audio ownership matches the exact five-cue set');

const input = catalog.registries.inputProfiles[0];
check(input.primaryAction === 'tap-screw' && JSON.stringify(input.acceptedGestures) === '["tap"]', 'input is tap-only');
const view = catalog.registries.viewProfiles[0];
check(view.designWidth === 720 && view.designHeight === 1280 && view.orientation === 'portrait', 'view preserves the portrait 720x1280 source design');
check(view.defaultLocale === 'vi' && view.targetFps === 60, 'view preserves Vietnamese default locale and 60 FPS target');

let configuredPlates = 0;
let configuredHoles = 0;
let configuredTriples = 0;
let expectedSeconds = 0;
let seededBoardChecks = 0;
let seededTargetQueueChecks = 0;

for (const expected of expectedLevels) {
  const level = catalog.levels[expected.index];
  check(level.levelIndex === expected.index, `${expected.id} index is exact`);
  check(level.levelId === expected.id, `${expected.id} ID is exact`);
  check(level.displayNumber === expected.display, `${expected.id} display number is exact`);
  check(level.revision === 3, `${expected.id} revision is 3`);
  check(level.provenance.decisionStatus === 'candidate-awaiting-gate0-approval', `${expected.id} remains a Gate 0 candidate`);
  check(level.provenance.entryKind === expected.kind, `${expected.id} entry kind is exact`);
  check(level.provenance.reusesLevelId === expected.reuse, `${expected.id} explicit reuse identity is exact`);
  check(level.sourceLayout.id === expected.source, `${expected.id} source layout is ${expected.source}`);

  const source = sourceLayouts.get(expected.source);
  check(Boolean(source), `${expected.id} source registry entry resolves`);
  check(level.sourceLayout.sha256 === source.record.sha256, `${expected.id} source hash matches registry`);
  check(level.sourceLayout.evidencePath === source.record.evidencePath, `${expected.id} source path matches registry`);
  check(level.sourceLayout.sourceDisplayLevel === source.record.sourceDisplayLevel, `${expected.id} source display level matches registry`);
  check(level.sourceLayout.layerCount === expected.layers, `${expected.id} layer count is exact`);
  check(level.sourceLayout.plateCount === expected.plates, `${expected.id} plate count is exact`);
  check(level.sourceLayout.holeCount === expected.holes, `${expected.id} hole count is exact`);
  check(level.sourceLayout.tripleCount === expected.triples, `${expected.id} triple count is exact`);

  check(level.geometry.mode === 'full-source-layout', `${expected.id} uses one full source layout`);
  check(level.geometry.sourceLayoutId === expected.source, `${expected.id} geometry source resolves`);
  check(level.geometry.detailPath === source.record.evidencePath && level.geometry.detailSha256 === source.record.sha256, `${expected.id} full geometry reference is content-addressed`);
  check(level.geometry.includeAllLayers && level.geometry.includeAllPlateInstances, `${expected.id} includes every source layer and plate`);
  check(level.geometry.preserveLayerOrder && level.geometry.preserveSiblingOrder && level.geometry.preserveSerializedTransforms, `${expected.id} preserves full source ordering and transforms`);
  check(level.geometry.expectedLayerCount === expected.layers, `${expected.id} geometry layer count is exact`);
  check(level.geometry.expectedPlateCount === expected.plates, `${expected.id} geometry plate count is exact`);
  check(level.geometry.expectedHoleCount === expected.holes, `${expected.id} geometry hole count is exact`);
  check(level.geometry.expectedTripleCount === expected.triples, `${expected.id} geometry triple count is exact`);
  check(expected.holes % 3 === 0 && expected.triples === expected.holes / 3, `${expected.id} board inventory is divisible into complete triples`);

  check(profileIdSets.viewProfiles.has(level.profiles.viewProfileId), `${expected.id} view profile resolves`);
  check(profileIdSets.inputProfiles.has(level.profiles.inputProfileId), `${expected.id} input profile resolves`);
  check(profileIdSets.colorGenerationProfiles.has(level.profiles.colorGenerationProfileId), `${expected.id} color profile resolves`);
  check(profileIdSets.plateLifecycleProfiles.has(level.profiles.plateLifecycleProfileId), `${expected.id} plate lifecycle profile resolves`);
  check(profileIdSets.destinationProfiles.has(level.destination.profileId), `${expected.id} destination profile resolves`);
  check(profileIdSets.coverageProfiles.has(level.coverage.profileId), `${expected.id} coverage profile resolves`);
  check(profileIdSets.motionProfiles.has(level.motion.profileId), `${expected.id} motion profile resolves`);
  check(profileIdSets.progressProfiles.has(level.progress.profileId), `${expected.id} progress profile resolves`);
  check(profileIdSets.terminalProfiles.has(level.terminal.profileId), `${expected.id} terminal profile resolves`);
  check(profileIdSets.tutorialProfiles.has(level.tutorial.profileId), `${expected.id} tutorial profile resolves`);
  check(level.tutorial.addsNewInstructionCopy === false && level.tutorial.copyKeys.length === 0, `${expected.id} does not add instruction copy`);
  check(expected.tutorial ? level.tutorial.sourceRootNames.includes('GodFinger') : level.tutorial.sourceRootNames.length === 0, `${expected.id} tutorial roots match its source layout`);
  check(level.media.assetIds.every((id) => assetIds.has(id)), `${expected.id} asset references resolve`);
  check(level.media.audioCueIds.every((id) => audioIds.has(id)), `${expected.id} audio references resolve`);
  check(JSON.stringify(level.media.audioCueIds) === JSON.stringify(expectedBaseAudioCueIds), `${expected.id} selects the exact five Base audio cues in canonical order`);
  check(level.balance.expectedFirstClearSeconds === expected.seconds, `${expected.id} provisional duration is exact`);
  check(level.balance.status === 'provisional-tuning-hypothesis', `${expected.id} duration is explicitly provisional`);
  check(level.balance.runtimeTimeLimitAllowed === false, `${expected.id} duration cannot end the run`);

  const expectedDraws = expected.triples + expected.holes - 1;
  for (const seed of catalog.tuningHypothesis.measurementProtocol.seedSet) {
    const first = buildWholeBoardAssignments(level, seed);
    const replay = buildWholeBoardAssignments(level, seed);
    check(JSON.stringify(first) === JSON.stringify(replay), `${expected.id}/seed-${seed} whole-board assignment is deterministic`);
    check(first.draws === expectedDraws, `${expected.id}/seed-${seed} consumes the expected PRNG draws`);
    check(first.assignments.length === expected.holes, `${expected.id}/seed-${seed} assigns every hole once`);
    check(Object.values(first.colorCounts).every((count) => count % 3 === 0), `${expected.id}/seed-${seed} preserves complete per-color triples`);
    check(first.targetColorQueue.length === expected.triples, `${expected.id}/seed-${seed} target-color queue length equals triple count`);
    const queueCounts = Object.fromEntries(paletteIds.map((color) => [color, first.targetColorQueue.filter((entry) => entry === color).length]));
    check(paletteIds.every((color) => queueCounts[color] === first.colorCounts[color] / 3), `${expected.id}/seed-${seed} target-color queue multiplicity equals per-color triple count`);
    check(JSON.stringify(first.initialActiveBoxes) === JSON.stringify(first.targetColorQueue.slice(0, 3)), `${expected.id}/seed-${seed} initial boxes shift the first three queued colors in order`);
    check(JSON.stringify(first.replacementQueue) === JSON.stringify(first.targetColorQueue.slice(3)), `${expected.id}/seed-${seed} replacement boxes consume the remaining queue in order`);
    seededBoardChecks += 1;
    seededTargetQueueChecks += 1;
  }

  configuredPlates += expected.plates;
  configuredHoles += expected.holes;
  configuredTriples += expected.triples;
  expectedSeconds += expected.seconds;
}

check(configuredPlates === 132, 'configured catalog totals 132 plate instances');
check(configuredHoles === 498, 'configured catalog totals 498 holes');
check(configuredTriples === 166, 'configured catalog totals 166 triples');
check(catalog.configuredSummary.explicitLevelCount === 10 && catalog.configuredSummary.boardCount === 10, 'configured summary declares ten levels and ten boards');
check(catalog.configuredSummary.configuredPlateCount === configuredPlates, 'configured summary plate total matches entries');
check(catalog.configuredSummary.configuredHoleCount === configuredHoles, 'configured summary hole total matches entries');
check(catalog.configuredSummary.configuredTripleCount === configuredTriples, 'configured summary triple total matches entries');

check(expectedSeconds === 1800, 'provisional first-clear targets sum to 1800 seconds');
check(catalog.tuningHypothesis.status === 'provisional-unmeasured', 'catalog duration status is provisional and unmeasured');
check(catalog.tuningHypothesis.expectedTotalFirstClearSeconds === expectedSeconds, 'catalog duration total matches entries');
check(catalog.tuningHypothesis.aggregateAcceptanceSeconds.minimum === 1620 && catalog.tuningHypothesis.aggregateAcceptanceSeconds.maximum === 1980, 'aggregate measurement band is 27 to 33 minutes');
check(catalog.tuningHypothesis.measurementProtocol.minimumQualifiedPlayers === 5, 'measurement protocol requires at least five qualified players');
check(catalog.tuningHypothesis.measurementProtocol.seedCountPerPlayer === 3, 'measurement protocol requires three seeds per player');
check(catalog.tuningHypothesis.measurementProtocol.seedSet.length === 3, 'measurement protocol declares exactly three seeds');
check(catalog.tuningHypothesis.measurementProtocol.acceptanceRequiresMeasuredEvidence === true, 'duration acceptance requires measured play evidence');
check(catalog.tuningHypothesis.runtimeTimeLimitAllowed === false, 'duration hypothesis cannot create a runtime time limit');
check(seededBoardChecks === 30, 'all ten boards and three declared seeds have deterministic assignment checks');
check(seededTargetQueueChecks === 30, 'all ten boards and three declared seeds have deterministic target-color queue checks');

const allKeys = collectKeys(catalog);
for (const forbiddenKey of ['phases', 'phase', 'rotation', 'numericLocks', 'timer', 'difficulty', 'qc', 'targetIds']) {
  check(!allKeys.includes(forbiddenKey), `catalog has no forbidden key ${forbiddenKey}`);
}

const forbiddenTextPatterns = [
  ['retired candidate version', /1\.0\.1-gate0-approved/i],
  ['retired candidate status', /replacement-gate-0-approved/i],
  ['retired candidate digest', /db31f8a709fa71877686700040f7e48846bfb476d75b79d0fa189bb7e45ee255/i],
  ['retired target namespace', /TARGET-20260720|IMG-TGT|QC-TARGET|L01-TUTORIAL|MAP-L06-L09/i],
  ['out-of-scope meta mechanics', /Epic!|\+50|\bcoin\b|\benergy\b|\bshop\b/i],
  ['retired board controls', /drag-to-rotate|board-rotation-control|numeric-lock/i],
  ['retired view proposal', /landscape|960x540|960×540/i],
];
for (const [label, pattern] of forbiddenTextPatterns) check(!pattern.test(catalogText), `catalog excludes ${label}`);

check(catalog.authorityPolicy.lookup === 'exact-level-index', 'lookup is exact index only');
check(catalog.authorityPolicy.missingEntry === 'typed-failure-before-interaction', 'missing entry fails before interaction');
check(catalog.authorityPolicy.invalidEntry === 'typed-failure-before-interaction', 'invalid entry fails before interaction');
for (const source of ['screenshot', 'ocr', 'captured-scene', 'previous-run-output', 'source-runtime-repeat-formula', 'generated-default']) {
  check(catalog.authorityPolicy.forbiddenSources.includes(source), `${source} is forbidden as level construction data`);
}
check(catalog.authorityPolicy.externalQualityMappingIsRuntimeData === false, 'external quality IDs do not enter runtime config');
check(catalog.registries.assetRefs.every((record) => record.runtimePath === null), 'candidate asset refs expose no unapproved runtime paths');
check(catalog.registries.audioRefs.every((record) => record.runtimePath === null), 'candidate audio refs expose no unapproved runtime paths');
check(catalog.registries.terminalProfiles[0].resultPresentationOwner === 'gearbox-post', 'result presentation remains Post-owned');

export const validationSummary = {
  valid: true,
  schema: 'strict AJV draft 2020-12 PASS with three closed-shape rejection probes',
  schemaVersion: catalog.schemaVersion,
  configVersion: catalog.configVersion,
  status: catalog.status,
  runtimeApproved: catalog.runtimeApproved,
  schemaSha256: sha256Bytes(schemaText),
  catalogFileSha256: sha256Bytes(catalogText),
  catalogCanonicalDigest: canonicalDigest,
  levels: catalog.levels.length,
  boards: catalog.configuredSummary.boardCount,
  sourceLayouts: sourceLayouts.size,
  uniqueAuthoredPlates: catalog.sourceSummary.uniqueAuthoredPlateCount,
  uniqueAuthoredHoles: catalog.sourceSummary.uniqueAuthoredHoleCount,
  configuredPlates,
  configuredHoles,
  configuredTriples,
  expectedFirstClearSeconds: expectedSeconds,
  aggregateAcceptanceSeconds: catalog.tuningHypothesis.aggregateAcceptanceSeconds,
  qualifiedPlayers: catalog.tuningHypothesis.measurementProtocol.minimumQualifiedPlayers,
  seedsPerPlayer: catalog.tuningHypothesis.measurementProtocol.seedCountPerPlayer,
  seededBoardChecks,
  seededTargetQueueChecks,
  baseAudioCueCount: expectedBaseAudioCueIds.length,
  semanticNegativeProbes,
  semanticAssertions: assertions.length,
};

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  console.log(JSON.stringify(validationSummary, null, 2));
}

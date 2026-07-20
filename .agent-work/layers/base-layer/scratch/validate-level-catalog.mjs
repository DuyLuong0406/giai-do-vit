import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';

const projectRoot = process.cwd();
const schemaPath = path.join(projectRoot, 'docs/base-layer/config/level-config.schema.json');
const catalogPath = path.join(projectRoot, 'docs/base-layer/config/level-catalog.proposed.json');
const targetManifestPath = path.join(projectRoot, 'docs/quality/stage0-level-config-baseline/TARGET-MANIFEST.json');

const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const targetManifest = JSON.parse(fs.readFileSync(targetManifestPath, 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(schema);
if (!validate(catalog)) {
  throw new Error(`AJV validation failed:\n${JSON.stringify(validate.errors, null, 2)}`);
}

const assertions = [];
function check(condition, message) {
  if (!condition) throw new Error(message);
  assertions.push(message);
}
function unique(values, label) {
  check(new Set(values).size === values.length, `${label} values are unique`);
}
function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}
function finiteTransform(transform, context) {
  const values = [
    ...Object.values(transform.position),
    ...Object.values(transform.quaternion),
    transform.rotationZDegrees,
    ...Object.values(transform.scale),
  ];
  check(values.every(Number.isFinite), `${context} transform values are finite`);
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
function createShuffledTripleInventory(holeCount, palette, matchSize, stream) {
  if (holeCount % matchSize !== 0) {
    throw new Error(`Cannot create triple inventory for ${holeCount} holes and matchSize ${matchSize}.`);
  }
  const colors = [];
  for (let tripleIndex = 0; tripleIndex < holeCount / matchSize; tripleIndex += 1) {
    const color = palette[Math.floor(stream.nextFloat() * palette.length)];
    for (let copyIndex = 0; copyIndex < matchSize; copyIndex += 1) colors.push(color);
  }
  for (let index = colors.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(stream.nextFloat() * (index + 1));
    [colors[index], colors[swapIndex]] = [colors[swapIndex], colors[index]];
  }
  return colors;
}
function countColors(colors, palette) {
  const counts = Object.fromEntries(palette.map((color) => [color, 0]));
  for (const color of colors) counts[color] += 1;
  return counts;
}
function simulateLevelColorAssignments(level, resolvedPhases, seed) {
  const stream = createMulberry32(seed);
  const phases = resolvedPhases.map((phase) => {
    const colors = createShuffledTripleInventory(
      phase.holeRefs.length,
      level.screws.paletteIds,
      level.screws.matchSize,
      stream,
    );
    const reverseHoleRefs = [...phase.holeRefs].reverse();
    return {
      phaseId: phase.phaseId,
      counts: countColors(colors, level.screws.paletteIds),
      assignments: reverseHoleRefs.map((holeRef, index) => ({ holeRef, color: colors[index] })),
    };
  });
  return { seed, draws: stream.draws, phases };
}

check(catalog.levels.length === 10, 'catalog has exactly ten levels');
check(catalog.configVersion === '1.0.1-gate0-approved', 'catalog config version is the approved Gate 0 identity');
check(catalog.status === 'replacement-gate-0-approved', 'catalog lifecycle status is approved');
check(catalog.levels.every((level) => level.provenance.decisionStatus === 'replacement-gate-0-approved'), 'every level decision status is approved');
check(catalog.levels.every((level, index) => level.levelIndex === index), 'level indices are contiguous 0..9');
check(catalog.levels.every((level, index) => level.levelId === `level-${String(index + 1).padStart(2, '0')}`), 'level IDs are contiguous level-01..level-10');
unique(catalog.levels.map((level) => level.levelId), 'level IDs');

for (const [registryName, records] of Object.entries(catalog.registries)) {
  if (Array.isArray(records) && records.every((record) => record && typeof record.id === 'string')) {
    unique(records.map((record) => record.id), `${registryName} IDs`);
  }
}

const sourceLayouts = new Map();
for (const entry of catalog.registries.sourceLayouts) {
  const evidencePath = path.join(projectRoot, entry.evidencePath);
  check(fs.existsSync(evidencePath), `${entry.id} evidence path exists`);
  check(sha256(evidencePath) === entry.sha256, `${entry.id} evidence hash matches`);
  const evidence = JSON.parse(fs.readFileSync(evidencePath, 'utf8'));
  check(evidence.layout.prefabName === entry.id, `${entry.id} evidence identity matches`);
  check(evidence.layout.layerCount === entry.layerCount, `${entry.id} layer count matches`);
  check(evidence.layout.plateCount === entry.plateCount, `${entry.id} plate count matches`);
  check(evidence.layout.holeCount === entry.holeCount, `${entry.id} hole count matches`);
  evidence.layout.plateInstances.forEach((plate, index) => finiteTransform(plate.transform, `${entry.id} plate ${index}`));
  sourceLayouts.set(entry.id, evidence.layout);
}
check(sourceLayouts.size === 8, 'all eight decoded source layouts are content-addressed');

const archetypesByUuid = new Map();
for (const archetype of catalog.registries.plateArchetypes) {
  check(archetype.holeAnchors.length === archetype.holeCapacity, `${archetype.id} hole anchor count equals capacity`);
  unique(archetype.holeAnchors.map((anchor) => anchor.id), `${archetype.id} hole IDs`);
  check(archetype.holeAnchors.every((anchor, index) => anchor.order === index), `${archetype.id} hole order is contiguous`);
  check(archetype.holeAnchors.every((anchor) => Object.values(anchor.position).every(Number.isFinite)), `${archetype.id} hole positions are finite`);
  archetypesByUuid.set(archetype.sourcePrefabUuid, archetype);
}

const profileIds = new Set([
  ...catalog.registries.cameraProfiles.map((record) => record.id),
  ...catalog.registries.physicsProfiles.map((record) => record.id),
  ...catalog.registries.colliderProfiles.map((record) => record.id),
]);
const assetIds = new Set(catalog.registries.assetRefs.map((record) => record.id));
const audioIds = new Set(catalog.registries.audioRefs.map((record) => record.id));
const paletteIds = new Set(catalog.registries.palette.map((record) => record.id));
const safeAreaProfileIds = new Set(catalog.registries.safeAreaProfiles.map((record) => record.id));
const copyIds = new Set(catalog.registries.copyRefs.map((record) => record.id));
const targetIds = new Set(targetManifest.artifacts.map((record) => record.checkpointId));
const targetLevelsById = new Map();
for (const target of targetManifest.artifacts) {
  const levels = targetLevelsById.get(target.checkpointId) ?? new Set();
  for (const level of target.levels) levels.add(level);
  targetLevelsById.set(target.checkpointId, levels);
}

const expectedCopyDefaults = new Map([
  ['copy.level-title', 'Level {displayNumber}'],
  ['copy.match-three-colors', 'Match 3 Colors'],
  ['copy.drag-to-rotate', 'Drag to rotate'],
]);
check(safeAreaProfileIds.has('safe-area.landscape-centered-v1'), 'landscape safe-area profile is declared');
check(catalog.registries.copyRefs.length === expectedCopyDefaults.size, 'all required copy refs are declared exactly once');
for (const copy of catalog.registries.copyRefs) {
  check(copy.defaultLocale === 'en', `${copy.id} default locale is English`);
  check(copy.defaultText === expectedCopyDefaults.get(copy.id), `${copy.id} default text matches the approved target copy`);
  check(copy.provenance === 'developer-supplied-intended-design', `${copy.id} copy provenance is explicit`);
  check(copy.readiness === 'stage2-localization-required', `${copy.id} localization readiness is explicit`);
}

let expectedDurationTotal = 0;
let seededPhaseInventoryChecks = 0;
for (const level of catalog.levels) {
  const phaseIds = level.phases.map((phase) => phase.id);
  unique(phaseIds, `${level.levelId} phase IDs`);
  check(level.phases.every((phase, index) => phase.order === index), `${level.levelId} phase order is contiguous`);
  check(profileIds.has(level.view.cameraProfileId), `${level.levelId} camera profile resolves`);
  check(safeAreaProfileIds.has(level.view.safeAreaProfile), `${level.levelId} safe-area profile resolves`);
  check(level.screws.paletteIds.every((id) => paletteIds.has(id)), `${level.levelId} palette refs resolve`);
  check(level.screws.assignmentScope === 'per-phase', `${level.levelId} color assignment scope is per-phase`);
  check(level.screws.assignmentPolicy === 'seeded-per-phase-triples-fisher-yates-reverse-hole-order', `${level.levelId} per-phase assignment policy is explicit`);
  check(level.screws.streamOrder === 'single-stream-configured-phase-order', `${level.levelId} consumes one stream in configured phase order`);
  check(level.media.assetIds.every((id) => assetIds.has(id)), `${level.levelId} asset refs resolve`);
  check(level.media.audioCueIds.every((id) => audioIds.has(id)), `${level.levelId} audio refs resolve`);
  check(level.qc.targetIds.every((id) => targetIds.has(id)), `${level.levelId} QC target refs resolve`);
  check(level.qc.targetIds.every((id) => targetLevelsById.get(id)?.has(level.displayNumber)), `${level.levelId} QC target refs declare matching level coverage`);
  check(level.presentation.gameplayCopyKeys.every((id) => copyIds.has(id)), `${level.levelId} presentation copy refs resolve`);
  check(level.provenance.sourceLayoutIds.length === 1, `${level.levelId} has one explicit source-layout provenance ref`);

  const selectedPlateKeys = new Set();
  let totalPlates = 0;
  let totalHoles = 0;
  const holes = new Set();
  const resolvedPhases = [];
  for (const phase of level.phases) {
    const source = sourceLayouts.get(phase.geometry.sourceLayoutId);
    check(Boolean(source), `${level.levelId}/${phase.id} source layout resolves`);
    let plates;
    if (phase.geometry.selection.mode === 'layers') {
      const availableLayers = new Set(source.layerNamesInRuntimeOrder);
      check(phase.geometry.selection.layerNames.every((name) => availableLayers.has(name)), `${level.levelId}/${phase.id} layer refs resolve`);
      plates = source.plateInstances.filter((plate) => phase.geometry.selection.layerNames.includes(plate.parentLayerName));
    } else {
      const availableFileIds = new Set(source.plateInstances.map((plate) => plate.fileId));
      check(phase.geometry.selection.plateFileIds.every((id) => availableFileIds.has(id)), `${level.levelId}/${phase.id} plate refs resolve`);
      plates = source.plateInstances.filter((plate) => phase.geometry.selection.plateFileIds.includes(plate.fileId));
    }
    const phaseHoles = plates.reduce((sum, plate) => sum + plate.holeCapacity, 0);
    check(plates.length === phase.geometry.expectedPlateCount, `${level.levelId}/${phase.id} plate count matches resolved geometry`);
    check(phaseHoles === phase.geometry.expectedHoleCount, `${level.levelId}/${phase.id} hole count matches resolved geometry`);
    check(phaseHoles % level.screws.matchSize === 0, `${level.levelId}/${phase.id} holes are divisible by match size`);
    check(phase.phaseTargetIds.every((id) => targetIds.has(id)), `${level.levelId}/${phase.id} phase target refs resolve`);
    check(phase.phaseTargetIds.every((id) => targetLevelsById.get(id)?.has(level.displayNumber)), `${level.levelId}/${phase.id} phase target refs declare matching level coverage`);
    check(phase.phaseTargetIds.every((id) => level.qc.targetIds.includes(id)), `${level.levelId}/${phase.id} phase targets are included in level QC targets`);
    const phaseHoleRefs = [];
    for (const plate of plates) {
      const key = `${phase.geometry.sourceLayoutId}:${plate.parentLayerName}:${plate.childOrder}:${plate.fileId}`;
      check(!selectedPlateKeys.has(key), `${level.levelId} does not reuse a plate across phases`);
      selectedPlateKeys.add(key);
      const archetype = archetypesByUuid.get(plate.prefabUuid);
      check(Boolean(archetype), `${level.levelId}/${phase.id}/${plate.fileId} archetype resolves`);
      check(archetype.holeCapacity === plate.holeCapacity, `${level.levelId}/${phase.id}/${plate.fileId} archetype capacity matches`);
      for (const anchor of archetype.holeAnchors) {
        const holeId = `${level.levelId}/${phase.id}/${plate.parentLayerName}/${plate.childOrder}/${plate.fileId}/${anchor.id}`;
        check(!holes.has(holeId), `${holeId} is unique`);
        holes.add(holeId);
        phaseHoleRefs.push(`${phase.id}/plate/${plate.fileId}/hole/${anchor.id}`);
      }
    }
    check(phaseHoleRefs.length === phaseHoles, `${level.levelId}/${phase.id} targetable hole refs match phase hole count`);
    resolvedPhases.push({ phaseId: phase.id, holeRefs: phaseHoleRefs });
    totalPlates += plates.length;
    totalHoles += phaseHoles;
  }
  check(totalPlates === level.geometrySummary.totalPlateCount, `${level.levelId} total plate count matches phases`);
  check(totalHoles === level.geometrySummary.totalHoleCount, `${level.levelId} total hole count matches phases`);
  check(totalHoles % level.screws.matchSize === 0, `${level.levelId} total holes are triple-count-compatible`);
  check(level.destinations.rack.playableCapacity + level.destinations.rack.lockedSlotCount === level.destinations.rack.visibleCapacity, `${level.levelId} rack capacities are consistent`);
  check(level.rotation.enabled ? level.rotation.axis === 'z' && level.rotation.maximumDegrees > level.rotation.minimumDegrees : level.rotation.axis === 'none', `${level.levelId} rotation settings are consistent`);
  check(level.numericLocks.every((lock) => phaseIds.includes(lock.phaseId)), `${level.levelId} numeric-lock phase refs resolve`);
  check(level.tutorialSteps.every((step) => phaseIds.includes(step.phaseId)), `${level.levelId} tutorial phase refs resolve`);
  for (const step of level.tutorialSteps) {
    check(copyIds.has(step.copyKey), `${level.levelId}/${step.id} tutorial copy ref resolves`);
    check(level.presentation.gameplayCopyKeys.includes(step.copyKey), `${level.levelId}/${step.id} tutorial copy is included in presentation copy refs`);
    const phase = resolvedPhases.find((entry) => entry.phaseId === step.phaseId);
    const rotationTarget = `${step.phaseId}/board-rotation-control`;
    if (step.targetElementRef === rotationTarget) {
      check(level.rotation.enabled, `${level.levelId}/${step.id} rotation-control target requires enabled rotation`);
      check(step.action === 'drag-horizontal', `${level.levelId}/${step.id} rotation-control target uses horizontal drag`);
    } else {
      check(Boolean(phase) && phase.holeRefs.includes(step.targetElementRef), `${level.levelId}/${step.id} tutorial target resolves to a selected plate and archetype hole anchor`);
      check(step.action === 'tap', `${level.levelId}/${step.id} selected-hole target uses tap action`);
    }
  }
  const expectedRandomDraws = resolvedPhases.reduce(
    (sum, phase) => sum + phase.holeRefs.length / level.screws.matchSize + phase.holeRefs.length - 1,
    0,
  );
  for (const seed of catalog.balance.cohort.seedSet) {
    const first = simulateLevelColorAssignments(level, resolvedPhases, seed);
    const replay = simulateLevelColorAssignments(level, resolvedPhases, seed);
    check(JSON.stringify(first) === JSON.stringify(replay), `${level.levelId}/seed-${seed} per-phase color assignment is deterministic`);
    check(first.draws === expectedRandomDraws, `${level.levelId}/seed-${seed} consumes the expected single-stream draw count`);
    for (const phase of first.phases) {
      check(phase.assignments.length === resolvedPhases.find((entry) => entry.phaseId === phase.phaseId).holeRefs.length, `${level.levelId}/${phase.phaseId}/seed-${seed} assigns every selected hole exactly once`);
      check(Object.values(phase.counts).every((count) => count % level.screws.matchSize === 0), `${level.levelId}/${phase.phaseId}/seed-${seed} color counts are divisible by match size`);
      seededPhaseInventoryChecks += 1;
    }
  }
  check(level.timer.enabled ? Number.isInteger(level.timer.durationSeconds) && level.timer.expiryBehavior === 'clamp-zero-and-continue' : level.timer.durationSeconds === null && level.timer.expiryBehavior === 'none', `${level.levelId} timer policy is explicit and nonterminal`);
  expectedDurationTotal += level.balance.expectedFirstClearSeconds;
}

const declaredPhaseCount = catalog.levels.reduce((sum, level) => sum + level.phases.length, 0);
check(seededPhaseInventoryChecks === declaredPhaseCount * catalog.balance.cohort.seedSet.length, 'every declared phase and seed has a triple-count compatibility check');

const legacyStream = createMulberry32(0);
const legacyLevel03Colors = createShuffledTripleInventory(
  catalog.levels[2].geometrySummary.totalHoleCount,
  catalog.levels[2].screws.paletteIds,
  catalog.levels[2].screws.matchSize,
  legacyStream,
);
const legacyLevel03Phase01Counts = countColors(
  legacyLevel03Colors.slice(0, catalog.levels[2].phases[0].geometry.expectedHoleCount),
  catalog.levels[2].screws.paletteIds,
);
check(
  JSON.stringify(Object.values(legacyLevel03Phase01Counts)) === JSON.stringify([2, 4, 6, 5, 4]),
  'legacy global Level 3 seed 0 phase-01 regression reproduces counts 2/4/6/5/4',
);
check(
  Object.values(legacyLevel03Phase01Counts).some((count) => count % catalog.levels[2].screws.matchSize !== 0),
  'legacy global assignment demonstrably breaks per-phase triple-count compatibility',
);

check(expectedDurationTotal === 1800, 'expected first-clear curve sums to 1800 seconds');
check(catalog.balance.expectedTotalFirstClearSeconds === expectedDurationTotal, 'catalog duration total equals level sum');
check(catalog.levels[8].provenance.sourceLayoutIds[0] === 'Customs2', 'level-09 explicitly resolves Customs2 without modulo fallback');
check(catalog.levels[9].provenance.sourceLayoutIds[0] === 'Customs3', 'level-10 explicitly resolves Customs3 without modulo fallback');
check(catalog.authorityPolicy.levelDataSource === 'validated-project-catalog-only', 'catalog is the sole level-data authority');
check(catalog.authorityPolicy.forbiddenSources.includes('previous-run-output'), 'previous RunOutput is forbidden as level data');
check(catalog.authorityPolicy.forbiddenSources.includes('screenshot-pixels'), 'screenshot pixels are forbidden as level data');

console.log(JSON.stringify({
  valid: true,
  schema: 'AJV draft 2020-12 PASS',
  configVersion: catalog.configVersion,
  status: catalog.status,
  catalogSha256: sha256(catalogPath),
  levels: catalog.levels.length,
  phases: declaredPhaseCount,
  sourceLayouts: sourceLayouts.size,
  expectedFirstClearSeconds: expectedDurationTotal,
  declaredSeeds: catalog.balance.cohort.seedSet.length,
  seededPhaseInventoryChecks,
  legacyGlobalLevel03Seed0Phase01Counts: legacyLevel03Phase01Counts,
  semanticAssertions: assertions.length,
}, null, 2));

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const qualityRoot = 'docs/quality/stage2-implement-base-layer-ten-levels';
const files = [
  `${qualityRoot}/TARGET-OUTPUT.md`,
  `${qualityRoot}/TARGET-MANIFEST.json`,
  `${qualityRoot}/RESOURCE-REPORT.md`,
  `${qualityRoot}/RESOURCE-MANIFEST.json`,
  `${qualityRoot}/REVIEW-GUIDE.md`,
  '.agent-work/quality/qc-stage2-base-layer-ten-levels.json',
];
const errors = [];
const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const read = (relative) => fs.readFileSync(path.join(root, relative));
const json = (relative) => JSON.parse(read(relative).toString('utf8'));

for (const file of files) {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) errors.push(`Missing ${file}`);
}

for (const file of files) {
  if (!fs.existsSync(path.join(root, file))) continue;
  const bytes = read(file);
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    errors.push(`Invalid UTF-8: ${file}`);
  }
  const text = bytes.toString('utf8');
  if (/\uFFFD|Ã.|Â.|â(?:€|†|‡|™|œ)/u.test(text)) errors.push(`Possible mojibake: ${file}`);
}

for (const file of files.filter((item) => item.endsWith('.json'))) {
  try {
    json(file);
  } catch (cause) {
    errors.push(`Invalid JSON ${file}: ${cause.message}`);
  }
}

const markdownFiles = files.filter((item) => item.endsWith('.md'));
for (const file of markdownFiles) {
  const text = read(file).toString('utf8');
  const matches = text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g);
  for (const match of matches) {
    const rawTarget = match[1].trim().replace(/^<|>$/g, '');
    if (!rawTarget || rawTarget.startsWith('#') || /^[a-z]+:/i.test(rawTarget)) continue;
    const target = decodeURI(rawTarget.split('#')[0]);
    const resolved = path.resolve(root, path.dirname(file), target);
    if (!fs.existsSync(resolved)) errors.push(`Broken link ${file} -> ${rawTarget}`);
  }
}

const resource = json(`${qualityRoot}/RESOURCE-MANIFEST.json`);
const target = json(`${qualityRoot}/TARGET-MANIFEST.json`);
const check = json('.agent-work/quality/qc-stage2-base-layer-ten-levels.json');

const expectedCounts = {
  sourcePng: 61,
  spriteFrames: 61,
  baseSpriteFrames: 22,
  deferredSpriteFrames: 39,
  serializedPrefabs: 21,
  basePrefabs: 15,
  deferredPrefabs: 6,
  animationClips: 2,
  baseAnimationClips: 1,
  audioClips: 7,
  baseAudioClips: 5,
  deferredAudioClips: 2,
  standaloneFontFiles: 0,
  configuredLevels: 10,
  uniqueSourceLayouts: 8,
};
for (const [key, value] of Object.entries(expectedCounts)) {
  if (resource.counts[key] !== value) errors.push(`Count ${key}: expected ${value}, got ${resource.counts[key]}`);
}

if (resource.importantMissing.length !== 0) errors.push('importantMissing must be empty for PASS.');
if (resource.synthesisAuthorized !== false) errors.push('Synthesis must remain unauthorized.');
if (resource.font.classification !== 'not-missing-source-uses-cocos-system-default-font') {
  errors.push('Font classification drift.');
}

for (const item of [...resource.sprites, ...resource.audio]) {
  const absolute = path.join(root, item.sourcePath);
  if (!fs.existsSync(absolute)) {
    errors.push(`Missing source resource ${item.sourcePath}`);
    continue;
  }
  const bytes = fs.readFileSync(absolute);
  if (bytes.length !== item.bytes) errors.push(`Byte mismatch ${item.sourcePath}`);
  if (sha256(bytes) !== item.sha256) errors.push(`Hash mismatch ${item.sourcePath}`);
  if (item.owner === 'base-layer' && !item.plannedRuntimePath) errors.push(`Base item lacks runtime path ${item.sourcePath}`);
  if (item.owner !== 'base-layer' && item.plannedRuntimePath) errors.push(`Deferred item has Base runtime path ${item.sourcePath}`);
}

for (const level of resource.levels.configured) {
  if (!level.sourceLayoutId || !/^[0-9a-f]{64}$/.test(level.sourceLayoutSha256 ?? '')) {
    errors.push(`Level ${level.index} lacks explicit layout id/hash.`);
  }
  if (level.sourceLayoutSha256 !== level.geometryDetailSha256) {
    errors.push(`Level ${level.index} source/detail hash mismatch.`);
  }
  const source = resource.levels.sourceLayouts.find((item) => item.id === level.sourceLayoutId);
  if (!source || source.sha256 !== level.sourceLayoutSha256) errors.push(`Level ${level.index} registry mismatch.`);
  if (source && (source.layerCount !== level.expectedLayerCount ||
      source.plateCount !== level.expectedPlateCount ||
      source.holeCount !== level.expectedHoleCount ||
      source.tripleCount !== level.expectedTripleCount)) {
    errors.push(`Level ${level.index} count mismatch.`);
  }
}
if (resource.levels.configured[8].sourceLayoutId !== 'Customs3' ||
    resource.levels.configured[9].sourceLayoutId !== 'Customs4') {
  errors.push('Explicit Level 9/10 repeat mapping drift.');
}

if (JSON.stringify(target.runInputs.seeds) !== JSON.stringify([0, 305419896, 3735928559])) {
  errors.push('Target seed matrix drift.');
}
if (target.slices.length !== 6 || target.slices.at(-1).caseCount !== 30) errors.push('Target slice/matrix drift.');
if (check.status !== 'ready-for-implementation' || check.resourceStatus !== 'pass' || check.findings.length !== 0) {
  errors.push('Machine quality preflight is not clean ready-for-implementation.');
}
if (check.targetOutputPackPath !== `${qualityRoot}/TARGET-OUTPUT.md` ||
    check.resourceReportPath !== `${qualityRoot}/RESOURCE-REPORT.md`) {
  errors.push('Machine quality evidence path drift.');
}

const forbiddenInput = path.join(root, 'inputs/game-reference-supplement-20260720');
if (fs.existsSync(forbiddenInput)) errors.push('Withdrawn supplement exists under inputs and may be consumed accidentally.');

const report = {
  valid: errors.length === 0,
  errors,
  files: files.map((file) => ({
    path: file.replaceAll('\\', '/'),
    bytes: read(file).length,
    sha256: sha256(read(file)),
  })),
  counts: resource.counts,
  configuredLevelBindings: resource.levels.configured.map((level) => ({
    index: level.index,
    sourceLayoutId: level.sourceLayoutId,
    sha256: level.sourceLayoutSha256,
    layers: level.expectedLayerCount,
    plates: level.expectedPlateCount,
    holes: level.expectedHoleCount,
    triples: level.expectedTripleCount,
  })),
  qualityStatus: check.status,
  importantMissing: resource.importantMissing,
};

process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
if (errors.length > 0) process.exitCode = 1;

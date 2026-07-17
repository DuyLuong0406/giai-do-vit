#!/usr/bin/env node

import { readdir, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const projectRoot = resolve(process.argv[2] ?? process.cwd());
const docsRoot = join(projectRoot, 'docs');

const required = [
  'README.md',
  'project/SCOPE.md',
  'project/KPI.md',
  'project/ARCHITECTURE.md',
  'project/FRAMEWORK-BOUNDARY.md',
  'project/QUALITY-POLICY.md',
  'project/FRAMEWORK-IMPROVEMENTS.yaml',
  'project/ACCEPTANCE.md',
  'reference/SOURCES.md',
  'reference/GAMEPLAY.md',
  'reference/UI-FLOW.md',
  'reference/META.md',
  'reference/INTAKE.md',
  'reference/REFERENCE-ANALYSIS.md',
  'reference/CONFLICTS.md',
  'base-layer/GD.md',
  'base-layer/MECHANICS.md',
  'base-layer/BALANCING.md',
  'base-layer/INPUT-OUTPUT.md',
  'base-layer/DATA.md',
  'base-layer/TECH.md',
  'base-layer/UI-UX.md',
  'base-layer/ELEMENTS.md',
  'base-layer/LAB.md',
  'base-layer/ACCEPTANCE.md',
  'gearbox/FLOW.md',
  'gearbox/PREPARATION.md',
  'gearbox/POST.md',
  'gearbox/DATA.md',
  'gearbox/LAB.md',
  'gearbox/ACCEPTANCE.md',
  'retention/README.md',
];

const forbidden = [
  'GD.md',
  'TECH.md',
  'DATA.md',
  'UI-UX.md',
  'ELEMENTS.md',
  'ACCEPTANCE.md',
  'SCOPE.md',
];

const featureRequired = ['GD.md', 'BALANCING.md', 'DATA.md', 'CONTRACT.md', 'MOCKS.md', 'ACCEPTANCE.md'];
const errors = [];

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

for (const relative of required) {
  if (!(await isFile(join(docsRoot, relative)))) {
    errors.push(`Missing required document: docs/${relative}`);
  }
}

for (const relative of forbidden) {
  if (await isFile(join(docsRoot, relative))) {
    errors.push(`Forbidden flattened document: docs/${relative}`);
  }
}

const retentionRoot = join(docsRoot, 'retention');
let featureNames = [];
try {
  const entries = await readdir(retentionRoot, { withFileTypes: true });
  featureNames = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
} catch {
  errors.push('Missing retention directory: docs/retention');
}

for (const featureName of featureNames) {
  for (const filename of featureRequired) {
    if (!(await isFile(join(retentionRoot, featureName, filename)))) {
      errors.push(`Retention feature ${featureName} is missing ${filename}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Layered docs validation failed for ${projectRoot}:`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Layered docs validation passed for ${projectRoot}.`);
  console.log(`Validated ${featureNames.length} retention feature folder(s).`);
}

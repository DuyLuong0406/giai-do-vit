#!/usr/bin/env node

import { closeSync, existsSync, openSync, readSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateProjectFrameworkLearning } from './project-framework-learning.mjs';

export function validateFinalHandoff(projectPath) {
  const root = resolve(projectPath);
  const deliverables = join(root, 'deliverables');
  const errors = [];
  const expected = ['cocos-project', 'web-standalone.zip'];
  if (!existsSync(deliverables) || !statSync(deliverables).isDirectory()) {
    errors.push('Missing deliverables/ directory.');
  } else {
    const entries = readdirSync(deliverables).sort();
    for (const name of expected) {
      if (!entries.includes(name)) errors.push(`Missing deliverables/${name}.`);
    }
    for (const name of entries) {
      if (!expected.includes(name)) errors.push(`Unexpected final artifact: deliverables/${name}.`);
    }
  }

  const cocosProject = join(deliverables, 'cocos-project');
  if (existsSync(cocosProject) && !statSync(cocosProject).isDirectory()) {
    errors.push('deliverables/cocos-project must be a directory.');
  }
  if (existsSync(cocosProject) && statSync(cocosProject).isDirectory()) {
    for (const cache of ['library', 'temp', 'local']) {
      if (existsSync(join(cocosProject, cache))) {
        errors.push(`Cocos generated cache must not be handed off: cocos-project/${cache}.`);
      }
    }
    for (const required of ['assets', 'package.json', 'tsconfig.json', 'COCOS_CREATOR_VERSION']) {
      if (!existsSync(join(cocosProject, required))) {
        errors.push(`Cocos project is missing ${required}.`);
      }
    }
  }

  const standalone = join(deliverables, 'web-standalone.zip');
  if (existsSync(standalone) && !statSync(standalone).isFile()) {
    errors.push('deliverables/web-standalone.zip must be a file.');
  } else if (existsSync(standalone)) {
    const header = Buffer.alloc(4);
    const descriptor = openSync(standalone, 'r');
    const bytesRead = readSync(descriptor, header, 0, 4, 0);
    closeSync(descriptor);
    if (bytesRead < 4 || header[0] !== 0x50 || header[1] !== 0x4b) {
      errors.push('deliverables/web-standalone.zip is not a recognizable ZIP archive.');
    }
  }

  const learning = validateProjectFrameworkLearning(root, { final: true });
  for (const error of learning.errors) {
    errors.push(`Framework learning ${error.code}: ${error.message}`);
  }

  return {
    valid: errors.length === 0,
    projectRoot: root,
    artifacts: expected.map((name) => `deliverables/${name}`),
    frameworkLearning: {
      reportPath: learning.reportPath,
      valid: learning.valid,
      counts: learning.counts ?? null,
    },
    errors,
  };
}

const scriptPath = fileURLToPath(import.meta.url);
if (resolve(process.argv[1] ?? '') === resolve(scriptPath)) {
  const projectIndex = process.argv.indexOf('--project');
  const project = projectIndex >= 0 ? process.argv[projectIndex + 1] : process.cwd();
  if (!project) {
    console.error('Missing value after --project.');
    process.exitCode = 1;
  } else {
    const result = validateFinalHandoff(project);
    console.log(result.valid
      ? `Final handoff validation passed for ${result.projectRoot}.`
      : `Final handoff validation failed for ${result.projectRoot}.`);
    for (const error of result.errors) console.error(`ERROR ${error}`);
    if (!result.valid) process.exitCode = 1;
  }
}

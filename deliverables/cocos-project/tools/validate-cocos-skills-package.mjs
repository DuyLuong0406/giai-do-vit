#!/usr/bin/env node

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const extensionRoot = join(projectRoot, 'extensions/skills-for-cocos');
const manifestPath = join(extensionRoot, 'package.json');
const expectedVersion = '1.3.0';

if (!existsSync(manifestPath)) fail('Skills For Cocos project extension is missing.');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
if (manifest.name !== 'skills-for-cocos' || manifest.version !== expectedVersion) {
  fail(`Expected pinned Skills For Cocos ${expectedVersion}.`);
}
if (!existsSync(join(extensionRoot, manifest.main))) fail('Built extension entry point is missing.');
if (!existsSync(join(extensionRoot, 'cocos-skills~/SKILL.md'))) fail('Bundled Cocos skill docs are missing.');
console.log(`Skills For Cocos ${expectedVersion} project extension is valid.`);

function fail(message) {
  console.error(message);
  process.exit(1);
}

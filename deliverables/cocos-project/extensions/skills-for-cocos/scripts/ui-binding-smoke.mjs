import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { UISkills } = require(resolve(root, 'dist/skills/UISkills.js'));
const { SceneBridge } = require(resolve(root, 'dist/core/SceneBridge.js'));

const calls = [];
let nextUuid = 0;
UISkills.makeNode = async () => `node-${++nextUuid}`;
UISkills.compIndex = async (_uuid, type) => type === 'cc.UITransform' ? 0 : 1;
SceneBridge.createComponent = async () => undefined;
SceneBridge.setProperty = async (payload) => {
  calls.push(payload);
  return undefined;
};

await UISkills.uiCreateLabel({ name: 'Title', text: 'Runtime title', fontSize: 28 });
await UISkills.uiCreateSprite({ name: 'Panel', spriteFrameUuid: 'frame-uuid@f9941', spriteType: 'sliced' });
await UISkills.uiCreateButton({ name: 'Confirm', text: 'CONFIRM', spriteFrameUuid: 'button-uuid@f9941', spriteType: 'sliced' });

assert.ok(calls.some((call) => call.path === '__comps__.1.string' && call.dump.value === 'Runtime title'));
assert.ok(calls.some((call) => call.path === '__comps__.1.fontSize' && call.dump.value === 28));
assert.ok(calls.some((call) => call.path === '__comps__.1._spriteFrame'
  && call.dump.value.uuid === 'frame-uuid@f9941'));
assert.ok(calls.some((call) => call.path === '__comps__.1._spriteFrame'
  && call.dump.value.uuid === 'button-uuid@f9941'));
assert.ok(calls.some((call) => call.path === '__comps__.1._type' && call.dump.value === 1));
assert.ok(calls.some((call) => call.path === '__comps__.1._sizeMode' && call.dump.value === 0));
assert.ok(calls.some((call) => call.path === '__comps__.1.string' && call.dump.value === 'CONFIRM'));
assert.ok(calls.every((call) => !call.path.startsWith('__comps__.0.')),
  'UI helpers must not write visual properties into the UITransform component.');

console.log('UI binding smoke passed: Label, SpriteFrame, sliced type, size mode, and Button target their real component index.');

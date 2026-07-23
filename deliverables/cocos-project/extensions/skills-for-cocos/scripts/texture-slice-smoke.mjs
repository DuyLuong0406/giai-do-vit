import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { TextureSkills } = require(resolve(root, 'dist/skills/TextureSkills.js'));
const { SceneBridge } = require(resolve(root, 'dist/core/SceneBridge.js'));

const meta = { userData: { type: 'sprite-frame' }, subMetas: { frame: { importer: 'sprite-frame', userData: undefined } } };
let saved;
TextureSkills.resolve = async () => ({ uuid: 'texture-uuid' });
SceneBridge.assetDb = async (message, uuid, value) => {
  assert.equal(uuid, 'texture-uuid');
  if (message === 'query-asset-meta') return meta;
  if (message === 'save-asset-meta') saved = JSON.parse(value);
  return undefined;
};

const result = await TextureSkills.textureSetSlice({ top: 12, bottom: 14, left: 16, right: 18 });
assert.deepEqual(result.borders, { borderTop: 12, borderBottom: 14, borderLeft: 16, borderRight: 18 });
assert.deepEqual(saved.subMetas.frame.userData, result.borders);
assert.equal(saved.userData.borderTop, undefined, 'Borders must live on SpriteFrame sub-meta, not texture meta.');
assert.deepEqual(await TextureSkills.textureSetSlice({ top: -1, bottom: 0, left: 0, right: 0 }), { error: 'top must be a non-negative integer' });
const pivot = await TextureSkills.textureSetPivot({ x: 0.5, y: 0.08 });
assert.deepEqual(pivot.pivot, { x: 0.5, y: 0.08 });
assert.equal(saved.subMetas.frame.userData.pivotX, 0.5);
assert.equal(saved.subMetas.frame.userData.pivotY, 0.08);
assert.deepEqual(await TextureSkills.textureSetPivot({ x: 2, y: 0 }), { error: 'Pivot x and y must be finite values from 0 to 1' });

console.log('Texture metadata smoke passed: borders and pivots persist on SpriteFrame sub-meta and invalid values fail early.');

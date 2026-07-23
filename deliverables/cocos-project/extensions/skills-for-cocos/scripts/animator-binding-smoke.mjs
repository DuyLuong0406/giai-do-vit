import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let componentCreated = false;
const writes = [];
globalThis.Editor = {
  Message: {
    request: async (host, message, ...args) => {
      assert.equal(host, 'scene');
      if (message === 'query-node-tree') return { children: [{ name: 'AnimatedSprite', uuid: 'node-1', children: [] }] };
      if (message === 'query-node') {
        return { __comps__: componentCreated ? [{ type: 'cc.Animation', uuid: 'animation-component' }] : [] };
      }
      if (message === 'create-component') {
        assert.deepEqual(args[0], { uuid: 'node-1', component: 'cc.Animation' });
        componentCreated = true;
        return undefined;
      }
      if (message === 'set-property') {
        writes.push(args[0]);
        return undefined;
      }
      throw new Error(`Unexpected scene call: ${message}`);
    },
  },
};

const { AnimatorSkills } = require(join(root, 'dist', 'skills', 'AnimatorSkills.js'));
const result = await AnimatorSkills.animationAdd({
  name: 'AnimatedSprite', clipUuids: ['clip-a', 'clip-b'], playOnLoad: true,
});
assert.equal(result.success, true);
assert.equal(result.clipCount, 2);
assert.equal(writes.length, 3);
assert.equal(writes[0].path, '__comps__.0._clips');
assert.deepEqual(writes[0].dump, {
  type: 'cc.AnimationClip',
  isArray: true,
  value: [
    { type: 'cc.AnimationClip', value: { uuid: 'clip-a' } },
    { type: 'cc.AnimationClip', value: { uuid: 'clip-b' } },
  ],
});
assert.deepEqual(writes[1].dump, { type: 'cc.AnimationClip', value: { uuid: 'clip-a' } });
assert.deepEqual(writes[2].dump, { type: 'Boolean', value: true });
console.log('Animator binding smoke passed: AnimationClip array uses the Cocos isArray dump contract.');

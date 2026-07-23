import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let created;
globalThis.Editor = {
  Message: {
    request: async (host, message, ...args) => {
      assert.equal(host, 'asset-db'); assert.equal(message, 'create-asset');
      created = { url: args[0], content: JSON.parse(args[1]), options: args[2] };
      return { uuid: 'clip-smoke-uuid' };
    },
  },
};

const { AnimationClipSkills } = require(join(root, 'dist', 'skills', 'AnimationClipSkills.js'));
const result = await AnimationClipSkills.animationSpriteClipCreate({
  url: 'db://assets/game-art/labs/AnimationLab/idle.anim', name: 'idle', sample: 12, loop: true,
  frames: [
    { spriteFrameUuid: 'frame-a', durationFrames: 2 },
    { spriteFrameUuid: 'frame-b', durationFrames: 1, event: 'footstep' },
    { spriteFrameUuid: 'frame-c', durationFrames: 3 },
  ],
});
assert.equal(result.frameCount, 3); assert.equal(result.duration, 0.5); assert.equal(result.loop, true);
const objectTrack = created.content._tracks[0];
assert.equal(objectTrack.__type__, 'cc.animation.ObjectTrack');
assert.deepEqual(objectTrack._binding.path._paths, [
  { __type__: 'cc.animation.ComponentPath', component: 'cc.Sprite' },
  'spriteFrame',
]);
assert.deepEqual(objectTrack._channel._curve._times, [0, 2 / 12, 3 / 12]);
assert.deepEqual(objectTrack._channel._curve._values.map((value) => value.__uuid__), ['frame-a', 'frame-b', 'frame-c']);
assert.equal(created.content._events[0].func, 'footstep'); assert.equal(created.content.wrapMode, 2);
assert.equal('curveData' in created.content, false);
await assert.rejects(AnimationClipSkills.animationSpriteClipCreate({ url: 'db://assets/bad.anim', frames: [{ spriteFrameUuid: 'only-one' }] }), /at least two frames/);
console.log('Animation authoring smoke passed: generated Cocos 3.8 ObjectTrack contains timed SpriteFrames and events.');

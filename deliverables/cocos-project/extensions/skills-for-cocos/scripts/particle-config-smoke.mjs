import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { SkillUtil } = require(join(root, 'dist', 'skills', 'SkillUtil.js'));
const writes = [];
SkillUtil.resolveNode = async () => ({ uuid: 'vfx-node' });
SkillUtil.ensureComponent = async () => 0;
SkillUtil.setProp = async (_uuid, _index, prop, type, value) => { writes.push({ prop, type, value }); };
const { ParticleSkills } = require(join(root, 'dist', 'skills', 'ParticleSkills.js'));

const result = await ParticleSkills.particle2dConfigure({ name: 'Fire', config: {
  loop: true, emissionRate: 24, life: 0.8, lifeVar: 0.2, speed: 90, speedVar: 15,
  gravity: { x: 0, y: 18 }, startSize: 42, endSize: 8,
  startColor: [255, 190, 60, 255], endColor: [180, 30, 10, 0],
  maxParticles: 64, spriteFrameUuid: 'fire-texture', blendMode: 'additive',
} });
assert.equal(result.config.duration, -1);
assert.ok(writes.some((write) => write.prop === 'emissionRate' && write.value === 24));
assert.ok(writes.some((write) => write.prop === 'gravity' && write.type === 'cc.Vec2'));
assert.ok(writes.some((write) => write.prop === 'spriteFrame' && write.value.uuid === 'fire-texture'));
assert.ok(writes.some((write) => write.prop === '_srcBlendFactor' && write.value === 2));
assert.ok(writes.some((write) => write.prop === '_dstBlendFactor' && write.value === 1));
await assert.rejects(ParticleSkills.particle2dConfigure({ name: 'Bad', config: { maxParticles: 0 } }), /positive integer/);
console.log('Particle configuration smoke passed: behavior, texture, blend, and budget properties were authored.');

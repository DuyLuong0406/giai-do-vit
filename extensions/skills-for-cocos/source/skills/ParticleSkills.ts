// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParticleSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SkillUtil_1 = require("./SkillUtil");
/** Particle skills — add a 2D or 3D particle system to a node. */
class ParticleSkills {
    static async particleAdd(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const compType = args.kind === '3d' ? 'cc.ParticleSystem' : 'cc.ParticleSystem2D';
        await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, compType);
        return { success: true, uuid: node.uuid, kind: args.kind };
    }
    static async particle2dConfigure(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const idx = await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, 'cc.ParticleSystem2D');
        const config = args.config || {};
        const positive = ['emissionRate', 'life', 'lifeVar', 'angle', 'angleVar', 'speed', 'speedVar', 'startSize', 'startSizeVar', 'endSize', 'endSizeVar'];
        for (const prop of positive) {
            if (config[prop] !== undefined) {
                if (!Number.isFinite(config[prop]) || config[prop] < 0)
                    throw new Error(`${prop} must be a non-negative finite number.`);
                await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, prop, 'Number', config[prop]);
            }
        }
        if (config.maxParticles !== undefined) {
            const total = Math.floor(config.maxParticles);
            if (!Number.isFinite(total) || total < 1)
                throw new Error('maxParticles must be a positive integer.');
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, 'totalParticles', 'Number', total);
        }
        const duration = config.loop ? -1 : (config.duration ?? 1);
        if (!config.loop && (!Number.isFinite(duration) || duration <= 0))
            throw new Error('duration must be positive for a non-looping effect.');
        await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, 'duration', 'Number', duration);
        await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, 'custom', 'Boolean', true);
        await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, 'autoRemoveOnFinish', 'Boolean', !!config.autoRemoveOnFinish);
        if (config.gravity) {
            if (![config.gravity.x, config.gravity.y].every(Number.isFinite))
                throw new Error('gravity requires finite x and y values.');
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, 'gravity', 'cc.Vec2', { x: config.gravity.x, y: config.gravity.y });
        }
        for (const prop of ['startColor', 'endColor']) {
            if (config[prop]) {
                const color = config[prop];
                if (!Array.isArray(color) || color.length !== 4 || !color.every((value) => Number.isFinite(value) && value >= 0 && value <= 255))
                    throw new Error(`${prop} must be [r,g,b,a] with values from 0 to 255.`);
                await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, prop, 'cc.Color', { r: color[0], g: color[1], b: color[2], a: color[3] });
            }
        }
        if (config.spriteFrameUuid)
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, 'spriteFrame', 'cc.SpriteFrame', { uuid: config.spriteFrameUuid });
        if (config.blendMode) {
            const blend = config.blendMode === 'additive' ? { src: 2, dst: 1 } : { src: 2, dst: 4 };
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_srcBlendFactor', 'Number', blend.src);
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_dstBlendFactor', 'Number', blend.dst);
        }
        return { success: true, uuid: node.uuid, componentIndex: idx, config: { ...config, duration } };
    }
}
exports.ParticleSkills = ParticleSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'particle_add',
        description: 'Add a particle system to a node (2D: cc.ParticleSystem2D, 3D: cc.ParticleSystem).',
        category: CocosSkillAttribute_1.SkillCategory.Particle,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['particle', 'vfx', 'add', '2d', '3d'],
        outputs: ['success', 'uuid', 'kind'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'kind', type: 'string', default: '2d', description: '2d | 3d.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ParticleSkills, "particleAdd", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'particle_2d_configure',
        description: 'Create/configure a cc.ParticleSystem2D with explicit timing, emission, motion, size, color, texture, blend, and cleanup settings.',
        category: CocosSkillAttribute_1.SkillCategory.Particle,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['particle', 'vfx', '2d', 'configure'],
        outputs: ['success', 'uuid', 'componentIndex', 'config'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' }, { name: 'uuid', type: 'string' }, { name: 'path', type: 'string' },
            { name: 'config', type: 'object', required: true, description: 'Particle behavior and render configuration.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ParticleSkills, "particle2dConfigure", null);

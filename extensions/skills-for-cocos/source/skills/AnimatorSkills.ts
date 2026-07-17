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
exports.AnimatorSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const SkillUtil_1 = require("./SkillUtil");
/** Animator skills — add a cc.Animation component and bind clips. */
class AnimatorSkills {
    static async animationAdd(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const idx = await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, 'cc.Animation');
        const clips = args.clipUuids || [];
        if (clips.length) {
            await SceneBridge_1.SceneBridge.setProperty({
                uuid: node.uuid,
                path: `__comps__.${idx}._clips`,
                dump: {
                    type: 'cc.AnimationClip',
                    isArray: true,
                    value: clips.map((u) => ({ type: 'cc.AnimationClip', value: { uuid: u } })),
                },
            });
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_defaultClip', 'cc.AnimationClip', { uuid: clips[0] });
        }
        await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, 'playOnLoad', 'Boolean', !!args.playOnLoad);
        return { success: true, uuid: node.uuid, clipCount: clips.length };
    }
}
exports.AnimatorSkills = AnimatorSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'animation_add',
        description: 'Add a cc.Animation component to a node and bind clips by uuid.',
        category: CocosSkillAttribute_1.SkillCategory.Animator,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['animation', 'animator', 'clips', 'add'],
        outputs: ['success', 'uuid', 'clipCount'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'clipUuids', type: 'array', description: 'AnimationClip asset uuids.' },
            { name: 'playOnLoad', type: 'boolean', default: false },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AnimatorSkills, "animationAdd", null);

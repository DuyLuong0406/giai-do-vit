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
exports.AudioSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SkillUtil_1 = require("./SkillUtil");
/** Audio skills — add a cc.AudioSource to a node and bind a clip. */
class AudioSkills {
    static async audioAddSource(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const idx = await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, 'cc.AudioSource');
        if (args.clipUuid)
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_clip', 'cc.AudioClip', { uuid: args.clipUuid });
        await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_playOnAwake', 'Boolean', !!args.playOnAwake);
        await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_volume', 'Number', args.volume ?? 1);
        return { success: true, uuid: node.uuid };
    }
}
exports.AudioSkills = AudioSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'audio_add_source',
        description: 'Add a cc.AudioSource to a node, optionally binding a clip and playOnAwake.',
        category: CocosSkillAttribute_1.SkillCategory.Audio,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['audio', 'source', 'sound', 'clip'],
        outputs: ['success', 'uuid'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'clipUuid', type: 'string', description: 'AudioClip asset uuid.' },
            { name: 'playOnAwake', type: 'boolean', default: false },
            { name: 'volume', type: 'number', default: 1 },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AudioSkills, "audioAddSource", null);

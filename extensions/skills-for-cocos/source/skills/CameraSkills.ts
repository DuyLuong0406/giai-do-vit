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
exports.CameraSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SkillUtil_1 = require("./SkillUtil");
/** Camera skills — add a cc.Camera to a node and set common properties. */
class CameraSkills {
    static async cameraAdd(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const idx = await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, 'cc.Camera');
        await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_projection', 'Enum', args.projection === 'perspective' ? 1 : 0);
        return { success: true, uuid: node.uuid, projection: args.projection };
    }
}
exports.CameraSkills = CameraSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'camera_add',
        description: 'Add a cc.Camera to a node and set its projection and clear color.',
        category: CocosSkillAttribute_1.SkillCategory.Camera,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['camera', 'add', 'view', 'projection'],
        outputs: ['success', 'uuid', 'projection'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'projection', type: 'string', default: 'ortho', description: 'ortho | perspective.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CameraSkills, "cameraAdd", null);

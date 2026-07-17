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
exports.ModelSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SkillUtil_1 = require("./SkillUtil");
/** Model skills — add a cc.MeshRenderer and bind a mesh/material. */
class ModelSkills {
    static async modelAddMeshRenderer(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const idx = await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, 'cc.MeshRenderer');
        if (args.meshUuid)
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_mesh', 'cc.Mesh', { uuid: args.meshUuid });
        if (args.materialUuid) {
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_materials', '[cc.Material]', [{ uuid: args.materialUuid }]);
        }
        return { success: true, uuid: node.uuid };
    }
}
exports.ModelSkills = ModelSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'model_add_mesh_renderer',
        description: 'Add a cc.MeshRenderer to a node and optionally bind a mesh and material.',
        category: CocosSkillAttribute_1.SkillCategory.Model,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['model', 'mesh', 'renderer', '3d'],
        outputs: ['success', 'uuid'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'meshUuid', type: 'string', description: 'Mesh sub-asset uuid.' },
            { name: 'materialUuid', type: 'string', description: 'Material asset uuid.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ModelSkills, "modelAddMeshRenderer", null);

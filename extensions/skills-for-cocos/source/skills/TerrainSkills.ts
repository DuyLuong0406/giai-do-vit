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
exports.TerrainSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SkillUtil_1 = require("./SkillUtil");
/** Terrain skills — add a cc.Terrain component to a node (3D projects). */
class TerrainSkills {
    static async terrainAdd(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        try {
            await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, 'cc.Terrain');
            return { success: true, uuid: node.uuid };
        }
        catch (e) {
            return { error: `Could not add cc.Terrain (is the terrain module enabled?): ${e.message}` };
        }
    }
}
exports.TerrainSkills = TerrainSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'terrain_add',
        description: 'Add a cc.Terrain component to a node (requires the terrain module enabled).',
        category: CocosSkillAttribute_1.SkillCategory.Terrain,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['terrain', 'landscape', '3d', 'add'],
        outputs: ['success', 'uuid'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TerrainSkills, "terrainAdd", null);

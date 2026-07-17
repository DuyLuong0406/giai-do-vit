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
exports.OptimizationSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
/** Optimization skills — analyse the scene for size/complexity hotspots. */
class OptimizationSkills {
    static async optimizationSceneStats(_args) {
        const flat = await NodeFinder_1.NodeFinder.flatTree();
        let componentCount = 0;
        let maxDepth = 0;
        for (const n of flat) {
            maxDepth = Math.max(maxDepth, n.path.split('/').length);
            const dump = await SceneBridge_1.SceneBridge.queryNode(n.uuid).catch(() => null);
            componentCount += (dump?.__comps__ || []).length;
        }
        return { nodeCount: flat.length, componentCount, maxDepth };
    }
}
exports.OptimizationSkills = OptimizationSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'optimization_scene_stats',
        description: 'Analyse the current scene: node count, total components, and max hierarchy depth.',
        category: CocosSkillAttribute_1.SkillCategory.Optimization,
        operation: CocosSkillAttribute_1.SkillOperation.Analyze,
        tags: ['optimization', 'stats', 'analyze', 'scene'],
        outputs: ['nodeCount', 'componentCount', 'maxDepth'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OptimizationSkills, "optimizationSceneStats", null);

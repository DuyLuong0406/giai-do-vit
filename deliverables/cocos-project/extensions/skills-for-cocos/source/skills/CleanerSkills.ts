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
exports.CleanerSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
/** Cleaner skills — find (and optionally remove) empty leaf nodes. */
class CleanerSkills {
    static async cleanerFindEmptyNodes(_args) {
        const flat = await NodeFinder_1.NodeFinder.flatTree();
        const empties = [];
        for (const n of flat) {
            const hasChildren = (n.children || []).length > 0;
            if (hasChildren)
                continue;
            const dump = await SceneBridge_1.SceneBridge.queryNode(n.uuid).catch(() => null);
            const comps = dump?.__comps__ || [];
            // UITransform is added automatically to UI nodes; ignore it when judging "empty".
            const meaningful = comps.filter((c) => (c.type || c.__type__) !== 'cc.UITransform');
            if (meaningful.length === 0)
                empties.push({ name: n.name, uuid: n.uuid, path: n.path });
        }
        return { count: empties.length, nodes: empties };
    }
    static async cleanerRemoveNode(args) {
        await SceneBridge_1.SceneBridge.removeNode(args.uuid);
        return { success: true, uuid: args.uuid };
    }
}
exports.CleanerSkills = CleanerSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'cleaner_find_empty_nodes',
        description: 'Find leaf nodes with no components and no children (candidates for removal).',
        category: CocosSkillAttribute_1.SkillCategory.Cleaner,
        operation: CocosSkillAttribute_1.SkillOperation.Analyze,
        tags: ['cleaner', 'empty', 'nodes', 'analyze'],
        outputs: ['count', 'nodes'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CleanerSkills, "cleanerFindEmptyNodes", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'cleaner_remove_node',
        description: 'Remove a specific node by uuid (use after cleaner_find_empty_nodes).',
        category: CocosSkillAttribute_1.SkillCategory.Cleaner,
        operation: CocosSkillAttribute_1.SkillOperation.Delete,
        tags: ['cleaner', 'remove', 'delete', 'node'],
        outputs: ['success', 'uuid'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [{ name: 'uuid', type: 'string', required: true }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CleanerSkills, "cleanerRemoveNode", null);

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
exports.PrefabSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
const WorkflowManager_1 = require("../core/WorkflowManager");
/**
 * Prefab skills — instantiate prefabs into the scene, create prefabs from
 * nodes, and apply instance overrides. Prefab JSON uses the same CID
 * (compressed UUID) format as scenes for script components.
 */
class PrefabSkills {
    static async prefabInstantiate(args) {
        let assetUuid = args.uuid;
        if (!assetUuid && args.url)
            assetUuid = await SceneBridge_1.SceneBridge.assetDb('query-uuid', args.url);
        if (!assetUuid)
            return { error: 'Provide a prefab uuid or url' };
        let parentUuid;
        if (args.parent) {
            const p = await NodeFinder_1.NodeFinder.findOrError(args.parent, undefined, args.parent);
            if (!p.error)
                parentUuid = p.uuid;
        }
        const nodeUuid = await SceneBridge_1.SceneBridge.createNode({ parent: parentUuid, assetUuid });
        WorkflowManager_1.WorkflowManager.recordCreated(nodeUuid);
        return { success: true, uuid: nodeUuid, prefab: assetUuid };
    }
    static async prefabCreate(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        // CC 3.8 scene facade is createPrefab(uuid, url) — POSITIONAL args, not an object.
        const prefab = await SceneBridge_1.SceneBridge.scene('create-prefab', found.uuid, args.url);
        return { success: true, url: args.url, node: found.uuid, prefab };
    }
    static async prefabApply(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        await SceneBridge_1.SceneBridge.scene('apply-prefab', found.uuid);
        return { success: true, uuid: found.uuid };
    }
    static async prefabList(_args) {
        const assets = (await SceneBridge_1.SceneBridge.assetDb('query-assets', { pattern: 'db://assets/**/*.prefab' })) || [];
        return { prefabs: assets.map((a) => ({ name: a.name, uuid: a.uuid, url: a.url })) };
    }
}
exports.PrefabSkills = PrefabSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'prefab_instantiate',
        description: 'Instantiate a prefab asset (by uuid or url) as a node in the current scene.',
        category: CocosSkillAttribute_1.SkillCategory.Prefab,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['prefab', 'instantiate', 'spawn', 'node'],
        outputs: ['success', 'uuid', 'prefab'],
        requiresInput: ['prefab'],
        tracksWorkflow: true,
        params: [
            { name: 'uuid', type: 'string', description: 'Prefab asset uuid.' },
            { name: 'url', type: 'string', description: 'Prefab asset url, e.g. db://assets/Player.prefab.' },
            { name: 'parent', type: 'string', description: 'Parent node name/path/uuid.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PrefabSkills, "prefabInstantiate", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'prefab_create',
        description: 'Create a prefab asset from an existing scene node.',
        category: CocosSkillAttribute_1.SkillCategory.Prefab,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['prefab', 'create', 'save', 'node'],
        outputs: ['success', 'url', 'node', 'prefab'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'url', type: 'string', required: true, description: 'Target prefab url, e.g. db://assets/Player.prefab.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PrefabSkills, "prefabCreate", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'prefab_apply',
        description: 'Apply a prefab instance’s overrides back to its prefab asset.',
        category: CocosSkillAttribute_1.SkillCategory.Prefab,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['prefab', 'apply', 'overrides', 'sync'],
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
], PrefabSkills, "prefabApply", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'prefab_list',
        description: 'List all prefab assets in the project.',
        category: CocosSkillAttribute_1.SkillCategory.Prefab,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['prefab', 'list', 'assets'],
        outputs: ['prefabs'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PrefabSkills, "prefabList", null);

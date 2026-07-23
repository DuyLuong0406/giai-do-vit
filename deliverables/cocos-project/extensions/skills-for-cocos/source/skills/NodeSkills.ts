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
exports.NodeSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
const WorkflowManager_1 = require("../core/WorkflowManager");
const BatchExecutor_1 = require("../core/BatchExecutor");
/** Node skills — create, rename, reparent, toggle, and delete scene nodes. */
class NodeSkills {
    static async nodeCreate(args) {
        const parentUuid = await NodeSkills.resolveParent(args.parent);
        if (parentUuid && parentUuid.error)
            return parentUuid.error;
        const uuid = await SceneBridge_1.SceneBridge.createNode({ parent: parentUuid?.uuid, name: args.name });
        WorkflowManager_1.WorkflowManager.recordCreated(uuid);
        const position = { x: args.x ?? 0, y: args.y ?? 0, z: args.z ?? 0 };
        if (position.x || position.y || position.z) {
            await SceneBridge_1.SceneBridge.setProperty({ uuid, path: 'position', dump: { type: 'cc.Vec3', value: position } });
        }
        return { success: true, node: args.name, uuid, parent: args.parent ?? null, position };
    }
    static async nodeRename(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        await SceneBridge_1.SceneBridge.setProperty({ uuid: found.uuid, path: 'name', dump: { type: 'String', value: args.newName } });
        return { success: true, uuid: found.uuid, newName: args.newName };
    }
    static async nodeSetActive(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        await SceneBridge_1.SceneBridge.setProperty({ uuid: found.uuid, path: 'active', dump: { type: 'Boolean', value: !!args.active } });
        return { success: true, uuid: found.uuid, active: !!args.active };
    }
    static async nodeSetParent(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        const parent = await NodeSkills.resolveParent(args.newParent);
        if (parent && parent.error)
            return parent.error;
        await SceneBridge_1.SceneBridge.scene('set-parent', {
            parent: parent?.uuid ?? null,
            uuids: [found.uuid],
            keepWorldTransform: !!args.keepWorldTransform,
        });
        return { success: true, uuid: found.uuid, parent: args.newParent ?? null };
    }
    static async nodeDelete(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        await SceneBridge_1.SceneBridge.removeNode(found.uuid);
        return { success: true, uuid: found.uuid };
    }
    static async nodeCreateBatch(args) {
        return BatchExecutor_1.BatchExecutor.execute(args.items, async (item) => {
            const parent = await NodeSkills.resolveParent(item.parent);
            if (parent && parent.error)
                return { target: item.name, ...parent.error };
            const uuid = await SceneBridge_1.SceneBridge.createNode({ parent: parent?.uuid, name: item.name });
            WorkflowManager_1.WorkflowManager.recordCreated(uuid);
            const position = { x: item.x ?? 0, y: item.y ?? 0, z: item.z ?? 0 };
            if (position.x || position.y || position.z) {
                await SceneBridge_1.SceneBridge.setProperty({ uuid, path: 'position', dump: { type: 'cc.Vec3', value: position } });
            }
            return { success: true, node: item.name, uuid, position };
        }, (item) => item?.name);
    }
    /** Resolve an optional parent identifier to a uuid (null = scene root). */
    static async resolveParent(parent) {
        if (!parent)
            return null;
        // Try as name, then as path, then as a raw uuid.
        const byName = await NodeFinder_1.NodeFinder.findOrError(parent);
        if (!byName.error)
            return { uuid: byName.uuid };
        const byPath = await NodeFinder_1.NodeFinder.findOrError(undefined, undefined, parent);
        if (!byPath.error)
            return { uuid: byPath.uuid };
        const byUuid = await NodeFinder_1.NodeFinder.findOrError(undefined, parent);
        if (!byUuid.error)
            return { uuid: byUuid.uuid };
        return { error: { error: `Parent node not found: '${parent}'` } };
    }
}
exports.NodeSkills = NodeSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'node_create',
        description: 'Create a node in the current scene, optionally under a parent and at a position.',
        category: CocosSkillAttribute_1.SkillCategory.Node,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['node', 'create', 'empty', 'hierarchy'],
        outputs: ['success', 'node', 'uuid', 'position'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string', default: 'Node', description: 'Node name.' },
            { name: 'parent', type: 'string', description: 'Parent node name/path/uuid (root if omitted).' },
            { name: 'x', type: 'number', default: 0 },
            { name: 'y', type: 'number', default: 0 },
            { name: 'z', type: 'number', default: 0 },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NodeSkills, "nodeCreate", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'node_rename',
        description: 'Rename a node identified by name, uuid, or path.',
        category: CocosSkillAttribute_1.SkillCategory.Node,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['node', 'rename', 'name'],
        outputs: ['success', 'uuid', 'newName'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string', description: 'Current node name.' },
            { name: 'uuid', type: 'string', description: 'Node uuid.' },
            { name: 'path', type: 'string', description: 'Node hierarchy path.' },
            { name: 'newName', type: 'string', required: true, description: 'New node name.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NodeSkills, "nodeRename", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'node_set_active',
        description: 'Activate or deactivate a node.',
        category: CocosSkillAttribute_1.SkillCategory.Node,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['node', 'active', 'enable', 'disable'],
        outputs: ['success', 'uuid', 'active'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'active', type: 'boolean', required: true },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NodeSkills, "nodeSetActive", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'node_set_parent',
        description: 'Reparent a node under a new parent (root if newParent omitted).',
        category: CocosSkillAttribute_1.SkillCategory.Node,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['node', 'parent', 'reparent', 'hierarchy'],
        outputs: ['success', 'uuid', 'parent'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'newParent', type: 'string', description: 'New parent name/path/uuid.' },
            { name: 'keepWorldTransform', type: 'boolean', default: false },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NodeSkills, "nodeSetParent", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'node_delete',
        description: 'Delete a node from the current scene.',
        category: CocosSkillAttribute_1.SkillCategory.Node,
        operation: CocosSkillAttribute_1.SkillOperation.Delete,
        tags: ['node', 'delete', 'remove'],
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
], NodeSkills, "nodeDelete", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'node_create_batch',
        description: 'Create multiple nodes in one call (Efficient). items: JSON array of {name, parent?, x?, y?, z?}.',
        category: CocosSkillAttribute_1.SkillCategory.Node,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['node', 'create', 'batch', 'hierarchy'],
        outputs: ['success', 'totalItems', 'successCount', 'failCount', 'results'],
        tracksWorkflow: true,
        params: [{ name: 'items', type: 'array', required: true, description: 'JSON array of node specs.' }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NodeSkills, "nodeCreateBatch", null);

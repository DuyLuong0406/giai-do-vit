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
exports.ComponentSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
const BatchExecutor_1 = require("../core/BatchExecutor");
/** Component skills — add, remove, configure, and wire components on nodes. */
class ComponentSkills {
    static async componentAdd(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        await SceneBridge_1.SceneBridge.createComponent(found.uuid, args.componentType);
        return { success: true, uuid: found.uuid, component: args.componentType };
    }
    static async componentRemove(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        const comp = await ComponentSkills.locate(found.uuid, args.componentType, args.index);
        if (comp.error)
            return comp.error;
        await SceneBridge_1.SceneBridge.removeComponent(found.uuid, comp.componentUuid);
        return { success: true, uuid: found.uuid, component: comp.type };
    }
    static async componentSetProperty(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        const comp = await ComponentSkills.locate(found.uuid, args.componentType, args.index);
        if (comp.error)
            return comp.error;
        await SceneBridge_1.SceneBridge.setProperty({
            uuid: found.uuid,
            path: `__comps__.${comp.index}.${args.property}`,
            dump: { type: args.type, value: args.value },
        });
        return { success: true, uuid: found.uuid, property: args.property };
    }
    static async componentSetReference(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        const comp = await ComponentSkills.locate(found.uuid, args.componentType, args.index);
        if (comp.error)
            return comp.error;
        await SceneBridge_1.SceneBridge.setProperty({
            uuid: found.uuid,
            path: `__comps__.${comp.index}.${args.property}`,
            dump: { type: args.refType, value: { uuid: args.targetUuid } },
        });
        return { success: true, uuid: found.uuid, property: args.property };
    }
    static async componentAddBatch(args) {
        return BatchExecutor_1.BatchExecutor.execute(args.items, async (item) => {
            const found = await NodeFinder_1.NodeFinder.findOrError(item.name ?? item.node, item.uuid, item.path);
            if (found.error)
                return { target: item.node ?? item.name, ...found.error };
            await SceneBridge_1.SceneBridge.createComponent(found.uuid, item.componentType);
            return { success: true, uuid: found.uuid, component: item.componentType };
        }, (item) => item?.node ?? item?.name);
    }
    /** Locate a component on a node by type or index; returns its index + uuid. */
    static async locate(nodeUuid, type, index) {
        const dump = await SceneBridge_1.SceneBridge.queryNode(nodeUuid);
        const comps = dump?.__comps__ || [];
        if (comps.length === 0)
            return { error: { error: 'Node has no components' } };
        let idx = typeof index === 'number' ? index : -1;
        if (idx < 0 && type) {
            idx = comps.findIndex((c) => (c.type || c.__type__) === type);
        }
        if (idx < 0 || idx >= comps.length) {
            return { error: { error: `Component not found (type='${type ?? ''}', index=${index ?? '-'})` } };
        }
        const c = comps[idx];
        return { index: idx, componentUuid: c.value?.uuid?.value || c.uuid, type: c.type || c.__type__ };
    }
}
exports.ComponentSkills = ComponentSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'component_add',
        description: 'Add a component to a node. componentType is the cc class (e.g. cc.Sprite) or a script cid.',
        category: CocosSkillAttribute_1.SkillCategory.Component,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['component', 'add', 'create', 'cc'],
        outputs: ['success', 'uuid', 'component'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'componentType', type: 'string', required: true, description: 'cc class name or script cid.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComponentSkills, "componentAdd", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'component_remove',
        description: 'Remove a component from a node by its type or index.',
        category: CocosSkillAttribute_1.SkillCategory.Component,
        operation: CocosSkillAttribute_1.SkillOperation.Delete,
        tags: ['component', 'remove', 'delete'],
        outputs: ['success', 'uuid', 'component'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'componentType', type: 'string', description: 'Component type to remove.' },
            { name: 'index', type: 'integer', description: 'Component index (alternative to type).' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComponentSkills, "componentRemove", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'component_set_property',
        description: 'Set a scalar property on a component (e.g. a Label string, a number, a color).',
        category: CocosSkillAttribute_1.SkillCategory.Component,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['component', 'property', 'set', 'configure'],
        outputs: ['success', 'uuid', 'property'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'componentType', type: 'string' },
            { name: 'index', type: 'integer' },
            { name: 'property', type: 'string', required: true, description: 'Property name on the component.' },
            { name: 'value', type: 'object', required: true, description: 'New value (scalar or object).' },
            { name: 'type', type: 'string', required: true, description: "Dump type, e.g. 'String', 'Number', 'Boolean', 'cc.Color'." },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComponentSkills, "componentSetProperty", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'component_set_reference',
        description: 'Wire an @property reference on a component to a node, component, or asset.',
        category: CocosSkillAttribute_1.SkillCategory.Component,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['component', 'reference', 'wire', 'property', 'serializefield'],
        outputs: ['success', 'uuid', 'property'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'componentType', type: 'string' },
            { name: 'index', type: 'integer' },
            { name: 'property', type: 'string', required: true, description: 'Reference property on the component.' },
            { name: 'refType', type: 'string', required: true, description: "Reference type, e.g. 'cc.Node', 'cc.Sprite', 'cc.Prefab'." },
            { name: 'targetUuid', type: 'string', required: true, description: 'uuid of the target node/component/asset.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComponentSkills, "componentSetReference", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'component_add_batch',
        description: 'Add multiple components in one call. items: JSON array of {node|uuid|path, componentType}.',
        category: CocosSkillAttribute_1.SkillCategory.Component,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['component', 'add', 'batch'],
        outputs: ['success', 'totalItems', 'successCount', 'failCount', 'results'],
        tracksWorkflow: true,
        params: [{ name: 'items', type: 'array', required: true }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComponentSkills, "componentAddBatch", null);

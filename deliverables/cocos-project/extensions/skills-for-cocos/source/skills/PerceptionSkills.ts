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
exports.PerceptionSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
/** Perception skills — inspect a node's transform, components, and properties. */
class PerceptionSkills {
    static async nodeInspect(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        const dump = await SceneBridge_1.SceneBridge.queryNode(found.uuid);
        if (!dump)
            return { error: `Node ${found.uuid} could not be inspected` };
        const comps = (dump.__comps__ || []).map((c) => ({
            type: c.type || c.__type__,
            cid: c.cid,
            enabled: c.value?.enabled?.value,
        }));
        const pos = dump.position?.value || dump._lpos?.value;
        return {
            uuid: found.uuid,
            name: dump.name?.value ?? dump.name,
            active: dump.active?.value ?? dump.active,
            transform: {
                position: pos,
                rotation: dump.rotation?.value || dump.eulerAngles?.value,
                scale: dump.scale?.value,
            },
            components: comps,
        };
    }
    static async nodeGetProperty(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        const dump = await SceneBridge_1.SceneBridge.queryNode(found.uuid);
        const value = args.property.split('.').reduce((o, k) => (o == null ? o : o[k]), dump);
        return { uuid: found.uuid, path: args.property, value: value?.value !== undefined ? value.value : value };
    }
}
exports.PerceptionSkills = PerceptionSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'node_inspect',
        description: 'Inspect a node: transform + the list of components on it and their key properties.',
        category: CocosSkillAttribute_1.SkillCategory.Perception,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['inspect', 'node', 'components', 'transform', 'perception'],
        outputs: ['uuid', 'name', 'active', 'transform', 'components'],
        requiresInput: ['node'],
        readOnly: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PerceptionSkills, "nodeInspect", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'node_get_property',
        description: 'Read a single property dump from a node by its property path.',
        category: CocosSkillAttribute_1.SkillCategory.Perception,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['inspect', 'property', 'read', 'perception'],
        outputs: ['uuid', 'path', 'value'],
        requiresInput: ['node'],
        readOnly: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'property', type: 'string', required: true, description: "Property path, e.g. 'position' or '__comps__.0.string'." },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PerceptionSkills, "nodeGetProperty", null);

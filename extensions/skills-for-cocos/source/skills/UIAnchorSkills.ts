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
exports.UIAnchorSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
/** UIAnchor skills — UITransform size/anchor and cc.Widget alignment. */
class UIAnchorSkills {
    static async uiSetSize(args) {
        const ctx = await UIAnchorSkills.uiTransform(args);
        if (ctx.error)
            return ctx.error;
        await SceneBridge_1.SceneBridge.setProperty({
            uuid: ctx.uuid,
            path: `__comps__.${ctx.index}.contentSize`,
            dump: { type: 'cc.Size', value: { width: args.width, height: args.height } },
        });
        return { success: true, uuid: ctx.uuid, size: { width: args.width, height: args.height } };
    }
    static async uiSetAnchor(args) {
        const ctx = await UIAnchorSkills.uiTransform(args);
        if (ctx.error)
            return ctx.error;
        await SceneBridge_1.SceneBridge.setProperty({
            uuid: ctx.uuid,
            path: `__comps__.${ctx.index}.anchorPoint`,
            dump: { type: 'cc.Vec2', value: { x: args.x, y: args.y } },
        });
        return { success: true, uuid: ctx.uuid, anchor: { x: args.x, y: args.y } };
    }
    static async widgetStretch(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        let idx = await UIAnchorSkills.compIndex(found.uuid, 'cc.Widget');
        if (idx < 0) {
            await SceneBridge_1.SceneBridge.createComponent(found.uuid, 'cc.Widget');
            idx = await UIAnchorSkills.compIndex(found.uuid, 'cc.Widget');
        }
        const m = args.margin ?? 0;
        const set = (prop, type, value) => SceneBridge_1.SceneBridge.setProperty({ uuid: found.uuid, path: `__comps__.${idx}.${prop}`, dump: { type, value } });
        for (const flag of ['isAlignLeft', 'isAlignRight', 'isAlignTop', 'isAlignBottom'])
            await set(flag, 'Boolean', true);
        for (const edge of ['left', 'right', 'top', 'bottom'])
            await set(edge, 'Number', m);
        return { success: true, uuid: found.uuid };
    }
    // ---- helpers ----------------------------------------------------------
    static async uiTransform(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return { error: found.error };
        const index = await UIAnchorSkills.compIndex(found.uuid, 'cc.UITransform');
        if (index < 0)
            return { error: { error: 'Node has no cc.UITransform (is it a UI node?)' } };
        return { uuid: found.uuid, index };
    }
    static async compIndex(nodeUuid, type) {
        const dump = await SceneBridge_1.SceneBridge.queryNode(nodeUuid);
        const comps = dump?.__comps__ || [];
        return comps.findIndex((c) => (c.type || c.__type__) === type);
    }
}
exports.UIAnchorSkills = UIAnchorSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'ui_set_size',
        description: 'Set a UI node’s UITransform content size (width × height).',
        category: CocosSkillAttribute_1.SkillCategory.UIAnchor,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['ui', 'size', 'uitransform', 'width', 'height'],
        outputs: ['success', 'uuid', 'size'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'width', type: 'number', required: true },
            { name: 'height', type: 'number', required: true },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UIAnchorSkills, "uiSetSize", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'ui_set_anchor',
        description: 'Set a UI node’s UITransform anchor point (0..1, 0..1).',
        category: CocosSkillAttribute_1.SkillCategory.UIAnchor,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['ui', 'anchor', 'pivot', 'uitransform'],
        outputs: ['success', 'uuid', 'anchor'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'x', type: 'number', default: 0.5 },
            { name: 'y', type: 'number', default: 0.5 },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UIAnchorSkills, "uiSetAnchor", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'widget_stretch',
        description: 'Add a cc.Widget that stretches the node to fill its parent (all margins 0).',
        category: CocosSkillAttribute_1.SkillCategory.UIAnchor,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['ui', 'widget', 'stretch', 'fill', 'anchor'],
        outputs: ['success', 'uuid'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'margin', type: 'number', default: 0 },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UIAnchorSkills, "widgetStretch", null);

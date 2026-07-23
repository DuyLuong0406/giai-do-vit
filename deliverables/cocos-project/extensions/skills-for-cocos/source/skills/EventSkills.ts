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
exports.EventSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const SkillUtil_1 = require("./SkillUtil");
const NodeFinder_1 = require("../core/NodeFinder");
/** Event skills — wire cc.Button click handlers to a component method. */
class EventSkills {
    static async eventAddClick(args) {
        const button = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (button.error)
            return button.error;
        const btnIdx = await SkillUtil_1.SkillUtil.compIndex(button.uuid, 'cc.Button');
        if (btnIdx < 0)
            return { error: 'Node has no cc.Button component' };
        const target = await NodeFinder_1.NodeFinder.findOrError(args.targetNode, undefined, args.targetNode);
        const targetUuid = target.error ? (await NodeFinder_1.NodeFinder.findOrError(undefined, args.targetNode)).uuid : target.uuid;
        if (!targetUuid)
            return { error: `Target node not found: ${args.targetNode}` };
        const handler = {
            target: { uuid: targetUuid },
            component: args.component,
            handler: args.handler,
            customEventData: args.customEventData || '',
        };
        await SceneBridge_1.SceneBridge.setProperty({
            uuid: button.uuid,
            path: `__comps__.${btnIdx}.clickEvents`,
            dump: { type: 'cc.ClickEvent', isArray: true, value: [{ type: 'cc.ClickEvent', value: handler }] },
        });
        return { success: true, uuid: button.uuid, handler: `${args.component}.${args.handler}` };
    }
}
exports.EventSkills = EventSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'event_add_click',
        description: 'Wire a cc.Button click handler to call a method on a component of a target node.',
        category: CocosSkillAttribute_1.SkillCategory.Event,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['event', 'button', 'click', 'handler', 'wire'],
        outputs: ['success', 'uuid', 'handler'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string', description: 'Button node.' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'targetNode', type: 'string', required: true, description: 'Node holding the handler component (name/path/uuid).' },
            { name: 'component', type: 'string', required: true, description: 'Component class that owns the method.' },
            { name: 'handler', type: 'string', required: true, description: 'Method name to call.' },
            { name: 'customEventData', type: 'string', default: '' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EventSkills, "eventAddClick", null);

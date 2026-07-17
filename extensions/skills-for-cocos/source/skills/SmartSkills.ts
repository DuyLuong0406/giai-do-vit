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
exports.SmartSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const WorkflowManager_1 = require("../core/WorkflowManager");
/** Smart skills — high-level composites that chain several primitive operations. */
class SmartSkills {
    static async smartCreateCanvas(args) {
        const uuid = await SceneBridge_1.SceneBridge.createNode({ name: args.name });
        WorkflowManager_1.WorkflowManager.recordCreated(uuid);
        await SceneBridge_1.SceneBridge.createComponent(uuid, 'cc.Canvas');
        return { success: true, uuid };
    }
}
exports.SmartSkills = SmartSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'smart_create_canvas',
        description: 'Create a UI Canvas node (cc.Canvas) ready to parent UI under.',
        category: CocosSkillAttribute_1.SkillCategory.Smart,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['smart', 'canvas', 'ui', 'composite', 'setup'],
        outputs: ['success', 'uuid'],
        tracksWorkflow: true,
        params: [{ name: 'name', type: 'string', default: 'Canvas' }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SmartSkills, "smartCreateCanvas", null);

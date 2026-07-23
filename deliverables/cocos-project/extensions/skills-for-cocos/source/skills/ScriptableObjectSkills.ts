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
exports.ScriptableObjectSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
/**
 * ScriptableObject skills — Cocos has no ScriptableObject. The closest analog is
 * a data asset (JSON), so these create/read JSON data assets. For typed config
 * use a @ccclass with @property and a JsonAsset, or a cc.Asset subclass.
 */
class ScriptableObjectSkills {
    static async soCreateData(args) {
        const content = JSON.stringify(args.data ?? {}, null, 2);
        const info = await SceneBridge_1.SceneBridge.assetDb('create-asset', args.url, content, { overwrite: false });
        return { success: true, url: args.url, uuid: info?.uuid };
    }
}
exports.ScriptableObjectSkills = ScriptableObjectSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'so_create_data',
        description: 'Create a JSON data asset (the Cocos analog of a ScriptableObject data container).',
        category: CocosSkillAttribute_1.SkillCategory.ScriptableObject,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['scriptableobject', 'data', 'json', 'asset', 'config'],
        outputs: ['success', 'url', 'uuid'],
        tracksWorkflow: true,
        params: [
            { name: 'url', type: 'string', required: true, description: 'Target url, e.g. db://assets/data/Level1.json.' },
            { name: 'data', type: 'object', default: {}, description: 'JSON-serialisable data.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScriptableObjectSkills, "soCreateData", null);

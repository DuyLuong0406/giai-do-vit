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
exports.BuildSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
/** Build skills — trigger a project build (e.g. web-mobile or Douyin minigame). */
class BuildSkills {
    static async buildStart(args) {
        try {
            await SceneBridge_1.SceneBridge.builder('build', { platform: args.platform, ...(args.configPath ? { configPath: args.configPath } : {}) });
            return { success: true, platform: args.platform, message: 'Build started' };
        }
        catch (e) {
            return { error: `Build failed to start: ${e.message}`, platform: args.platform };
        }
    }
}
exports.BuildSkills = BuildSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'build_start',
        description: 'Start a build for a platform (e.g. web-mobile, bytedance-mini-game for Douyin).',
        category: CocosSkillAttribute_1.SkillCategory.Build,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['build', 'export', 'platform', 'douyin', 'minigame'],
        outputs: ['success', 'platform'],
        params: [
            { name: 'platform', type: 'string', default: 'web-mobile', description: 'e.g. web-mobile, bytedance-mini-game.' },
            { name: 'configPath', type: 'string', description: 'Optional path to a build config JSON.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BuildSkills, "buildStart", null);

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
exports.ConsoleSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Logger_1 = require("../core/Logger");
/** Console skills — manage the skills log buffer shown to agents. */
class ConsoleSkills {
    static async consoleClear(_args) {
        Logger_1.Logger.clearBuffer();
        return { success: true };
    }
    static async consoleGet(args) {
        const entries = Logger_1.Logger.entries(args.limit ?? 100);
        return { count: entries.length, entries };
    }
}
exports.ConsoleSkills = ConsoleSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'console_clear',
        description: 'Clear the skills server log buffer.',
        category: CocosSkillAttribute_1.SkillCategory.Console,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['console', 'clear', 'logs'],
        outputs: ['success'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ConsoleSkills, "consoleClear", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'console_get',
        description: 'Get recent console entries from the skills log buffer.',
        category: CocosSkillAttribute_1.SkillCategory.Console,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['console', 'get', 'logs', 'read'],
        outputs: ['count', 'entries'],
        readOnly: true,
        params: [{ name: 'limit', type: 'integer', default: 100 }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ConsoleSkills, "consoleGet", null);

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
exports.DebugSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Logger_1 = require("../core/Logger");
/** Debug skills — emit and read the extension's log buffer. */
class DebugSkills {
    static async debugLog(args) {
        const level = args.level === 'warn' ? 'warn' : args.level === 'error' ? 'error' : 'log';
        Logger_1.Logger[level](args.message);
        return { success: true };
    }
    static async debugGetLogs(args) {
        const logs = Logger_1.Logger.entries(args.limit ?? 100, args.level);
        return { count: logs.length, logs };
    }
    static async debugGetErrors(args) {
        const logs = Logger_1.Logger.entries(args.limit ?? 100, 'error');
        return { count: logs.length, logs };
    }
}
exports.DebugSkills = DebugSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'debug_log',
        description: 'Write a message to the editor console (and the skills log buffer).',
        category: CocosSkillAttribute_1.SkillCategory.Debug,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['debug', 'log', 'console', 'print'],
        outputs: ['success'],
        params: [
            { name: 'message', type: 'string', required: true },
            { name: 'level', type: 'string', default: 'log', description: "'log' | 'warn' | 'error'." },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DebugSkills, "debugLog", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'debug_get_logs',
        description: 'Read recent log entries captured by the skills server, optionally filtered by level.',
        category: CocosSkillAttribute_1.SkillCategory.Debug,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['debug', 'logs', 'console', 'read'],
        outputs: ['count', 'logs'],
        readOnly: true,
        params: [
            { name: 'limit', type: 'integer', default: 100 },
            { name: 'level', type: 'string', description: "Filter: 'log' | 'warn' | 'error'." },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DebugSkills, "debugGetLogs", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'debug_get_errors',
        description: 'Read recent error log entries (subset of debug_get_logs with level=error).',
        category: CocosSkillAttribute_1.SkillCategory.Debug,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['debug', 'errors', 'logs'],
        outputs: ['count', 'logs'],
        readOnly: true,
        params: [{ name: 'limit', type: 'integer', default: 100 }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DebugSkills, "debugGetErrors", null);

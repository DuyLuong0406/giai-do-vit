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
exports.TestSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Stub_1 = require("./Stub");
/** Test skills — Cocos has no built-in editor test runner equivalent to Unity's. */
class TestSkills {
    static async testRun(_args) {
        return (0, Stub_1.notSupported)('editor test runner', 'Test TypeScript logic with an external runner (e.g. jest) against your @ccclass modules.');
    }
}
exports.TestSkills = TestSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'test_run',
        description: 'Run editor/play-mode tests (no built-in runner in Cocos).',
        category: CocosSkillAttribute_1.SkillCategory.Test,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['test', 'run', 'unit', 'qa'],
        outputs: ['error', 'feature', 'suggestion'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TestSkills, "testRun", null);

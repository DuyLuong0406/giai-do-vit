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
exports.ReflectionSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Stub_1 = require("./Stub");
/**
 * Reflection skills — arbitrary reflective invocation is intentionally disabled.
 * Cocos editor work goes through the typed scene/asset message API, not runtime
 * reflection, and exposing eval-like reflection over HTTP is a security risk.
 */
class ReflectionSkills {
    static async reflectionInvoke(_args) {
        return (0, Stub_1.notSupported)('arbitrary reflective invocation', 'Use the typed scene/component/asset skills. Reflection over HTTP is disabled for safety.');
    }
}
exports.ReflectionSkills = ReflectionSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'reflection_invoke',
        description: 'Invoke an arbitrary method by reflection (disabled — use the typed scene/asset skills).',
        category: CocosSkillAttribute_1.SkillCategory.Reflection,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['reflection', 'invoke', 'method', 'dynamic'],
        outputs: ['error', 'feature', 'suggestion'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReflectionSkills, "reflectionInvoke", null);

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
exports.ValidationSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
/** Validation skills — check skill metadata completeness across the registry. */
class ValidationSkills {
    static async validationMetadata(_args) {
        const issues = [];
        for (const { meta } of CocosSkillAttribute_1.SkillRegistry.all()) {
            if (!meta.category || meta.category === CocosSkillAttribute_1.SkillCategory.Uncategorized)
                issues.push(`[WARN] ${meta.name}: category is Uncategorized`);
            if (!meta.operation)
                issues.push(`[WARN] ${meta.name}: operation not specified`);
            if (meta.readOnly && meta.tracksWorkflow)
                issues.push(`[ERROR] ${meta.name}: readOnly conflicts with tracksWorkflow`);
            if (!meta.tags || meta.tags.length === 0)
                issues.push(`[WARN] ${meta.name}: tags is empty`);
            if (!meta.outputs || meta.outputs.length === 0)
                issues.push(`[WARN] ${meta.name}: outputs is empty`);
            const mutates = (meta.operation & (CocosSkillAttribute_1.SkillOperation.Delete | CocosSkillAttribute_1.SkillOperation.Modify)) !== 0;
            if (mutates && (!meta.requiresInput || meta.requiresInput.length === 0))
                issues.push(`[WARN] ${meta.name}: Delete/Modify but requiresInput is empty`);
        }
        return { issueCount: issues.length, issues };
    }
}
exports.ValidationSkills = ValidationSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'validation_metadata',
        description: 'Validate metadata completeness/consistency across all registered skills.',
        category: CocosSkillAttribute_1.SkillCategory.Validation,
        operation: CocosSkillAttribute_1.SkillOperation.Analyze,
        tags: ['validation', 'metadata', 'lint', 'check'],
        outputs: ['issueCount', 'issues'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ValidationSkills, "validationMetadata", null);

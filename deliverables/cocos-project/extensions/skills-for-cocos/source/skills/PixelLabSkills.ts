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
exports.PixelLabSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Stub_1 = require("./Stub");
/**
 * PixelLab skills — AI pixel-art generation via an external service. Engine-
 * agnostic, but requires a configured API key/endpoint, which this build does
 * not ship. Stubbed until credentials are wired in.
 */
class PixelLabSkills {
    static async pixellabGenerate(_args) {
        return (0, Stub_1.notSupported)('PixelLab generation', 'Configure a PixelLab API key/endpoint, then import results with the asset module.');
    }
}
exports.PixelLabSkills = PixelLabSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'pixellab_generate',
        description: 'Generate pixel art via PixelLab (requires an API key — not configured).',
        category: CocosSkillAttribute_1.SkillCategory.PixelLab,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['pixellab', 'ai', 'art', 'generate', 'sprite'],
        outputs: ['error', 'feature', 'suggestion'],
        params: [{ name: 'prompt', type: 'string', required: true }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PixelLabSkills, "pixellabGenerate", null);

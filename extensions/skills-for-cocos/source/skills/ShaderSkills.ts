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
exports.ShaderSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const DEFAULT_EFFECT = `CCEffect %{
  techniques:
  - passes:
    - vert: vs:vert
      frag: fs:frag
      properties:
        mainTexture: { value: white }
        mainColor:   { value: [1, 1, 1, 1], editor: { type: color } }
}%
`;
/** Shader skills — create and list .effect assets. */
class ShaderSkills {
    static async shaderCreate(args) {
        const info = await SceneBridge_1.SceneBridge.assetDb('create-asset', args.url, args.source || DEFAULT_EFFECT, { overwrite: false });
        return { success: true, url: args.url, uuid: info?.uuid };
    }
    static async shaderList(_args) {
        const assets = (await SceneBridge_1.SceneBridge.assetDb('query-assets', { pattern: 'db://assets/**/*.effect' })) || [];
        return { effects: assets.map((a) => ({ name: a.name, uuid: a.uuid, url: a.url })) };
    }
}
exports.ShaderSkills = ShaderSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'shader_create',
        description: 'Create a .effect (shader) asset, optionally with custom source.',
        category: CocosSkillAttribute_1.SkillCategory.Shader,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['shader', 'effect', 'create', 'glsl'],
        outputs: ['success', 'url', 'uuid'],
        tracksWorkflow: true,
        params: [
            { name: 'url', type: 'string', required: true, description: 'Target url, e.g. db://assets/effects/Glow.effect.' },
            { name: 'source', type: 'string', description: 'Effect source; a minimal template is used if omitted.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ShaderSkills, "shaderCreate", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'shader_list',
        description: 'List all .effect (shader) assets.',
        category: CocosSkillAttribute_1.SkillCategory.Shader,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['shader', 'effect', 'list'],
        outputs: ['effects'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ShaderSkills, "shaderList", null);

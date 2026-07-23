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
exports.SampleSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const CocosSkillAttribute_2 = require("../core/CocosSkillAttribute");
const Paths_1 = require("../core/Paths");
/** Sample skills — a trivial demo/health skill useful for verifying connectivity. */
class SampleSkills {
    static async sampleHello(args) {
        return {
            message: `Hello, ${args.who}! CocosSkills is running.`,
            skillCount: CocosSkillAttribute_2.SkillRegistry.count,
            editorVersion: Paths_1.Paths.editorVersion,
        };
    }
}
exports.SampleSkills = SampleSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'sample_hello',
        description: 'Return a greeting plus the loaded skill count — handy to verify the server is live.',
        category: CocosSkillAttribute_1.SkillCategory.Sample,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['sample', 'hello', 'demo', 'health'],
        outputs: ['message', 'skillCount', 'editorVersion'],
        readOnly: true,
        params: [{ name: 'who', type: 'string', default: 'world' }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SampleSkills, "sampleHello", null);

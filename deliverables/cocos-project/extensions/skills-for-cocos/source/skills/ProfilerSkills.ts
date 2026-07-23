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
exports.ProfilerSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Stub_1 = require("./Stub");
/** Profiler skills — Cocos exposes runtime profiling in the editor UI, not via this API. */
class ProfilerSkills {
    static async profilerFrameStats(_args) {
        return (0, Stub_1.notSupported)('profiler frame stats', 'Use the in-editor Profiler / Preview stats overlay. For scene complexity use optimization_scene_stats.');
    }
}
exports.ProfilerSkills = ProfilerSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'profiler_frame_stats',
        description: 'Frame timing/draw-call stats (not exposed to the skills API in Cocos).',
        category: CocosSkillAttribute_1.SkillCategory.Profiler,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['profiler', 'performance', 'stats', 'frame'],
        outputs: ['error', 'feature', 'suggestion'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfilerSkills, "profilerFrameStats", null);

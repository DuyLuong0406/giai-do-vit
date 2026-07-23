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
exports.UIFlowSkills = exports.TimelineSkills = exports.ProBuilderSkills = exports.CinemachineSkills = exports.NavMeshSkills = exports.UIToolkitSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Stub_1 = require("./Stub");
// Unity concepts with no Cocos Creator equivalent. Each keeps the surface
// parallel with UnitySkills but returns a clear not_supported_in_cocos error.
/** UIToolkit (Unity UI Toolkit / UXML) — Cocos uses the cc UI system instead. */
class UIToolkitSkills {
    static async uitoolkitCreate(_args) {
        return (0, Stub_1.notSupported)('UI Toolkit / UXML', 'Build runtime UI with the cc UI system — see the `ui` and `ui-anchor` modules.');
    }
}
exports.UIToolkitSkills = UIToolkitSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'uitoolkit_create',
        description: 'Create a UI Toolkit (UXML) element — no Cocos equivalent; use the cc UI system.',
        category: CocosSkillAttribute_1.SkillCategory.UIToolkit,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['uitoolkit', 'uxml', 'uss', 'editor-ui'],
        outputs: ['error', 'feature', 'suggestion'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UIToolkitSkills, "uitoolkitCreate", null);
/** NavMesh — Cocos 3.8 has no built-in navmesh/navigation system. */
class NavMeshSkills {
    static async navmeshBake(_args) {
        return (0, Stub_1.notSupported)('navmesh baking', 'Use a third-party pathfinding library or author waypoints in a @ccclass component.');
    }
}
exports.NavMeshSkills = NavMeshSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'navmesh_bake',
        description: 'Bake a navigation mesh — Cocos 3.8 has no built-in navmesh.',
        category: CocosSkillAttribute_1.SkillCategory.NavMesh,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['navmesh', 'navigation', 'pathfinding', 'agent'],
        outputs: ['error', 'feature', 'suggestion'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NavMeshSkills, "navmeshBake", null);
/** Cinemachine — no Cocos equivalent; write a follow-camera @ccclass instead. */
class CinemachineSkills {
    static async cinemachineAddVcam(_args) {
        return (0, Stub_1.notSupported)('Cinemachine virtual cameras', 'Add a cc.Camera (camera module) and a small follow @ccclass component.');
    }
}
exports.CinemachineSkills = CinemachineSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'cinemachine_add_vcam',
        description: 'Add a virtual camera — no Cocos equivalent; script a follow camera instead.',
        category: CocosSkillAttribute_1.SkillCategory.Cinemachine,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['cinemachine', 'vcam', 'camera', 'follow'],
        outputs: ['error', 'feature', 'suggestion'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CinemachineSkills, "cinemachineAddVcam", null);
/** ProBuilder — no in-editor mesh modelling in Cocos; import meshes instead. */
class ProBuilderSkills {
    static async probuilderCreateShape(_args) {
        return (0, Stub_1.notSupported)('ProBuilder mesh modelling', 'Model in a DCC tool and import via the asset module, then use the model module.');
    }
}
exports.ProBuilderSkills = ProBuilderSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'probuilder_create_shape',
        description: 'Build an editable mesh primitive — no Cocos equivalent; import a model.',
        category: CocosSkillAttribute_1.SkillCategory.ProBuilder,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['probuilder', 'mesh', 'modelling', 'geometry'],
        outputs: ['error', 'feature', 'suggestion'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProBuilderSkills, "probuilderCreateShape", null);
/** Timeline — Cocos has no Timeline; use cc.Animation / animation-graph. */
class TimelineSkills {
    static async timelineCreate(_args) {
        return (0, Stub_1.notSupported)('Timeline sequences', 'Use cc.AnimationClip + cc.Animation (animation-clip / animator modules) for sequenced motion.');
    }
}
exports.TimelineSkills = TimelineSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'timeline_create',
        description: 'Create a Timeline sequence — no Cocos equivalent; use Animation clips.',
        category: CocosSkillAttribute_1.SkillCategory.Timeline,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['timeline', 'sequence', 'cutscene', 'track'],
        outputs: ['error', 'feature', 'suggestion'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TimelineSkills, "timelineCreate", null);
/** UIFlow — Unity-specific UI-flow tooling; not modelled in Cocos. */
class UIFlowSkills {
    static async uiflowMap(_args) {
        return (0, Stub_1.notSupported)('UI flow mapping', 'Use scene_context + prefab_list to enumerate screens and their links.');
    }
}
exports.UIFlowSkills = UIFlowSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'uiflow_map',
        description: 'Produce a UI flow map — not modelled in Cocos; inspect scenes/prefabs instead.',
        category: CocosSkillAttribute_1.SkillCategory.UIFlow,
        operation: CocosSkillAttribute_1.SkillOperation.Analyze,
        tags: ['uiflow', 'flow', 'navigation', 'screens'],
        outputs: ['error', 'feature', 'suggestion'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UIFlowSkills, "uiflowMap", null);

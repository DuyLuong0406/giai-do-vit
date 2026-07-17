// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
// Skill metadata model + @CocosSkill decorator + global registry.
// Mirrors Unity's UnitySkillAttribute.cs / [UnitySkill] + reflection discovery,
// adapted to TypeScript: skills are static methods on a class, decorated with
// @CocosSkill, and self-register into SkillRegistry when their module is imported.
Object.defineProperty(exports, "__esModule", { value: true });
exports.SkillRegistry = exports.SkillOperation = exports.SkillCategory = void 0;
exports.CocosSkill = CocosSkill;
exports.formatOperation = formatOperation;
/** Module category. Each value maps to a *Skills.ts file. */
var SkillCategory;
(function (SkillCategory) {
    SkillCategory["Uncategorized"] = "Uncategorized";
    SkillCategory["Node"] = "Node";
    SkillCategory["Component"] = "Component";
    SkillCategory["Scene"] = "Scene";
    SkillCategory["Material"] = "Material";
    SkillCategory["UI"] = "UI";
    SkillCategory["UIToolkit"] = "UIToolkit";
    SkillCategory["Asset"] = "Asset";
    SkillCategory["Editor"] = "Editor";
    SkillCategory["Script"] = "Script";
    SkillCategory["Audio"] = "Audio";
    SkillCategory["Texture"] = "Texture";
    SkillCategory["Model"] = "Model";
    SkillCategory["Timeline"] = "Timeline";
    SkillCategory["Physics"] = "Physics";
    SkillCategory["Camera"] = "Camera";
    SkillCategory["Light"] = "Light";
    SkillCategory["Shader"] = "Shader";
    SkillCategory["Terrain"] = "Terrain";
    SkillCategory["NavMesh"] = "NavMesh";
    SkillCategory["Prefab"] = "Prefab";
    SkillCategory["Animator"] = "Animator";
    SkillCategory["Package"] = "Package";
    SkillCategory["Workflow"] = "Workflow";
    SkillCategory["Perception"] = "Perception";
    SkillCategory["Smart"] = "Smart";
    SkillCategory["Validation"] = "Validation";
    SkillCategory["Optimization"] = "Optimization";
    SkillCategory["Cleaner"] = "Cleaner";
    SkillCategory["Profiler"] = "Profiler";
    SkillCategory["Debug"] = "Debug";
    SkillCategory["Console"] = "Console";
    SkillCategory["Event"] = "Event";
    SkillCategory["Test"] = "Test";
    SkillCategory["ScriptableObject"] = "ScriptableObject";
    SkillCategory["ProBuilder"] = "ProBuilder";
    SkillCategory["XR"] = "XR";
    SkillCategory["Cinemachine"] = "Cinemachine";
    SkillCategory["Project"] = "Project";
    SkillCategory["AssetImport"] = "AssetImport";
    SkillCategory["Sample"] = "Sample";
    SkillCategory["Screenshot"] = "Screenshot";
    SkillCategory["Reflection"] = "Reflection";
    SkillCategory["VisualPick"] = "VisualPick";
    SkillCategory["Particle"] = "Particle";
    SkillCategory["Tilemap"] = "Tilemap";
    SkillCategory["Build"] = "Build";
    SkillCategory["AnimationClip"] = "AnimationClip";
    SkillCategory["Physics2D"] = "Physics2D";
    SkillCategory["UIAnchor"] = "UIAnchor";
    SkillCategory["PixelLab"] = "PixelLab";
    SkillCategory["UIFlow"] = "UIFlow";
    SkillCategory["ImageGen"] = "ImageGen";
})(SkillCategory || (exports.SkillCategory = SkillCategory = {}));
/** CRUD + Execute + Analyze operation types. Bit-flags allow combinations. */
var SkillOperation;
(function (SkillOperation) {
    SkillOperation[SkillOperation["Query"] = 1] = "Query";
    SkillOperation[SkillOperation["Create"] = 2] = "Create";
    SkillOperation[SkillOperation["Modify"] = 4] = "Modify";
    SkillOperation[SkillOperation["Delete"] = 8] = "Delete";
    SkillOperation[SkillOperation["Execute"] = 16] = "Execute";
    SkillOperation[SkillOperation["Analyze"] = 32] = "Analyze";
})(SkillOperation || (exports.SkillOperation = SkillOperation = {}));
/** Global, import-time skill registry populated by the @CocosSkill decorator. */
class SkillRegistry {
    static register(meta, fn) {
        if (!meta?.name)
            throw new Error('CocosSkill requires a name');
        SkillRegistry.skills.set(meta.name, { meta, fn });
    }
    static get(name) {
        return SkillRegistry.skills.get(name);
    }
    static has(name) {
        return SkillRegistry.skills.has(name);
    }
    static all() {
        return Array.from(SkillRegistry.skills.values());
    }
    static names() {
        return Array.from(SkillRegistry.skills.keys());
    }
    static get count() {
        return SkillRegistry.skills.size;
    }
}
exports.SkillRegistry = SkillRegistry;
SkillRegistry.skills = new Map();
/**
 * Method decorator. Apply to a `static async` method whose single argument is
 * the parsed JSON body. Registers the method into SkillRegistry at import time.
 */
function CocosSkill(meta) {
    return function (_target, _propertyKey, descriptor) {
        const fn = descriptor.value;
        SkillRegistry.register(meta, fn);
    };
}
/** Format an operation flag-set into its constituent string names. */
function formatOperation(op) {
    if (!op)
        return [];
    const out = [];
    for (const key of Object.keys(SkillOperation)) {
        const val = SkillOperation[key];
        if (typeof val === 'number' && val !== 0 && (op & val) === val)
            out.push(key);
    }
    return out;
}

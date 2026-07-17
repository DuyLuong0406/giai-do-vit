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
exports.SceneSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
/** Scene skills — inspect the current scene, save, open, and close scenes. */
class SceneSkills {
    static async sceneContext(_args) {
        const scene = await SceneBridge_1.SceneBridge.queryCurrentScene().catch(() => null);
        if (!scene)
            return { error: 'No scene is open' };
        const flat = await NodeFinder_1.NodeFinder.flatTree();
        let selection = [];
        try {
            selection = Editor.Selection.getSelected('node') || [];
        }
        catch {
            /* selection unavailable */
        }
        return {
            scene: scene.uuid || scene.name || 'current',
            nodeCount: flat.length,
            selection,
            hierarchy: flat.map((n) => ({ name: n.name, uuid: n.uuid, path: n.path, active: n.active })),
        };
    }
    static async sceneSave(_args) {
        await SceneBridge_1.SceneBridge.saveScene();
        return { success: true, message: 'Scene saved' };
    }
    static async sceneReload(_args) {
        await SceneBridge_1.SceneBridge.saveScene().catch(() => { });
        // soft-reload re-deserializes the current scene in place → editor view repaints (no uuid needed).
        try {
            await SceneBridge_1.SceneBridge.softReload();
        }
        catch {
            const cur = await SceneBridge_1.SceneBridge.queryCurrentScene().catch(() => null);
            const uuid = cur && (cur.uuid || cur._uuid);
            if (uuid)
                await SceneBridge_1.SceneBridge.scene('open-scene', uuid);
        }
        return { success: true, scene: null, message: 'Scene saved + reloaded (editor view repainted)' };
    }
    static async sceneOpen(args) {
        let uuid = args.uuid;
        if (!uuid && args.url)
            uuid = await SceneBridge_1.SceneBridge.assetDb('query-uuid', args.url);
        if (!uuid)
            return { error: 'Provide a scene uuid or url' };
        await SceneBridge_1.SceneBridge.scene('open-scene', uuid);
        return { success: true, scene: uuid };
    }
    static async sceneClose(_args) {
        await SceneBridge_1.SceneBridge.scene('close-scene');
        return { success: true };
    }
    static async sceneList(_args) {
        const assets = (await SceneBridge_1.SceneBridge.assetDb('query-assets', { pattern: 'db://assets/**/*.scene' })) || [];
        return { scenes: assets.map((a) => ({ name: a.name, uuid: a.uuid, url: a.url })) };
    }
}
exports.SceneSkills = SceneSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'scene_context',
        description: 'Get the current scene context: hierarchy, node count, and selection. The one-stop scene query.',
        category: CocosSkillAttribute_1.SkillCategory.Scene,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['scene', 'context', 'hierarchy', 'selection', 'summary'],
        outputs: ['scene', 'nodeCount', 'selection', 'hierarchy'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SceneSkills, "sceneContext", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'scene_save',
        description: 'Save the current scene to its asset file.',
        category: CocosSkillAttribute_1.SkillCategory.Scene,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['scene', 'save', 'persist'],
        outputs: ['success'],
        tracksWorkflow: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SceneSkills, "sceneSave", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'scene_reload',
        description: 'Save and reload the current scene so the editor Scene view repaints. Call this after building/attaching UI via the API — the editor view does NOT auto-refresh on REST mutations, so this avoids manually switching scenes back and forth.',
        category: CocosSkillAttribute_1.SkillCategory.Scene,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['scene', 'reload', 'refresh', 'repaint', 'view'],
        outputs: ['success', 'scene'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SceneSkills, "sceneReload", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'scene_open',
        description: 'Open a scene by its asset uuid or db:// url.',
        category: CocosSkillAttribute_1.SkillCategory.Scene,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['scene', 'open', 'load'],
        outputs: ['success', 'scene'],
        requiresInput: ['scene'],
        params: [
            { name: 'uuid', type: 'string', description: 'Scene asset uuid.' },
            { name: 'url', type: 'string', description: 'Scene asset url, e.g. db://assets/Main.scene.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SceneSkills, "sceneOpen", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'scene_close',
        description: 'Close the current scene (optionally without prompting to save).',
        category: CocosSkillAttribute_1.SkillCategory.Scene,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['scene', 'close'],
        outputs: ['success'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SceneSkills, "sceneClose", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'scene_list',
        description: 'List all scene assets in the project.',
        category: CocosSkillAttribute_1.SkillCategory.Scene,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['scene', 'list', 'assets'],
        outputs: ['scenes'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SceneSkills, "sceneList", null);

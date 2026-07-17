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
exports.EditorSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
const Paths_1 = require("../core/Paths");
const AsyncMode_1 = require("../core/AsyncMode");
/** Editor skills — editor-level state, selection, undo/redo, and save-all. */
class EditorSkills {
    static async editorAsyncMode(args) {
        if (args.enabled !== undefined)
            AsyncMode_1.AsyncMode.isEnabled = !!args.enabled;
        return { success: true, asyncMode: AsyncMode_1.AsyncMode.isEnabled };
    }
    static async editorGetContext(_args) {
        const scene = await SceneBridge_1.SceneBridge.queryCurrentScene().catch(() => null);
        let selection = [];
        try {
            selection = Editor.Selection.getSelected('node') || [];
        }
        catch {
            /* unavailable */
        }
        return {
            project: { name: Paths_1.Paths.projectName, path: Paths_1.Paths.projectPath },
            editorVersion: Paths_1.Paths.editorVersion,
            scene: scene ? scene.uuid || scene.name : null,
            selection,
        };
    }
    static async editorSelect(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        Editor.Selection.select('node', found.uuid);
        return { success: true, uuid: found.uuid };
    }
    static async editorUndo(_args) {
        await SceneBridge_1.SceneBridge.scene('undo');
        return { success: true };
    }
    static async editorRedo(_args) {
        await SceneBridge_1.SceneBridge.scene('redo');
        return { success: true };
    }
    static async editorSaveAll(_args) {
        await SceneBridge_1.SceneBridge.saveScene().catch(() => undefined);
        return { success: true };
    }
}
exports.EditorSkills = EditorSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'editor_async_mode',
        description: 'Get or set async job mode. When enabled, every skill call is queued as a pollable /jobs entry instead of blocking the server — use it for long work like image generation. Pass enabled to change; omit to just read.',
        category: CocosSkillAttribute_1.SkillCategory.Editor,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['editor', 'async', 'job', 'queue', 'mode'],
        outputs: ['success', 'asyncMode'],
        params: [{ name: 'enabled', type: 'boolean', description: 'Turn async/job mode on or off. Omit to just read current state.' }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EditorSkills, "editorAsyncMode", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'editor_get_context',
        description: 'Get editor state: project info, current scene, and current selection. The one-stop editor query.',
        category: CocosSkillAttribute_1.SkillCategory.Editor,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['editor', 'context', 'state', 'selection', 'project'],
        outputs: ['project', 'editorVersion', 'scene', 'selection'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EditorSkills, "editorGetContext", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'editor_select',
        description: 'Select a node in the editor by name, uuid, or path.',
        category: CocosSkillAttribute_1.SkillCategory.Editor,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['editor', 'select', 'selection'],
        outputs: ['success', 'uuid'],
        requiresInput: ['node'],
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EditorSkills, "editorSelect", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'editor_undo',
        description: 'Undo the last scene operation.',
        category: CocosSkillAttribute_1.SkillCategory.Editor,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['editor', 'undo', 'history'],
        outputs: ['success'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EditorSkills, "editorUndo", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'editor_redo',
        description: 'Redo the last undone scene operation.',
        category: CocosSkillAttribute_1.SkillCategory.Editor,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['editor', 'redo', 'history'],
        outputs: ['success'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EditorSkills, "editorRedo", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'editor_save_all',
        description: 'Save the current scene and flush pending asset changes.',
        category: CocosSkillAttribute_1.SkillCategory.Editor,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['editor', 'save', 'persist', 'all'],
        outputs: ['success'],
        tracksWorkflow: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EditorSkills, "editorSaveAll", null);

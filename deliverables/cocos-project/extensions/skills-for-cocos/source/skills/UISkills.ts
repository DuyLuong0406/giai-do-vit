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
exports.UISkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
const WorkflowManager_1 = require("../core/WorkflowManager");
/** UI skills — composite helpers that create Sprite/Label/Button UI nodes. */
class UISkills {
    static async uiCreateLabel(args) {
        const uuid = await UISkills.makeNode(args.parent, args.name, 'cc.Label');
        if (uuid.error)
            return uuid;
        const componentIndex = await UISkills.compIndex(uuid, 'cc.Label');
        if (componentIndex < 0)
            return { error: 'Created node has no cc.Label component' };
        await SceneBridge_1.SceneBridge.setProperty({ uuid: uuid, path: `__comps__.${componentIndex}.string`, dump: { type: 'String', value: args.text } });
        if (args.fontSize) {
            await SceneBridge_1.SceneBridge.setProperty({ uuid: uuid, path: `__comps__.${componentIndex}.fontSize`, dump: { type: 'Number', value: args.fontSize } });
        }
        return { success: true, uuid, text: args.text };
    }
    static async uiCreateSprite(args) {
        const uuid = await UISkills.makeNode(args.parent, args.name, 'cc.Sprite');
        if (uuid.error)
            return uuid;
        const configured = await UISkills.configureSprite(uuid, args);
        if (configured?.error)
            return configured;
        return { success: true, uuid };
    }
    static async uiCreateButton(args) {
        const uuid = await UISkills.makeNode(args.parent, args.name, 'cc.Sprite');
        if (uuid.error)
            return uuid;
        await SceneBridge_1.SceneBridge.createComponent(uuid, 'cc.Button');
        const configured = await UISkills.configureSprite(uuid, args);
        if (configured?.error)
            return configured;
        const labelUuid = await UISkills.makeNode(uuid, 'Label', 'cc.Label');
        if (labelUuid.error)
            return labelUuid;
        const labelIndex = await UISkills.compIndex(labelUuid, 'cc.Label');
        if (labelIndex < 0)
            return { error: 'Created button label has no cc.Label component' };
        await SceneBridge_1.SceneBridge.setProperty({ uuid: labelUuid, path: `__comps__.${labelIndex}.string`, dump: { type: 'String', value: args.text } });
        return { success: true, uuid, labelUuid };
    }
    static async configureSprite(uuid, args) {
        const componentIndex = await UISkills.compIndex(uuid, 'cc.Sprite');
        if (componentIndex < 0)
            return { error: 'Created node has no cc.Sprite component' };
        const set = (property, type, value) => SceneBridge_1.SceneBridge.setProperty({
            uuid,
            path: `__comps__.${componentIndex}.${property}`,
            dump: { type, value },
        });
        if (args.spriteFrameUuid)
            await set('_spriteFrame', 'cc.SpriteFrame', { uuid: args.spriteFrameUuid });
        const spriteTypes = { simple: 0, sliced: 1, tiled: 2, filled: 3 };
        const sizeModes = { custom: 0, trimmed: 1, raw: 2 };
        if (args.spriteType) {
            const spriteType = spriteTypes[String(args.spriteType).toLowerCase()];
            if (spriteType === undefined)
                return { error: `Unsupported spriteType: ${args.spriteType}` };
            await set('_type', 'Number', spriteType);
        }
        const requestedSizeMode = args.sizeMode || (args.spriteType && String(args.spriteType).toLowerCase() !== 'simple' ? 'custom' : undefined);
        if (requestedSizeMode) {
            const sizeMode = sizeModes[String(requestedSizeMode).toLowerCase()];
            if (sizeMode === undefined)
                return { error: `Unsupported sizeMode: ${requestedSizeMode}` };
            await set('_sizeMode', 'Number', sizeMode);
        }
        return { success: true };
    }
    static async uiSetLabelText(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        if (found.error)
            return found.error;
        const idx = await UISkills.compIndex(found.uuid, 'cc.Label');
        if (idx < 0)
            return { error: 'Node has no cc.Label component' };
        await SceneBridge_1.SceneBridge.setProperty({ uuid: found.uuid, path: `__comps__.${idx}.string`, dump: { type: 'String', value: args.text } });
        return { success: true, uuid: found.uuid, text: args.text };
    }
    static async uiWaveBanner(args) {
        // GUI Pro Dark SpriteFrame sub-assets (db://assets/assets/gui/...). Stable @f9941 sprite-frame ids.
        const SF_SLIDER = 'b04007b9-5460-49a4-bdf3-33da4b243658@f9941'; // Slider_01_White_Bg (9-slice rounded rect)
        const SF_FILL = '34653595-514e-4256-8e65-998bbfa50582@f9941'; // Slider_01_White_Fill_HighLight
        const SF_CIRCLE = 'd3fd3202-4cab-4840-accd-b4ded5ff4b79@f9941'; // Slider_Circle_01_Fill
        const SF_SKULL = '40ecc205-b9c3-408b-be8f-b8ae6e4925b8@f9941'; // skull_1
        const wave = args.wave ?? 11;
        const time = args.time ?? '00:00';
        const kills = args.kills ?? 0;
        const maxKills = args.maxKills ?? 50;
        const fillRange = maxKills > 0 ? Math.max(0, Math.min(1, kills / maxKills)) : 0;
        // Root container.
        const root = await UISkills.makeNode(args.parent ?? 'Canvas', args.name ?? 'WaveBanner', 'cc.UITransform');
        if (root.error)
            return root;
        const rootUuid = root;
        await SceneBridge_1.SceneBridge.setProperty({ uuid: rootUuid, path: 'position', dump: { type: 'cc.Vec3', value: { x: args.x ?? -248, y: args.y ?? 548, z: 0 } } });
        await UISkills.setSize(rootUuid, 200, 200);
        // WAVE / timer card (border behind body; dark strip holds the WAVE label).
        await UISkills.addSprite(rootUuid, 'CardBorder', 0, 8, SF_SLIDER, { r: 70, g: 46, b: 26 }, 156, 98, 1);
        const card = await UISkills.addSprite(rootUuid, 'Card', 0, 8, SF_SLIDER, { r: 112, g: 82, b: 54 }, 150, 92, 1);
        const strip = await UISkills.addSprite(card, 'WaveStrip', 0, 30, SF_SLIDER, { r: 56, g: 36, b: 20 }, 138, 30, 1);
        const waveText = await UISkills.addLabel(strip, 'WaveText', 0, 0, `WAVE ${wave}`, 22, { r: 255, g: 244, b: 222 }, { r: 30, g: 18, b: 10 }, 2);
        const timerText = await UISkills.addLabel(card, 'TimerText', 0, -16, String(time), 42, { r: 255, g: 255, b: 255 }, { r: 34, g: 20, b: 10 }, 3);
        // Kill-count bar (outline behind track; FILLED fill shows progress).
        await UISkills.addSprite(rootUuid, 'BarOutline', 0, -74, SF_SLIDER, { r: 70, g: 104, b: 30 }, 186, 44, 1);
        const track = await UISkills.addSprite(rootUuid, 'BarTrack', 0, -74, SF_SLIDER, { r: 123, g: 178, b: 58 }, 178, 38, 1);
        const fill = await UISkills.addSprite(track, 'BarFill', 0, 0, SF_FILL, { r: 176, g: 220, b: 120 }, 170, 30, 3, fillRange);
        // Skull badge overlapping the bar's left end.
        await UISkills.addSprite(rootUuid, 'SkullRing', -90, -74, SF_CIRCLE, { r: 22, g: 14, b: 7 }, 58, 58, 0);
        const badge = await UISkills.addSprite(rootUuid, 'SkullBadge', -90, -74, SF_CIRCLE, { r: 44, g: 28, b: 16 }, 50, 50, 0);
        await UISkills.addSprite(badge, 'Skull', 0, 0, SF_SKULL, { r: 255, g: 255, b: 255 }, 30, 30, 0);
        const killText = await UISkills.addLabel(rootUuid, 'KillText', 16, -74, `${kills} / ${maxKills}`, 26, { r: 255, g: 255, b: 255 }, { r: 26, g: 38, b: 12 }, 3);
        return { success: true, uuid: rootUuid, waveText, timerText, killText, fill };
    }
    // ---- helpers ----------------------------------------------------------
    static async makeNode(parent, name, componentType) {
        let parentUuid;
        if (parent) {
            // parent may be a name, a path, or a raw uuid (e.g. a node we just created).
            const byName = await NodeFinder_1.NodeFinder.findOrError(parent);
            const byPath = byName.error ? await NodeFinder_1.NodeFinder.findOrError(undefined, undefined, parent) : byName;
            const byUuid = byPath.error ? await NodeFinder_1.NodeFinder.findOrError(undefined, parent) : byPath;
            if (byUuid.error)
                return { error: `Parent not found: ${parent}` };
            parentUuid = byUuid.uuid;
        }
        const uuid = await SceneBridge_1.SceneBridge.createNode({ parent: parentUuid, name });
        WorkflowManager_1.WorkflowManager.recordCreated(uuid);
        await SceneBridge_1.SceneBridge.createComponent(uuid, componentType);
        return uuid;
    }
    static async compIndex(nodeUuid, type) {
        const dump = await SceneBridge_1.SceneBridge.queryNode(nodeUuid);
        const comps = dump?.__comps__ || [];
        return comps.findIndex((c) => (c.type || c.__type__) === type);
    }
    /** Resolve the indices of a node's main component and its UITransform, adding a UITransform if missing. */
    static async compAndUi(uuid, type) {
        let dump = await SceneBridge_1.SceneBridge.queryNode(uuid);
        let comps = dump?.__comps__ || [];
        const comp = comps.findIndex((c) => (c.type || c.__type__) === type);
        let ui = comps.findIndex((c) => (c.type || c.__type__) === 'cc.UITransform');
        if (ui < 0) {
            await SceneBridge_1.SceneBridge.createComponent(uuid, 'cc.UITransform');
            dump = await SceneBridge_1.SceneBridge.queryNode(uuid);
            comps = dump?.__comps__ || [];
            ui = comps.findIndex((c) => (c.type || c.__type__) === 'cc.UITransform');
        }
        return { comp, ui };
    }
    /** Set a node's UITransform content size (adds UITransform if missing). */
    static async setSize(uuid, width, height) {
        const { ui } = await UISkills.compAndUi(uuid, 'cc.UITransform');
        await SceneBridge_1.SceneBridge.setProperty({ uuid, path: `__comps__.${ui}.contentSize`, dump: { type: 'cc.Size', value: { width, height } } });
    }
    /** Create a Sprite child: position, frame, type/sizeMode, color, size; FILLED (type 3) also gets fill props. */
    static async addSprite(parentUuid, name, x, y, sf, color, w, h, spriteType, fillRange) {
        const r = await UISkills.makeNode(parentUuid, name, 'cc.Sprite');
        if (r.error)
            throw new Error(r.error.error || `create sprite '${name}' failed`);
        const uuid = r;
        await SceneBridge_1.SceneBridge.setProperty({ uuid, path: 'position', dump: { type: 'cc.Vec3', value: { x, y, z: 0 } } });
        const { comp, ui } = await UISkills.compAndUi(uuid, 'cc.Sprite');
        const set = (prop, type, value) => SceneBridge_1.SceneBridge.setProperty({ uuid, path: `__comps__.${comp}.${prop}`, dump: { type, value } });
        await set('_spriteFrame', 'cc.SpriteFrame', { uuid: sf });
        await set('_type', 'Number', spriteType);
        await set('_sizeMode', 'Number', 0);
        await set('_color', 'cc.Color', { r: color.r, g: color.g, b: color.b, a: 255 });
        if (spriteType === 3) {
            await set('_fillType', 'Number', 0);
            await set('_fillStart', 'Number', 0);
            await set('_fillRange', 'Number', fillRange ?? 0);
        }
        await SceneBridge_1.SceneBridge.setProperty({ uuid, path: `__comps__.${ui}.contentSize`, dump: { type: 'cc.Size', value: { width: w, height: h } } });
        return uuid;
    }
    /** Create a Label child: position, text, font, alignment, bold, color, outline. */
    static async addLabel(parentUuid, name, x, y, text, fontSize, color, outline, outlineWidth) {
        const r = await UISkills.makeNode(parentUuid, name, 'cc.Label');
        if (r.error)
            throw new Error(r.error.error || `create label '${name}' failed`);
        const uuid = r;
        await SceneBridge_1.SceneBridge.setProperty({ uuid, path: 'position', dump: { type: 'cc.Vec3', value: { x, y, z: 0 } } });
        const { comp } = await UISkills.compAndUi(uuid, 'cc.Label');
        const set = (prop, type, value) => SceneBridge_1.SceneBridge.setProperty({ uuid, path: `__comps__.${comp}.${prop}`, dump: { type, value } });
        await set('string', 'String', text);
        await set('_fontSize', 'Number', fontSize);
        await set('_lineHeight', 'Number', fontSize);
        await set('_horizontalAlign', 'Number', 1);
        await set('_verticalAlign', 'Number', 1);
        await set('_isBold', 'Boolean', true);
        await set('_color', 'cc.Color', { r: color.r, g: color.g, b: color.b, a: 255 });
        await set('_enableOutline', 'Boolean', true);
        await set('_outlineColor', 'cc.Color', { r: outline.r, g: outline.g, b: outline.b, a: 255 });
        await set('_outlineWidth', 'Number', outlineWidth);
        return uuid;
    }
}
exports.UISkills = UISkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'ui_create_label',
        description: 'Create a node with a cc.Label and set its text.',
        category: CocosSkillAttribute_1.SkillCategory.UI,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['ui', 'label', 'text', 'create'],
        outputs: ['success', 'uuid', 'text'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string', default: 'Label' },
            { name: 'parent', type: 'string', description: 'Parent node (usually a Canvas).' },
            { name: 'text', type: 'string', default: 'Label' },
            { name: 'fontSize', type: 'integer', default: 40 },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UISkills, "uiCreateLabel", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'ui_create_sprite',
        description: 'Create a node with a cc.Sprite, optionally assigning a SpriteFrame asset.',
        category: CocosSkillAttribute_1.SkillCategory.UI,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['ui', 'sprite', 'image', 'create'],
        outputs: ['success', 'uuid'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string', default: 'Sprite' },
            { name: 'parent', type: 'string' },
            { name: 'spriteFrameUuid', type: 'string', description: 'SpriteFrame asset uuid (e.g. <tex-uuid>@6c48a).' },
            { name: 'spriteType', type: 'string', description: 'simple, sliced, tiled, or filled.' },
            { name: 'sizeMode', type: 'string', description: 'custom, trimmed, or raw. Defaults to custom for non-simple sprites.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UISkills, "uiCreateSprite", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'ui_create_button',
        description: 'Create a node with a cc.Sprite (background) + cc.Button + a child Label.',
        category: CocosSkillAttribute_1.SkillCategory.UI,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['ui', 'button', 'create', 'interactive'],
        outputs: ['success', 'uuid', 'labelUuid'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string', default: 'Button' },
            { name: 'parent', type: 'string' },
            { name: 'text', type: 'string', default: 'Button' },
            { name: 'spriteFrameUuid', type: 'string', description: 'Optional button background SpriteFrame uuid.' },
            { name: 'spriteType', type: 'string', description: 'simple, sliced, tiled, or filled.' },
            { name: 'sizeMode', type: 'string', description: 'custom, trimmed, or raw. Defaults to custom for non-simple sprites.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UISkills, "uiCreateButton", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'ui_set_label_text',
        description: 'Set the text of an existing cc.Label.',
        category: CocosSkillAttribute_1.SkillCategory.UI,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['ui', 'label', 'text', 'set'],
        outputs: ['success', 'uuid', 'text'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'text', type: 'string', required: true },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UISkills, "uiSetLabelText", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'ui_wave_banner',
        description: 'Build a tower-defense wave HUD: a WAVE/timer card plus a green kill-count bar with a skull badge, themed with the GUI Pro Dark sprites.',
        category: CocosSkillAttribute_1.SkillCategory.UI,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['ui', 'hud', 'wave', 'banner', 'timer', 'tower-defense'],
        outputs: ['success', 'uuid', 'waveText', 'timerText', 'killText', 'fill'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string', default: 'WaveBanner', description: 'Root node name.' },
            { name: 'parent', type: 'string', default: 'Canvas', description: 'Parent node name/path/uuid.' },
            { name: 'x', type: 'number', default: -248, description: 'Root X position (design space).' },
            { name: 'y', type: 'number', default: 548, description: 'Root Y position (design space).' },
            { name: 'wave', type: 'integer', default: 11, description: 'Wave number shown in the strip.' },
            { name: 'time', type: 'string', default: '00:00', description: 'Timer text.' },
            { name: 'kills', type: 'integer', default: 0, description: 'Current kill count.' },
            { name: 'maxKills', type: 'integer', default: 50, description: 'Target kill count (bar denominator).' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UISkills, "uiWaveBanner", null);

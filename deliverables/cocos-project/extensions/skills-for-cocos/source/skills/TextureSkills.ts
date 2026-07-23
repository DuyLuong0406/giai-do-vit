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
exports.TextureSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
/**
 * Texture skills — configure texture/sprite-frame importer settings, including
 * 9-slice borders (mandatory for any scalable UI art per the project rules).
 * Settings live in the asset's importer meta (asset-db query/save-asset-meta).
 */
class TextureSkills {
    static async textureSetType(args) {
        const ref = await TextureSkills.resolve(args);
        if (ref.error)
            return ref.error;
        const meta = await SceneBridge_1.SceneBridge.assetDb('query-asset-meta', ref.uuid);
        if (!meta)
            return { error: `Could not read meta for ${ref.uuid}` };
        meta.userData = meta.userData || {};
        meta.userData.type = args.type;
        await SceneBridge_1.SceneBridge.assetDb('save-asset-meta', ref.uuid, JSON.stringify(meta));
        return { success: true, uuid: ref.uuid, type: args.type };
    }
    static async textureSetSlice(args) {
        for (const name of ['top', 'bottom', 'left', 'right']) {
            if (!Number.isInteger(args[name]) || args[name] < 0)
                return { error: `${name} must be a non-negative integer` };
        }
        const ref = await TextureSkills.resolve(args);
        if (ref.error)
            return ref.error;
        const meta = await SceneBridge_1.SceneBridge.assetDb('query-asset-meta', ref.uuid);
        if (!meta)
            return { error: `Could not read meta for ${ref.uuid}` };
        // Borders live on the spriteFrame sub-meta under subMetas.<id>.userData.
        const sub = meta.subMetas && Object.values(meta.subMetas)[0];
        const target = sub ? (sub.userData = sub.userData || {}) : (meta.userData = meta.userData || {});
        const borders = { borderTop: args.top, borderBottom: args.bottom, borderLeft: args.left, borderRight: args.right };
        Object.assign(target, borders);
        await SceneBridge_1.SceneBridge.assetDb('save-asset-meta', ref.uuid, JSON.stringify(meta));
        return { success: true, uuid: ref.uuid, borders };
    }
    static async textureSetPivot(args) {
        if (![args.x, args.y].every((value) => Number.isFinite(value) && value >= 0 && value <= 1))
            return { error: 'Pivot x and y must be finite values from 0 to 1' };
        const ref = await TextureSkills.resolve(args);
        if (ref.error)
            return ref.error;
        const meta = await SceneBridge_1.SceneBridge.assetDb('query-asset-meta', ref.uuid);
        if (!meta)
            return { error: `Could not read meta for ${ref.uuid}` };
        const sub = meta.subMetas && Object.values(meta.subMetas).find((value) => value?.importer === 'sprite-frame');
        if (!sub)
            return { error: `SpriteFrame sub-meta not found for ${ref.uuid}` };
        sub.userData = sub.userData || {};
        sub.userData.pivotX = args.x;
        sub.userData.pivotY = args.y;
        await SceneBridge_1.SceneBridge.assetDb('save-asset-meta', ref.uuid, JSON.stringify(meta));
        return { success: true, uuid: ref.uuid, pivot: { x: args.x, y: args.y } };
    }
    static async resolve(args) {
        let uuid = args.uuid;
        if (!uuid && args.url)
            uuid = await SceneBridge_1.SceneBridge.assetDb('query-uuid', args.url);
        if (!uuid)
            return { error: { error: 'Provide a texture uuid or url' } };
        return { uuid };
    }
}
exports.TextureSkills = TextureSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'texture_set_type',
        description: 'Set a texture asset import type (e.g. sprite-frame, texture, normal map).',
        category: CocosSkillAttribute_1.SkillCategory.Texture,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['texture', 'import', 'type', 'spriteframe'],
        outputs: ['success', 'uuid', 'type'],
        requiresInput: ['texture'],
        tracksWorkflow: true,
        params: [
            { name: 'uuid', type: 'string', description: 'Texture asset uuid.' },
            { name: 'url', type: 'string', description: 'Texture asset url.' },
            { name: 'type', type: 'string', required: true, description: "e.g. 'sprite-frame', 'texture'." },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TextureSkills, "textureSetType", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'texture_set_slice',
        description: 'Set 9-slice borders on a SpriteFrame (top/bottom/left/right) for crisp scalable UI.',
        category: CocosSkillAttribute_1.SkillCategory.Texture,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['texture', '9-slice', 'sliced', 'border', 'spriteframe'],
        outputs: ['success', 'uuid', 'borders'],
        requiresInput: ['texture'],
        tracksWorkflow: true,
        params: [
            { name: 'uuid', type: 'string' },
            { name: 'url', type: 'string' },
            { name: 'top', type: 'integer', default: 0 },
            { name: 'bottom', type: 'integer', default: 0 },
            { name: 'left', type: 'integer', default: 0 },
            { name: 'right', type: 'integer', default: 0 },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TextureSkills, "textureSetSlice", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'texture_set_pivot',
        description: 'Set normalized pivot coordinates on a SpriteFrame sub-meta.',
        category: CocosSkillAttribute_1.SkillCategory.Texture,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['texture', 'spriteframe', 'pivot', 'animation'],
        outputs: ['success', 'uuid', 'pivot'],
        requiresInput: ['texture'],
        tracksWorkflow: true,
        params: [
            { name: 'uuid', type: 'string' },
            { name: 'url', type: 'string' },
            { name: 'x', type: 'number', required: true, description: 'Normalized horizontal pivot from 0 to 1.' },
            { name: 'y', type: 'number', required: true, description: 'Normalized vertical pivot from 0 to 1.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TextureSkills, "textureSetPivot", null);

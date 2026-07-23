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
exports.AssetImportSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
/** AssetImport skills — read and write an asset's importer meta userData. */
class AssetImportSkills {
    static async importerGetMeta(args) {
        const uuid = await AssetImportSkills.resolve(args);
        if (!uuid)
            return { error: 'Provide an asset uuid or url' };
        const meta = await SceneBridge_1.SceneBridge.assetDb('query-asset-meta', uuid);
        return { uuid, meta };
    }
    static async importerSetUserData(args) {
        const uuid = await AssetImportSkills.resolve(args);
        if (!uuid)
            return { error: 'Provide an asset uuid or url' };
        const meta = await SceneBridge_1.SceneBridge.assetDb('query-asset-meta', uuid);
        if (!meta)
            return { error: `Could not read meta for ${uuid}` };
        meta.userData = meta.userData || {};
        meta.userData[args.key] = args.value;
        await SceneBridge_1.SceneBridge.assetDb('save-asset-meta', uuid, JSON.stringify(meta));
        return { success: true, uuid, key: args.key };
    }
    static async resolve(args) {
        let uuid = args.uuid;
        if (!uuid && args.url)
            uuid = await SceneBridge_1.SceneBridge.assetDb('query-uuid', args.url);
        return uuid || null;
    }
}
exports.AssetImportSkills = AssetImportSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'importer_get_meta',
        description: 'Read an asset’s importer meta (userData + subMetas).',
        category: CocosSkillAttribute_1.SkillCategory.AssetImport,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['importer', 'meta', 'import', 'read'],
        outputs: ['uuid', 'meta'],
        requiresInput: ['asset'],
        readOnly: true,
        params: [
            { name: 'uuid', type: 'string' },
            { name: 'url', type: 'string' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetImportSkills, "importerGetMeta", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'importer_set_user_data',
        description: 'Set one importer userData field on an asset meta (e.g. an import option).',
        category: CocosSkillAttribute_1.SkillCategory.AssetImport,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['importer', 'meta', 'import', 'set'],
        outputs: ['success', 'uuid', 'key'],
        requiresInput: ['asset'],
        tracksWorkflow: true,
        params: [
            { name: 'uuid', type: 'string' },
            { name: 'url', type: 'string' },
            { name: 'key', type: 'string', required: true },
            { name: 'value', type: 'object', required: true },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetImportSkills, "importerSetUserData", null);

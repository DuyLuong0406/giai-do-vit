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
exports.AssetSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const BatchExecutor_1 = require("../core/BatchExecutor");
/** Asset skills — create, query, move, and delete project assets via the asset DB. */
class AssetSkills {
    static async assetCreate(args) {
        const info = await SceneBridge_1.SceneBridge.assetDb('create-asset', args.url, args.content ?? '', { overwrite: !!args.overwrite });
        return { success: true, url: args.url, uuid: info?.uuid };
    }
    static async assetQuery(args) {
        const assets = (await SceneBridge_1.SceneBridge.assetDb('query-assets', { pattern: args.pattern })) || [];
        return { assets: assets.map((a) => ({ name: a.name, uuid: a.uuid, url: a.url, type: a.type })) };
    }
    static async assetInfo(args) {
        const ref = args.uuid || args.url;
        if (!ref)
            return { error: 'Provide an asset url or uuid' };
        const info = await SceneBridge_1.SceneBridge.assetDb('query-asset-info', ref);
        if (!info)
            return { error: `Asset not found: ${ref}` };
        return { name: info.name, uuid: info.uuid, url: info.url, type: info.type };
    }
    static async assetMove(args) {
        await SceneBridge_1.SceneBridge.assetDb('move-asset', args.source, args.target);
        return { success: true, source: args.source, target: args.target };
    }
    static async assetDelete(args) {
        await SceneBridge_1.SceneBridge.assetDb('delete-asset', args.url);
        return { success: true, url: args.url };
    }
    static async assetReimport(args) {
        const ref = args.uuid || args.url;
        if (!ref)
            return { error: 'Provide an asset url or uuid' };
        await SceneBridge_1.SceneBridge.assetDb('reimport-asset', ref);
        return { success: true, asset: ref };
    }
    static async assetRefresh(args) {
        const url = args.url || 'db://assets';
        await SceneBridge_1.SceneBridge.assetDb('refresh-asset', url);
        return { success: true, url };
    }
    static async assetCreateBatch(args) {
        return BatchExecutor_1.BatchExecutor.execute(args.items, async (item) => {
            const info = await SceneBridge_1.SceneBridge.assetDb('create-asset', item.url, item.content ?? '', { overwrite: !!item.overwrite });
            return { success: true, url: item.url, uuid: info?.uuid };
        }, (item) => item?.url);
    }
}
exports.AssetSkills = AssetSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'asset_create',
        description: 'Create a text/JSON asset at a db:// url with the given content.',
        category: CocosSkillAttribute_1.SkillCategory.Asset,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['asset', 'create', 'file', 'write'],
        outputs: ['success', 'url', 'uuid'],
        tracksWorkflow: true,
        params: [
            { name: 'url', type: 'string', required: true, description: 'Target url, e.g. db://assets/data/config.json.' },
            { name: 'content', type: 'string', default: '', description: 'File content.' },
            { name: 'overwrite', type: 'boolean', default: false },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetSkills, "assetCreate", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'asset_query',
        description: 'Query assets by a glob pattern (e.g. db://assets/**/*.prefab).',
        category: CocosSkillAttribute_1.SkillCategory.Asset,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['asset', 'query', 'list', 'search'],
        outputs: ['assets'],
        readOnly: true,
        params: [{ name: 'pattern', type: 'string', default: 'db://assets/**/*' }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetSkills, "assetQuery", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'asset_info',
        description: 'Get info about a single asset by url or uuid.',
        category: CocosSkillAttribute_1.SkillCategory.Asset,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['asset', 'info', 'meta'],
        outputs: ['name', 'uuid', 'url', 'type'],
        requiresInput: ['asset'],
        readOnly: true,
        params: [
            { name: 'url', type: 'string' },
            { name: 'uuid', type: 'string' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetSkills, "assetInfo", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'asset_move',
        description: 'Move or rename an asset from one db:// url to another.',
        category: CocosSkillAttribute_1.SkillCategory.Asset,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['asset', 'move', 'rename'],
        outputs: ['success', 'source', 'target'],
        requiresInput: ['asset'],
        tracksWorkflow: true,
        params: [
            { name: 'source', type: 'string', required: true },
            { name: 'target', type: 'string', required: true },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetSkills, "assetMove", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'asset_delete',
        description: 'Delete an asset by db:// url.',
        category: CocosSkillAttribute_1.SkillCategory.Asset,
        operation: CocosSkillAttribute_1.SkillOperation.Delete,
        tags: ['asset', 'delete', 'remove'],
        outputs: ['success', 'url'],
        requiresInput: ['asset'],
        tracksWorkflow: true,
        params: [{ name: 'url', type: 'string', required: true }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetSkills, "assetDelete", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'asset_reimport',
        description: 'Reimport an asset by url or uuid (re-run its importer).',
        category: CocosSkillAttribute_1.SkillCategory.Asset,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['asset', 'reimport', 'refresh'],
        outputs: ['success', 'asset'],
        requiresInput: ['asset'],
        params: [
            { name: 'url', type: 'string' },
            { name: 'uuid', type: 'string' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetSkills, "assetReimport", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'asset_refresh',
        description: 'Refresh a db:// folder (or asset) so files added/changed on disk outside the editor get imported. Use after writing files into Assets externally — avoids a manual right-click Refresh.',
        category: CocosSkillAttribute_1.SkillCategory.Asset,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['asset', 'refresh', 'import', 'scan', 'reimport'],
        outputs: ['success', 'url'],
        params: [{ name: 'url', type: 'string', default: 'db://assets', description: 'Folder/asset url to refresh.' }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetSkills, "assetRefresh", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'asset_create_batch',
        description: 'Create multiple assets in one call. items: JSON array of {url, content?, overwrite?}.',
        category: CocosSkillAttribute_1.SkillCategory.Asset,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['asset', 'create', 'batch'],
        outputs: ['success', 'totalItems', 'successCount', 'failCount', 'results'],
        tracksWorkflow: true,
        params: [{ name: 'items', type: 'array', required: true }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AssetSkills, "assetCreateBatch", null);

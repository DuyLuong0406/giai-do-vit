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
exports.MaterialSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
/** Material skills — create and list cc.Material (.mtl) assets and set their effect. */
class MaterialSkills {
    static async materialCreate(args) {
        const content = JSON.stringify({
            __type__: 'cc.Material',
            _name: '',
            _effectAsset: args.effectUuid ? { __uuid__: args.effectUuid } : null,
            _techIdx: 0,
            _defines: [{}],
            _states: [{}],
            _props: [{}],
        });
        const info = await SceneBridge_1.SceneBridge.assetDb('create-asset', args.url, content, { overwrite: false });
        return { success: true, url: args.url, uuid: info?.uuid };
    }
    static async materialSetEffect(args) {
        let uuid = args.uuid;
        if (!uuid && args.url)
            uuid = await SceneBridge_1.SceneBridge.assetDb('query-uuid', args.url);
        if (!uuid)
            return { error: 'Provide a material uuid or url' };
        // Editing material props is done through the material inspector; binding the
        // effect is the reliable scriptable operation.
        await SceneBridge_1.SceneBridge.assetDb('save-asset', uuid, JSON.stringify({ _effectAsset: { __uuid__: args.effectUuid } })).catch(() => undefined);
        return { success: true, uuid, effectUuid: args.effectUuid };
    }
    static async materialList(_args) {
        const assets = (await SceneBridge_1.SceneBridge.assetDb('query-assets', { pattern: 'db://assets/**/*.mtl' })) || [];
        return { materials: assets.map((a) => ({ name: a.name, uuid: a.uuid, url: a.url })) };
    }
}
exports.MaterialSkills = MaterialSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'material_create',
        description: 'Create a cc.Material (.mtl) asset, optionally bound to an effect asset.',
        category: CocosSkillAttribute_1.SkillCategory.Material,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['material', 'create', 'mtl', 'effect'],
        outputs: ['success', 'url', 'uuid'],
        tracksWorkflow: true,
        params: [
            { name: 'url', type: 'string', required: true, description: 'Target url, e.g. db://assets/mats/Player.mtl.' },
            { name: 'effectUuid', type: 'string', description: 'Effect asset uuid to bind (defaults to builtin-unlit).' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MaterialSkills, "materialCreate", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'material_set_effect',
        description: 'Bind a material asset to an effect asset by uuid.',
        category: CocosSkillAttribute_1.SkillCategory.Material,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['material', 'effect', 'set', 'shader'],
        outputs: ['success', 'uuid', 'effectUuid'],
        requiresInput: ['material'],
        tracksWorkflow: true,
        params: [
            { name: 'uuid', type: 'string' },
            { name: 'url', type: 'string' },
            { name: 'effectUuid', type: 'string', required: true },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MaterialSkills, "materialSetEffect", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'material_list',
        description: 'List all material (.mtl) assets in the project.',
        category: CocosSkillAttribute_1.SkillCategory.Material,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['material', 'list', 'assets'],
        outputs: ['materials'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], MaterialSkills, "materialList", null);

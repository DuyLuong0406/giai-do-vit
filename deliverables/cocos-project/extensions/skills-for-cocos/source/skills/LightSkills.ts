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
exports.LightSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SkillUtil_1 = require("./SkillUtil");
const LIGHT_COMPONENTS = {
    Directional: 'cc.DirectionalLight',
    Sphere: 'cc.SphereLight',
    Point: 'cc.SphereLight',
    Spot: 'cc.SpotLight',
};
/** Light skills — add Directional/Sphere/Spot lights to nodes. */
class LightSkills {
    static async lightAdd(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const compType = LIGHT_COMPONENTS[args.lightType];
        if (!compType)
            return { error: `Unknown light type: ${args.lightType}` };
        const idx = await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, compType);
        if (typeof args.intensity === 'number') {
            await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_illuminance', 'Number', args.intensity).catch(() => undefined);
        }
        return { success: true, uuid: node.uuid, lightType: args.lightType };
    }
}
exports.LightSkills = LightSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'light_add',
        description: 'Add a light component to a node (Directional, Sphere/Point, or Spot).',
        category: CocosSkillAttribute_1.SkillCategory.Light,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['light', 'directional', 'spot', 'point', 'lighting'],
        outputs: ['success', 'uuid', 'lightType'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'lightType', type: 'string', default: 'Directional', description: 'Directional | Sphere | Point | Spot.' },
            { name: 'intensity', type: 'number', description: 'Optional luminance/illuminance.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LightSkills, "lightAdd", null);

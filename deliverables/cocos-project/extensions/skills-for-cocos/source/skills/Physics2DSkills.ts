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
exports.Physics2DSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SkillUtil_1 = require("./SkillUtil");
/** Physics2D skills — add 2D rigid bodies and colliders to nodes. */
class Physics2DSkills {
    static async physics2dAddRigidbody(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const idx = await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, 'cc.RigidBody2D');
        const typeEnum = { Static: 0, Kinematic: 1, Dynamic: 2, Animated: 3 };
        await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_type', 'Enum', typeEnum[args.bodyType] ?? 2);
        return { success: true, uuid: node.uuid, bodyType: args.bodyType };
    }
    static async physics2dAddCollider(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const map = {
            Box: 'cc.BoxCollider2D',
            Circle: 'cc.CircleCollider2D',
            Polygon: 'cc.PolygonCollider2D',
        };
        const compType = map[args.colliderType];
        if (!compType)
            return { error: `Unknown collider type: ${args.colliderType}` };
        await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, compType);
        return { success: true, uuid: node.uuid, colliderType: args.colliderType };
    }
}
exports.Physics2DSkills = Physics2DSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'physics2d_add_rigidbody',
        description: 'Add a cc.RigidBody2D to a node and set its body type.',
        category: CocosSkillAttribute_1.SkillCategory.Physics2D,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['rigidbody2d', 'physics', '2d', 'body'],
        outputs: ['success', 'uuid', 'bodyType'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'bodyType', type: 'string', default: 'Dynamic', description: 'Dynamic | Static | Kinematic | Animated.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], Physics2DSkills, "physics2dAddRigidbody", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'physics2d_add_collider',
        description: 'Add a 2D collider (Box/Circle/Polygon) to a node.',
        category: CocosSkillAttribute_1.SkillCategory.Physics2D,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['collider2d', 'physics', '2d', 'box', 'circle'],
        outputs: ['success', 'uuid', 'colliderType'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'colliderType', type: 'string', default: 'Box', description: 'Box | Circle | Polygon.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], Physics2DSkills, "physics2dAddCollider", null);

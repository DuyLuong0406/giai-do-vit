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
exports.PhysicsSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SkillUtil_1 = require("./SkillUtil");
/** Physics skills — add 3D rigid bodies and colliders to nodes. */
class PhysicsSkills {
    static async physicsAddRigidbody(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const idx = await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, 'cc.RigidBody');
        const typeEnum = { Static: 0, Kinematic: 1, Dynamic: 2 };
        await SkillUtil_1.SkillUtil.setProp(node.uuid, idx, '_type', 'Enum', typeEnum[args.bodyType] ?? 2);
        return { success: true, uuid: node.uuid, bodyType: args.bodyType };
    }
    static async physicsAddCollider(args) {
        const node = await SkillUtil_1.SkillUtil.resolveNode(args);
        if (node.error)
            return node.error;
        const map = {
            Box: 'cc.BoxCollider',
            Sphere: 'cc.SphereCollider',
            Capsule: 'cc.CapsuleCollider',
            Mesh: 'cc.MeshCollider',
        };
        const compType = map[args.colliderType];
        if (!compType)
            return { error: `Unknown collider type: ${args.colliderType}` };
        await SkillUtil_1.SkillUtil.ensureComponent(node.uuid, compType);
        return { success: true, uuid: node.uuid, colliderType: args.colliderType };
    }
}
exports.PhysicsSkills = PhysicsSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'physics_add_rigidbody',
        description: 'Add a cc.RigidBody (3D) to a node and set its type.',
        category: CocosSkillAttribute_1.SkillCategory.Physics,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['rigidbody', 'physics', '3d', 'body'],
        outputs: ['success', 'uuid', 'bodyType'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'bodyType', type: 'string', default: 'Dynamic', description: 'Dynamic | Static | Kinematic.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PhysicsSkills, "physicsAddRigidbody", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'physics_add_collider',
        description: 'Add a 3D collider (Box/Sphere/Capsule/Mesh) to a node.',
        category: CocosSkillAttribute_1.SkillCategory.Physics,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['collider', 'physics', '3d', 'box', 'sphere'],
        outputs: ['success', 'uuid', 'colliderType'],
        requiresInput: ['node'],
        tracksWorkflow: true,
        params: [
            { name: 'name', type: 'string' },
            { name: 'uuid', type: 'string' },
            { name: 'path', type: 'string' },
            { name: 'colliderType', type: 'string', default: 'Box', description: 'Box | Sphere | Capsule | Mesh.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PhysicsSkills, "physicsAddCollider", null);

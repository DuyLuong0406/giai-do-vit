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
exports.XRSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Stub_1 = require("./Stub");
/** XR skills — require the optional Cocos XR package; not available in a 2D project. */
class XRSkills {
    static async xrAddSession(_args) {
        return (0, Stub_1.notSupported)('XR session', 'Install the Cocos XR package and add XR components in the editor; the default 2D template has no XR runtime.');
    }
}
exports.XRSkills = XRSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'xr_add_session',
        description: 'Add an XR session/origin rig (requires the Cocos XR package).',
        category: CocosSkillAttribute_1.SkillCategory.XR,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['xr', 'vr', 'ar', 'session'],
        outputs: ['error', 'feature', 'suggestion'],
        params: [{ name: 'name', type: 'string' }, { name: 'uuid', type: 'string' }, { name: 'path', type: 'string' }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], XRSkills, "xrAddSession", null);

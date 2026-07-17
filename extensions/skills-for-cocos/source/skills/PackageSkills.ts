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
exports.PackageSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Stub_1 = require("./Stub");
/** Package skills — managing editor extensions / engine modules is done in the UI. */
class PackageSkills {
    static async packageList(_args) {
        return (0, Stub_1.notSupported)('package listing', 'Manage extensions via Extension Manager and engine modules via Project Settings → Feature Cropping.');
    }
}
exports.PackageSkills = PackageSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'package_list',
        description: 'List installed packages/extensions (managed via the editor, not this API).',
        category: CocosSkillAttribute_1.SkillCategory.Package,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['package', 'extension', 'module', 'list'],
        outputs: ['error', 'feature', 'suggestion'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PackageSkills, "packageList", null);

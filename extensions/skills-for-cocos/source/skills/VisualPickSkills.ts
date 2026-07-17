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
exports.VisualPickSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
/** VisualPick skills — read the editor's current node selection. */
class VisualPickSkills {
    static async visualpickSelection(_args) {
        let uuids = [];
        try {
            uuids = Editor.Selection.getSelected('node') || [];
        }
        catch {
            uuids = [];
        }
        return { count: uuids.length, uuids };
    }
}
exports.VisualPickSkills = VisualPickSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'visualpick_selection',
        description: 'Get the uuids of the nodes currently selected in the editor.',
        category: CocosSkillAttribute_1.SkillCategory.VisualPick,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['pick', 'selection', 'selected', 'visual'],
        outputs: ['count', 'uuids'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VisualPickSkills, "visualpickSelection", null);

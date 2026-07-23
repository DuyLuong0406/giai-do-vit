// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectSkills = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const Paths_1 = require("../core/Paths");
const SceneBridge_1 = require("../core/SceneBridge");
/** Project skills — read project info/settings and scaffold the shared Base framework. */
class ProjectSkills {
    static async projectInfo(_args) {
        return { name: Paths_1.Paths.projectName, path: Paths_1.Paths.projectPath, editorVersion: Paths_1.Paths.editorVersion };
    }
    static async projectQuerySetting(args) {
        let value = null;
        try {
            value = await Editor.Message.request('project', 'query-config', args.category, args.key);
        }
        catch {
            value = null;
        }
        return { category: args.category, key: args.key, value };
    }
    static async projectInstallBase(args) {
        const src = Paths_1.Paths.baseTemplateDir;
        if (!fs.existsSync(src))
            return { error: `Base template not found at ${src}` };
        const targetDir = args.targetDir || 'Base';
        const dest = path.join(Paths_1.Paths.projectPath, 'assets', targetDir);
        if (fs.existsSync(dest) && args.force !== true) {
            return { error: `assets/${targetDir} already exists — pass force=true to overwrite.` };
        }
        const fileCount = ProjectSkills.copyDir(src, dest);
        try {
            await SceneBridge_1.SceneBridge.assetDb('refresh-asset', `db://assets/${targetDir}`);
        }
        catch {
            /* editor reimports on focus */
        }
        return {
            success: true,
            targetDir: `assets/${targetDir}`,
            fileCount,
            message: `Installed Base (${fileCount} files) to assets/${targetDir}. Verify the Spine module compiles on this editor version.`,
        };
    }
    static copyDir(src, dst) {
        fs.mkdirSync(dst, { recursive: true });
        let count = 0;
        for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
            const from = path.join(src, entry.name);
            const to = path.join(dst, entry.name);
            if (entry.isDirectory()) {
                count += ProjectSkills.copyDir(from, to);
            }
            else {
                fs.copyFileSync(from, to);
                count++;
            }
        }
        return count;
    }
}
exports.ProjectSkills = ProjectSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'project_info',
        description: 'Get project name, path, and editor version.',
        category: CocosSkillAttribute_1.SkillCategory.Project,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['project', 'info', 'settings'],
        outputs: ['name', 'path', 'editorVersion'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectSkills, "projectInfo", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'project_query_setting',
        description: 'Query a project setting by category and key (via the editor profile API).',
        category: CocosSkillAttribute_1.SkillCategory.Project,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['project', 'setting', 'config', 'query'],
        outputs: ['category', 'key', 'value'],
        readOnly: true,
        params: [
            { name: 'category', type: 'string', required: true, description: "e.g. 'project', 'engine'." },
            { name: 'key', type: 'string', required: true },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectSkills, "projectQuerySetting", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'project_install_base',
        description: 'Copy the bundled shared Base framework (Utils, Popup, Sound, Event, Tweens, common UI components) into assets/<targetDir> so the project codes against the team standard.',
        category: CocosSkillAttribute_1.SkillCategory.Project,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['base', 'framework', 'install', 'template', 'scaffold'],
        outputs: ['success', 'targetDir', 'fileCount'],
        params: [
            { name: 'targetDir', type: 'string', default: 'Base', description: 'Folder name under assets/.' },
            { name: 'force', type: 'boolean', default: false, description: 'Overwrite if the target already exists.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectSkills, "projectInstallBase", null);

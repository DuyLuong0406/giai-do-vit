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
exports.ScriptSkills = void 0;
const fs = __importStar(require("fs"));
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
/** Script skills — generate, list, and read @ccclass TypeScript components. */
class ScriptSkills {
    static async scriptCreate(args) {
        const className = args.className;
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(className)) {
            return { error: `Invalid class name: ${className}` };
        }
        const url = args.url || `db://assets/scripts/${className}.ts`;
        const code = ScriptSkills.buildTemplate(className, args.baseClass || 'Component', args.properties || []);
        const info = await SceneBridge_1.SceneBridge.assetDb('create-asset', url, code, { overwrite: false });
        return { success: true, url, className, uuid: info?.uuid };
    }
    static async scriptList(_args) {
        const assets = (await SceneBridge_1.SceneBridge.assetDb('query-assets', { pattern: 'db://assets/**/*.ts' })) || [];
        return { scripts: assets.map((a) => ({ name: a.name, uuid: a.uuid, url: a.url })) };
    }
    static async scriptRead(args) {
        const ref = args.uuid || args.url;
        if (!ref)
            return { error: 'Provide a script url or uuid' };
        const info = await SceneBridge_1.SceneBridge.assetDb('query-asset-info', ref);
        if (!info?.file)
            return { error: `Script not found: ${ref}` };
        try {
            return { url: info.url, content: fs.readFileSync(info.file, 'utf8') };
        }
        catch (e) {
            return { error: `Failed to read script: ${e.message}` };
        }
    }
    /** Build a clean @ccclass template — no empty lifecycle stubs, @property fields wired in editor. */
    static buildTemplate(className, baseClass, props) {
        // cc types (capitalised) are imported and use @property(Type); primitives use a bare @property.
        const ccTypes = new Set([baseClass]);
        for (const p of props)
            if (!(p.type.toLowerCase() in ScriptSkills.PrimitiveDefaults))
                ccTypes.add(p.type);
        const importLine = `import { _decorator, ${Array.from(ccTypes).join(', ')} } from 'cc';`;
        const fields = props.map((p) => ScriptSkills.field(p)).join('\n\n');
        return [
            importLine,
            'const { ccclass, property } = _decorator;',
            '',
            `@ccclass('${className}')`,
            `export class ${className} extends ${baseClass} {`,
            fields,
            '}',
            '',
        ]
            .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
            .join('\n');
    }
    static field(p) {
        const prim = p.type.toLowerCase();
        if (prim in ScriptSkills.PrimitiveDefaults) {
            return `    @property\n    private ${p.name}: ${prim} = ${ScriptSkills.PrimitiveDefaults[prim]};`;
        }
        return `    @property(${p.type})\n    private ${p.name}: ${p.type} | null = null;`;
    }
}
exports.ScriptSkills = ScriptSkills;
ScriptSkills.PrimitiveDefaults = {
    number: '0',
    string: "''",
    boolean: 'false',
};
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'script_create',
        description: 'Create a @ccclass TypeScript Component. properties: JSON array of {name, type} → @property fields.',
        category: CocosSkillAttribute_1.SkillCategory.Script,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['script', 'create', 'component', 'ccclass', 'typescript'],
        outputs: ['success', 'url', 'className'],
        tracksWorkflow: true,
        params: [
            { name: 'className', type: 'string', required: true, description: 'Component class name (PascalCase).' },
            { name: 'url', type: 'string', description: 'Target url; defaults to db://assets/scripts/<ClassName>.ts.' },
            { name: 'baseClass', type: 'string', default: 'Component', description: "Base class, e.g. 'Component'." },
            { name: 'properties', type: 'array', description: 'JSON array of {name, type} for @property fields.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScriptSkills, "scriptCreate", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'script_list',
        description: 'List all TypeScript scripts in the project.',
        category: CocosSkillAttribute_1.SkillCategory.Script,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['script', 'list', 'typescript'],
        outputs: ['scripts'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScriptSkills, "scriptList", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'script_read',
        description: 'Read the source of a script asset by url or uuid.',
        category: CocosSkillAttribute_1.SkillCategory.Script,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['script', 'read', 'source'],
        outputs: ['url', 'content'],
        requiresInput: ['script'],
        readOnly: true,
        params: [
            { name: 'url', type: 'string' },
            { name: 'uuid', type: 'string' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScriptSkills, "scriptRead", null);

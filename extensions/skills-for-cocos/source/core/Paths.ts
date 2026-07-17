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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Paths = void 0;
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
/** Filesystem locations used across the extension. */
class Paths {
    static get version() {
        return '1.3.0';
    }
    /** Cocos Creator editor version, or 'unknown' outside the editor. */
    static get editorVersion() {
        try {
            return Editor.App.version || 'unknown';
        }
        catch {
            return 'unknown';
        }
    }
    static get projectPath() {
        try {
            return Editor.Project.path || process.cwd();
        }
        catch {
            return process.cwd();
        }
    }
    static get projectName() {
        try {
            return Editor.Project.name || path.basename(Paths.projectPath);
        }
        catch {
            return path.basename(Paths.projectPath);
        }
    }
    /** Per-project scratch dir for job persistence (mirrors Unity's Library/UnitySkills). */
    static get tempDir() {
        const dir = path.join(Paths.projectPath, 'temp', 'cocos-skills');
        Paths.ensureDir(dir);
        return dir;
    }
    static get jobsFile() {
        return path.join(Paths.tempDir, 'jobs.json');
    }
    /** Global multi-instance registry, analog of ~/.unity_skills/registry.json. */
    static get globalConfigDir() {
        const dir = path.join(os.homedir(), '.cocos_skills');
        Paths.ensureDir(dir);
        return dir;
    }
    static get registryFile() {
        return path.join(Paths.globalConfigDir, 'registry.json');
    }
    /** Where agent-facing docs get installed for Claude Code to read. */
    static get installedDocsDir() {
        return path.join(os.homedir(), '.claude', 'skills', 'cocos-skills');
    }
    /** Source docs folder shipped with the extension (cocos-skills~). */
    static get sourceDocsDir() {
        return path.join(__dirname, '..', '..', 'cocos-skills~');
    }
    /** Bundled reusable Base framework template (cocos-skills~/templates/base). */
    static get baseTemplateDir() {
        return path.join(Paths.sourceDocsDir, 'templates', 'base');
    }
    static ensureDir(dir) {
        try {
            if (!fs.existsSync(dir))
                fs.mkdirSync(dir, { recursive: true });
        }
        catch {
            /* best-effort */
        }
    }
}
exports.Paths = Paths;

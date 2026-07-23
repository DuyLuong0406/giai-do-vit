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
exports.SkillInstaller = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const Paths_1 = require("./Paths");
const Logger_1 = require("./Logger");
/**
 * Copies the agent-facing docs (cocos-skills~) into
 * ~/.claude/skills/cocos-skills/ so Claude Code can read the catalog + the
 * Python client. Mirrors Unity's SkillInstaller.
 */
class SkillInstaller {
    static install(force) {
        const src = Paths_1.Paths.sourceDocsDir;
        const dst = Paths_1.Paths.installedDocsDir;
        if (!fs.existsSync(src)) {
            Logger_1.Logger.warn(`Source docs not found at ${src}`);
            return;
        }
        try {
            if (force && fs.existsSync(dst))
                fs.rmSync(dst, { recursive: true, force: true });
            SkillInstaller.copyDir(src, dst);
            Logger_1.Logger.log(`Installed agent docs → ${dst}`);
        }
        catch (e) {
            Logger_1.Logger.warn(`Failed to install docs: ${e.message}`);
        }
    }
    static copyDir(src, dst) {
        Paths_1.Paths.ensureDir(dst);
        for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
            const s = path.join(src, entry.name);
            const d = path.join(dst, entry.name);
            if (entry.isDirectory())
                SkillInstaller.copyDir(s, d);
            else
                fs.copyFileSync(s, d);
        }
    }
}
exports.SkillInstaller = SkillInstaller;

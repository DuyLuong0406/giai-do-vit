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
exports.Config = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const Paths_1 = require("./Paths");
const DEFAULTS = {
    skillMode: 'semi-auto',
    asyncEnabled: false,
    preferredPort: 0,
    requestTimeoutMinutes: 15,
    imageGenEndpoint: 'https://aawp-litellm-testing.vnggames.net',
    imageGenModel: 'gpt-image-2',
};
/** Persisted editor preferences â€” analog of Unity's EditorPrefs, stored per project. */
class Config {
    static get filePath() {
        return path.join(Paths_1.Paths.tempDir, 'config.json');
    }
    static get imageGenSecretFile() {
        return path.join(Paths_1.Paths.tempDir, 'imagegen-api-key');
    }
    static load() {
        if (Config.cache)
            return Config.cache;
        let data = {};
        try {
            if (fs.existsSync(Config.filePath)) {
                data = JSON.parse(fs.readFileSync(Config.filePath, 'utf8')) || {};
            }
        }
        catch {
            data = {};
        }
        // Version 1.0 stored the image API key in config.json. Move it once into a
        // dedicated owner-only file and deliberately omit it from the new config.
        const legacyKey = typeof data.imageGenApiKey === 'string' ? data.imageGenApiKey.trim() : '';
        if (legacyKey && !fs.existsSync(Config.imageGenSecretFile)) {
            Config.writePrivateFile(Config.imageGenSecretFile, legacyKey);
        }
        Config.cache = {
            skillMode: typeof data.skillMode === 'string' ? data.skillMode : DEFAULTS.skillMode,
            asyncEnabled: typeof data.asyncEnabled === 'boolean' ? data.asyncEnabled : DEFAULTS.asyncEnabled,
            preferredPort: typeof data.preferredPort === 'number' ? data.preferredPort : DEFAULTS.preferredPort,
            requestTimeoutMinutes: typeof data.requestTimeoutMinutes === 'number' ? data.requestTimeoutMinutes : DEFAULTS.requestTimeoutMinutes,
            imageGenEndpoint: typeof data.imageGenEndpoint === 'string' ? data.imageGenEndpoint : DEFAULTS.imageGenEndpoint,
            imageGenModel: typeof data.imageGenModel === 'string' ? data.imageGenModel : DEFAULTS.imageGenModel,
        };
        if (legacyKey)
            Config.save();
        return Config.cache;
    }
    static save() {
        if (!Config.cache)
            throw new Error('Config is not loaded.');
        Config.writePrivateFile(Config.filePath, `${JSON.stringify(Config.cache, null, 2)}\n`);
    }
    static writePrivateFile(file, content) {
        const tmp = `${file}.${process.pid}.tmp`;
        try {
            fs.writeFileSync(tmp, content, { encoding: 'utf8', mode: 0o600 });
            try {
                fs.chmodSync(tmp, 0o600);
            }
            catch {
                // Windows may not implement POSIX modes; the project temp directory is
                // still local-only and never included in the extension package.
            }
            fs.renameSync(tmp, file);
        }
        catch (e) {
            try {
                fs.rmSync(tmp, { force: true });
            }
            catch {
                /* best-effort cleanup */
            }
            throw new Error(`Failed to persist Cocos Skills config: ${e?.message || e}`);
        }
    }
    static get(key) {
        return Config.load()[key];
    }
    static set(key, value) {
        Config.load();
        Config.cache[key] = value;
        Config.save();
    }
}
exports.Config = Config;
Config.cache = null;

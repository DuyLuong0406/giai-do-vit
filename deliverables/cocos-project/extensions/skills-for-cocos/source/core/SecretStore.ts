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
exports.SecretStore = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const Paths_1 = require("./Paths");
/** Stores credentials separately from ordinary project configuration. */
class SecretStore {
    static get imageGenApiKeyFile() {
        return path.join(Paths_1.Paths.tempDir, 'imagegen-api-key');
    }
    static getImageGenApiKey() {
        const fromEnvironment = String(process.env.COCOS_IMAGEGEN_API_KEY || '').trim();
        if (fromEnvironment)
            return { value: fromEnvironment, source: 'environment' };
        try {
            const fromFile = fs.readFileSync(SecretStore.imageGenApiKeyFile, 'utf8').trim();
            if (fromFile) {
                SecretStore.lockDown(SecretStore.imageGenApiKeyFile);
                return { value: fromFile, source: 'project-file' };
            }
        }
        catch {
            /* not configured */
        }
        return { value: '', source: 'not-set' };
    }
    static setImageGenApiKey(value) {
        const key = value.trim();
        if (!key)
            throw new Error('API key cannot be empty. Use clearApiKey=true to remove it.');
        SecretStore.writePrivateFile(SecretStore.imageGenApiKeyFile, key);
    }
    static clearImageGenApiKey() {
        try {
            fs.rmSync(SecretStore.imageGenApiKeyFile, { force: true });
        }
        catch (e) {
            throw new Error(`Failed to clear image API key: ${e?.message || e}`);
        }
    }
    static get imageGenApiKeyPath() {
        return SecretStore.imageGenApiKeyFile;
    }
    static writePrivateFile(file, content) {
        const tmp = `${file}.${process.pid}.tmp`;
        try {
            fs.writeFileSync(tmp, content, { encoding: 'utf8', mode: 0o600 });
            SecretStore.lockDown(tmp);
            fs.renameSync(tmp, file);
        }
        catch (e) {
            try {
                fs.rmSync(tmp, { force: true });
            }
            catch {
                /* best-effort cleanup */
            }
            throw new Error(`Failed to store image API key: ${e?.message || e}`);
        }
    }
    static lockDown(file) {
        try {
            fs.chmodSync(file, 0o600);
        }
        catch {
            // POSIX permissions are unavailable on some Windows filesystems.
        }
    }
}
exports.SecretStore = SecretStore;

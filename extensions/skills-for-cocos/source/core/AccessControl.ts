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
exports.AccessControl = void 0;
const crypto = __importStar(require("crypto"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const Paths_1 = require("./Paths");
/** Per-project bearer token protecting the local editor automation API. */
class AccessControl {
    static get tokenFile() {
        return path.join(Paths_1.Paths.tempDir, 'access-token');
    }
    static ensureToken() {
        if (AccessControl.cachedToken)
            return AccessControl.cachedToken;
        const fromEnvironment = String(process.env.COCOS_SKILLS_TOKEN || '').trim();
        if (fromEnvironment) {
            AccessControl.cachedToken = fromEnvironment;
            return fromEnvironment;
        }
        try {
            const existing = fs.readFileSync(AccessControl.tokenFile, 'utf8').trim();
            if (existing.length >= 32) {
                AccessControl.lockDown(AccessControl.tokenFile);
                AccessControl.cachedToken = existing;
                return existing;
            }
        }
        catch {
            /* create below */
        }
        const token = crypto.randomBytes(32).toString('base64url');
        const tmp = `${AccessControl.tokenFile}.${process.pid}.tmp`;
        try {
            fs.writeFileSync(tmp, token, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
            AccessControl.lockDown(tmp);
            fs.renameSync(tmp, AccessControl.tokenFile);
        }
        catch (e) {
            try {
                fs.rmSync(tmp, { force: true });
            }
            catch {
                /* best-effort cleanup */
            }
            throw new Error(`Failed to create REST access token: ${e?.message || e}`);
        }
        AccessControl.cachedToken = token;
        return token;
    }
    static isAuthorized(value) {
        const supplied = String(Array.isArray(value) ? value[0] : value || '').trim();
        const expected = AccessControl.ensureToken();
        if (!supplied || supplied.length !== expected.length)
            return false;
        return crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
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
exports.AccessControl = AccessControl;
AccessControl.cachedToken = null;

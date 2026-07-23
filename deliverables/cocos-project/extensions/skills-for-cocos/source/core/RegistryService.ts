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
exports.RegistryService = void 0;
const fs = __importStar(require("fs"));
const crypto = __importStar(require("crypto"));
const Paths_1 = require("./Paths");
const Logger_1 = require("./Logger");
/**
 * Registers this Cocos instance to ~/.cocos_skills/registry.json so clients can
 * discover active editors and their ports. Mirrors Unity's RegistryService
 * (atomic read-modify-write + stale-entry cleanup + heartbeat).
 */
class RegistryService {
    static get projectName() {
        return Paths_1.Paths.projectName;
    }
    static register(port) {
        try {
            RegistryService.modify((registry) => {
                const info = {
                    id: RegistryService.instanceId,
                    name: Paths_1.Paths.projectName,
                    path: Paths_1.Paths.projectPath,
                    port,
                    pid: process.pid,
                    last_active: Math.floor(Date.now() / 1000),
                    editorVersion: Paths_1.Paths.editorVersion,
                };
                registry[Paths_1.Paths.projectPath] = info;
                const now = Math.floor(Date.now() / 1000);
                for (const key of Object.keys(registry)) {
                    const e = registry[key];
                    if (e.pid !== info.pid && (now - e.last_active > 120 || !RegistryService.isAlive(e.pid))) {
                        delete registry[key];
                    }
                }
            });
        }
        catch (e) {
            Logger_1.Logger.warn(`Failed to register instance: ${e.message}`);
        }
    }
    static unregister() {
        try {
            if (!fs.existsSync(Paths_1.Paths.registryFile))
                return;
            RegistryService.modify((registry) => {
                delete registry[Paths_1.Paths.projectPath];
            });
        }
        catch (e) {
            Logger_1.Logger.warn(`Failed to unregister: ${e.message}`);
        }
    }
    static startHeartbeat(port) {
        RegistryService.register(port);
        if (RegistryService.heartbeatTimer)
            return;
        RegistryService.heartbeatTimer = setInterval(() => RegistryService.register(port), 10000);
    }
    static stopHeartbeat() {
        if (RegistryService.heartbeatTimer)
            clearInterval(RegistryService.heartbeatTimer);
        RegistryService.heartbeatTimer = null;
    }
    static modify(fn) {
        let registry = {};
        try {
            if (fs.existsSync(Paths_1.Paths.registryFile)) {
                registry = JSON.parse(fs.readFileSync(Paths_1.Paths.registryFile, 'utf8')) || {};
            }
        }
        catch {
            registry = {};
        }
        fn(registry);
        const tmp = Paths_1.Paths.registryFile + '.tmp';
        fs.writeFileSync(tmp, JSON.stringify(registry, null, 2), 'utf8');
        fs.renameSync(tmp, Paths_1.Paths.registryFile);
    }
    static computeInstanceId() {
        const cleanName = Paths_1.Paths.projectName.replace(/[^a-zA-Z0-9]/g, '');
        const hash = crypto.createHash('sha256').update(Paths_1.Paths.projectPath).digest('hex').slice(0, 8).toUpperCase();
        return `${cleanName}_${hash}`;
    }
    static isAlive(pid) {
        try {
            process.kill(pid, 0);
            return true;
        }
        catch {
            return false;
        }
    }
}
exports.RegistryService = RegistryService;
RegistryService.instanceId = RegistryService.computeInstanceId();
RegistryService.heartbeatTimer = null;

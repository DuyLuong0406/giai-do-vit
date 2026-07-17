// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerAvailabilityHelper = void 0;
const SceneBridge_1 = require("./SceneBridge");
/**
 * Reports whether the editor is currently in a state where scene skills can
 * run. Unlike Unity there is no domain reload, but the asset DB can be busy
 * importing and the scene can be momentarily unready after a recompile.
 */
class ServerAvailabilityHelper {
    static async isSceneReady() {
        try {
            const scene = await SceneBridge_1.SceneBridge.queryCurrentScene();
            return !!scene;
        }
        catch {
            return false;
        }
    }
    static async isAssetDbReady() {
        try {
            const ready = await SceneBridge_1.SceneBridge.assetDb('query-ready');
            return ready !== false;
        }
        catch {
            return true; // assume ready if the query is unsupported
        }
    }
}
exports.ServerAvailabilityHelper = ServerAvailabilityHelper;

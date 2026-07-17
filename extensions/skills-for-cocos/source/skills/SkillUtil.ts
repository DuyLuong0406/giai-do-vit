// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SkillUtil = void 0;
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
/** Shared helpers for component-oriented skill modules. */
class SkillUtil {
    /** Resolve a node from (name|uuid|path) args. */
    static async resolveNode(args) {
        const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
        return found.error ? { error: found.error } : { uuid: found.uuid };
    }
    static async compIndex(nodeUuid, type) {
        const dump = await SceneBridge_1.SceneBridge.queryNode(nodeUuid);
        const comps = dump?.__comps__ || [];
        return comps.findIndex((c) => (c.type || c.__type__) === type);
    }
    /** Ensure a component of `type` exists on the node; return its index. */
    static async ensureComponent(nodeUuid, type) {
        let idx = await SkillUtil.compIndex(nodeUuid, type);
        if (idx < 0) {
            await SceneBridge_1.SceneBridge.createComponent(nodeUuid, type);
            idx = await SkillUtil.compIndex(nodeUuid, type);
        }
        return idx;
    }
    static setProp(nodeUuid, index, prop, type, value) {
        return SceneBridge_1.SceneBridge.setProperty({ uuid: nodeUuid, path: `__comps__.${index}.${prop}`, dump: { type, value } });
    }
}
exports.SkillUtil = SkillUtil;

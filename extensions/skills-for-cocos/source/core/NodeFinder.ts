// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeFinder = void 0;
const SceneBridge_1 = require("./SceneBridge");
/**
 * Resolves a target node from the (name | uuid | path) triplet — the Cocos
 * analog of Unity's GameObjectFinder. Identity in Cocos is the UUID string
 * (there is no integer instanceId). `path` is the hierarchy path, e.g.
 * "Canvas/Panel/StartButton".
 */
class NodeFinder {
    static async findOrError(name, uuid, path) {
        if (uuid) {
            try {
                const dump = await SceneBridge_1.SceneBridge.queryNode(uuid);
                if (dump)
                    return { uuid };
            }
            catch {
                /* fall through to not-found */
            }
            return { uuid: null, error: { error: `No node found with uuid '${uuid}'` } };
        }
        const tree = await NodeFinder.flatTree();
        if (path) {
            const hit = NodeFinder.byPath(tree, path);
            return hit
                ? { uuid: hit.uuid, entry: hit }
                : { uuid: null, error: { error: `No node found at path '${path}'` } };
        }
        if (name) {
            const matches = tree.filter((n) => n.name === name);
            if (matches.length === 0)
                return { uuid: null, error: { error: `No node found named '${name}'` } };
            return { uuid: matches[0].uuid, entry: matches[0] };
        }
        return {
            uuid: null,
            error: { error: 'Provide one of: name, uuid, or path to identify the target node' },
        };
    }
    /** Flattened list of every node in the current scene, with computed paths. */
    static async flatTree() {
        const root = await SceneBridge_1.SceneBridge.queryNodeTree();
        const out = [];
        const walk = (entry, prefix) => {
            if (!entry)
                return;
            const here = prefix ? `${prefix}/${entry.name}` : entry.name;
            out.push({ ...entry, path: here });
            for (const child of entry.children || [])
                walk(child, entry.uuid ? here : prefix);
        };
        // query-node-tree returns the scene root whose children are the real nodes.
        for (const child of root?.children || [])
            walk(child, '');
        return out;
    }
    static byPath(flat, path) {
        const norm = path.replace(/^\/+|\/+$/g, '');
        return flat.find((n) => n.path === norm);
    }
}
exports.NodeFinder = NodeFinder;

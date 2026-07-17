// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
// Thin wrapper around Editor.Message.request for the scene / asset-db / builder
// hosts. Centralises the CC 3.8 message names so skills never hand-roll them.
//
// Authoritative CC 3.8 scene API (see .claude/rules/cocos-skill-authoring.md):
//   query-current-scene, query-node-tree, query-node(uuidString),
//   create-node({parent,name,components}), create-component({uuid,component:cid}),
//   set-property({uuid,path,dump:{type,value}}), remove-node({uuid}), save-scene
//   NOTE: `add-component` does NOT exist in CC 3.8 — use create-component.
Object.defineProperty(exports, "__esModule", { value: true });
exports.SceneBridge = void 0;
class SceneBridge {
    static scene(message, ...args) {
        return Editor.Message.request('scene', message, ...args);
    }
    static assetDb(message, ...args) {
        return Editor.Message.request('asset-db', message, ...args);
    }
    static builder(message, ...args) {
        return Editor.Message.request('builder', message, ...args);
    }
    // ---- Scene convenience ------------------------------------------------
    static queryCurrentScene() {
        return SceneBridge.scene('query-current-scene');
    }
    static queryNodeTree() {
        return SceneBridge.scene('query-node-tree');
    }
    /** uuid is passed as the raw string, NOT wrapped in an object. */
    static queryNode(uuid) {
        return SceneBridge.scene('query-node', uuid);
    }
    /** Returns the new node's uuid. */
    static async createNode(opts) {
        return SceneBridge.scene('create-node', opts);
    }
    /** Adds a component by its CID (compressed UUID), NOT the @ccclass name. */
    static createComponent(uuid, cid) {
        return SceneBridge.scene('create-component', { uuid, component: cid });
    }
    static removeComponent(uuid, componentUuid) {
        return SceneBridge.scene('remove-component', { uuid, component: componentUuid });
    }
    static setProperty(opts) {
        return SceneBridge.scene('set-property', opts);
    }
    static removeNode(uuid) {
        return SceneBridge.scene('remove-node', { uuid });
    }
    static saveScene() {
        return SceneBridge.scene('save-scene');
    }
    static snapshot() {
        return SceneBridge.scene('snapshot');
    }
    static softReload() {
        return SceneBridge.scene('soft-reload');
    }
}
exports.SceneBridge = SceneBridge;

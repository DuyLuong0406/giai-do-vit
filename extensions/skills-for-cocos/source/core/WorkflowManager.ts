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
exports.WorkflowManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const Paths_1 = require("./Paths");
const SceneBridge_1 = require("./SceneBridge");
const NodeFinder_1 = require("./NodeFinder");
const Logger_1 = require("./Logger");
/**
 * Records skill mutations into undoable tasks and persists a rollback history.
 * Cocos analog of Unity's WorkflowManager: instead of Unity's Undo stack we
 * take a scene `snapshot` at task start (the editor's own undo step) and track
 * created-node uuids + pre-mutation dumps so a task can be reverted explicitly.
 */
class WorkflowManager {
    static get historyFile() {
        return path.join(Paths_1.Paths.tempDir, 'workflow-history.json');
    }
    static get isRecording() {
        return WorkflowManager.current !== null;
    }
    static get currentTask() {
        return WorkflowManager.current;
    }
    static async beginTask(tag, description) {
        WorkflowManager.ensureLoaded();
        const id = WorkflowManager.newId();
        WorkflowManager.current = {
            id,
            tag,
            description,
            startedAt: Math.floor(Date.now() / 1000),
            endedAt: null,
            createdUuids: [],
            snapshots: {},
        };
        try {
            await SceneBridge_1.SceneBridge.snapshot();
        }
        catch {
            /* scene may not be open; revert still works via createdUuids */
        }
        return id;
    }
    static endTask() {
        if (!WorkflowManager.current)
            return;
        WorkflowManager.current.endedAt = Math.floor(Date.now() / 1000);
        WorkflowManager.history.unshift(WorkflowManager.current);
        if (WorkflowManager.history.length > 100)
            WorkflowManager.history.length = 100;
        WorkflowManager.current = null;
    }
    /** Roll back the in-flight task (remove nodes it created) and discard it. */
    static async abortCurrentTask() {
        const task = WorkflowManager.current;
        if (!task)
            return;
        WorkflowManager.current = null;
        for (const uuid of [...task.createdUuids].reverse()) {
            try {
                await SceneBridge_1.SceneBridge.removeNode(uuid);
            }
            catch {
                /* already gone */
            }
        }
    }
    static recordCreated(uuid) {
        if (uuid && WorkflowManager.current)
            WorkflowManager.current.createdUuids.push(uuid);
    }
    /** Capture the current property dump of a node so a revert can restore it. */
    static async snapshotNode(uuid) {
        if (!uuid || !WorkflowManager.current)
            return;
        if (WorkflowManager.current.snapshots[uuid])
            return;
        try {
            WorkflowManager.current.snapshots[uuid] = await SceneBridge_1.SceneBridge.queryNode(uuid);
        }
        catch {
            /* node not queryable yet */
        }
    }
    /** Snapshot whatever target the skill args point at (name | uuid | path). */
    static async snapshotTargets(args) {
        if (!WorkflowManager.current)
            return;
        try {
            const found = await NodeFinder_1.NodeFinder.findOrError(args.name, args.uuid, args.path);
            if (found.uuid)
                await WorkflowManager.snapshotNode(found.uuid);
        }
        catch {
            /* best-effort */
        }
    }
    static saveHistory() {
        try {
            fs.writeFileSync(WorkflowManager.historyFile, JSON.stringify(WorkflowManager.history, null, 2), 'utf8');
        }
        catch (e) {
            Logger_1.Logger.warn(`Failed to save workflow history: ${e.message}`);
        }
    }
    static listHistory() {
        WorkflowManager.ensureLoaded();
        return WorkflowManager.history;
    }
    /** Revert a recorded task: remove created nodes (newest first). */
    static async revertTask(taskId) {
        WorkflowManager.ensureLoaded();
        const task = WorkflowManager.history.find((t) => t.id === taskId);
        if (!task)
            return { reverted: false, removed: 0, error: `Task not found: ${taskId}` };
        let removed = 0;
        for (const uuid of [...task.createdUuids].reverse()) {
            try {
                await SceneBridge_1.SceneBridge.removeNode(uuid);
                removed++;
            }
            catch {
                /* already gone */
            }
        }
        WorkflowManager.history = WorkflowManager.history.filter((t) => t.id !== taskId);
        WorkflowManager.saveHistory();
        return { reverted: true, removed };
    }
    static ensureLoaded() {
        if (WorkflowManager.loaded)
            return;
        WorkflowManager.loaded = true;
        try {
            if (fs.existsSync(WorkflowManager.historyFile)) {
                WorkflowManager.history = JSON.parse(fs.readFileSync(WorkflowManager.historyFile, 'utf8')) || [];
            }
        }
        catch {
            WorkflowManager.history = [];
        }
    }
    static newId() {
        return Math.random().toString(16).slice(2, 10) + Date.now().toString(16).slice(-4);
    }
}
exports.WorkflowManager = WorkflowManager;
WorkflowManager.current = null;
WorkflowManager.history = [];
WorkflowManager.loaded = false;

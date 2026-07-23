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
exports.JobPersistence = void 0;
const fs = __importStar(require("fs"));
const Paths_1 = require("./Paths");
const JobModels_1 = require("./JobModels");
/**
 * Persists jobs to <project>/temp/cocos-skills/jobs.json so polling survives an
 * extension reload. Mirrors Unity's BatchPersistence.
 */
class JobPersistence {
    static ensureLoaded() {
        if (JobPersistence.loaded)
            return;
        JobPersistence.loaded = true;
        try {
            if (fs.existsSync(Paths_1.Paths.jobsFile)) {
                const arr = JSON.parse(fs.readFileSync(Paths_1.Paths.jobsFile, 'utf8')) || [];
                for (const j of arr) {
                    // Jobs left mid-flight by a reload resume as "reconnecting".
                    if (!(0, JobModels_1.isTerminal)(j.status) && j.status !== 'queued')
                        j.status = 'reconnecting';
                    JobPersistence.jobs.set(j.jobId, j);
                }
            }
        }
        catch {
            JobPersistence.jobs.clear();
        }
    }
    static upsert(job) {
        JobPersistence.ensureLoaded();
        JobPersistence.jobs.set(job.jobId, job);
        JobPersistence.dirty = true;
    }
    static get(jobId) {
        JobPersistence.ensureLoaded();
        return JobPersistence.jobs.get(jobId) || null;
    }
    static list(limit = 50) {
        JobPersistence.ensureLoaded();
        return Array.from(JobPersistence.jobs.values())
            .sort((a, b) => b.startedAt - a.startedAt)
            .slice(0, limit);
    }
    static clear(keepActive = true) {
        JobPersistence.ensureLoaded();
        let removed = 0;
        for (const [id, job] of Array.from(JobPersistence.jobs.entries())) {
            const terminal = (0, JobModels_1.isTerminal)(job.status);
            if (keepActive && !terminal)
                continue;
            JobPersistence.jobs.delete(id);
            removed++;
        }
        JobPersistence.dirty = true;
        JobPersistence.flushIfDirty();
        return removed;
    }
    static flushIfDirty() {
        if (!JobPersistence.dirty)
            return;
        try {
            fs.writeFileSync(Paths_1.Paths.jobsFile, JSON.stringify(JobPersistence.list(200), null, 2), 'utf8');
            JobPersistence.dirty = false;
        }
        catch {
            /* best-effort; retried next flush */
        }
    }
}
exports.JobPersistence = JobPersistence;
JobPersistence.jobs = new Map();
JobPersistence.loaded = false;
JobPersistence.dirty = false;

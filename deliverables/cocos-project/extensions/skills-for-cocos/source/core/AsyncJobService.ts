// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobContext = exports.AsyncJobService = void 0;
const JobPersistence_1 = require("./JobPersistence");
const JobModels_1 = require("./JobModels");
/**
 * Generic async job runner. Skills opt in by registering a handler keyed on the
 * job's `kind`. A Node interval ticks each non-terminal job's handler. State is
 * persisted, so polling survives an extension reload. Mirrors Unity's
 * AsyncJobService, but driven by setInterval instead of EditorApplication.update.
 */
class AsyncJobService {
    static start() {
        JobPersistence_1.JobPersistence.ensureLoaded();
        if (AsyncJobService.timer)
            return;
        AsyncJobService.timer = setInterval(() => void AsyncJobService.tick(), 100);
    }
    static stop() {
        if (AsyncJobService.timer)
            clearInterval(AsyncJobService.timer);
        AsyncJobService.timer = null;
    }
    static registerHandler(kind, handler) {
        if (!kind || !handler)
            return;
        AsyncJobService.handlers.set(kind, handler);
    }
    static hasHandler(kind) {
        return AsyncJobService.handlers.has(kind);
    }
    // ---- Lifecycle --------------------------------------------------------
    static createJob(kind, opts = {}) {
        const now = Math.floor(Date.now() / 1000);
        const job = {
            jobId: AsyncJobService.newId(),
            kind,
            status: 'queued',
            progress: 0,
            currentStage: 'queued',
            progressStage: 'queued',
            startedAt: now,
            updatedAt: now,
            resultSummary: opts.resultSummary ?? `Job ${kind} queued.`,
            error: null,
            canCancel: opts.canCancel ?? true,
            chunkSize: Math.max(1, opts.chunkSize ?? 100),
            progressGranularity: Math.max(1, opts.progressGranularity ?? 10),
            totalItems: Math.max(0, opts.totalItems ?? 0),
            processedItems: 0,
            warnings: [],
            metadata: opts.metadata ?? {},
            resultData: opts.resultData ?? {},
            progressEvents: [],
            logs: [],
        };
        AsyncJobService.addLog(job, 'info', 'queued', job.resultSummary, 'job_created');
        JobPersistence_1.JobPersistence.upsert(job);
        JobPersistence_1.JobPersistence.flushIfDirty();
        return job;
    }
    static get(jobId) {
        return JobPersistence_1.JobPersistence.get(jobId);
    }
    static list(limit = 50) {
        return JobPersistence_1.JobPersistence.list(limit);
    }
    static clearAll(keepActive = true) {
        return JobPersistence_1.JobPersistence.clear(keepActive);
    }
    static cancel(jobId) {
        const job = JobPersistence_1.JobPersistence.get(jobId);
        if (!job)
            return null;
        if ((0, JobModels_1.isTerminal)(job.status))
            return job;
        if (!job.canCancel) {
            AsyncJobService.addLog(job, 'warn', job.currentStage, 'Cancellation not supported.', 'cancel_unsupported');
            JobPersistence_1.JobPersistence.upsert(job);
            return job;
        }
        AsyncJobService.setStatus(job, 'cancelled', 'cancelled');
        job.resultSummary = 'Job was cancelled.';
        AsyncJobService.addLog(job, 'warn', 'cancelled', 'Cancellation requested.', 'cancel_requested');
        JobPersistence_1.JobPersistence.upsert(job);
        JobPersistence_1.JobPersistence.flushIfDirty();
        return job;
    }
    // ---- Runner -----------------------------------------------------------
    static async tick() {
        if (AsyncJobService.ticking)
            return; // never run two ticks concurrently
        AsyncJobService.ticking = true;
        try {
            const jobs = JobPersistence_1.JobPersistence.list(100);
            for (const job of jobs) {
                if (!job || (0, JobModels_1.isTerminal)(job.status))
                    continue;
                const handler = AsyncJobService.handlers.get(job.kind);
                if (!handler)
                    continue; // module not initialised yet — retry next tick
                if (job.status === 'queued' || job.status === 'reconnecting') {
                    AsyncJobService.setStatus(job, 'running', 'running');
                    AsyncJobService.addLog(job, 'info', 'running', 'Job is now running.', 'job_running');
                    JobPersistence_1.JobPersistence.upsert(job);
                }
                const ctx = new JobContext(job);
                try {
                    await handler(job, ctx);
                }
                catch (e) {
                    ctx.fail(e.message, 'handler_exception');
                }
                JobPersistence_1.JobPersistence.upsert(job);
                if ((0, JobModels_1.isTerminal)(job.status))
                    JobPersistence_1.JobPersistence.flushIfDirty();
            }
        }
        finally {
            AsyncJobService.ticking = false;
        }
    }
    // ---- Helpers ----------------------------------------------------------
    static setStatus(job, status, stage) {
        job.status = status;
        job.currentStage = stage;
        job.progressStage = stage;
        job.updatedAt = Math.floor(Date.now() / 1000);
    }
    static addLog(job, level, stage, message, code) {
        job.logs.push({ timestamp: Math.floor(Date.now() / 1000), level, stage, message, code });
    }
    static newId() {
        return Math.random().toString(16).slice(2, 10);
    }
}
exports.AsyncJobService = AsyncJobService;
AsyncJobService.handlers = new Map();
AsyncJobService.timer = null;
AsyncJobService.ticking = false;
/** Convenience facade passed to handlers (Progress / Log / Complete / Fail). */
class JobContext {
    constructor(job) {
        this.job = job;
    }
    progress(percent, stage, description) {
        this.job.progress = Math.min(100, Math.max(0, percent));
        AsyncJobService.setStatus(this.job, this.job.status, stage);
        if (description)
            this.job.resultSummary = description;
        this.job.progressEvents.push({ timestamp: Date.now(), progress: this.job.progress, stage, description });
    }
    log(level, stage, message, code) {
        AsyncJobService.addLog(this.job, level, stage, message, code);
    }
    complete(summary, resultData) {
        if (resultData)
            this.job.resultData = resultData;
        AsyncJobService.setStatus(this.job, 'completed', 'completed');
        this.job.progress = 100;
        this.job.resultSummary = summary || 'Completed.';
        this.job.progressEvents.push({ timestamp: Date.now(), progress: 100, stage: 'completed', description: this.job.resultSummary });
        AsyncJobService.addLog(this.job, 'info', 'completed', this.job.resultSummary, 'job_completed');
    }
    fail(error, stage = 'failed', resultData) {
        if (resultData)
            this.job.resultData = resultData;
        AsyncJobService.setStatus(this.job, 'failed', stage);
        this.job.error = error;
        this.job.progress = 100;
        this.job.resultSummary = error;
        this.job.progressEvents.push({ timestamp: Date.now(), progress: 100, stage, description: error });
        AsyncJobService.addLog(this.job, 'error', stage, error, 'job_failed');
    }
}
exports.JobContext = JobContext;

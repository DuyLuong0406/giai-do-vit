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
exports.SkillsHttpServer = void 0;
const http = __importStar(require("http"));
const url_1 = require("url");
const SkillRouter_1 = require("./SkillRouter");
const AsyncJobService_1 = require("./AsyncJobService");
const AutoSkillJobHandler_1 = require("./AutoSkillJobHandler");
const AsyncMode_1 = require("./AsyncMode");
const RegistryService_1 = require("./RegistryService");
const CocosSkillAttribute_1 = require("./CocosSkillAttribute");
const Config_1 = require("./Config");
const Logger_1 = require("./Logger");
const Paths_1 = require("./Paths");
const AccessControl_1 = require("./AccessControl");
const JobModels_1 = require("./JobModels");
const PORT_START = 1921;
const PORT_END = 1931;
const MAX_BODY_BYTES = 10 * 1024 * 1024;
const AGENT_KEYWORDS = [
    ['claude', 'ClaudeCode'], ['anthropic', 'ClaudeCode'],
    ['codex', 'Codex'], ['openai', 'Codex'],
    ['gemini', 'Gemini'], ['cursor', 'Cursor'],
    ['trae', 'Trae'], ['windsurf', 'Windsurf'],
    ['cline', 'Cline'], ['python-requests', 'Python'],
    ['python', 'Python'], ['curl', 'curl'],
];
/**
 * Node HTTP server exposing the skill REST API. Unlike Unity there is no
 * producer/consumer marshaling — Editor.Message.request is already async and
 * the Node event loop is single-threaded, so handlers just await SkillRouter.
 */
class SkillsHttpServer {
    static get isRunning() {
        return SkillsHttpServer.running;
    }
    static get currentPort() {
        return SkillsHttpServer.port;
    }
    static async start() {
        if (SkillsHttpServer.running) {
            Logger_1.Logger.log(`Server already running on port ${SkillsHttpServer.port}`);
            return;
        }
        AccessControl_1.AccessControl.ensureToken();
        AsyncJobService_1.AsyncJobService.start();
        AutoSkillJobHandler_1.AutoSkillJobHandler.register();
        const preferred = Config_1.Config.get('preferredPort');
        const ports = preferred >= PORT_START && preferred <= PORT_END
            ? [preferred, ...SkillsHttpServer.range().filter((p) => p !== preferred)]
            : SkillsHttpServer.range();
        for (const port of ports) {
            try {
                await SkillsHttpServer.listen(port);
                SkillsHttpServer.port = port;
                SkillsHttpServer.running = true;
                RegistryService_1.RegistryService.startHeartbeat(port);
                Logger_1.Logger.success(`REST server started at http://127.0.0.1:${port}/`);
                Logger_1.Logger.log(`REST access token: ${AccessControl_1.AccessControl.tokenFile}`);
                Logger_1.Logger.log(`${CocosSkillAttribute_1.SkillRegistry.count} skills loaded | Instance: ${RegistryService_1.RegistryService.instanceId}`);
                return;
            }
            catch {
                /* port busy — try next */
            }
        }
        Logger_1.Logger.error(`Failed to find an open port between ${PORT_START} and ${PORT_END}`);
    }
    static stop() {
        if (!SkillsHttpServer.running)
            return;
        SkillsHttpServer.running = false;
        RegistryService_1.RegistryService.stopHeartbeat();
        RegistryService_1.RegistryService.unregister();
        AsyncJobService_1.AsyncJobService.stop();
        try {
            SkillsHttpServer.server?.close();
        }
        catch {
            /* best-effort */
        }
        SkillsHttpServer.server = null;
        Logger_1.Logger.log('REST server stopped');
    }
    static range() {
        const out = [];
        for (let p = PORT_START; p <= PORT_END; p++)
            out.push(p);
        return out;
    }
    static listen(port) {
        return new Promise((resolve, reject) => {
            const server = http.createServer((req, res) => void SkillsHttpServer.handle(req, res));
            server.on('error', reject);
            server.listen(port, '127.0.0.1', () => {
                server.removeListener('error', reject);
                // Bind a second listener for localhost name resolution parity.
                SkillsHttpServer.server = server;
                resolve();
            });
        });
    }
    // ---- Request handling -------------------------------------------------
    static async handle(req, res) {
        const agent = SkillsHttpServer.detectAgent(req);
        const requestId = `req_${(++SkillsHttpServer.requestCounter).toString(16)}`;
        SkillsHttpServer.setResponseHeaders(res, requestId, agent);
        if (req.method === 'OPTIONS') {
            res.statusCode = 204;
            res.end();
            return;
        }
        let parsed;
        try {
            parsed = new url_1.URL(req.url || '/', `http://127.0.0.1:${SkillsHttpServer.port}`);
        }
        catch {
            SkillsHttpServer.json(res, 400, { error: 'Bad URL' });
            return;
        }
        const path = parsed.pathname;
        const query = parsed.search ? parsed.search.slice(1) : '';
        const publicEndpoint = path === '/' || path.toLowerCase() === '/health';
        if (!publicEndpoint && !AccessControl_1.AccessControl.isAuthorized(req.headers['x-cocos-skills-token'])) {
            SkillsHttpServer.json(res, 401, {
                error: 'Unauthorized',
                hint: 'Read <project>/temp/cocos-skills/access-token and send it in X-Cocos-Skills-Token.',
            });
            return;
        }
        try {
            const body = req.method === 'POST' ? await SkillsHttpServer.readBody(req) : '';
            await SkillsHttpServer.route(req.method || 'GET', path, query, body, agent, res);
            SkillsHttpServer.totalProcessed++;
        }
        catch (e) {
            SkillsHttpServer.json(res, 500, { error: e.message, type: e.name });
        }
    }
    static async route(method, path, query, body, agent, res) {
        const lower = path.toLowerCase();
        if (lower === '/' || lower === '/health') {
            SkillsHttpServer.json(res, 200, SkillsHttpServer.healthPayload());
            return;
        }
        if (lower === '/mode') {
            if (method === 'GET') {
                SkillsHttpServer.json(res, 200, { mode: SkillRouter_1.SkillRouter.currentMode });
                return;
            }
            if (method === 'POST') {
                try {
                    const m = JSON.parse(body || '{}').mode;
                    if (!m)
                        return SkillsHttpServer.json(res, 400, { error: "Missing 'mode' field" });
                    SkillRouter_1.SkillRouter.setMode(m);
                    return SkillsHttpServer.json(res, 200, { mode: SkillRouter_1.SkillRouter.currentMode, status: 'ok' });
                }
                catch {
                    return SkillsHttpServer.json(res, 400, { error: 'Invalid JSON' });
                }
            }
        }
        if (lower === '/skills' && method === 'GET') {
            let qs = query;
            if (!qs)
                qs = `mode=${SkillRouter_1.SkillRouter.currentMode}`;
            else if (!qs.includes('mode='))
                qs += `&mode=${SkillRouter_1.SkillRouter.currentMode}`;
            SkillsHttpServer.raw(res, 200, SkillRouter_1.SkillRouter.getFilteredManifest(qs));
            return;
        }
        if (lower === '/skills/recommend' && method === 'GET') {
            SkillsHttpServer.raw(res, 200, SkillRouter_1.SkillRouter.getRecommendations(query));
            return;
        }
        if (lower.startsWith('/skill/') && method === 'POST') {
            const skillName = path.slice(7);
            if (skillName.includes('/') || skillName.includes('..')) {
                return SkillsHttpServer.json(res, 400, { error: 'Invalid skill name' });
            }
            // Secret-bearing calls must never enter the persisted job queue because
            // jobs survive reloads in jobs.json. Configuration is fast, so execute it
            // synchronously even when Auto-Async mode is enabled.
            const containsSecret = SkillsHttpServer.containsSecret(body);
            const shouldQueue = AsyncMode_1.AsyncMode.isEnabled && skillName !== 'imagegen_config' && !containsSecret;
            if (shouldQueue) {
                const job = AsyncJobService_1.AsyncJobService.createJob(AutoSkillJobHandler_1.AutoSkillJobHandler.Kind, {
                    resultSummary: `Queued ${skillName}`,
                    metadata: { skill: skillName, body: body || '{}', agentId: agent },
                });
                Logger_1.Logger.agent(agent, `${skillName} (async)`);
                return SkillsHttpServer.json(res, 202, {
                    _autoAsync: true,
                    jobId: job.jobId,
                    status: job.status,
                    skill: skillName,
                    pollUrl: `/jobs/${job.jobId}`,
                });
            }
            const out = await SkillRouter_1.SkillRouter.execute(skillName, body);
            Logger_1.Logger.agent(agent, skillName);
            SkillsHttpServer.raw(res, 200, out);
            return;
        }
        if (await SkillsHttpServer.routeJobs(method, path, query, body, res))
            return;
        SkillsHttpServer.json(res, 404, {
            error: 'Not found',
            endpoints: ['GET /skills', 'POST /skill/{name}', 'GET /health', 'GET|POST /mode',
                'GET /jobs', 'GET /jobs/{id}', 'GET /jobs/{id}/progress', 'GET /jobs/{id}/logs', 'POST /jobs/{id}/cancel'],
        });
    }
    static async routeJobs(method, path, query, body, res) {
        const lower = path.toLowerCase();
        if (lower === '/jobs' && (method === 'DELETE' || (method === 'POST' && query.includes('clear=true')))) {
            const keepActive = !(query.includes('all=true') || query.includes('all=1'));
            const removed = AsyncJobService_1.AsyncJobService.clearAll(keepActive);
            SkillsHttpServer.json(res, 200, { success: true, removed, keptActive: keepActive });
            return true;
        }
        if (lower === '/jobs' && method === 'GET') {
            const limit = Math.min(100, Math.max(1, SkillsHttpServer.qpInt(query, 'limit', 50)));
            const jobs = AsyncJobService_1.AsyncJobService.list(limit);
            SkillsHttpServer.json(res, 200, { count: jobs.length, jobs });
            return true;
        }
        if (lower.startsWith('/jobs/') && lower.endsWith('/cancel') && method === 'POST') {
            const jobId = path.slice(6, path.length - '/cancel'.length);
            const cancelled = AsyncJobService_1.AsyncJobService.cancel(jobId);
            if (!cancelled)
                SkillsHttpServer.json(res, 404, { error: `Job not found: ${jobId}` });
            else
                SkillsHttpServer.json(res, 200, { jobId: cancelled.jobId, status: cancelled.status, resultSummary: cancelled.resultSummary });
            return true;
        }
        if (lower.startsWith('/jobs/') && method === 'GET') {
            const rest = path.slice(6);
            const slash = rest.indexOf('/');
            const jobId = slash < 0 ? rest : rest.slice(0, slash);
            const sub = slash < 0 ? '' : rest.slice(slash + 1).toLowerCase();
            const rec = AsyncJobService_1.AsyncJobService.get(jobId);
            if (!rec) {
                SkillsHttpServer.json(res, 404, { error: `Job not found: ${jobId}` });
                return true;
            }
            const terminal = (0, JobModels_1.isTerminal)(rec.status);
            if (!sub) {
                SkillsHttpServer.json(res, 200, {
                    jobId: rec.jobId, kind: rec.kind, status: rec.status, progress: rec.progress,
                    currentStage: rec.currentStage, progressStage: rec.progressStage,
                    startedAt: rec.startedAt, updatedAt: rec.updatedAt, resultSummary: rec.resultSummary,
                    error: rec.error, canCancel: rec.canCancel, processedItems: rec.processedItems,
                    totalItems: rec.totalItems, warnings: rec.warnings, metadata: rec.metadata,
                    resultData: rec.resultData, terminal, recentProgress: rec.progressEvents, recentLogs: rec.logs,
                });
                return true;
            }
            if (sub === 'progress') {
                const offset = Math.max(0, SkillsHttpServer.qpInt(query, 'offset', 0));
                const events = rec.progressEvents || [];
                SkillsHttpServer.json(res, 200, {
                    jobId: rec.jobId, status: rec.status, progress: rec.progress,
                    totalCount: events.length, offset, events: events.slice(offset), terminal,
                });
                return true;
            }
            if (sub === 'logs') {
                SkillsHttpServer.json(res, 200, { jobId: rec.jobId, status: rec.status, logs: rec.logs || [] });
                return true;
            }
            SkillsHttpServer.json(res, 404, { error: `Unknown sub-resource: ${sub}` });
            return true;
        }
        return false;
    }
    // ---- Payload helpers --------------------------------------------------
    static healthPayload() {
        return {
            status: 'ok',
            service: 'CocosSkills',
            version: Paths_1.Paths.version,
            editorVersion: Paths_1.Paths.editorVersion,
            instanceId: RegistryService_1.RegistryService.instanceId,
            projectName: RegistryService_1.RegistryService.projectName,
            serverRunning: SkillsHttpServer.running,
            totalProcessed: SkillsHttpServer.totalProcessed,
            mode: SkillRouter_1.SkillRouter.currentMode,
            asyncMode: AsyncMode_1.AsyncMode.isEnabled,
            authRequired: true,
            requestTimeoutMinutes: Config_1.Config.get('requestTimeoutMinutes'),
            skills: CocosSkillAttribute_1.SkillRegistry.count,
            note: "If you get 'Connection Refused', Cocos may be reloading the extension. Wait 2-3s and retry.",
        };
    }
    static detectAgent(req) {
        const explicit = req.headers['x-agent-id'];
        if (explicit)
            return Array.isArray(explicit) ? explicit[0] : explicit;
        const ua = (req.headers['user-agent'] || '').toString().toLowerCase();
        for (const [kw, id] of AGENT_KEYWORDS)
            if (ua.includes(kw))
                return id;
        return ua ? `Unknown(${ua.slice(0, 20)})` : 'Unknown';
    }
    static readBody(req) {
        return new Promise((resolve, reject) => {
            let size = 0;
            const chunks = [];
            req.on('data', (c) => {
                size += c.length;
                if (size > MAX_BODY_BYTES) {
                    reject(new Error('Request body too large'));
                    req.destroy();
                    return;
                }
                chunks.push(c);
            });
            req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
            req.on('error', reject);
        });
    }
    static setResponseHeaders(res, requestId, agent) {
        // Deliberately do not emit CORS headers. CLI/Python clients do not need
        // them, and allowing arbitrary websites to call localhost could trigger
        // paid image generation or mutate the open Cocos project.
        res.setHeader('X-Request-Id', requestId);
        res.setHeader('X-Agent-Id', agent);
    }
    static containsSecret(body) {
        if (!body)
            return false;
        try {
            const parsed = JSON.parse(body);
            const visit = (value) => {
                if (!value || typeof value !== 'object')
                    return false;
                if (Array.isArray(value))
                    return value.some(visit);
                return Object.entries(value).some(([key, child]) => {
                    const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, '');
                    if (/(apikey|accesstoken|authorization|password|secret|credential)/.test(normalized))
                        return true;
                    return visit(child);
                });
            };
            return visit(parsed);
        }
        catch {
            return false;
        }
    }
    static json(res, status, payload) {
        SkillsHttpServer.raw(res, status, JSON.stringify(payload));
    }
    static raw(res, status, jsonStr) {
        res.statusCode = status;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(jsonStr);
    }
    static qpInt(query, key, fallback) {
        for (const pair of query.split('&')) {
            const eq = pair.indexOf('=');
            if (eq <= 0)
                continue;
            if (pair.slice(0, eq) === key) {
                const v = parseInt(pair.slice(eq + 1), 10);
                return isNaN(v) ? fallback : v;
            }
        }
        return fallback;
    }
}
exports.SkillsHttpServer = SkillsHttpServer;
SkillsHttpServer.server = null;
SkillsHttpServer.port = 0;
SkillsHttpServer.running = false;
SkillsHttpServer.totalProcessed = 0;
SkillsHttpServer.requestCounter = 0;

// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SkillRouter = void 0;
const CocosSkillAttribute_1 = require("./CocosSkillAttribute");
const Config_1 = require("./Config");
const WorkflowManager_1 = require("./WorkflowManager");
const Logger_1 = require("./Logger");
const Paths_1 = require("./Paths");
/** Categories active in Semi-Auto mode (the safe, core subset). */
const SEMI_AUTO_CATEGORIES = new Set([
    CocosSkillAttribute_1.SkillCategory.Script,
    CocosSkillAttribute_1.SkillCategory.Perception,
    CocosSkillAttribute_1.SkillCategory.Scene,
    CocosSkillAttribute_1.SkillCategory.Editor,
    CocosSkillAttribute_1.SkillCategory.Asset,
    CocosSkillAttribute_1.SkillCategory.Workflow,
    CocosSkillAttribute_1.SkillCategory.Debug,
    CocosSkillAttribute_1.SkillCategory.Console,
]);
/** Skill → superset skill whose data already includes it. */
const DATA_OVERLAP = {
    scene_summarize: 'scene_context',
    scene_get_hierarchy: 'scene_context',
    hierarchy_describe: 'scene_context',
    editor_get_state: 'editor_get_context',
    editor_get_selection: 'editor_get_context',
    debug_get_errors: 'debug_get_logs',
};
/** Routes REST requests to registered skill methods. */
class SkillRouter {
    // ---- Skill mode -------------------------------------------------------
    static get currentMode() {
        return Config_1.Config.get('skillMode');
    }
    static setMode(mode) {
        Config_1.Config.set('skillMode', mode.toLowerCase() === 'full-auto' ? 'full-auto' : 'semi-auto');
    }
    static get isFullAuto() {
        return SkillRouter.currentMode === 'full-auto';
    }
    // ---- Execution (serialised) -------------------------------------------
    /**
     * Executes a skill. All executions are chained so scene mutations never run
     * concurrently — the Node analog of Unity's single main-thread guarantee.
     */
    static execute(name, json) {
        const run = SkillRouter.chain.then(() => SkillRouter.executeNow(name, json));
        // Keep the chain alive even if a skill rejects.
        SkillRouter.chain = run.catch(() => undefined);
        return run;
    }
    static async executeNow(name, json) {
        const skill = CocosSkillAttribute_1.SkillRegistry.get(name);
        if (!skill) {
            return SkillRouter.errorJson(`Skill '${name}' not found`, {
                availableSkills: CocosSkillAttribute_1.SkillRegistry.names().slice(0, 20),
            });
        }
        let args;
        try {
            args = json ? JSON.parse(json) : {};
        }
        catch (e) {
            return SkillRouter.errorJson(`Invalid JSON body: ${e.message}`);
        }
        const bind = SkillRouter.bindArgs(skill.meta, args);
        if (bind.error)
            return SkillRouter.errorJson(bind.error);
        const verbose = args.verbose !== false;
        delete bind.args.verbose;
        let autoStarted = false;
        try {
            if (skill.meta.tracksWorkflow && !WorkflowManager_1.WorkflowManager.isRecording) {
                const desc = `${name} - ${(json || '').slice(0, 80)}`;
                await WorkflowManager_1.WorkflowManager.beginTask(name, desc);
                autoStarted = true;
            }
            if (WorkflowManager_1.WorkflowManager.isRecording)
                await WorkflowManager_1.WorkflowManager.snapshotTargets(bind.args);
            const result = await skill.fn(bind.args);
            if (autoStarted) {
                WorkflowManager_1.WorkflowManager.endTask();
                WorkflowManager_1.WorkflowManager.saveHistory();
            }
            else if (WorkflowManager_1.WorkflowManager.isRecording) {
                WorkflowManager_1.WorkflowManager.saveHistory();
            }
            const errText = SkillRouter.extractError(result);
            if (errText)
                return SkillRouter.errorJson(errText, { skill: name });
            return SkillRouter.successJson(SkillRouter.maybeTruncate(result, verbose));
        }
        catch (e) {
            if (autoStarted)
                await WorkflowManager_1.WorkflowManager.abortCurrentTask();
            Logger_1.Logger.warn(`Skill '${name}' error: ${e.message}`);
            return SkillRouter.errorJson(`[Reverted] ${e.message}`, { skill: name });
        }
    }
    /** Validate args against meta.params, apply defaults, reject missing required. */
    static bindArgs(meta, args) {
        const out = { ...args };
        for (const p of meta.params || []) {
            const hasValue = out[p.name] !== undefined && out[p.name] !== null;
            if (!hasValue) {
                if (p.required)
                    return { args: out, error: `Missing required parameter: ${p.name}` };
                if (p.default !== undefined)
                    out[p.name] = p.default;
            }
        }
        return { args: out };
    }
    static maybeTruncate(result, verbose) {
        if (verbose || !Array.isArray(result) || result.length <= 10)
            return result;
        return {
            isTruncated: true,
            totalCount: result.length,
            showing: 5,
            items: result.slice(0, 5),
            hint: "Result truncated. Pass 'verbose=true' to see all items.",
        };
    }
    static extractError(result) {
        if (!result || typeof result !== 'object')
            return null;
        if (result.error == null)
            return null;
        if (result.success === true)
            return null;
        const text = String(result.error);
        return text.trim() ? text : null;
    }
    // ---- Manifest ---------------------------------------------------------
    static getManifest() {
        return SkillRouter.buildManifest(CocosSkillAttribute_1.SkillRegistry.all().map((s) => s.meta));
    }
    static getFilteredManifest(queryString) {
        const filters = SkillRouter.parseQuery(queryString);
        if (Object.keys(filters).length === 0)
            return SkillRouter.getManifest();
        let metas = CocosSkillAttribute_1.SkillRegistry.all().map((s) => s.meta);
        if (filters.mode === 'semi-auto' || filters.mode === 'sa')
            metas = metas.filter((m) => SEMI_AUTO_CATEGORIES.has(m.category));
        if (filters.category)
            metas = metas.filter((m) => m.category.toLowerCase() === filters.category.toLowerCase());
        if (filters.operation) {
            const flag = CocosSkillAttribute_1.SkillOperation[SkillRouter.capitalize(filters.operation)];
            if (flag)
                metas = metas.filter((m) => (m.operation & flag) === flag);
        }
        if (filters.tags)
            metas = metas.filter((m) => (m.tags || []).some((t) => t.toLowerCase() === filters.tags.toLowerCase()));
        if (filters.readonly !== undefined)
            metas = metas.filter((m) => !!m.readOnly === (filters.readonly === 'true'));
        if (filters.q) {
            const kw = filters.q.toLowerCase().split(/[\s+]+/).filter(Boolean);
            metas = metas.filter((m) => kw.some((k) => m.name.toLowerCase().includes(k) ||
                (m.description || '').toLowerCase().includes(k) ||
                (m.tags || []).some((t) => t.toLowerCase().includes(k))));
        }
        return SkillRouter.buildManifest(metas, { filtered: true, filters });
    }
    static getRecommendations(queryString) {
        const filters = SkillRouter.parseQuery(queryString);
        const intent = filters.intent || '';
        const topN = Math.min(50, Math.max(1, parseInt(filters.topn, 10) || 10));
        if (!intent.trim()) {
            return JSON.stringify({
                status: 'error',
                error: 'Missing required parameter: intent',
                example: '/skills/recommend?intent=create+node&topN=10',
            });
        }
        const kw = intent.toLowerCase().split(/[\s+_]+/).filter(Boolean);
        const scored = [];
        for (const { meta } of CocosSkillAttribute_1.SkillRegistry.all()) {
            let score = 0;
            const matchedOn = [];
            const nameLower = meta.name.toLowerCase();
            const descLower = (meta.description || '').toLowerCase();
            for (const k of kw) {
                if (nameLower.includes(k))
                    (score += 3), matchedOn.push(`name:${k}`);
                if ((meta.tags || []).some((t) => t.toLowerCase().includes(k)))
                    (score += 2), matchedOn.push(`tag:${k}`);
                if (descLower.includes(k))
                    (score += 1), matchedOn.push(`desc:${k}`);
            }
            if (score > 0)
                scored.push({ meta, score, matchedOn });
        }
        scored.sort((a, b) => b.score - a.score);
        const results = scored.slice(0, topN);
        return JSON.stringify({
            intent,
            topN,
            totalMatches: scored.length,
            results: results.map((r) => ({
                name: r.meta.name,
                description: r.meta.description,
                category: r.meta.category,
                mode: SEMI_AUTO_CATEGORIES.has(r.meta.category) ? 'semi-auto' : 'full-auto',
                score: r.score,
                matchedOn: Array.from(new Set(r.matchedOn)),
                overlapsWith: DATA_OVERLAP[r.meta.name] || null,
            })),
        }, null, 2);
    }
    static buildManifest(metas, extra = {}) {
        return JSON.stringify({
            version: Paths_1.Paths.version,
            editorVersion: Paths_1.Paths.editorVersion,
            totalSkills: metas.length,
            categories: Object.values(CocosSkillAttribute_1.SkillCategory).filter((c) => c !== CocosSkillAttribute_1.SkillCategory.Uncategorized),
            operationTypes: Object.keys(CocosSkillAttribute_1.SkillOperation).filter((k) => isNaN(Number(k))),
            ...extra,
            skills: metas.map((m) => ({
                name: m.name,
                description: m.description,
                category: m.category !== CocosSkillAttribute_1.SkillCategory.Uncategorized ? m.category : null,
                operation: (0, CocosSkillAttribute_1.formatOperation)(m.operation),
                tags: m.tags,
                outputs: m.outputs,
                requiresInput: m.requiresInput,
                readOnly: !!m.readOnly,
                tracksWorkflow: !!m.tracksWorkflow,
                parameters: (m.params || []).map((p) => ({
                    name: p.name,
                    type: p.type,
                    required: !!p.required,
                    defaultValue: p.default !== undefined ? String(p.default) : null,
                })),
            })),
        }, null, 2);
    }
    // ---- Helpers ----------------------------------------------------------
    static successJson(result) {
        return JSON.stringify({ status: 'success', result });
    }
    static errorJson(error, extra = {}) {
        return JSON.stringify({ status: 'error', error, ...extra });
    }
    static parseQuery(qs) {
        const out = {};
        if (!qs)
            return out;
        const raw = qs.startsWith('?') ? qs.slice(1) : qs;
        for (const pair of raw.split('&')) {
            const eq = pair.indexOf('=');
            if (eq <= 0)
                continue;
            out[decodeURIComponent(pair.slice(0, eq)).trim().toLowerCase()] = decodeURIComponent(pair.slice(eq + 1)).trim();
        }
        return out;
    }
    static capitalize(s) {
        return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
    }
}
exports.SkillRouter = SkillRouter;
SkillRouter.chain = Promise.resolve();

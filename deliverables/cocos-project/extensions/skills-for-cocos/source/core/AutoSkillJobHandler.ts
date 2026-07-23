// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoSkillJobHandler = void 0;
const AsyncJobService_1 = require("./AsyncJobService");
const SkillRouter_1 = require("./SkillRouter");
/**
 * Job handler backing Auto-Async mode: runs a queued skill via SkillRouter and
 * stores the result so the Python client can poll /jobs/{id} for it. Registered
 * once at startup. Mirrors Unity's AutoSkillJobHandler.
 */
class AutoSkillJobHandler {
    static register() {
        AsyncJobService_1.AsyncJobService.registerHandler(AutoSkillJobHandler.Kind, async (job, ctx) => {
            const skill = job.metadata.skill;
            const body = job.metadata.body || '{}';
            ctx.progress(10, 'executing', `Running ${skill}`);
            const raw = await SkillRouter_1.SkillRouter.execute(skill, body);
            let parsed;
            try {
                const obj = JSON.parse(raw);
                parsed =
                    obj.status === 'success'
                        ? { success: true, ...(obj.result && typeof obj.result === 'object' ? obj.result : { result: obj.result }) }
                        : { success: false, error: obj.error, message: obj.message };
            }
            catch {
                parsed = { success: false, error: 'Skill returned non-JSON output', raw };
            }
            if (parsed.success === false)
                ctx.fail(parsed.error || `${skill} failed`, 'failed', { raw, parsed });
            else
                ctx.complete(`Completed ${skill}`, { raw, parsed });
        });
    }
}
exports.AutoSkillJobHandler = AutoSkillJobHandler;
AutoSkillJobHandler.Kind = 'auto_skill';

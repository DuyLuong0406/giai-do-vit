// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const WorkflowManager_1 = require("../core/WorkflowManager");
/**
 * Workflow skills — group multiple mutations into an undoable task and roll
 * them back. These manage the workflow session, so they do NOT set
 * tracksWorkflow themselves.
 */
class WorkflowSkills {
    static async workflowTaskStart(args) {
        if (WorkflowManager_1.WorkflowManager.isRecording) {
            return { error: 'A workflow task is already recording. End it before starting another.' };
        }
        const taskId = await WorkflowManager_1.WorkflowManager.beginTask(args.tag, args.description || '');
        return { success: true, taskId, isRecording: true };
    }
    static async workflowTaskEnd(_args) {
        WorkflowManager_1.WorkflowManager.endTask();
        WorkflowManager_1.WorkflowManager.saveHistory();
        return { success: true, isRecording: false };
    }
    static async workflowSessionStatus(_args) {
        const t = WorkflowManager_1.WorkflowManager.currentTask;
        return {
            success: true,
            isRecording: WorkflowManager_1.WorkflowManager.isRecording,
            currentTaskId: t?.id ?? null,
            currentTaskTag: t?.tag ?? null,
            currentTaskDescription: t?.description ?? null,
        };
    }
    static async workflowHistory(_args) {
        return {
            tasks: WorkflowManager_1.WorkflowManager.listHistory().map((t) => ({
                id: t.id,
                tag: t.tag,
                description: t.description,
                startedAt: t.startedAt,
                endedAt: t.endedAt,
                createdCount: t.createdUuids.length,
            })),
        };
    }
    static async workflowUndo(args) {
        const res = await WorkflowManager_1.WorkflowManager.revertTask(args.taskId);
        if (res.error)
            return { error: res.error };
        return { success: true, reverted: res.reverted, removed: res.removed };
    }
}
exports.WorkflowSkills = WorkflowSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'workflow_task_start',
        description: 'Begin a workflow task. Subsequent mutations are grouped under it for rollback.',
        category: CocosSkillAttribute_1.SkillCategory.Workflow,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['workflow', 'task', 'start', 'transaction'],
        outputs: ['success', 'taskId', 'isRecording'],
        params: [
            { name: 'tag', type: 'string', required: true },
            { name: 'description', type: 'string', default: '' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkflowSkills, "workflowTaskStart", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'workflow_task_end',
        description: 'End the current workflow task and persist it to history.',
        category: CocosSkillAttribute_1.SkillCategory.Workflow,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['workflow', 'task', 'end', 'commit'],
        outputs: ['success', 'isRecording'],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkflowSkills, "workflowTaskEnd", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'workflow_session_status',
        description: 'Report whether a workflow task is recording and its identifiers.',
        category: CocosSkillAttribute_1.SkillCategory.Workflow,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['workflow', 'status', 'session'],
        outputs: ['success', 'isRecording', 'currentTaskId', 'currentTaskTag', 'currentTaskDescription'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkflowSkills, "workflowSessionStatus", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'workflow_history',
        description: 'List recent workflow tasks (most recent first).',
        category: CocosSkillAttribute_1.SkillCategory.Workflow,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['workflow', 'history', 'list'],
        outputs: ['tasks'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkflowSkills, "workflowHistory", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'workflow_undo',
        description: 'Roll back a recorded workflow task by id (removes the nodes it created).',
        category: CocosSkillAttribute_1.SkillCategory.Workflow,
        operation: CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['workflow', 'undo', 'rollback', 'revert'],
        outputs: ['success', 'reverted', 'removed'],
        requiresInput: ['taskId'],
        params: [{ name: 'taskId', type: 'string', required: true }],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkflowSkills, "workflowUndo", null);

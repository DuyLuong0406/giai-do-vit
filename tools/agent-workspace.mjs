#!/usr/bin/env node

import Ajv from 'ajv';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptPath = fileURLToPath(import.meta.url);
const frameworkRoot = resolve(dirname(scriptPath), '..');
const schemaRoot = join(frameworkRoot, 'schemas/agent-work');
const workspaceRelativePath = '.agent-work/workspace.json';
const CHROME_VISUAL_EVIDENCE_MODE = 'chrome-visual';
const LOGIC_ONLY_EVIDENCE_MODE = 'logic-only';
const LOGIC_ONLY_CHECK_KEYS = ['logic', 'runtime', 'build'];

export function validateAgentWorkspace(projectPath, options = {}) {
  const model = loadModel(projectPath);
  const errors = [...model.errors];
  const warnings = [...model.warnings];
  const hashCache = createHashCache(model.root, options.full === true);

  if (!model.workspace) return validationResult(model, errors, warnings);

  const layerById = new Map();
  const agentOwner = new Map();
  const scopes = [];

  for (const layer of model.workspace.layers ?? []) {
    if (layerById.has(layer.id)) {
      errors.push(issue('duplicate-layer', `Layer ID is duplicated: ${layer.id}.`));
      continue;
    }
    layerById.set(layer.id, layer);

    if (agentOwner.has(layer.writerAgentId)) {
      errors.push(issue(
        'writer-reused',
        `Writer ${layer.writerAgentId} owns both ${agentOwner.get(layer.writerAgentId)} and ${layer.id}.`,
      ));
    } else {
      agentOwner.set(layer.writerAgentId, layer.id);
    }

    if (layer.writerAgentId === model.workspace.orchestratorAgentId) {
      errors.push(issue(
        'orchestrator-is-writer',
        `Orchestrator ${layer.writerAgentId} cannot be the writer for layer ${layer.id}.`,
      ));
    }

    const agentDirectory = normalizeProjectPath(model.root, layer.agentDirectory);
    if (!agentDirectory) {
      errors.push(issue('agent-directory-path', `Layer ${layer.id} has an unsafe agentDirectory.`));
    } else if (agentDirectory !== `.agent-work/layers/${layer.id}`) {
      errors.push(issue(
        'agent-directory-identity',
        `Layer ${layer.id} must use .agent-work/layers/${layer.id}, found ${agentDirectory}.`,
      ));
    }

    for (const rawScope of layer.writeScopes ?? []) {
      const scope = normalizeProjectPath(model.root, rawScope);
      if (!scope) {
        errors.push(issue('write-scope-path', `Layer ${layer.id} has unsafe write scope: ${rawScope}.`));
        continue;
      }
      scopes.push({ layerId: layer.id, path: scope });
    }
  }

  const qualityConfig = model.workspace.qualityControl;
  const qualityLayer = layerById.get(qualityConfig?.layerId);
  const projectLayer = [...layerById.values()].find((layer) => layer.kind === 'project');
  if (!qualityLayer || qualityLayer.kind !== 'quality-control') {
    errors.push(issue(
      'quality-layer',
      `Quality control must reference a known quality-control layer, found ${qualityConfig?.layerId ?? 'none'}.`,
    ));
  }
  validateExistingFile(
    model.root,
    qualityConfig?.policyPath,
    errors,
    'quality-policy',
    'Workspace quality control',
  );
  if (qualityConfig?.logicOnlyApproval) {
    validateLayerOwnedPath(
      model.root,
      projectLayer,
      qualityConfig.logicOnlyApproval.approvalEvidencePath,
      errors,
      'logic-only-approval-owner',
      'Workspace logic-only QC approval',
    );
    validateExistingFile(
      model.root,
      qualityConfig.logicOnlyApproval.approvalEvidencePath,
      errors,
      'logic-only-approval-evidence',
      'Workspace logic-only QC approval',
    );
    validateFileSha256(
      model.root,
      qualityConfig.logicOnlyApproval.approvalEvidencePath,
      qualityConfig.logicOnlyApproval.approvalEvidenceSha256,
      errors,
      'logic-only-workspace-approval-hash',
      'Workspace logic-only QC approval',
    );
    if (qualityConfig.logicOnlyApproval.snapshotPolicyPath) {
      validateLayerOwnedPath(
        model.root,
        projectLayer,
        qualityConfig.logicOnlyApproval.snapshotPolicyPath,
        errors,
        'logic-only-snapshot-policy-owner',
        'Workspace logic-only snapshot policy',
      );
      validateExistingFile(
        model.root,
        qualityConfig.logicOnlyApproval.snapshotPolicyPath,
        errors,
        'logic-only-snapshot-policy',
        'Workspace logic-only QC approval',
      );
    }
  }
  if (qualityConfig?.defaultEvidenceMode === LOGIC_ONLY_EVIDENCE_MODE
    && !qualityConfig.logicOnlyApproval) {
    errors.push(issue(
      'logic-only-qc-not-approved',
      'Workspace logic-only QC requires an explicit project-owner approval record.',
    ));
  }
  const frameworkConfig = model.workspace.frameworkChangeControl;
  validateExistingFile(
    model.root,
    frameworkConfig?.policyPath,
    errors,
    'framework-boundary-policy',
    'Workspace framework change control',
  );
  const frameworkRequestRoot = normalizeProjectPath(model.root, frameworkConfig?.requestRoot);
  if (frameworkRequestRoot !== '.agent-work/framework-requests') {
    errors.push(issue(
      'framework-request-root',
      `Framework requests must stay project-local at .agent-work/framework-requests, found ${frameworkConfig?.requestRoot ?? 'none'}.`,
    ));
  }

  for (let left = 0; left < scopes.length; left += 1) {
    for (let right = left + 1; right < scopes.length; right += 1) {
      const a = scopes[left];
      const b = scopes[right];
      if (a.layerId !== b.layerId && (containsPath(a.path, b.path) || containsPath(b.path, a.path))) {
        errors.push(issue(
          'overlapping-write-scope',
          `Layers ${a.layerId} (${a.path}) and ${b.layerId} (${b.path}) have overlapping write scopes.`,
        ));
      }
    }
  }

  const agentByLayer = new Map();
  for (const record of model.agents) {
    if (!record.value) continue;
    const agent = record.value;
    if (agentByLayer.has(agent.layerId)) {
      errors.push(issue('duplicate-agent', `More than one agent.json declares layer ${agent.layerId}.`));
      continue;
    }
    agentByLayer.set(agent.layerId, record);
    const layer = layerById.get(agent.layerId);
    if (!layer) {
      errors.push(issue('unknown-agent-layer', `${record.relativePath} declares unknown layer ${agent.layerId}.`));
    } else if (agent.agentId !== layer.writerAgentId) {
      errors.push(issue(
        'agent-writer-mismatch',
        `${record.relativePath} declares ${agent.agentId}; workspace assigns ${layer.writerAgentId}.`,
      ));
    }
  }

  for (const layer of layerById.values()) {
    if (!agentByLayer.has(layer.id)) {
      errors.push(issue('agent-missing', `Layer ${layer.id} is missing ${layer.agentDirectory}/agent.json.`));
    }
  }

  const qualityAgent = agentByLayer.get(qualityConfig?.layerId)?.value;
  if (qualityAgent
    && qualityAgent.defaultCreativeFreedomPercent !== qualityConfig.defaultCreativeFreedomPercent) {
    errors.push(issue(
      'quality-creativity-mismatch',
      `Quality agent default ${qualityAgent.defaultCreativeFreedomPercent ?? 'missing'} does not match workspace default ${qualityConfig.defaultCreativeFreedomPercent}.`,
    ));
  }

  const taskById = new Map();
  const activeByLayer = new Map();
  for (const record of model.tasks) {
    if (!record.value) continue;
    const task = record.value;
    if (taskById.has(task.id)) {
      errors.push(issue('duplicate-task', `Task ID is duplicated: ${task.id}.`));
      continue;
    }
    taskById.set(task.id, record);

    const directoryLayer = taskLayerFromPath(record.relativePath);
    if (directoryLayer !== task.layerId) {
      errors.push(issue(
        'task-directory-owner',
        `${record.relativePath} belongs to ${directoryLayer}, but task declares ${task.layerId}.`,
      ));
    }
    const layer = layerById.get(task.layerId);
    if (!layer) {
      errors.push(issue('unknown-task-layer', `Task ${task.id} declares unknown layer ${task.layerId}.`));
      continue;
    }
    for (const rawPath of task.plannedWritePaths ?? []) {
      const path = normalizeProjectPath(model.root, rawPath);
      if (!path || !layer.writeScopes.some((scope) => containsPath(normalizeSlashes(scope), path))) {
        errors.push(issue(
          'task-write-outside-layer',
          `Task ${task.id} plans ${rawPath}, outside ${task.layerId}'s write scopes.`,
        ));
      }
    }
    if (task.status === 'active') {
      const active = activeByLayer.get(task.layerId) ?? [];
      active.push(task.id);
      activeByLayer.set(task.layerId, active);
    }
  }

  for (const [layerId, activeTasks] of activeByLayer) {
    if (activeTasks.length > 1) {
      errors.push(issue(
        'multiple-active-tasks',
        `Layer ${layerId} has multiple active tasks: ${activeTasks.join(', ')}.`,
      ));
    }
  }

  for (const layer of layerById.values()) {
    const agent = agentByLayer.get(layer.id)?.value;
    if (!agent) continue;
    const activeTasks = activeByLayer.get(layer.id) ?? [];
    if (activeTasks.length === 1) {
      if (agent.activeTaskId !== activeTasks[0]) {
        errors.push(issue(
          'agent-active-task-mismatch',
          `Layer ${layer.id} active task is ${activeTasks[0]}, but agent.json records ${agent.activeTaskId}.`,
        ));
      }
      if (agent.runtimeStatus !== 'running') {
        errors.push(issue(
          'active-agent-not-running',
          `Layer ${layer.id} has an active task but agent status is ${agent.runtimeStatus}.`,
        ));
      }
    } else if (agent.activeTaskId !== null || agent.runtimeStatus === 'running') {
      errors.push(issue(
        'idle-agent-state',
        `Layer ${layer.id} has no active task; activeTaskId must be null and status must not be running.`,
      ));
    }
  }

  const packById = new Map();
  for (const record of model.packs) {
    if (!record.value) continue;
    const pack = record.value;
    if (packById.has(pack.id)) {
      errors.push(issue('duplicate-context-pack', `Context pack ID is duplicated: ${pack.id}.`));
      continue;
    }
    packById.set(pack.id, record);
    if (pack.ownerLayerId !== 'orchestrator' && !layerById.has(pack.ownerLayerId)) {
      errors.push(issue(
        'unknown-pack-owner',
        `Context pack ${pack.id} declares unknown owner ${pack.ownerLayerId}.`,
      ));
    }

    let packTokens = 0;
    for (const entry of pack.entries ?? []) {
      const path = normalizeProjectPath(model.root, entry.path);
      if (!path) {
        errors.push(issue('context-entry-path', `Pack ${pack.id} has unsafe path ${entry.path}.`));
        continue;
      }
      const absolute = join(model.root, ...path.split('/'));
      if (entry.required && (!existsSync(absolute) || !statSync(absolute).isFile())) {
        errors.push(issue('context-entry-missing', `Pack ${pack.id} requires missing file ${path}.`));
        continue;
      }
      if (pack.state === 'pinned' && existsSync(absolute) && statSync(absolute).isFile()) {
        const actualHash = hashCache.hash(absolute);
        if (entry.sha256 !== actualHash) {
          const activeWriter = model.tasks.find((taskRecord) => {
            const task = taskRecord.value;
            const layer = layerById.get(task?.layerId);
            return task?.status === 'active'
              && layer?.writeScopes.some((scope) => containsPath(normalizeSlashes(scope), path))
              && task.plannedWritePaths.some((planned) => containsPath(normalizeSlashes(planned), path));
          })?.value;
          if (activeWriter) {
            warnings.push(issue(
              'context-entry-active-output',
              `Task ${activeWriter.id} changed ${path}; repin affected packs before completion.`,
            ));
          } else {
            errors.push(issue(
              'context-entry-stale',
              `Pack ${pack.id} is stale for ${path}; refresh it before hydration.`,
            ));
          }
        }
      }
      packTokens += entry.tokenEstimate ?? 0;
    }
    if (pack.state === 'pinned' && packTokens > pack.maxTokens) {
      errors.push(issue(
        'context-pack-budget',
        `Pack ${pack.id} estimates ${packTokens} tokens, over maxTokens ${pack.maxTokens}.`,
      ));
    }
    if (pack.state === 'draft') {
      warnings.push(issue('context-pack-draft', `Context pack ${pack.id} has not been pinned.`));
    }
  }

  for (const record of model.packs) {
    const pack = record.value;
    if (!pack) continue;
    for (const dependencyId of pack.dependsOn ?? []) {
      if (!packById.has(dependencyId)) {
        errors.push(issue(
          'context-dependency-missing',
          `Pack ${pack.id} depends on missing pack ${dependencyId}.`,
        ));
      }
    }
  }
  detectPackCycles(packById, errors);

  const requestById = new Map();
  for (const record of model.requests) {
    if (!record.value) continue;
    const request = record.value;
    if (requestById.has(request.id)) {
      errors.push(issue('duplicate-request', `Request ID is duplicated: ${request.id}.`));
      continue;
    }
    requestById.set(request.id, record);
    const source = layerById.get(request.sourceLayerId);
    const target = layerById.get(request.targetLayerId);
    if (!source) errors.push(issue('request-source-layer', `Request ${request.id} has unknown source layer.`));
    if (!target) errors.push(issue('request-target-layer', `Request ${request.id} has unknown target layer.`));
    if (request.sourceLayerId === request.targetLayerId) {
      errors.push(issue('request-same-layer', `Request ${request.id} must cross layer ownership.`));
    }
    const origin = taskById.get(request.originatingTaskId)?.value;
    if (!origin || origin.layerId !== request.sourceLayerId) {
      errors.push(issue(
        'request-origin-task',
        `Request ${request.id} must originate from a task owned by ${request.sourceLayerId}.`,
      ));
    }
    if (target) {
      for (const rawPath of request.requestedPaths ?? []) {
        const path = normalizeProjectPath(model.root, rawPath);
        if (!path || !target.writeScopes.some((scope) => containsPath(normalizeSlashes(scope), path))) {
          errors.push(issue(
            'request-path-owner',
            `Request ${request.id} targets ${rawPath}, outside ${target.id}'s write scopes.`,
          ));
        }
      }
    }
    if (['accepted', 'completed'].includes(request.status)) {
      const targetTask = taskById.get(request.targetTaskId)?.value;
      if (!targetTask || targetTask.layerId !== request.targetLayerId) {
        errors.push(issue(
          'request-target-task',
          `Request ${request.id} must link a task owned by ${request.targetLayerId}.`,
        ));
      }
    }
    if (request.status === 'completed') {
      validateExistingFile(model.root, request.receiptPath, errors, 'request-receipt', `Request ${request.id}`);
    }
    for (const evidencePath of request.evidencePaths ?? []) {
      validateExistingFile(model.root, evidencePath, errors, 'request-evidence', `Request ${request.id}`);
    }
  }

  const frameworkRequestById = new Map();
  for (const record of model.frameworkRequests) {
    if (!record.value) continue;
    const request = record.value;
    if (frameworkRequestById.has(request.id)) {
      errors.push(issue(
        'duplicate-framework-request',
        `Framework change request ID is duplicated: ${request.id}.`,
      ));
      continue;
    }
    frameworkRequestById.set(request.id, record);
    if (request.projectId !== model.workspace.projectId) {
      errors.push(issue(
        'framework-request-project',
        `Framework request ${request.id} belongs to ${request.projectId}, not ${model.workspace.projectId}.`,
      ));
    }
    for (const evidencePath of request.evidencePaths ?? []) {
      validateExistingFile(
        model.root,
        evidencePath,
        errors,
        'framework-request-evidence',
        `Framework request ${request.id}`,
      );
    }
    for (const allowedPath of request.approval?.allowedPaths ?? []) {
      if (!isSafeRepositoryRelativePath(allowedPath)) {
        errors.push(issue(
          'framework-approved-path',
          `Framework request ${request.id} has unsafe approved path ${allowedPath}.`,
        ));
      }
    }
    if (request.approval && request.approval.targetBranch !== frameworkConfig?.targetBranch) {
      errors.push(issue(
        'framework-target-branch',
        `Framework request ${request.id} must target ${frameworkConfig?.targetBranch ?? 'the configured branch'}.`,
      ));
    }
    if (request.delivery?.branch
      && !request.delivery.branch.startsWith(frameworkConfig?.branchPrefix ?? 'codex/')) {
      errors.push(issue(
        'framework-change-branch',
        `Framework request ${request.id} branch must start with ${frameworkConfig?.branchPrefix ?? 'codex/'}.`,
      ));
    }
    if (request.delivery?.targetBranch !== undefined
      && request.delivery.targetBranch !== frameworkConfig?.targetBranch) {
      errors.push(issue(
        'framework-delivery-target',
        `Framework request ${request.id} delivery must target ${frameworkConfig?.targetBranch ?? 'the configured branch'}.`,
      ));
    }
  }


  const qualityById = new Map();
  for (const record of model.qualityChecks) {
    if (!record.value) continue;
    const check = record.value;
    if (qualityById.has(check.id)) {
      errors.push(issue('duplicate-quality-check', `Quality-check ID is duplicated: ${check.id}.`));
      continue;
    }
    qualityById.set(check.id, record);
    const task = taskById.get(check.producerTaskId)?.value;
    if (!task || task.layerId !== check.producerLayerId) {
      errors.push(issue(
        'quality-producer-task',
        `Quality check ${check.id} must reference a task owned by ${check.producerLayerId}.`,
      ));
    } else if (task.quality?.qualityCheckId !== check.id || task.quality?.mode !== 'player-visible') {
      errors.push(issue(
        'quality-task-link',
        `Quality check ${check.id} is not linked by player-visible task ${task.id}.`,
      ));
    }
    const evidenceMode = qualityCheckEvidenceMode(check);
    const configuredMode = task ? configuredTaskEvidenceMode(task, qualityConfig) : undefined;
    const taskIsTerminal = task && ['completed', 'invalidated'].includes(task.status);
    const taskModeIsFrozen = task?.quality?.evidenceMode !== undefined;
    if (task && (!taskIsTerminal || taskModeIsFrozen) && configuredMode !== evidenceMode) {
      errors.push(issue(
        'quality-evidence-mode-mismatch',
        `Quality check ${check.id} uses ${evidenceMode}, but task ${task.id} is configured for ${configuredMode}. Reconfigure the preflight before review.`,
      ));
    }
    if (check.reviewerLayerId !== qualityConfig.layerId) {
      errors.push(issue(
        'quality-reviewer',
        `Quality check ${check.id} must be owned by ${qualityConfig.layerId}.`,
      ));
    }
    if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE) {
      if (!taskIsTerminal && !qualityConfig.logicOnlyApproval) {
        errors.push(issue(
          'logic-only-qc-not-approved',
          `Quality check ${check.id} requires an explicit project-owner logic-only approval.`,
        ));
      }
      if (!taskIsTerminal && qualityConfig.logicOnlyApproval
        && normalizeProjectPath(model.root, check.approvalEvidencePath)
          !== normalizeProjectPath(model.root, qualityConfig.logicOnlyApproval.approvalEvidencePath)) {
        errors.push(issue(
          'logic-only-approval-mismatch',
          `Quality check ${check.id} does not match the current project-owner approval evidence.`,
        ));
      }
      validateExistingFile(
        model.root,
        check.approvalEvidencePath,
        errors,
        'logic-only-approval-evidence',
        `Quality check ${check.id}`,
      );
      validateFileSha256(
        model.root,
        check.approvalEvidencePath,
        check.approvalEvidenceSha256,
        errors,
        'logic-only-approval-hash',
        `Quality check ${check.id}`,
      );
      for (const [path, sha256] of [
        [check.verificationPlanPath, check.verificationPlanSha256],
        [check.executionPreflightPath, check.executionPreflightSha256],
      ]) {
        validateQualityOwnedPath(model.root, qualityLayer, path, errors, `Quality check ${check.id}`);
        validateExistingFile(model.root, path, errors, 'quality-preflight-evidence', `Quality check ${check.id}`);
        validateFileSha256(
          model.root,
          path,
          sha256,
          errors,
          'quality-preflight-hash',
          `Quality check ${check.id}`,
        );
        if (isImageEvidence(model.root, path)) {
          errors.push(issue(
            'quality-logic-only-image',
            `Logic-only QC cannot use screenshot/image preflight evidence: ${path}.`,
          ));
        }
      }
    } else {
      if (check.creativeFreedomPercent !== qualityConfig.defaultCreativeFreedomPercent) {
        warnings.push(issue(
          'quality-creativity-override',
          `Quality check ${check.id} uses ${check.creativeFreedomPercent}% instead of the ${qualityConfig.defaultCreativeFreedomPercent}% project default; require explicit project-owner approval.`,
        ));
      }
      for (const path of [check.targetOutputPackPath, check.resourceReportPath]) {
        validateQualityOwnedPath(model.root, qualityLayer, path, errors, `Quality check ${check.id}`);
        validateExistingFile(model.root, path, errors, 'quality-preflight-evidence', `Quality check ${check.id}`);
      }
    }
    const modeTransitions = check.modeTransitions ?? [];
    for (let transitionIndex = 0; transitionIndex < modeTransitions.length; transitionIndex += 1) {
      const transition = modeTransitions[transitionIndex];
      validateQualityOwnedPath(
        model.root,
        qualityLayer,
        transition.transitionReportPath,
        errors,
        `Quality check ${check.id} mode transition`,
      );
      validateExistingFile(
        model.root,
        transition.transitionReportPath,
        errors,
        'quality-mode-transition-report',
        `Quality check ${check.id}`,
      );
      validateFileSha256(
        model.root,
        transition.transitionReportPath,
        transition.transitionReportSha256,
        errors,
        'quality-mode-transition-hash',
        `Quality check ${check.id}`,
      );
      if ((transition.from === LOGIC_ONLY_EVIDENCE_MODE || transition.to === LOGIC_ONLY_EVIDENCE_MODE)
        && isImageEvidence(model.root, transition.transitionReportPath)) {
        errors.push(issue(
          'quality-logic-only-image',
          `A logic-only mode transition cannot use screenshot/image evidence: ${transition.transitionReportPath}.`,
        ));
      }
      if (transition.from === transition.to) {
        errors.push(issue(
          'quality-mode-transition-noop',
          `Quality check ${check.id} records a no-op evidence-mode transition.`,
        ));
      }
      if (transitionIndex > 0 && modeTransitions[transitionIndex - 1].to !== transition.from) {
        errors.push(issue(
          'quality-mode-transition-chain',
          `Quality check ${check.id} has a discontinuous evidence-mode transition chain at item ${transitionIndex + 1}.`,
        ));
      }
    }
    if (modeTransitions.length > 0 && modeTransitions.at(-1).to !== evidenceMode) {
      errors.push(issue(
        'quality-mode-transition-current',
        `Quality check ${check.id} transition history must end in its current ${evidenceMode} evidence mode.`,
      ));
    }
    for (const round of check.reviewRounds ?? []) {
      if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE) {
        validateQualityOwnedPath(
          model.root,
          qualityLayer,
          round.verificationReportPath,
          errors,
          `Quality check ${check.id} round ${round.round}`,
        );
        validateExistingFile(
          model.root,
          round.verificationReportPath,
          errors,
          'quality-verification-report',
          `Quality check ${check.id} round ${round.round}`,
        );
        validateFileSha256(
          model.root,
          round.verificationReportPath,
          round.verificationReportSha256,
          errors,
          'quality-verification-report-hash',
          `Quality check ${check.id} round ${round.round}`,
        );
        if (isImageEvidence(model.root, round.verificationReportPath)) {
          errors.push(issue(
            'quality-logic-only-image',
            `Logic-only QC cannot use a screenshot/image verification report: ${round.verificationReportPath}.`,
          ));
        }
        const seenEvidence = new Set();
        for (const key of LOGIC_ONLY_CHECK_KEYS) {
          for (const artifact of round.evidence?.[key] ?? []) {
            const path = artifact?.path;
            validateQualityOwnedPath(model.root, qualityLayer, path, errors, `Quality check ${check.id}`);
            validateExistingFile(model.root, path, errors, 'quality-objective-evidence', `Quality check ${check.id}`);
            validateFileSha256(
              model.root,
              path,
              artifact?.sha256,
              errors,
              'quality-objective-evidence-hash',
              `Quality check ${check.id}`,
            );
            if (isImageEvidence(model.root, path)) {
              errors.push(issue(
                'quality-logic-only-image',
                `Logic-only QC cannot use screenshot/image evidence: ${path}.`,
              ));
            }
            const identity = canonicalEvidenceIdentity(model.root, path);
            if (identity && seenEvidence.has(identity)) {
              errors.push(issue(
                'quality-objective-evidence-reused',
                `Logic-only evidence ${path} cannot satisfy more than one evidence bucket.`,
              ));
            }
            if (identity) seenEvidence.add(identity);
          }
        }
      } else {
        validateQualityOwnedPath(
          model.root,
          qualityLayer,
          round.comparisonReportPath,
          errors,
          `Quality check ${check.id} round ${round.round}`,
        );
        validateExistingFile(
          model.root,
          round.comparisonReportPath,
          errors,
          'quality-comparison-report',
          `Quality check ${check.id} round ${round.round}`,
        );
        if (round.browser !== qualityConfig.evidenceBrowser || round.runtime !== qualityConfig.previewRuntime) {
          errors.push(issue(
            'quality-browser-runtime',
            `Quality check ${check.id} round ${round.round} must use ${qualityConfig.previewRuntime} in ${qualityConfig.evidenceBrowser}.`,
          ));
        }
        for (const path of round.evidencePaths ?? []) {
          validateQualityOwnedPath(model.root, qualityLayer, path, errors, `Quality check ${check.id}`);
          validateExistingFile(model.root, path, errors, 'quality-browser-evidence', `Quality check ${check.id}`);
          if (!/\.(png|jpe?g|webp)$/i.test(path)) {
            errors.push(issue('quality-browser-image', `Quality browser evidence must be an image: ${path}.`));
          }
        }
      }
    }
    for (const finding of check.findings ?? []) {
      if (finding.ownerLayerId !== check.producerLayerId) {
        errors.push(issue(
          'quality-finding-owner',
          `Finding ${finding.id} must return to active producer layer ${check.producerLayerId}.`,
        ));
      }
      const allowedDimensions = evidenceMode === LOGIC_ONLY_EVIDENCE_MODE
        ? new Set(LOGIC_ONLY_CHECK_KEYS)
        : new Set(['resource', 'visual', 'game-feel', 'balancing', 'runtime']);
      if (!allowedDimensions.has(finding.dimension)) {
        errors.push(issue(
          'quality-finding-dimension',
          `Finding ${finding.id} dimension ${finding.dimension} is not valid for ${evidenceMode} QC.`,
        ));
      }
      if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE) {
        const findingRound = check.reviewRounds?.find((round) => round.round === finding.round);
        if (findingRound?.checks?.[finding.dimension] !== 'fail') {
          errors.push(issue(
            'quality-finding-check-mismatch',
            `Logic-only finding ${finding.id} must correspond to a failed ${finding.dimension} check in round ${finding.round}.`,
          ));
        }
        const immutableFindingEvidence = new Set(
          (findingRound?.evidence?.[finding.dimension] ?? [])
            .map((artifact) => canonicalEvidenceIdentity(model.root, artifact?.path))
            .filter(Boolean),
        );
        for (const path of finding.evidencePaths ?? []) {
          const identity = canonicalEvidenceIdentity(model.root, path);
          if (!identity || !immutableFindingEvidence.has(identity)) {
            errors.push(issue(
              'quality-finding-evidence-unbound',
              `Logic-only finding ${finding.id} evidence ${path} must be a hashed ${finding.dimension} artifact from round ${finding.round}.`,
            ));
          }
        }
      }
      for (const path of finding.evidencePaths ?? []) {
        validateExistingFile(model.root, path, errors, 'quality-finding-evidence', `Finding ${finding.id}`);
        if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE && isImageEvidence(model.root, path)) {
          errors.push(issue(
            'quality-logic-only-image',
            `Logic-only finding ${finding.id} cannot use screenshot/image evidence: ${path}.`,
          ));
        }
      }
    }
    const latest = check.reviewRounds?.at(-1);
    const openFindings = (check.findings ?? []).filter((finding) => finding.status === 'open');
    if (check.status === 'fix-required' && (latest?.verdict !== 'fix-required' || openFindings.length === 0)) {
      errors.push(issue(
        'quality-fix-state',
        `Quality check ${check.id} is fix-required but lacks a latest failing round with open findings.`,
      ));
    }
    if (check.status === 'fix-required'
      && evidenceMode === LOGIC_ONLY_EVIDENCE_MODE
      && latest
      && !Object.values(latest.checks ?? {}).includes('fail')) {
      errors.push(issue(
        'quality-objective-check-state',
        `Logic-only quality check ${check.id} is fix-required without a failed objective check.`,
      ));
    }
    if (check.status === 'passed') {
      if (latest?.verdict !== 'pass' || openFindings.length > 0) {
        errors.push(issue(
          'quality-pass-state',
          `Quality check ${check.id} cannot pass without a latest PASS round and zero open findings.`,
        ));
      }
      const results = evidenceMode === LOGIC_ONLY_EVIDENCE_MODE ? latest?.checks : latest?.dimensions;
      if (results && Object.values(results).includes('fail')) {
        errors.push(issue('quality-dimension-failed', `Quality check ${check.id} passed with a failed quality check.`));
      }
    }
  }

  for (const record of model.tasks) {
    const task = record.value;
    if (!task) continue;
    if (task.quality?.mode === 'player-visible') {
      const check = qualityById.get(task.quality.qualityCheckId)?.value;
      if (!check) {
        const entry = issue(
          'quality-check-missing',
          `Player-visible task ${task.id} is missing quality check ${task.quality.qualityCheckId}.`,
        );
        if (['active', 'blocked', 'completed', 'invalidated'].includes(task.status)) errors.push(entry);
        else warnings.push(entry);
      } else if (task.status === 'active' && !['ready-for-implementation', 'fix-required', 'passed'].includes(check.status)) {
        errors.push(issue(
          'quality-preflight-not-passed',
          `Active player-visible task ${task.id} has quality status ${check.status}.`,
        ));
      } else if (['completed', 'invalidated'].includes(task.status) && check.status !== 'passed') {
        errors.push(issue(
          'quality-not-passed',
          `Completed player-visible task ${task.id} requires a passed quality check.`,
        ));
      }
    }
    for (const dependencyId of task.dependencies?.taskIds ?? []) {
      if (!taskById.has(dependencyId)) {
        errors.push(issue('task-dependency-missing', `Task ${task.id} depends on missing task ${dependencyId}.`));
      }
    }
    for (const requestId of task.dependencies?.requestIds ?? []) {
      if (!requestById.has(requestId)) {
        errors.push(issue('request-dependency-missing', `Task ${task.id} depends on missing request ${requestId}.`));
      }
    }
    for (const packId of task.contextPackIds ?? []) {
      if (!packById.has(packId)) {
        errors.push(issue('task-context-missing', `Task ${task.id} selects missing pack ${packId}.`));
      }
    }
    if (task.status === 'active') {
      const plan = createHydrationPlan(task, packById, model.root, errors);
      if (plan && plan.tokenEstimate > task.tokenBudget) {
        errors.push(issue(
          'task-context-budget',
          `Task ${task.id} needs ${plan.tokenEstimate} tokens, over budget ${task.tokenBudget}.`,
        ));
      }
    }
    if (task.kind === 'corrective') {
      const cause = taskById.get(task.causedByTaskId)?.value;
      if (!cause || cause.layerId !== task.layerId || cause.status !== 'invalidated') {
        errors.push(issue(
          'corrective-cause',
          `Corrective task ${task.id} must link an invalidated task from the same layer.`,
        ));
      }
      validateExistingFile(
        model.root,
        task.failureEvidencePath,
        errors,
        'corrective-evidence',
        `Corrective task ${task.id}`,
      );
    }
    if (task.status === 'invalidated') {
      validateExistingFile(
        model.root,
        task.invalidation?.evidencePath,
        errors,
        'invalidation-evidence',
        `Invalidated task ${task.id}`,
      );
      const correctiveExists = model.tasks.some(
        (candidate) => candidate.value?.kind === 'corrective'
          && candidate.value.causedByTaskId === task.id,
      );
      if (!correctiveExists) {
        warnings.push(issue(
          'corrective-not-created',
          `Invalidated task ${task.id} does not yet have a corrective task.`,
        ));
      }
    }
    for (const evidencePath of task.completionEvidencePaths ?? []) {
      validateExistingFile(
        model.root,
        evidencePath,
        errors,
        'completion-evidence',
        `Task ${task.id}`,
      );
    }
  }

  hashCache.flush();
  return validationResult(model, errors, warnings);
}

export function refreshContextPacks(projectPath, options = {}) {
  const root = resolve(projectPath);
  const model = loadModel(root);
  if (!model.workspace) throw new Error(formatIssues(model.errors));
  const selected = options.all
    ? model.packs
    : model.packs.filter((record) => record.value?.id === options.packId);
  if (selected.length === 0) {
    throw new Error(options.packId
      ? `Context pack not found: ${options.packId}.`
      : 'Select --all or --pack <pack-id>.');
  }

  const updates = [];
  for (const record of selected) {
    const pack = structuredClone(record.value);
    if (!pack) continue;
    let total = 0;
    for (const entry of pack.entries) {
      const path = normalizeProjectPath(root, entry.path);
      if (!path) throw new Error(`Pack ${pack.id} has unsafe path ${entry.path}.`);
      const absolute = join(root, ...path.split('/'));
      if (!existsSync(absolute) || !statSync(absolute).isFile()) {
        if (entry.required) throw new Error(`Pack ${pack.id} requires missing file ${path}.`);
        entry.sha256 = null;
        entry.tokenEstimate = 0;
        continue;
      }
      const content = readFileSync(absolute);
      entry.sha256 = createHash('sha256').update(content).digest('hex');
      entry.tokenEstimate = Math.max(1, Math.ceil(content.byteLength / 4));
      total += entry.tokenEstimate;
    }
    if (total > pack.maxTokens) {
      throw new Error(
        `Pack ${pack.id} estimates ${total} tokens, over maxTokens ${pack.maxTokens}; split or narrow it.`,
      );
    }
    pack.state = 'pinned';
    pack.generatedAt = new Date().toISOString();
    updates.push({ record, pack, total });
  }

  for (const update of updates) writeJson(update.record.path, update.pack);
  return {
    refreshed: updates.map((update) => ({ id: update.pack.id, tokenEstimate: update.total })),
  };
}

export function buildHydrationPlan(projectPath, taskId, options = {}) {
  const root = resolve(projectPath);
  const validation = validateAgentWorkspace(root);
  if (!validation.valid) throw new Error(formatIssues(validation.errors));
  const model = loadModel(root);
  const taskRecord = model.tasks.find((record) => record.value?.id === taskId);
  if (!taskRecord) throw new Error(`Task not found: ${taskId}.`);
  const task = taskRecord.value;
  if (!['ready', 'active', 'blocked'].includes(task.status)) {
    throw new Error(`Task ${taskId} cannot hydrate while status is ${task.status}.`);
  }
  const packById = new Map(model.packs.map((record) => [record.value?.id, record]).filter(([id]) => id));
  const planErrors = [];
  const plan = createHydrationPlan(task, packById, root, planErrors);
  if (!plan || planErrors.length > 0) throw new Error(formatIssues(planErrors));
  if (plan.tokenEstimate > task.tokenBudget) {
    throw new Error(
      `Task ${task.id} needs ${plan.tokenEstimate} tokens, over budget ${task.tokenBudget}; split the task or packs.`,
    );
  }

  if (options.record !== false) {
    const agentRecord = model.agents.find((record) => record.value?.layerId === task.layerId);
    if (!agentRecord) throw new Error(`Agent record missing for layer ${task.layerId}.`);
    const agent = structuredClone(agentRecord.value);
    agent.lastHydratedTaskId = task.id;
    agent.lastHydratedAt = new Date().toISOString();
    writeJson(agentRecord.path, agent);
  }

  return plan;
}

export function activateTask(projectPath, taskId) {
  const root = resolve(projectPath);
  const plan = buildHydrationPlan(root, taskId);
  const model = loadModel(root);
  const taskRecord = model.tasks.find((record) => record.value?.id === taskId);
  const task = taskRecord.value;
  if (!['ready', 'blocked'].includes(task.status)) {
    throw new Error(`Task ${task.id} cannot activate from ${task.status}.`);
  }
  if (task.quality?.mode === 'player-visible') {
    const check = model.qualityChecks.find(
      (record) => record.value?.id === task.quality.qualityCheckId,
    )?.value;
    if (!check || check.status !== 'ready-for-implementation') {
      throw new Error(
        `Player-visible task ${task.id} requires a ready-for-implementation quality preflight before activation.`,
      );
    }
  }
  const active = model.tasks.find(
    (record) => record.value?.layerId === task.layerId && record.value.status === 'active',
  );
  if (active) throw new Error(`Layer ${task.layerId} already has active task ${active.value.id}.`);
  const agentRecord = model.agents.find((record) => record.value?.layerId === task.layerId);
  const updatedTask = { ...task, status: 'active' };
  const updatedAgent = {
    ...agentRecord.value,
    runtimeStatus: 'running',
    activeTaskId: task.id,
  };
  writeJson(taskRecord.path, updatedTask);
  writeJson(agentRecord.path, updatedAgent);
  return { taskId: task.id, layerId: task.layerId, hydration: plan };
}

export function completeTask(projectPath, taskId, evidencePaths) {
  const root = resolve(projectPath);
  const validation = validateAgentWorkspace(root);
  if (!validation.valid) throw new Error(formatIssues(validation.errors));
  const model = loadModel(root);
  const taskRecord = model.tasks.find((record) => record.value?.id === taskId);
  if (!taskRecord) throw new Error(`Task not found: ${taskId}.`);
  const task = taskRecord.value;
  if (task.status !== 'active') throw new Error(`Task ${task.id} is not active.`);
  if (task.quality?.mode === 'player-visible') {
    const check = model.qualityChecks.find(
      (record) => record.value?.id === task.quality.qualityCheckId,
    )?.value;
    if (!check || check.status !== 'passed') {
      throw new Error(`Player-visible task ${task.id} cannot complete before independent QC PASS.`);
    }
  }
  for (const path of evidencePaths) {
    const errors = [];
    validateExistingFile(root, path, errors, 'completion-evidence', `Task ${task.id}`);
    if (errors.length > 0) throw new Error(formatIssues(errors));
  }
  if (evidencePaths.length === 0) throw new Error('At least one completion evidence path is required.');
  const agentRecord = model.agents.find((record) => record.value?.layerId === task.layerId);
  const layer = model.workspace.layers.find((candidate) => candidate.id === task.layerId);
  for (const packRecord of model.packs) {
    const affectsOwnedOutput = packRecord.value?.entries.some((entry) => {
      const path = normalizeProjectPath(root, entry.path);
      return path && layer.writeScopes.some((scope) => containsPath(normalizeSlashes(scope), path));
    });
    if (affectsOwnedOutput) refreshContextPacks(root, { packId: packRecord.value.id });
  }
  writeJson(taskRecord.path, {
    ...task,
    status: 'completed',
    completionEvidencePaths: evidencePaths,
  });
  writeJson(agentRecord.path, {
    ...agentRecord.value,
    runtimeStatus: 'stopped',
    activeTaskId: null,
  });
  return { taskId: task.id, status: 'completed', evidencePaths };
}

export function prepareQualityCheck(projectPath, input) {
  const root = resolve(projectPath);
  const validation = validateAgentWorkspace(root);
  const blockingErrors = validation.errors.filter((entry) => entry.code !== 'quality-check-missing');
  if (blockingErrors.length > 0) throw new Error(formatIssues(blockingErrors));
  const model = loadModel(root);
  const task = model.tasks.find((record) => record.value?.id === input.taskId)?.value;
  if (!task) throw new Error(`Task not found: ${input.taskId}.`);
  if (!['proposed', 'ready', 'blocked'].includes(task.status)) {
    throw new Error(`Quality preflight for ${task.id} must finish before task activation.`);
  }
  if (task.quality?.mode !== 'player-visible' || !task.quality.qualityCheckId) {
    throw new Error(`Task ${task.id} must declare player-visible quality and a quality-check ID.`);
  }
  const checkId = task.quality.qualityCheckId;
  const destination = join(root, '.agent-work', 'quality', `${checkId}.json`);
  if (existsSync(destination)) throw new Error(`Quality check already exists: ${checkId}.`);
  const qualityConfig = model.workspace.qualityControl;
  const qualityLayer = model.workspace.layers.find((layer) => layer.id === qualityConfig.layerId);
  const evidenceMode = configuredTaskEvidenceMode(task, qualityConfig);
  let check;
  if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE) {
    const approval = qualityConfig.logicOnlyApproval;
    if (!approval) {
      throw new Error('Logic-only QC requires an explicit project-owner approval record.');
    }
    const approvalErrors = [];
    validateExistingFile(
      root,
      approval.approvalEvidencePath,
      approvalErrors,
      'logic-only-approval-evidence',
      `Quality check ${checkId}`,
    );
    for (const path of [input.verificationPlanPath, input.executionPreflightPath]) {
      validateQualityOwnedPath(root, qualityLayer, path, approvalErrors, `Quality check ${checkId}`);
      validateExistingFile(root, path, approvalErrors, 'quality-preflight-evidence', `Quality check ${checkId}`);
      if (isImageEvidence(root, path)) {
        approvalErrors.push(issue(
          'quality-logic-only-image',
          `Logic-only QC cannot use screenshot/image preflight evidence: ${path}.`,
        ));
      }
    }
    if (approvalErrors.length > 0) throw new Error(formatIssues(approvalErrors));
    if (!['pass', 'blocked'].includes(input.preflightStatus)) {
      throw new Error('Logic-only preflight status must be pass or blocked.');
    }
    check = {
      schemaVersion: 1,
      id: checkId,
      producerTaskId: task.id,
      producerLayerId: task.layerId,
      reviewerLayerId: qualityConfig.layerId,
      evidenceMode: LOGIC_ONLY_EVIDENCE_MODE,
      status: input.preflightStatus === 'pass' ? 'ready-for-implementation' : 'preflight-blocked',
      approvalEvidencePath: normalizeProjectPath(root, approval.approvalEvidencePath),
      approvalEvidenceSha256: hashProjectFile(root, approval.approvalEvidencePath),
      verificationPlanPath: normalizeProjectPath(root, input.verificationPlanPath),
      verificationPlanSha256: hashProjectFile(root, input.verificationPlanPath),
      executionPreflightPath: normalizeProjectPath(root, input.executionPreflightPath),
      executionPreflightSha256: hashProjectFile(root, input.executionPreflightPath),
      preflightStatus: input.preflightStatus,
      reviewRounds: [],
      findings: [],
    };
  } else {
    for (const path of [input.targetOutputPackPath, input.resourceReportPath]) {
      const errors = [];
      validateQualityOwnedPath(root, qualityLayer, path, errors, `Quality check ${checkId}`);
      validateExistingFile(root, path, errors, 'quality-preflight-evidence', `Quality check ${checkId}`);
      if (errors.length > 0) throw new Error(formatIssues(errors));
    }
    if (!['pass', 'blocked'].includes(input.resourceStatus)) {
      throw new Error('Resource status must be pass or blocked.');
    }
    const creativeFreedomPercent = input.creativeFreedomPercent
      ?? qualityConfig.defaultCreativeFreedomPercent;
    if (!Number.isInteger(creativeFreedomPercent)
      || creativeFreedomPercent < 0
      || creativeFreedomPercent > 100) {
      throw new Error('Creative freedom percent must be an integer from 0 to 100.');
    }
    check = {
      schemaVersion: 1,
      id: checkId,
      producerTaskId: task.id,
      producerLayerId: task.layerId,
      reviewerLayerId: qualityConfig.layerId,
      status: input.resourceStatus === 'pass' ? 'ready-for-implementation' : 'preflight-blocked',
      creativeFreedomPercent,
      targetOutputPackPath: normalizeProjectPath(root, input.targetOutputPackPath),
      resourceReportPath: normalizeProjectPath(root, input.resourceReportPath),
      resourceStatus: input.resourceStatus,
      reviewRounds: [],
      findings: [],
    };
  }
  const schemaErrors = [];
  const validator = loadValidators(schemaErrors).quality;
  if (!validator(check)) {
    for (const error of validator.errors ?? []) {
      schemaErrors.push(issue('schema', `/quality${error.instancePath || '/'} ${error.message ?? 'is invalid'}.`));
    }
  }
  if (schemaErrors.length > 0) throw new Error(formatIssues(schemaErrors));
  writeValidatedQualityCheck(root, destination, check);
  return check;
}

export function reconfigureQualityCheck(projectPath, input) {
  const root = resolve(projectPath);
  const validation = validateAgentWorkspace(root);
  const blockingErrors = validation.errors.filter(
    (entry) => entry.code !== 'quality-evidence-mode-mismatch',
  );
  if (blockingErrors.length > 0) throw new Error(formatIssues(blockingErrors));
  const model = loadModel(root);
  const record = model.qualityChecks.find((candidate) => candidate.value?.id === input.checkId);
  if (!record) throw new Error(`Quality check not found: ${input.checkId}.`);
  const previous = record.value;
  const task = model.tasks.find((candidate) => candidate.value?.id === previous.producerTaskId)?.value;
  if (!task || !['proposed', 'ready', 'blocked', 'active'].includes(task.status)) {
    throw new Error(`Quality check ${previous.id} can only be reconfigured before task completion.`);
  }
  if ((previous.reviewRounds?.length ?? 0) > 0 || (previous.findings?.length ?? 0) > 0) {
    throw new Error(`Quality check ${previous.id} cannot change evidence mode after review has started.`);
  }
  if (!['preflight-blocked', 'ready-for-implementation'].includes(previous.status)) {
    throw new Error(`Quality check ${previous.id} cannot reconfigure from ${previous.status}.`);
  }
  const qualityConfig = model.workspace.qualityControl;
  const nextMode = configuredTaskEvidenceMode(task, qualityConfig);
  const previousMode = qualityCheckEvidenceMode(previous);
  if (nextMode === previousMode) {
    throw new Error(`Quality check ${previous.id} is already configured for ${nextMode}.`);
  }
  const qualityLayer = model.workspace.layers.find((layer) => layer.id === qualityConfig.layerId);
  const transitionErrors = [];
  validateQualityOwnedPath(
    root,
    qualityLayer,
    input.transitionReportPath,
    transitionErrors,
    `Quality check ${previous.id} mode transition`,
  );
  validateExistingFile(
    root,
    input.transitionReportPath,
    transitionErrors,
    'quality-mode-transition-report',
    `Quality check ${previous.id}`,
  );
  if (isImageEvidence(root, input.transitionReportPath)) {
    transitionErrors.push(issue(
      'quality-logic-only-image',
      `A logic-only mode transition cannot use screenshot/image evidence: ${input.transitionReportPath}.`,
    ));
  }
  if (transitionErrors.length > 0) throw new Error(formatIssues(transitionErrors));
  const modeTransitions = [
    ...(previous.modeTransitions ?? []),
    {
      from: previousMode,
      to: nextMode,
      transitionReportPath: normalizeProjectPath(root, input.transitionReportPath),
      transitionReportSha256: hashProjectFile(root, input.transitionReportPath),
      changedAt: new Date().toISOString(),
    },
  ];

  let check;
  if (nextMode === LOGIC_ONLY_EVIDENCE_MODE) {
    const approval = qualityConfig.logicOnlyApproval;
    if (!approval) {
      throw new Error('Logic-only QC requires an explicit project-owner approval record.');
    }
    const errors = [];
    validateExistingFile(
      root,
      approval.approvalEvidencePath,
      errors,
      'logic-only-approval-evidence',
      `Quality check ${previous.id}`,
    );
    for (const path of [input.verificationPlanPath, input.executionPreflightPath]) {
      validateQualityOwnedPath(root, qualityLayer, path, errors, `Quality check ${previous.id}`);
      validateExistingFile(root, path, errors, 'quality-preflight-evidence', `Quality check ${previous.id}`);
      if (isImageEvidence(root, path)) {
        errors.push(issue(
          'quality-logic-only-image',
          `Logic-only QC cannot use screenshot/image preflight evidence: ${path}.`,
        ));
      }
    }
    if (errors.length > 0) throw new Error(formatIssues(errors));
    if (!['pass', 'blocked'].includes(input.preflightStatus)) {
      throw new Error('Logic-only preflight status must be pass or blocked.');
    }
    if (task.status === 'active' && input.preflightStatus !== 'pass') {
      throw new Error(`Active task ${task.id} cannot adopt a blocked logic-only preflight.`);
    }
    check = {
      schemaVersion: 1,
      id: previous.id,
      producerTaskId: previous.producerTaskId,
      producerLayerId: previous.producerLayerId,
      reviewerLayerId: previous.reviewerLayerId,
      evidenceMode: LOGIC_ONLY_EVIDENCE_MODE,
      status: input.preflightStatus === 'pass' ? 'ready-for-implementation' : 'preflight-blocked',
      approvalEvidencePath: normalizeProjectPath(root, approval.approvalEvidencePath),
      approvalEvidenceSha256: hashProjectFile(root, approval.approvalEvidencePath),
      verificationPlanPath: normalizeProjectPath(root, input.verificationPlanPath),
      verificationPlanSha256: hashProjectFile(root, input.verificationPlanPath),
      executionPreflightPath: normalizeProjectPath(root, input.executionPreflightPath),
      executionPreflightSha256: hashProjectFile(root, input.executionPreflightPath),
      preflightStatus: input.preflightStatus,
      modeTransitions,
      reviewRounds: [],
      findings: [],
    };
  } else {
    const errors = [];
    for (const path of [input.targetOutputPackPath, input.resourceReportPath]) {
      validateQualityOwnedPath(root, qualityLayer, path, errors, `Quality check ${previous.id}`);
      validateExistingFile(root, path, errors, 'quality-preflight-evidence', `Quality check ${previous.id}`);
    }
    if (errors.length > 0) throw new Error(formatIssues(errors));
    if (!['pass', 'blocked'].includes(input.resourceStatus)) {
      throw new Error('Resource status must be pass or blocked.');
    }
    if (task.status === 'active' && input.resourceStatus !== 'pass') {
      throw new Error(`Active task ${task.id} cannot adopt a blocked Chrome visual preflight.`);
    }
    const creativeFreedomPercent = input.creativeFreedomPercent
      ?? qualityConfig.defaultCreativeFreedomPercent;
    if (!Number.isInteger(creativeFreedomPercent)
      || creativeFreedomPercent < 0
      || creativeFreedomPercent > 100) {
      throw new Error('Creative freedom percent must be an integer from 0 to 100.');
    }
    check = {
      schemaVersion: 1,
      id: previous.id,
      producerTaskId: previous.producerTaskId,
      producerLayerId: previous.producerLayerId,
      reviewerLayerId: previous.reviewerLayerId,
      status: input.resourceStatus === 'pass' ? 'ready-for-implementation' : 'preflight-blocked',
      creativeFreedomPercent,
      targetOutputPackPath: normalizeProjectPath(root, input.targetOutputPackPath),
      resourceReportPath: normalizeProjectPath(root, input.resourceReportPath),
      resourceStatus: input.resourceStatus,
      modeTransitions,
      reviewRounds: [],
      findings: [],
    };
  }
  const schemaErrors = [];
  const validator = loadValidators(schemaErrors).quality;
  if (!validator(check)) {
    for (const error of validator.errors ?? []) {
      schemaErrors.push(issue('schema', `/quality${error.instancePath || '/'} ${error.message ?? 'is invalid'}.`));
    }
  }
  if (schemaErrors.length > 0) throw new Error(formatIssues(schemaErrors));
  writeValidatedQualityCheck(root, record.path, check);
  return check;
}

export function recordQualityReview(projectPath, input) {
  const root = resolve(projectPath);
  const validation = validateAgentWorkspace(root);
  if (!validation.valid) throw new Error(formatIssues(validation.errors));
  const model = loadModel(root);
  const record = model.qualityChecks.find((candidate) => candidate.value?.id === input.checkId);
  if (!record) throw new Error(`Quality check not found: ${input.checkId}.`);
  const check = structuredClone(record.value);
  const task = model.tasks.find((candidate) => candidate.value?.id === check.producerTaskId)?.value;
  if (!task || task.status !== 'active') {
    throw new Error(`Quality review requires active producer task ${check.producerTaskId}.`);
  }
  if (!['ready-for-implementation', 'fix-required'].includes(check.status)) {
    throw new Error(`Quality check ${check.id} cannot review from ${check.status}.`);
  }
  if (!['fix-required', 'pass'].includes(input.verdict)) {
    throw new Error('Quality verdict must be fix-required or pass.');
  }
  const evidenceMode = qualityCheckEvidenceMode(check);
  const qualityLayer = model.workspace.layers.find(
    (layer) => layer.id === model.workspace.qualityControl.layerId,
  );
  const reportErrors = [];
  let reviewResult;
  if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE) {
    if (input.browser !== undefined
      || input.viewport !== undefined
      || (input.evidencePaths?.length ?? 0) > 0
      || Object.values(input.dimensions ?? {}).some((value) => value !== undefined)) {
      throw new Error('Logic-only QC does not accept browser, viewport, screenshot or subjective dimension input.');
    }
    validateQualityOwnedPath(
      root,
      qualityLayer,
      input.verificationReportPath,
      reportErrors,
      `Quality check ${check.id}`,
    );
    validateExistingFile(
      root,
      input.verificationReportPath,
      reportErrors,
      'quality-verification-report',
      `Quality check ${check.id}`,
    );
    if (isImageEvidence(root, input.verificationReportPath)) {
      reportErrors.push(issue(
        'quality-logic-only-image',
        `Logic-only QC cannot use a screenshot/image verification report: ${input.verificationReportPath}.`,
      ));
    }
    const checks = input.checks ?? {};
    const evidence = input.objectiveEvidence ?? {};
    const seenEvidence = new Set();
    for (const key of LOGIC_ONLY_CHECK_KEYS) {
      if (!['pass', 'fail'].includes(checks[key])) {
        throw new Error(`Logic-only quality check ${key} must be pass or fail.`);
      }
      if (!Array.isArray(evidence[key]) || evidence[key].length === 0) {
        reportErrors.push(issue(
          'quality-objective-evidence',
          `Logic-only QC requires at least one ${key} evidence path.`,
        ));
        continue;
      }
      for (const path of evidence[key]) {
        validateQualityOwnedPath(root, qualityLayer, path, reportErrors, `Quality check ${check.id}`);
        validateExistingFile(root, path, reportErrors, 'quality-objective-evidence', `Quality check ${check.id}`);
        if (isImageEvidence(root, path)) {
          reportErrors.push(issue(
            'quality-logic-only-image',
            `Logic-only QC cannot use screenshot/image evidence: ${path}.`,
          ));
        }
        const identity = canonicalEvidenceIdentity(root, path);
        if (identity && seenEvidence.has(identity)) {
          reportErrors.push(issue(
            'quality-objective-evidence-reused',
            `Logic-only evidence ${path} cannot satisfy more than one evidence bucket.`,
          ));
        }
        if (identity) seenEvidence.add(identity);
      }
    }
    reviewResult = { checks, evidence };
  } else {
    if (Object.values(input.checks ?? {}).some((value) => value !== undefined)
      || Object.values(input.objectiveEvidence ?? {}).some((paths) => (paths?.length ?? 0) > 0)) {
      throw new Error('Chrome visual QC does not accept logic-only objective evidence fields.');
    }
    validateQualityOwnedPath(root, qualityLayer, input.comparisonReportPath, reportErrors, `Quality check ${check.id}`);
    validateExistingFile(root, input.comparisonReportPath, reportErrors, 'quality-comparison-report', `Quality check ${check.id}`);
    if (!Array.isArray(input.evidencePaths) || input.evidencePaths.length === 0) {
      reportErrors.push(issue('quality-browser-evidence', 'At least one Chrome screenshot is required.'));
    }
    for (const path of input.evidencePaths ?? []) {
      validateQualityOwnedPath(root, qualityLayer, path, reportErrors, `Quality check ${check.id}`);
      validateExistingFile(root, path, reportErrors, 'quality-browser-evidence', `Quality check ${check.id}`);
      if (!/\.(png|jpe?g|webp)$/i.test(path)) {
        reportErrors.push(issue('quality-browser-image', `Quality browser evidence must be an image: ${path}.`));
      }
    }
    const dimensions = input.dimensions ?? {};
    for (const key of ['visual', 'gameFeel', 'balancing']) {
      if (!['pass', 'fail', 'not-applicable'].includes(dimensions[key])) {
        throw new Error(`Quality dimension ${key} must be pass, fail or not-applicable.`);
      }
    }
    reviewResult = { dimensions };
  }
  if (!Array.isArray(input.scenarioIds) || input.scenarioIds.length === 0) {
    reportErrors.push(issue('quality-scenarios', 'At least one reviewed scenario ID is required.'));
  }
  if (reportErrors.length > 0) throw new Error(formatIssues(reportErrors));
  const resolved = new Set(input.resolvedFindingIds ?? []);
  for (const finding of check.findings) {
    if (resolved.has(finding.id) && finding.status === 'open') {
      finding.status = 'resolved';
      finding.resolvedAt = new Date().toISOString();
    }
  }
  const roundNumber = check.reviewRounds.length + 1;
  const newFindings = input.findings ?? [];
  if (input.verdict === 'fix-required' && newFindings.length === 0) {
    throw new Error('FIX_REQUIRED needs at least one new finding.');
  }
  if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE
    && input.verdict === 'fix-required'
    && !Object.values(reviewResult.checks).includes('fail')) {
    throw new Error('Logic-only FIX_REQUIRED needs at least one failed objective check.');
  }
  const existingIds = new Set(check.findings.map((finding) => finding.id));
  for (const finding of newFindings) {
    if (existingIds.has(finding.id)) throw new Error(`Finding ID already exists: ${finding.id}.`);
    if (finding.ownerLayerId !== check.producerLayerId) {
      throw new Error(`Finding ${finding.id} must return to producer layer ${check.producerLayerId}.`);
    }
    if (!Array.isArray(finding.evidencePaths) || finding.evidencePaths.length === 0) {
      throw new Error(`Finding ${finding.id} requires evidence.`);
    }
    const allowedDimensions = evidenceMode === LOGIC_ONLY_EVIDENCE_MODE
      ? new Set(LOGIC_ONLY_CHECK_KEYS)
      : new Set(['resource', 'visual', 'game-feel', 'balancing', 'runtime']);
    if (!allowedDimensions.has(finding.dimension)) {
      throw new Error(`Finding ${finding.id} dimension ${finding.dimension} is invalid for ${evidenceMode} QC.`);
    }
    if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE
      && reviewResult.checks[finding.dimension] !== 'fail') {
      throw new Error(`Logic-only finding ${finding.id} must correspond to a failed ${finding.dimension} check.`);
    }
    if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE) {
      const immutableFindingEvidence = new Set(
        (reviewResult.evidence[finding.dimension] ?? [])
          .map((path) => canonicalEvidenceIdentity(root, path))
          .filter(Boolean),
      );
      for (const path of finding.evidencePaths) {
        const identity = canonicalEvidenceIdentity(root, path);
        if (!identity || !immutableFindingEvidence.has(identity)) {
          throw new Error(
            `Logic-only finding ${finding.id} evidence ${path} must be included in its hashed ${finding.dimension} bucket.`,
          );
        }
      }
    }
    for (const path of finding.evidencePaths) {
      const errors = [];
      validateExistingFile(root, path, errors, 'quality-finding-evidence', `Finding ${finding.id}`);
      if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE && isImageEvidence(root, path)) {
        errors.push(issue(
          'quality-logic-only-image',
          `Logic-only finding ${finding.id} cannot use screenshot/image evidence: ${path}.`,
        ));
      }
      if (errors.length > 0) throw new Error(formatIssues(errors));
    }
    check.findings.push({
      id: finding.id,
      round: roundNumber,
      dimension: finding.dimension,
      severity: finding.severity,
      status: 'open',
      summary: finding.summary,
      ownerLayerId: finding.ownerLayerId,
      evidencePaths: finding.evidencePaths.map((path) => normalizeProjectPath(root, path)),
    });
    existingIds.add(finding.id);
  }
  const openFindings = check.findings.filter((finding) => finding.status === 'open');
  if (input.verdict === 'pass') {
    const results = evidenceMode === LOGIC_ONLY_EVIDENCE_MODE
      ? reviewResult.checks
      : reviewResult.dimensions;
    if (Object.values(results).includes('fail')) {
      throw new Error('PASS cannot contain a failed quality check.');
    }
    if (openFindings.length > 0) {
      throw new Error(`PASS requires every finding resolved; still open: ${openFindings.map((entry) => entry.id).join(', ')}.`);
    }
  }
  const findingIds = newFindings.map((finding) => finding.id);
  if (evidenceMode === LOGIC_ONLY_EVIDENCE_MODE) {
    check.reviewRounds.push({
      round: roundNumber,
      verdict: input.verdict,
      verificationReportPath: normalizeProjectPath(root, input.verificationReportPath),
      verificationReportSha256: hashProjectFile(root, input.verificationReportPath),
      scenarioIds: input.scenarioIds,
      checks: reviewResult.checks,
      evidence: Object.fromEntries(LOGIC_ONLY_CHECK_KEYS.map((key) => [
        key,
        reviewResult.evidence[key].map((path) => ({
          path: normalizeProjectPath(root, path),
          sha256: hashProjectFile(root, path),
        })),
      ])),
      findingIds,
      reviewedAt: new Date().toISOString(),
    });
  } else {
    check.reviewRounds.push({
      round: roundNumber,
      verdict: input.verdict,
      comparisonReportPath: normalizeProjectPath(root, input.comparisonReportPath),
      browser: model.workspace.qualityControl.evidenceBrowser,
      runtime: model.workspace.qualityControl.previewRuntime,
      viewport: input.viewport,
      scenarioIds: input.scenarioIds,
      evidencePaths: input.evidencePaths.map((path) => normalizeProjectPath(root, path)),
      dimensions: reviewResult.dimensions,
      findingIds,
      reviewedAt: new Date().toISOString(),
    });
  }
  check.status = input.verdict === 'pass' ? 'passed' : 'fix-required';
  const schemaErrors = [];
  const validator = loadValidators(schemaErrors).quality;
  if (!validator(check)) {
    for (const error of validator.errors ?? []) {
      schemaErrors.push(issue('schema', `/quality${error.instancePath || '/'} ${error.message ?? 'is invalid'}.`));
    }
  }
  if (schemaErrors.length > 0) throw new Error(formatIssues(schemaErrors));
  writeValidatedQualityCheck(root, record.path, check);
  return check;
}

export function createCrossLayerRequest(projectPath, input) {
  const root = resolve(projectPath);
  const validation = validateAgentWorkspace(root);
  if (!validation.valid) throw new Error(formatIssues(validation.errors));
  const model = loadModel(root);
  const sourceTask = model.tasks.find((record) => record.value?.id === input.originatingTaskId)?.value;
  if (!sourceTask || sourceTask.layerId !== input.sourceLayerId) {
    throw new Error(`Originating task must belong to ${input.sourceLayerId}.`);
  }
  const target = model.workspace.layers.find((layer) => layer.id === input.targetLayerId);
  if (!target || input.targetLayerId === input.sourceLayerId) {
    throw new Error('Cross-layer request must name a different, known target layer.');
  }
  for (const rawPath of input.requestedPaths) {
    const path = normalizeProjectPath(root, rawPath);
    if (!path || !target.writeScopes.some((scope) => containsPath(normalizeSlashes(scope), path))) {
      throw new Error(`Requested path ${rawPath} is not owned by ${target.id}.`);
    }
  }
  for (const evidencePath of input.evidencePaths) {
    const evidenceErrors = [];
    validateExistingFile(root, evidencePath, evidenceErrors, 'request-evidence', `Request ${input.id}`);
    if (evidenceErrors.length > 0) throw new Error(formatIssues(evidenceErrors));
  }
  const destination = join(root, '.agent-work', 'requests', `${input.id}.json`);
  if (existsSync(destination)) throw new Error(`Request already exists: ${input.id}.`);
  const request = {
    schemaVersion: 1,
    id: input.id,
    sourceLayerId: input.sourceLayerId,
    targetLayerId: input.targetLayerId,
    originatingTaskId: input.originatingTaskId,
    title: input.title,
    requestedBehavior: input.requestedBehavior,
    requestedPaths: input.requestedPaths,
    acceptanceCriteria: input.acceptanceCriteria,
    evidencePaths: input.evidencePaths,
    status: 'draft',
  };
  const schemaErrors = [];
  const requestValidator = loadValidators(schemaErrors).request;
  if (!requestValidator(request)) {
    for (const error of requestValidator.errors ?? []) {
      schemaErrors.push(issue('schema', `/request${error.instancePath || '/'} ${error.message ?? 'is invalid'}.`));
    }
  }
  if (schemaErrors.length > 0) throw new Error(formatIssues(schemaErrors));
  mkdirSync(dirname(destination), { recursive: true });
  writeJson(destination, request);
  const after = validateAgentWorkspace(root);
  if (!after.valid) throw new Error(formatIssues(after.errors));
  return request;
}

export function invalidateCompletedTask(projectPath, input) {
  const root = resolve(projectPath);
  const validation = validateAgentWorkspace(root);
  if (!validation.valid) throw new Error(formatIssues(validation.errors));
  const model = loadModel(root);
  const oldRecord = model.tasks.find((record) => record.value?.id === input.taskId);
  if (!oldRecord) throw new Error(`Task not found: ${input.taskId}.`);
  const oldTask = oldRecord.value;
  if (oldTask.status !== 'completed') {
    throw new Error(`Only completed tasks can be invalidated; ${oldTask.id} is ${oldTask.status}.`);
  }
  if (model.tasks.some((record) => record.value?.id === input.newTaskId)) {
    throw new Error(`Task already exists: ${input.newTaskId}.`);
  }
  const evidencePath = normalizeProjectPath(root, input.evidencePath);
  if (!evidencePath) throw new Error(`Unsafe failure evidence path: ${input.evidencePath}.`);
  const evidenceAbsolute = join(root, ...evidencePath.split('/'));
  if (!existsSync(evidenceAbsolute) || !statSync(evidenceAbsolute).isFile()) {
    throw new Error(`Failure evidence does not exist: ${evidencePath}.`);
  }

  const packId = `corrective-${input.newTaskId}`;
  if (!/^[a-z][a-z0-9-]{1,95}$/.test(packId)) {
    throw new Error(`Generated corrective context-pack ID is invalid or too long: ${packId}.`);
  }
  const packPath = join(root, '.agent-work', 'generated', 'context-packs', `${packId}.json`);
  const evidenceContent = readFileSync(evidenceAbsolute);
  const evidenceTokens = Math.max(1, Math.ceil(evidenceContent.byteLength / 4));
  const pack = {
    schemaVersion: 1,
    id: packId,
    ownerLayerId: oldTask.layerId,
    purpose: `Failure evidence for corrective task ${input.newTaskId}.`,
    state: 'pinned',
    immutableToWorkers: true,
    maxTokens: Math.max(256, evidenceTokens),
    dependsOn: [],
    generatedAt: new Date().toISOString(),
    entries: [{
      path: evidencePath,
      purpose: `Failure ${input.failureId}: ${input.summary}`,
      required: true,
      sha256: createHash('sha256').update(evidenceContent).digest('hex'),
      tokenEstimate: evidenceTokens,
    }],
  };
  const invalidatedAt = new Date().toISOString();
  const invalidatedTask = {
    ...oldTask,
    status: 'invalidated',
    invalidation: {
      failureId: input.failureId,
      summary: input.summary,
      evidencePath,
      invalidatedAt,
    },
  };
  const sourceQualityCheck = oldTask.quality?.mode === 'player-visible'
    ? model.qualityChecks.find(
      (record) => record.value?.id === oldTask.quality.qualityCheckId,
    )?.value
    : undefined;
  if (oldTask.quality?.mode === 'player-visible' && !sourceQualityCheck) {
    throw new Error(`Completed player-visible task ${oldTask.id} has no source quality check to freeze.`);
  }
  const correctiveTask = {
    schemaVersion: 1,
    id: input.newTaskId,
    layerId: oldTask.layerId,
    kind: 'corrective',
    status: 'ready',
    title: input.title,
    acceptanceIds: oldTask.acceptanceIds,
    plannedWritePaths: oldTask.plannedWritePaths,
    contextPackIds: [...new Set([...oldTask.contextPackIds, packId])],
    tokenBudget: oldTask.tokenBudget,
    dependencies: {
      taskIds: [...new Set([...(oldTask.dependencies?.taskIds ?? []), oldTask.id])],
      requestIds: [...new Set(input.requestIds ?? [])],
    },
    quality: oldTask.quality?.mode === 'player-visible'
      ? {
        ...oldTask.quality,
        qualityCheckId: `qc-${input.newTaskId}`,
        evidenceMode: qualityCheckEvidenceMode(sourceQualityCheck),
      }
      : oldTask.quality,
    needsRevalidation: false,
    causedByTaskId: oldTask.id,
    failureEvidencePath: evidencePath,
  };
  const correctivePath = join(dirname(oldRecord.path), `${correctiveTask.id}.json`);

  writeJson(packPath, pack);
  writeJson(oldRecord.path, invalidatedTask);
  writeJson(correctivePath, correctiveTask);

  const downstream = [];
  for (const record of model.tasks) {
    const task = record.value;
    if (!task || task.id === oldTask.id) continue;
    if ((task.dependencies?.taskIds ?? []).includes(oldTask.id) && task.status === 'completed') {
      writeJson(record.path, { ...task, needsRevalidation: true });
      downstream.push(task.id);
    }
  }

  const after = validateAgentWorkspace(root);
  if (!after.valid) throw new Error(formatIssues(after.errors));
  return {
    invalidatedTaskId: oldTask.id,
    correctiveTaskId: correctiveTask.id,
    correctiveContextPackId: packId,
    downstreamNeedsRevalidation: downstream,
  };
}

function loadModel(projectPath) {
  const root = resolve(projectPath);
  const errors = [];
  const warnings = [];
  const validators = loadValidators(errors);
  const workspaceRecord = readJsonRecord(root, workspaceRelativePath, validators.workspace, errors);
  const workspace = workspaceRecord?.value;
  const agents = [];
  const tasks = [];
  const requests = [];
  const packs = [];
  const qualityChecks = [];
  const frameworkRequests = [];

  if (workspace) {
    for (const layer of workspace.layers ?? []) {
      const agentPath = `${normalizeSlashes(layer.agentDirectory)}/agent.json`;
      const record = readJsonRecord(root, agentPath, validators.agent, errors);
      if (record) agents.push(record);
      const taskRoot = join(root, ...normalizeSlashes(layer.agentDirectory).split('/'), 'tasks');
      for (const path of listJsonFiles(taskRoot)) {
        tasks.push(readJsonAbsolute(root, path, validators.task, errors));
      }
    }
    const requestRoot = join(root, '.agent-work', 'requests');
    for (const path of listJsonFiles(requestRoot)) {
      requests.push(readJsonAbsolute(root, path, validators.request, errors));
    }
    const qualityRoot = join(root, '.agent-work', 'quality');
    for (const path of listJsonFiles(qualityRoot)) {
      qualityChecks.push(readJsonAbsolute(root, path, validators.quality, errors));
    }
    const frameworkRequestRoot = join(root, '.agent-work', 'framework-requests');
    for (const path of listJsonFiles(frameworkRequestRoot)) {
      frameworkRequests.push(readJsonAbsolute(root, path, validators.frameworkRequest, errors));
    }
    const contextRoot = normalizeProjectPath(root, workspace.generatedContextRoot);
    if (!contextRoot) {
      errors.push(issue('context-root-path', 'generatedContextRoot is unsafe.'));
    } else {
      for (const path of listJsonFiles(join(root, ...contextRoot.split('/')))) {
        packs.push(readJsonAbsolute(root, path, validators.pack, errors));
      }
    }
  }

  return {
    root,
    workspace,
    workspaceRecord,
    agents: agents.filter(Boolean),
    tasks: tasks.filter(Boolean),
    requests: requests.filter(Boolean),
    packs: packs.filter(Boolean),
    qualityChecks: qualityChecks.filter(Boolean),
    frameworkRequests: frameworkRequests.filter(Boolean),
    errors,
    warnings,
  };
}

function loadValidators(errors) {
  try {
    const ajv = new Ajv({ allErrors: true, strict: false });
    return {
      workspace: ajv.compile(readJson(join(schemaRoot, 'workspace.schema.json'))),
      agent: ajv.compile(readJson(join(schemaRoot, 'layer-agent.schema.json'))),
      pack: ajv.compile(readJson(join(schemaRoot, 'context-pack.schema.json'))),
      task: ajv.compile(readJson(join(schemaRoot, 'task.schema.json'))),
      request: ajv.compile(readJson(join(schemaRoot, 'cross-layer-request.schema.json'))),
      quality: ajv.compile(readJson(join(schemaRoot, 'quality-check.schema.json'))),
      frameworkRequest: ajv.compile(readJson(join(schemaRoot, 'framework-change-request.schema.json'))),
    };
  } catch (cause) {
    errors.push(issue('schema-load', `Could not load agent-work schemas: ${String(cause)}`));
    const accept = () => true;
    return {
      workspace: accept,
      agent: accept,
      pack: accept,
      task: accept,
      request: accept,
      quality: accept,
      frameworkRequest: accept,
    };
  }
}

function readJsonRecord(root, relativePath, validator, errors) {
  const normalized = normalizeProjectPath(root, relativePath);
  if (!normalized) {
    errors.push(issue('json-path', `Unsafe JSON path: ${relativePath}.`));
    return undefined;
  }
  return readJsonAbsolute(root, join(root, ...normalized.split('/')), validator, errors);
}

function readJsonAbsolute(root, path, validator, errors) {
  const relativePath = normalizeSlashes(relative(root, path));
  if (!existsSync(path) || !statSync(path).isFile()) {
    errors.push(issue('json-missing', `Missing required file: ${relativePath}.`));
    return { path, relativePath, value: undefined };
  }
  try {
    const value = readJson(path);
    if (!validator(value)) {
      for (const error of validator.errors ?? []) {
        errors.push(issue(
          'schema',
          `${relativePath}${error.instancePath || '/'} ${error.message ?? 'is invalid'}.`,
        ));
      }
    }
    return { path, relativePath, value };
  } catch (cause) {
    errors.push(issue('json-parse', `${relativePath}: ${String(cause)}`));
    return { path, relativePath, value: undefined };
  }
}

function listJsonFiles(directory) {
  if (!existsSync(directory) || !statSync(directory).isDirectory()) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => join(directory, entry.name))
    .sort();
}

function createHydrationPlan(task, packById, root, errors) {
  const order = [];
  const visiting = new Set();
  const visited = new Set();

  function visit(packId) {
    if (visited.has(packId)) return;
    if (visiting.has(packId)) {
      errors.push(issue('context-cycle', `Context dependency cycle reaches ${packId}.`));
      return;
    }
    const record = packById.get(packId);
    if (!record?.value) {
      errors.push(issue('task-context-missing', `Task ${task.id} selects missing pack ${packId}.`));
      return;
    }
    visiting.add(packId);
    for (const dependencyId of record.value.dependsOn ?? []) visit(dependencyId);
    visiting.delete(packId);
    visited.add(packId);
    order.push(record.value);
  }

  for (const packId of task.contextPackIds ?? []) visit(packId);
  if (errors.length > 0) return undefined;

  const entries = new Map();
  for (const pack of order) {
    if (pack.state !== 'pinned') {
      errors.push(issue('context-not-pinned', `Task ${task.id} selects draft pack ${pack.id}.`));
      continue;
    }
    for (const entry of pack.entries) {
      const path = normalizeProjectPath(root, entry.path);
      if (!path) continue;
      if (!entries.has(path)) {
        entries.set(path, {
          path,
          purpose: entry.purpose,
          fromPacks: [pack.id],
          sha256: entry.sha256,
          tokenEstimate: entry.tokenEstimate,
        });
      } else {
        entries.get(path).fromPacks.push(pack.id);
      }
    }
  }
  const readOrder = [...entries.values()];
  return {
    taskId: task.id,
    layerId: task.layerId,
    contextPackOrder: order.map((pack) => pack.id),
    tokenBudget: task.tokenBudget,
    tokenEstimate: readOrder.reduce((sum, entry) => sum + entry.tokenEstimate, 0),
    readOrder,
  };
}

function detectPackCycles(packById, errors) {
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visited.has(id)) return;
    if (visiting.has(id)) {
      errors.push(issue('context-cycle', `Context dependency cycle reaches ${id}.`));
      return;
    }
    visiting.add(id);
    const pack = packById.get(id)?.value;
    for (const dependencyId of pack?.dependsOn ?? []) visit(dependencyId);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of packById.keys()) visit(id);
}

function validateExistingFile(root, rawPath, errors, code, label) {
  const path = normalizeProjectPath(root, rawPath);
  if (!path) {
    errors.push(issue(code, `${label} has unsafe evidence path ${rawPath}.`));
    return;
  }
  const absolute = join(root, ...path.split('/'));
  if (!existsSync(absolute) || !statSync(absolute).isFile()) {
    errors.push(issue(code, `${label} evidence does not exist: ${path}.`));
    return;
  }
  if (!physicalPathIsInsideRoot(root, absolute)) {
    errors.push(issue(
      'evidence-outside-project',
      `${label} evidence resolves outside the project root: ${path}.`,
    ));
  }
}

function hashProjectFile(root, rawPath) {
  const path = normalizeProjectPath(root, rawPath);
  if (!path) throw new Error(`Cannot hash unsafe project path: ${rawPath}.`);
  const absolute = join(root, ...path.split('/'));
  if (!existsSync(absolute) || !statSync(absolute).isFile()) {
    throw new Error(`Cannot hash missing project file: ${path}.`);
  }
  if (!physicalPathIsInsideRoot(root, absolute)) {
    throw new Error(`Cannot hash a project file that resolves outside the project root: ${path}.`);
  }
  return createHash('sha256').update(readFileSync(absolute)).digest('hex');
}

function validateFileSha256(root, rawPath, expectedSha256, errors, code, label) {
  if (typeof expectedSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(expectedSha256)) return;
  const path = normalizeProjectPath(root, rawPath);
  if (!path) return;
  const absolute = join(root, ...path.split('/'));
  if (!existsSync(absolute) || !statSync(absolute).isFile()) return;
  if (!physicalPathIsInsideRoot(root, absolute)) return;
  const actualSha256 = createHash('sha256').update(readFileSync(absolute)).digest('hex');
  if (actualSha256 !== expectedSha256) {
    errors.push(issue(
      code,
      `${label} evidence hash changed for ${path}; expected ${expectedSha256}, found ${actualSha256}.`,
    ));
  }
}

function validateQualityOwnedPath(root, qualityLayer, rawPath, errors, label) {
  const path = normalizeProjectPath(root, rawPath);
  if (!path || !qualityLayer?.writeScopes.some((scope) => containsPath(normalizeSlashes(scope), path))) {
    errors.push(issue(
      'quality-path-owner',
      `${label} path ${rawPath} is outside the quality-control write scopes.`,
    ));
  }
}

function validateLayerOwnedPath(root, layer, rawPath, errors, code, label) {
  const path = normalizeProjectPath(root, rawPath);
  if (!path || !layer?.writeScopes.some((scope) => containsPath(normalizeSlashes(scope), path))) {
    errors.push(issue(
      code,
      `${label} path ${rawPath} is outside the ${layer?.id ?? 'missing project'} layer write scopes.`,
    ));
  }
}

function validationResult(model, errors, warnings) {
  return {
    valid: errors.length === 0,
    projectRoot: model.root,
    errors,
    warnings,
    stats: {
      layers: model.workspace?.layers?.length ?? 0,
      agents: model.agents.length,
      tasks: model.tasks.length,
      activeTasks: model.tasks.filter((record) => record.value?.status === 'active').length,
      requests: model.requests.length,
      qualityChecks: model.qualityChecks.length,
      frameworkRequests: model.frameworkRequests.length,
      contextPacks: model.packs.length,
    },
  };
}

function taskLayerFromPath(relativePath) {
  const match = normalizeSlashes(relativePath).match(/^\.agent-work\/layers\/([^/]+)\/tasks\//);
  return match?.[1];
}

function normalizeProjectPath(root, rawPath) {
  if (typeof rawPath !== 'string' || rawPath.trim() === '' || isAbsolute(rawPath)) return undefined;
  const normalized = normalizeSlashes(rawPath.trim()).replace(/^\.\//, '').replace(/\/$/, '');
  if (normalized === '' || normalized === '.' || normalized.startsWith('../') || normalized.includes('/../')) {
    return undefined;
  }
  const absolute = resolve(root, ...normalized.split('/'));
  const relativePath = normalizeSlashes(relative(root, absolute));
  if (relativePath === '..' || relativePath.startsWith('../') || isAbsolute(relativePath)) return undefined;
  return relativePath;
}

function configuredTaskEvidenceMode(task, qualityConfig) {
  return task?.quality?.evidenceMode
    ?? qualityConfig?.defaultEvidenceMode
    ?? CHROME_VISUAL_EVIDENCE_MODE;
}

function qualityCheckEvidenceMode(check) {
  return check?.evidenceMode ?? CHROME_VISUAL_EVIDENCE_MODE;
}

function canonicalEvidenceIdentity(root, rawPath) {
  const path = normalizeProjectPath(root, rawPath);
  if (!path) return undefined;
  const absolute = join(root, ...path.split('/'));
  const physical = existsSync(absolute) ? realpathSync.native(absolute) : absolute;
  const identity = normalizeSlashes(physical);
  return process.platform === 'win32' ? identity.toLowerCase() : identity;
}

function physicalPathIsInsideRoot(root, absolutePath) {
  const physicalRoot = realpathSync.native(root);
  const physicalPath = realpathSync.native(absolutePath);
  const relativePath = normalizeSlashes(relative(physicalRoot, physicalPath));
  return relativePath !== '..'
    && !relativePath.startsWith('../')
    && !isAbsolute(relativePath);
}

function isImageEvidence(root, rawPath) {
  if (typeof rawPath !== 'string') return false;
  if (/\.(png|jpe?g|webp|gif|bmp|tiff?|svg|avif)$/i.test(rawPath)) return true;
  const normalized = normalizeProjectPath(root, rawPath);
  if (!normalized) return false;
  const absolute = join(root, ...normalized.split('/'));
  if (!existsSync(absolute) || !statSync(absolute).isFile()) return false;
  if (!physicalPathIsInsideRoot(root, absolute)) return false;
  const bytes = readFileSync(absolute).subarray(0, 4096);
  const ascii = bytes.toString('ascii');
  const utf8 = bytes.toString('utf8').replace(/^\uFEFF/, '').trimStart();
  return (bytes.length >= 8
      && bytes[0] === 0x89
      && bytes[1] === 0x50
      && bytes[2] === 0x4e
      && bytes[3] === 0x47)
    || (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    || ascii.startsWith('GIF87a')
    || ascii.startsWith('GIF89a')
    || (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP')
    || ascii.startsWith('BM')
    || ascii.startsWith('II*')
    || ascii.startsWith('MM\u0000*')
    || ascii.slice(4, 32).includes('ftypavif')
    || ascii.slice(4, 32).includes('ftypavis')
    || /^(?:(?:<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->|<!doctype[\s\S]*?>)\s*)*<svg(?:\s|>)/i.test(utf8);
}

function isSafeRepositoryRelativePath(rawPath) {
  if (typeof rawPath !== 'string' || rawPath.trim() === '' || isAbsolute(rawPath)) return false;
  const normalized = normalizeSlashes(rawPath.trim());
  return normalized !== ''
    && normalized !== '.'
    && !normalized.startsWith('../')
    && !normalized.includes('/../');
}

function normalizeSlashes(path) {
  return String(path).replaceAll('\\', '/').replace(/^\.\//, '').replace(/\/$/, '');
}

function containsPath(scope, candidate) {
  return candidate === scope || candidate.startsWith(`${scope}/`);
}

function createHashCache(root, forceFull) {
  const cachePath = join(root, '.agent-work', 'cache', 'file-hashes.json');
  let cache = { schemaVersion: 1, files: {} };
  if (!forceFull && existsSync(cachePath)) {
    try {
      const loaded = readJson(cachePath);
      if (loaded?.schemaVersion === 1 && loaded.files && typeof loaded.files === 'object') cache = loaded;
    } catch {
      cache = { schemaVersion: 1, files: {} };
    }
  }
  let changed = false;
  return {
    hash(path) {
      const stats = statSync(path);
      const key = normalizeSlashes(relative(root, path));
      const cached = forceFull ? undefined : cache.files[key];
      if (cached && cached.size === stats.size && cached.mtimeMs === stats.mtimeMs) return cached.sha256;
      const sha256 = createHash('sha256').update(readFileSync(path)).digest('hex');
      cache.files[key] = { size: stats.size, mtimeMs: stats.mtimeMs, sha256 };
      changed = true;
      return sha256;
    },
    flush() {
      if (changed) writeJson(cachePath, cache);
    },
  };
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

function writeValidatedQualityCheck(root, path, value) {
  const existed = existsSync(path);
  const previous = existed ? readFileSync(path) : undefined;
  try {
    writeJson(path, value);
    const validation = validateAgentWorkspace(root);
    if (!validation.valid) throw new Error(formatIssues(validation.errors));
  } catch (error) {
    if (existed) writeFileSync(path, previous);
    else if (existsSync(path)) unlinkSync(path);
    throw error;
  }
}

function issue(code, message) {
  return { code, message };
}

function formatIssues(issues) {
  return issues.map((entry) => `[${entry.code}] ${entry.message}`).join('\n');
}

function parseCli(argv) {
  const command = argv[0] ?? 'validate';
  const options = {};
  for (let index = 1; index < argv.length; index += 1) {
    const current = argv[index];
    if (!current.startsWith('--')) throw new Error(`Unexpected argument: ${current}.`);
    const key = current.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith('--')) {
      options[key] = true;
    } else {
      options[key] = next;
      index += 1;
    }
  }
  return { command, options };
}

function requiredOption(options, name) {
  const value = options[name];
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`Missing --${name}.`);
  return value.trim();
}

function optionalOption(options, name) {
  const value = options[name];
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`--${name} requires a value.`);
  return value.trim();
}

function csvOption(options, name, required = false) {
  const value = options[name];
  if (value === undefined) {
    if (required) throw new Error(`Missing --${name}.`);
    return [];
  }
  if (typeof value !== 'string') throw new Error(`--${name} requires a comma-separated value.`);
  const result = value.split(',').map((entry) => entry.trim()).filter(Boolean);
  if (required && result.length === 0) throw new Error(`--${name} cannot be empty.`);
  return result;
}

function integerOption(options, name) {
  if (options[name] === undefined) return undefined;
  const value = Number(options[name]);
  if (!Number.isInteger(value)) throw new Error(`--${name} requires an integer.`);
  return value;
}

function readJsonOption(project, options, name, fallback) {
  if (options[name] === undefined) return fallback;
  const path = resolve(project, requiredOption(options, name));
  return readJson(path);
}

async function main() {
  try {
    const { command, options } = parseCli(process.argv.slice(2));
    const project = resolve(typeof options.project === 'string' ? options.project : process.cwd());
    let output;
    switch (command) {
      case 'validate': {
        output = validateAgentWorkspace(project, { full: options.full === true });
        if (!output.valid) process.exitCode = 1;
        break;
      }
      case 'refresh':
        output = refreshContextPacks(project, {
          all: options.all === true,
          packId: typeof options.pack === 'string' ? options.pack : undefined,
        });
        break;
      case 'hydrate':
        output = buildHydrationPlan(project, requiredOption(options, 'task'));
        break;
      case 'activate':
        output = activateTask(project, requiredOption(options, 'task'));
        break;
      case 'complete':
        output = completeTask(
          project,
          requiredOption(options, 'task'),
          csvOption(options, 'evidence', true),
        );
        break;
      case 'quality-preflight':
        output = prepareQualityCheck(project, {
          taskId: requiredOption(options, 'task'),
          targetOutputPackPath: optionalOption(options, 'target'),
          resourceReportPath: optionalOption(options, 'resources'),
          resourceStatus: optionalOption(options, 'resource-status'),
          creativeFreedomPercent: integerOption(options, 'creative-freedom'),
          verificationPlanPath: optionalOption(options, 'plan'),
          executionPreflightPath: optionalOption(options, 'preflight-report'),
          preflightStatus: optionalOption(options, 'preflight-status'),
        });
        break;
      case 'quality-reconfigure':
        output = reconfigureQualityCheck(project, {
          checkId: requiredOption(options, 'check'),
          transitionReportPath: requiredOption(options, 'transition-report'),
          targetOutputPackPath: optionalOption(options, 'target'),
          resourceReportPath: optionalOption(options, 'resources'),
          resourceStatus: optionalOption(options, 'resource-status'),
          creativeFreedomPercent: integerOption(options, 'creative-freedom'),
          verificationPlanPath: optionalOption(options, 'plan'),
          executionPreflightPath: optionalOption(options, 'preflight-report'),
          preflightStatus: optionalOption(options, 'preflight-status'),
        });
        break;
      case 'quality-review':
        {
          const reportPath = requiredOption(options, 'report');
        output = recordQualityReview(project, {
          checkId: requiredOption(options, 'check'),
          verdict: requiredOption(options, 'verdict'),
          comparisonReportPath: reportPath,
          verificationReportPath: reportPath,
          evidencePaths: csvOption(options, 'evidence'),
          viewport: optionalOption(options, 'viewport'),
          scenarioIds: csvOption(options, 'scenarios', true),
          dimensions: {
            visual: optionalOption(options, 'visual'),
            gameFeel: optionalOption(options, 'game-feel'),
            balancing: optionalOption(options, 'balancing'),
          },
          checks: {
            logic: optionalOption(options, 'logic'),
            runtime: optionalOption(options, 'runtime'),
            build: optionalOption(options, 'build'),
          },
          objectiveEvidence: {
            logic: csvOption(options, 'logic-evidence'),
            runtime: csvOption(options, 'runtime-evidence'),
            build: csvOption(options, 'build-evidence'),
          },
          findings: readJsonOption(project, options, 'findings-json', []),
          resolvedFindingIds: csvOption(options, 'resolved-findings'),
        });
        }
        break;
      case 'request':
        output = createCrossLayerRequest(project, {
          id: requiredOption(options, 'id'),
          sourceLayerId: requiredOption(options, 'source-layer'),
          targetLayerId: requiredOption(options, 'target-layer'),
          originatingTaskId: requiredOption(options, 'task'),
          title: requiredOption(options, 'title'),
          requestedBehavior: requiredOption(options, 'behavior'),
          requestedPaths: csvOption(options, 'paths', true),
          acceptanceCriteria: csvOption(options, 'acceptance', true),
          evidencePaths: csvOption(options, 'evidence', true),
        });
        break;
      case 'invalidate':
        output = invalidateCompletedTask(project, {
          taskId: requiredOption(options, 'task'),
          newTaskId: requiredOption(options, 'new-task'),
          failureId: requiredOption(options, 'failure-id'),
          evidencePath: requiredOption(options, 'evidence'),
          summary: requiredOption(options, 'summary'),
          title: requiredOption(options, 'title'),
          requestIds: csvOption(options, 'requests'),
        });
        break;
      default:
        throw new Error(`Unknown command: ${command}.`);
    }

    if (options.json === true) {
      process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
    } else if (command === 'validate') {
      console.log(output.valid
        ? `Agent workspace validation passed for ${output.projectRoot}.`
        : `Agent workspace validation failed for ${output.projectRoot}.`);
      for (const warning of output.warnings) console.log(`WARN [${warning.code}] ${warning.message}`);
      for (const error of output.errors) console.error(`ERROR [${error.code}] ${error.message}`);
      console.log(JSON.stringify(output.stats));
    } else {
      console.log(JSON.stringify(output, null, 2));
    }
  } catch (cause) {
    console.error(cause instanceof Error ? cause.message : String(cause));
    process.exitCode = 1;
  }
}

if (resolve(process.argv[1] ?? '') === resolve(scriptPath)) await main();

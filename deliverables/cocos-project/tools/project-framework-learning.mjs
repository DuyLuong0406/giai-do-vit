#!/usr/bin/env node

import { existsSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import { parse as parseYaml } from 'yaml';

export const PROJECT_FRAMEWORK_REPORT_PATH = 'docs/project/FRAMEWORK-IMPROVEMENTS.yaml';
export const PROJECT_FRAMEWORK_REPORT_SCHEMA_PATH = 'schemas/agent-work/project-framework-improvement-report.schema.json';

function issue(code, message) {
  return { code, message };
}

function projectRelativePath(root, value) {
  if (typeof value !== 'string' || value.length === 0 || isAbsolute(value)) return null;
  const absolute = resolve(root, value);
  const fromRoot = relative(root, absolute);
  if (fromRoot === '' || fromRoot.startsWith('..') || isAbsolute(fromRoot)) return null;
  return value.replaceAll('\\', '/');
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isTimestamp(value) {
  return value === null || (isNonEmptyString(value) && Number.isFinite(Date.parse(value)));
}

function validateEvidencePath(root, value, errors, owner) {
  const normalized = projectRelativePath(root, value);
  if (normalized === null) {
    errors.push(issue('evidence-path', `${owner} evidence must be a project-relative path: ${String(value)}.`));
    return;
  }
  const absolute = resolve(root, normalized);
  if (!existsSync(absolute) || !statSync(absolute).isFile()) {
    errors.push(issue('evidence-missing', `${owner} evidence does not exist: ${normalized}.`));
  }
}

function duplicateIds(records) {
  const seen = new Set();
  const duplicates = new Set();
  for (const record of records) {
    if (seen.has(record.id)) duplicates.add(record.id);
    seen.add(record.id);
  }
  return [...duplicates].sort();
}

function schemaErrors(validator) {
  return (validator.errors ?? []).map((error) => issue(
    'schema',
    `${error.instancePath || '/'} ${error.message ?? 'is invalid'}.`,
  ));
}

export function validateProjectFrameworkLearning(projectPath, options = {}) {
  const root = resolve(projectPath);
  const reportPath = join(root, PROJECT_FRAMEWORK_REPORT_PATH);
  const schemaPath = join(root, PROJECT_FRAMEWORK_REPORT_SCHEMA_PATH);
  const errors = [];
  const warnings = [];

  if (!existsSync(reportPath) || !statSync(reportPath).isFile()) {
    errors.push(issue('report-missing', `Missing mandatory ${PROJECT_FRAMEWORK_REPORT_PATH}.`));
    return { valid: false, projectRoot: root, reportPath: PROJECT_FRAMEWORK_REPORT_PATH, errors, warnings };
  }
  if (!existsSync(schemaPath) || !statSync(schemaPath).isFile()) {
    errors.push(issue('schema-missing', `Missing ${PROJECT_FRAMEWORK_REPORT_SCHEMA_PATH}.`));
    return { valid: false, projectRoot: root, reportPath: PROJECT_FRAMEWORK_REPORT_PATH, errors, warnings };
  }

  let report;
  let schema;
  try {
    report = parseYaml(readFileSync(reportPath, 'utf8'));
  } catch (error) {
    errors.push(issue('report-parse', `Cannot parse ${PROJECT_FRAMEWORK_REPORT_PATH}: ${error instanceof Error ? error.message : error}.`));
    return { valid: false, projectRoot: root, reportPath: PROJECT_FRAMEWORK_REPORT_PATH, errors, warnings };
  }
  try {
    schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
  } catch (error) {
    errors.push(issue('schema-parse', `Cannot parse ${PROJECT_FRAMEWORK_REPORT_SCHEMA_PATH}: ${error instanceof Error ? error.message : error}.`));
    return { valid: false, projectRoot: root, reportPath: PROJECT_FRAMEWORK_REPORT_PATH, errors, warnings };
  }

  const ajv = new Ajv({ allErrors: true, strict: false, allowUnionTypes: true });
  const validator = ajv.compile(schema);
  if (!validator(report)) errors.push(...schemaErrors(validator));
  if (errors.length > 0) {
    return { valid: false, projectRoot: root, reportPath: PROJECT_FRAMEWORK_REPORT_PATH, errors, warnings };
  }

  const entries = report.entries ?? [];
  const checkpoints = report.checkpoints ?? [];
  const actions = report.frameworkReview?.actionChecklist ?? [];
  for (const duplicate of duplicateIds(entries)) errors.push(issue('duplicate-entry', `Duplicate improvement entry ID: ${duplicate}.`));
  for (const duplicate of duplicateIds(checkpoints)) errors.push(issue('duplicate-checkpoint', `Duplicate learning checkpoint ID: ${duplicate}.`));
  for (const duplicate of duplicateIds(actions)) errors.push(issue('duplicate-action', `Duplicate framework action ID: ${duplicate}.`));

  const entryById = new Map(entries.map((entry) => [entry.id, entry]));
  const actionById = new Map(actions.map((action) => [action.id, action]));
  const checkpointEntryIds = new Set(checkpoints.flatMap((checkpoint) => checkpoint.entryIds));
  for (const timestamp of ['startedAt', 'completedAt', 'lastUpdatedAt']) {
    if (!isTimestamp(report.project[timestamp])) {
      errors.push(issue('timestamp', `project.${timestamp} must be null or an ISO-compatible timestamp.`));
    }
  }

  for (const checkpoint of checkpoints) {
    if (!isTimestamp(checkpoint.reviewedAt)) {
      errors.push(issue('checkpoint-timestamp', `Checkpoint ${checkpoint.id} has an invalid reviewedAt timestamp.`));
    }
    for (const entryId of checkpoint.entryIds) {
      if (!entryById.has(entryId)) {
        errors.push(issue('checkpoint-entry', `Checkpoint ${checkpoint.id} references missing entry ${entryId}.`));
      }
    }
  }

  for (const entry of entries) {
    if (!checkpointEntryIds.has(entry.id)) {
      errors.push(issue('entry-checkpoint', `Entry ${entry.id} is not linked from any learning checkpoint.`));
    }
    for (const path of entry.evidencePaths) validateEvidencePath(root, path, errors, `Entry ${entry.id}`);
    const disposition = entry.frameworkDisposition;
    if (disposition.decision === 'pending') {
      if (disposition.rationale !== null || disposition.decidedAt !== null || disposition.decidedBy !== null) {
        errors.push(issue('pending-disposition', `Entry ${entry.id} is pending but already contains decision metadata.`));
      }
      if (disposition.actionIds.length > 0) {
        errors.push(issue('pending-actions', `Entry ${entry.id} is pending but references framework actions.`));
      }
    } else {
      if (!isNonEmptyString(disposition.rationale)) {
        errors.push(issue('disposition-rationale', `Entry ${entry.id} decision ${disposition.decision} requires an exact rationale.`));
      }
      if (!isTimestamp(disposition.decidedAt) || disposition.decidedAt === null) {
        errors.push(issue('disposition-timestamp', `Entry ${entry.id} decision requires decidedAt.`));
      }
      if (!isNonEmptyString(disposition.decidedBy)) {
        errors.push(issue('disposition-reviewer', `Entry ${entry.id} decision requires decidedBy.`));
      }
      if (disposition.decision === 'deferred' && !isNonEmptyString(disposition.revisitWhen)) {
        errors.push(issue('deferred-revisit', `Deferred entry ${entry.id} requires revisitWhen.`));
      }
      if (['accepted', 'partially-accepted', 'deferred'].includes(disposition.decision)
        && disposition.actionIds.length === 0) {
        errors.push(issue('disposition-actions', `Entry ${entry.id} decision ${disposition.decision} requires at least one checklist action.`));
      }
    }
    for (const actionId of disposition.actionIds) {
      const action = actionById.get(actionId);
      if (!action) {
        errors.push(issue('entry-action', `Entry ${entry.id} references missing action ${actionId}.`));
      } else if (!action.sourceEntryIds.includes(entry.id)) {
        errors.push(issue('action-backlink', `Action ${actionId} does not link back to entry ${entry.id}.`));
      }
    }
  }

  for (const action of actions) {
    for (const entryId of action.sourceEntryIds) {
      const entry = entryById.get(entryId);
      if (!entry) {
        errors.push(issue('action-entry', `Action ${action.id} references missing entry ${entryId}.`));
      } else if (!entry.frameworkDisposition.actionIds.includes(action.id)) {
        errors.push(issue('entry-backlink', `Entry ${entryId} does not link back to action ${action.id}.`));
      }
    }
  }

  if (options.checkpointId && !checkpoints.some((checkpoint) => checkpoint.id === options.checkpointId)) {
    errors.push(issue('checkpoint-missing', `Required learning checkpoint is missing: ${options.checkpointId}.`));
  }

  if (options.final === true) {
    const requiredFinalCheckpoints = new Map([
      ['project-start', 'project-start'],
      ['gate-0', 'gate'],
      ['gate-1', 'gate'],
      ['gate-2', 'gate'],
      ['gate-3', 'gate'],
      ['gate-4', 'gate'],
      ['gate-5', 'gate'],
      ['final-review', 'final'],
    ]);
    for (const [checkpointId, kind] of requiredFinalCheckpoints) {
      const checkpoint = checkpoints.find((candidate) => candidate.id === checkpointId);
      if (!checkpoint) {
        errors.push(issue('final-checkpoint-coverage', `Final handoff is missing learning checkpoint ${checkpointId}.`));
      } else if (checkpoint.kind !== kind) {
        errors.push(issue('final-checkpoint-kind', `Final checkpoint ${checkpointId} must use kind=${kind}.`));
      }
    }
    if (report.project.status !== 'framework-reviewed') {
      errors.push(issue('final-project-status', 'Final handoff requires project.status=framework-reviewed.'));
    }
    if (report.project.completedAt === null || report.project.lastUpdatedAt === null) {
      errors.push(issue('final-project-timestamps', 'Final handoff requires completedAt and lastUpdatedAt.'));
    }
    if (!isNonEmptyString(report.project.frameworkBaseline.gameKitVersion)) {
      errors.push(issue('final-framework-version', 'Final handoff requires frameworkBaseline.gameKitVersion.'));
    }
    if (report.frameworkReview.status !== 'reviewed') {
      errors.push(issue('final-review-status', 'Final handoff requires frameworkReview.status=reviewed.'));
    }
    if (!isNonEmptyString(report.frameworkReview.reviewedBy)
      || report.frameworkReview.reviewedAt === null
      || !isTimestamp(report.frameworkReview.reviewedAt)
      || !isNonEmptyString(report.frameworkReview.baselineReviewed)
      || !isNonEmptyString(report.frameworkReview.summary)) {
      errors.push(issue('final-review-metadata', 'Final framework review requires reviewer, timestamp, reviewed baseline and summary.'));
    }
    if (!checkpoints.some((checkpoint) => checkpoint.kind === 'final')) {
      errors.push(issue('final-checkpoint', 'Final handoff requires a final learning checkpoint.'));
    }
    for (const entry of entries) {
      if (entry.frameworkDisposition.decision === 'pending') {
        errors.push(issue('final-pending-entry', `Entry ${entry.id} has no framework disposition.`));
      }
    }
  } else if (entries.length === 0) {
    warnings.push(issue('no-entries', 'The report has no improvement entries yet; record observations as the project progresses.'));
  }

  return {
    valid: errors.length === 0,
    projectRoot: root,
    reportPath: PROJECT_FRAMEWORK_REPORT_PATH,
    errors,
    warnings,
    counts: {
      checkpoints: checkpoints.length,
      entries: entries.length,
      actions: actions.length,
      pendingEntries: entries.filter((entry) => entry.frameworkDisposition.decision === 'pending').length,
    },
  };
}

function optionValue(args, name) {
  const index = args.indexOf(name);
  if (index < 0) return undefined;
  const value = args[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`Missing value after ${name}.`);
  return value;
}

const scriptPath = fileURLToPath(import.meta.url);
if (resolve(process.argv[1] ?? '') === resolve(scriptPath)) {
  try {
    const args = process.argv.slice(2);
    const command = args[0] ?? 'validate';
    if (command !== 'validate') throw new Error(`Unknown command: ${command}.`);
    const project = optionValue(args, '--project') ?? process.cwd();
    const result = validateProjectFrameworkLearning(project, {
      final: args.includes('--final'),
      checkpointId: optionValue(args, '--checkpoint'),
    });
    console.log(result.valid
      ? `Project framework learning validation passed for ${result.projectRoot}.`
      : `Project framework learning validation failed for ${result.projectRoot}.`);
    if (result.counts) console.log(JSON.stringify(result.counts));
    for (const warning of result.warnings) console.warn(`WARN ${warning.code}: ${warning.message}`);
    for (const error of result.errors) console.error(`ERROR ${error.code}: ${error.message}`);
    if (!result.valid) process.exitCode = 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

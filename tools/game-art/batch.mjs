#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createValidator, readJson, sha256, writeJson } from './lib/contracts.mjs';
import { FakeArtProvider, generateWithRetry } from './lib/provider.mjs';

export function validateGraph(manifest) {
  const ids = new Set();
  for (const job of manifest.jobs) {
    if (ids.has(job.id)) throw new Error(`Duplicate batch job: ${job.id}`);
    ids.add(job.id);
  }
  for (const job of manifest.jobs) for (const dependency of job.dependsOn || []) {
    if (!ids.has(dependency)) throw new Error(`Unknown dependency ${dependency} for ${job.id}`);
  }
  const visiting = new Set(); const visited = new Set(); const byId = new Map(manifest.jobs.map((job) => [job.id, job]));
  function visit(id) {
    if (visiting.has(id)) throw new Error(`Dependency cycle includes ${id}`);
    if (visited.has(id)) return;
    visiting.add(id); for (const dependency of byId.get(id).dependsOn || []) visit(dependency);
    visiting.delete(id); visited.add(id);
  }
  for (const id of ids) visit(id);
}

export async function runBatch({ manifestPath, project, providerFactory = () => new FakeArtProvider() }) {
  const root = resolve(import.meta.dirname, '../..'); const validator = createValidator(join(root, 'schemas', 'game-art'));
  const manifest = readJson(manifestPath); validator.validate('batch-manifest.schema.json', manifest); validateGraph(manifest);
  const base = dirname(resolve(manifestPath)); const statePath = join(resolve(project), '.game-art', 'batches', manifest.batchId, 'state.json');
  const state = existsSync(statePath) ? readJson(statePath) : { schemaVersion: 1, batchId: manifest.batchId, jobs: {} };
  const pending = [...manifest.jobs].sort((a, b) => (b.priority || 0) - (a.priority || 0));
  const running = new Set();

  async function execute(job) {
    const requestPath = resolve(base, job.request); const request = readJson(requestPath); validator.validate('art-job-request.schema.json', request);
    const requestHash = sha256(JSON.stringify(request)); const previous = state.jobs[job.id];
    if (previous?.status === 'succeeded' && previous.requestHash === requestHash && previous.styleHash === request.style.contractHash) return;
    state.jobs[job.id] = { status: 'running', requestHash, styleHash: request.style.contractHash, startedAt: new Date().toISOString() }; writeJson(statePath, state);
    try {
      const style = readJson(resolve(dirname(requestPath), request.style.path)); const provider = providerFactory(job);
      const outputs = [];
      for (const output of request.outputs) outputs.push((await generateWithRetry(provider, { request, style, output, targetPath: join(resolve(project), '.game-art', 'jobs', request.jobId, `${output.id}.${output.format}`) })).asset);
      state.jobs[job.id] = { ...state.jobs[job.id], status: 'succeeded', outputs, completedAt: new Date().toISOString() };
    } catch (error) {
      state.jobs[job.id] = { ...state.jobs[job.id], status: 'failed', error: { code: error.code || 'batch_job_failed', message: error.message, retryable: Boolean(error.retryable) }, completedAt: new Date().toISOString() };
    }
    writeJson(statePath, state);
  }

  while (pending.length || running.size) {
    let launched = false;
    for (let index = 0; index < pending.length && running.size < manifest.concurrency;) {
      const job = pending[index]; const dependencies = job.dependsOn || [];
      if (dependencies.some((id) => state.jobs[id]?.status === 'failed')) { state.jobs[job.id] = { status: 'blocked', reason: 'dependency_failed' }; pending.splice(index, 1); writeJson(statePath, state); continue; }
      if (!dependencies.every((id) => state.jobs[id]?.status === 'succeeded')) { index += 1; continue; }
      pending.splice(index, 1); launched = true;
      const promise = execute(job).finally(() => running.delete(promise)); running.add(promise);
    }
    if (!running.size && pending.length && !launched) throw new Error('Batch cannot make progress.');
    if (running.size) await Promise.race(running);
  }
  return state;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const arg = (name) => { const index = process.argv.indexOf(`--${name}`); return index >= 0 ? process.argv[index + 1] : undefined; };
  runBatch({ manifestPath: arg('manifest'), project: arg('project') }).then((state) => console.log(JSON.stringify(state, null, 2))).catch((error) => { console.error(error.message); process.exitCode = 1; });
}

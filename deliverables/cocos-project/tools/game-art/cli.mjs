#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLabPlan, createUILayoutPlan, CocosLabClient } from './lib/lab.mjs';
import { createStyleContract, createValidator, readJson, sha256, styleContractMarkdown, writeJson } from './lib/contracts.mjs';
import { FakeArtProvider, generateWithRetry } from './lib/provider.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const schemaRoot = join(root, 'schemas', 'game-art');
const args = process.argv.slice(2);
const command = args.shift();
const option = (name, fallback) => { const index = args.indexOf(`--${name}`); return index >= 0 ? args[index + 1] : fallback; };
const required = (name) => { const value = option(name); if (!value) throw new Error(`Missing --${name}`); return value; };

try {
  if (command === 'validate') {
    const schema = required('schema'); const value = readJson(required('file'));
    createValidator(schemaRoot).validate(schema, value); console.log(`${basename(required('file'))} is valid.`);
  } else if (command === 'lock-style') {
    const project = resolve(required('project')); const contract = createStyleContract(readJson(required('input')));
    createValidator(schemaRoot).validate('style-contract.schema.json', contract);
    const out = join(project, '.game-art', 'style');
    writeJson(join(out, 'style-contract.json'), contract);
    mkdirSync(out, { recursive: true }); writeFileSync(join(out, 'style-contract.md'), styleContractMarkdown(contract));
    console.log(JSON.stringify({ contractHash: contract.contractHash, output: out }));
  } else if (command === 'fake-generate') {
    const project = resolve(required('project')); const requestPath = required('request');
    const request = readJson(requestPath); const style = readJson(resolve(dirname(resolve(requestPath)), request.style.path));
    const validator = createValidator(schemaRoot); validator.validate('art-job-request.schema.json', request); validator.validate('style-contract.schema.json', style);
    const startedAt = new Date(); const provider = new FakeArtProvider(); const assets = []; let promptHash;
    for (const output of request.outputs) {
      const result = await generateWithRetry(provider, { request, style, output, targetPath: join(project, '.game-art', 'jobs', request.jobId, `${output.id}.${output.format}`) });
      assets.push(result.asset); promptHash = sha256(result.prompt);
    }
    const jobResult = { schemaVersion: 1, jobId: request.jobId, status: 'succeeded', provider: { id: provider.id, model: provider.model }, promptHash, outputs: assets, timing: { startedAt: startedAt.toISOString(), durationMs: Date.now() - startedAt.getTime() }, qa: { technical: 'passed', visual: 'pending', runtime: 'pending' }, completedAt: new Date().toISOString() };
    validator.validate('art-job-result.schema.json', jobResult); writeJson(join(project, '.game-art', 'jobs', request.jobId, 'result.json'), jobResult); console.log(JSON.stringify(jobResult));
  } else if (command === 'create-lab-plan') {
    const kind = required('kind'); const input = readJson(required('input'));
    const plan = kind === 'ui-art' && input.layout ? createUILayoutPlan(input.layout, input) : createLabPlan(kind, input);
    writeJson(required('out'), plan); console.log(JSON.stringify(plan));
  } else if (command === 'run-lab') {
    const plan = readJson(required('plan')); const token = readFileSync(resolve(required('token-file')), 'utf8').trim();
    const client = new CocosLabClient({ baseUrl: option('base-url', 'http://127.0.0.1:1921'), token, expectedProject: plan.expectedProject });
    console.log(JSON.stringify(await client.run(plan), null, 2));
  } else if (command === 'hash') {
    console.log(sha256(readFileSync(resolve(required('file')))));
  } else throw new Error('Commands: validate, lock-style, fake-generate, create-lab-plan, run-lab, hash');
} catch (error) {
  console.error(error instanceof Error ? error.message : error); process.exitCode = 1;
}

import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { runBatch, validateGraph } from '../game-art/batch.mjs';
import { createStyleContract, writeJson } from '../game-art/lib/contracts.mjs';
import { FakeArtProvider } from '../game-art/lib/provider.mjs';

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'game-art-batch-test-'));
  const style = createStyleContract({ styleId: 'batch-test', name: 'Batch Test', references: [{ id: 'ref', path: 'ref.png', rights: 'owned', observations: ['clear'] }], visualLanguage: { medium: '2D', shape: 'clear', line: 'clean', color: 'controlled', lighting: 'soft', texture: 'subtle', composition: 'focused', ui: 'readable' }, promptBlock: 'Clear stylized 2D mobile game art with controlled color and readable shapes.', constraints: { platform: 'mobile', camera: 'gameplay', aspectRatios: ['16:9'], readabilityScale: '96 px' } });
  writeJson(join(root, 'style.json'), style);
  const request = (jobId, behavior) => ({ schemaVersion: 1, jobId, kind: 'sprite', brief: `Proof ${jobId}`, style: { path: 'style.json', contractHash: style.contractHash }, outputs: [{ id: jobId, width: 64, height: 64, format: 'png', alpha: true }], providerPreference: 'fake', ...(behavior ? { metadata: { fakeBehavior: behavior } } : {}), createdAt: new Date().toISOString() });
  return { root, request };
}

test('batch graph rejects duplicate IDs, missing dependencies, and cycles', () => {
  assert.throws(() => validateGraph({ jobs: [{ id: 'a' }, { id: 'a' }] }), /Duplicate/);
  assert.throws(() => validateGraph({ jobs: [{ id: 'a', dependsOn: ['missing'] }] }), /Unknown dependency/);
  assert.throws(() => validateGraph({ jobs: [{ id: 'a', dependsOn: ['b'] }, { id: 'b', dependsOn: ['a'] }] }), /cycle/);
});

test('batch persists success and skips matching jobs on resume', async () => {
  const { root, request } = fixture(); let providers = 0;
  try {
    writeJson(join(root, 'a.json'), request('job-a')); writeJson(join(root, 'b.json'), request('job-b'));
    const manifest = { schemaVersion: 1, batchId: 'resume-test', concurrency: 2, jobs: [{ id: 'job-a', request: 'a.json' }, { id: 'job-b', request: 'b.json', dependsOn: ['job-a'] }] };
    writeJson(join(root, 'batch.json'), manifest);
    const factory = () => { providers += 1; return new FakeArtProvider(); };
    const first = await runBatch({ manifestPath: join(root, 'batch.json'), project: root, providerFactory: factory });
    assert.equal(first.jobs['job-a'].status, 'succeeded'); assert.equal(first.jobs['job-b'].status, 'succeeded'); assert.equal(providers, 2);
    await runBatch({ manifestPath: join(root, 'batch.json'), project: root, providerFactory: factory });
    assert.equal(providers, 2, 'Resume regenerated matching successful jobs.');
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('batch isolates failure and blocks dependent jobs', async () => {
  const { root, request } = fixture();
  try {
    writeJson(join(root, 'a.json'), request('job-a', 'unavailable')); writeJson(join(root, 'b.json'), request('job-b'));
    writeJson(join(root, 'batch.json'), { schemaVersion: 1, batchId: 'failure-test', concurrency: 2, jobs: [{ id: 'job-a', request: 'a.json' }, { id: 'job-b', request: 'b.json', dependsOn: ['job-a'] }] });
    const state = await runBatch({ manifestPath: join(root, 'batch.json'), project: root });
    assert.equal(state.jobs['job-a'].status, 'failed'); assert.equal(state.jobs['job-b'].status, 'blocked');
  } finally { const target = resolve(root); if (!target.startsWith(resolve(tmpdir()))) throw new Error('Unsafe cleanup.'); rmSync(target, { recursive: true, force: true }); }
});

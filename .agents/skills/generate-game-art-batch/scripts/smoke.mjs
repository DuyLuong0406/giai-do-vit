import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createStyleContract, writeJson } from '../../../../tools/game-art/lib/contracts.mjs';
import { runBatch } from '../../../../tools/game-art/batch.mjs';

const sandbox = mkdtempSync(join(tmpdir(), 'game-art-batch-skill-'));
try {
  const style = createStyleContract({ styleId: 'batch-smoke', name: 'Batch Smoke', references: [{ id: 'ref', path: 'ref.png', rights: 'owned', observations: ['clear shape'] }], visualLanguage: { medium: '2D', shape: 'clear', line: 'clean', color: 'controlled', lighting: 'soft', texture: 'subtle', composition: 'focused', ui: 'readable' }, promptBlock: 'Clear stylized 2D mobile game art with controlled color and readable shapes.', constraints: { platform: 'mobile', camera: 'gameplay', aspectRatios: ['16:9'], readabilityScale: '96 px' } });
  writeJson(join(sandbox, 'style.json'), style);
  const jobs = ['sprite-a', 'sprite-b'].map((jobId) => ({ schemaVersion: 1, jobId, kind: 'sprite', brief: `Batch proof ${jobId}`, style: { path: 'style.json', contractHash: style.contractHash }, outputs: [{ id: jobId, width: 64, height: 64, format: 'png', alpha: true }], providerPreference: 'fake', createdAt: new Date().toISOString() }));
  jobs.forEach((job) => writeJson(join(sandbox, `${job.jobId}.json`), job));
  writeJson(join(sandbox, 'batch.json'), { schemaVersion: 1, batchId: 'batch-smoke', concurrency: 2, jobs: [{ id: 'sprite-a', request: 'sprite-a.json' }, { id: 'sprite-b', request: 'sprite-b.json', dependsOn: ['sprite-a'] }] });
  const state = await runBatch({ manifestPath: join(sandbox, 'batch.json'), project: sandbox });
  if (state.jobs['sprite-a'].status !== 'succeeded' || state.jobs['sprite-b'].status !== 'succeeded') throw new Error('Batch smoke did not succeed.');
  console.log('game-art batch workflow smoke passed with resumable state.');
} finally {
  const target = resolve(sandbox); if (!target.startsWith(resolve(tmpdir()))) throw new Error('Unsafe cleanup target.');
  rmSync(target, { recursive: true, force: true });
}

import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const script = resolve(import.meta.dirname, '../../../../tools/game-art/test-workflow.mjs');
const run = spawnSync(process.execPath, [script, '--kind', 'animation-frames'], { stdio: 'inherit' });
process.exitCode = run.status ?? 1;

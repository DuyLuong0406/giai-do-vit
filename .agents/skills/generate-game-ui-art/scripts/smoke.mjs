import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const script = resolve(import.meta.dirname, '../../../../tools/game-art/test-workflow.mjs');
const run = spawnSync(process.execPath, [script, '--kind', 'ui-art'], { stdio: 'inherit' });
if (run.status !== 0) process.exit(run.status ?? 1);

const reportScript = resolve(import.meta.dirname, 'build-element-report.py');
const python = process.env.PYTHON || 'python';
const reportRun = spawnSync(python, [reportScript, '--self-test'], { stdio: 'inherit' });
process.exitCode = reportRun.status ?? 1;

#!/usr/bin/env node
import { readdirSync } from 'node:fs';
import { dirname, join, normalize, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

const requested = process.env.COCOS_TYPESCRIPT_RUNTIME || 'auto';
if (!['auto', 'native', 'tsx'].includes(requested)) {
  console.error(`Unsupported COCOS_TYPESCRIPT_RUNTIME: ${requested}`);
  process.exit(1);
}

const nativeSupported = process.allowedNodeEnvironmentFlags.has('--experimental-transform-types');
if (requested === 'native' && !nativeSupported) {
  console.error(`Node ${process.version} does not support --experimental-transform-types.`);
  process.exit(1);
}

const useNative = requested === 'native' || (requested === 'auto' && nativeSupported);
const args = process.argv.slice(2).flatMap(expandFilePattern);
if (args.length === 0) {
  console.error('Usage: node tools/run-typescript.mjs [--test] <file-or-pattern> [...]');
  process.exit(1);
}

const runtimeArgs = useNative
  ? ['--no-warnings', '--experimental-transform-types', ...args]
  : ['--no-warnings', '--import', 'tsx', ...args];
console.log(`[typescript-runtime] ${useNative ? 'native transform-types' : 'tsx fallback'} on ${process.version}`);
const run = spawnSync(process.execPath, runtimeArgs, { stdio: 'inherit', env: process.env });
if (run.error) throw run.error;
process.exitCode = run.status ?? 1;

function expandFilePattern(value) {
  if (!/[?*]/.test(value) || value.startsWith('-')) return [value];
  const directory = dirname(value);
  if (/[?*]/.test(directory)) throw new Error(`Directory wildcards are not supported: ${value}`);
  const filenamePattern = value.slice(directory === '.' ? 0 : directory.length + 1);
  const matcher = new RegExp(`^${filenamePattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replaceAll('*', '.*')
    .replaceAll('?', '.')}$`);
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && matcher.test(entry.name))
    .map((entry) => normalize(join(directory, entry.name)).split(sep).join('/'))
    .sort();
}


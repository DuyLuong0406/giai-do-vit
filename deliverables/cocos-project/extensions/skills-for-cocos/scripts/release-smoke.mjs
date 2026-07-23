import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import AdmZip from 'adm-zip';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = mkdtempSync(join(tmpdir(), 'skills-for-cocos-release-'));
const project = join(sandbox, 'project');
const archive = join(sandbox, 'SkillsForCocos.zip');

try {
  mkdirSync(join(project, 'assets'), { recursive: true });
  writeFileSync(join(project, 'package.json'), '{"name":"release-smoke","creator":{"version":"3.8.8"}}');

  const deploy = spawnSync(process.execPath, ['scripts/deploy.mjs', '--project', project], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(deploy.status, 0, deploy.stderr || deploy.stdout);
  assert.ok(existsSync(join(project, 'extensions', 'skills-for-cocos', 'dist', 'main.js')));
  assert.ok(!existsSync(join(project, 'extensions', 'skills-for-cocos', 'source')));
  assert.ok(!existsSync(join(project, 'extensions', 'skills-for-cocos', '.skills-for-cocos-token')));

  const pack = spawnSync(process.execPath, ['scripts/pack.mjs', '--out', archive], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(pack.status, 0, pack.stderr || pack.stdout);
  const entries = new AdmZip(archive).getEntries().map((entry) => entry.entryName);
  assert.ok(entries.includes('skills-for-cocos/dist/main.js'));
  assert.ok(entries.includes('skills-for-cocos/package.json'));
  assert.ok(entries.every((entry) => !entry.includes('token') && !entry.includes('source/')));
  console.log('Release smoke passed: deploy and zip contain only runtime artifacts and skill docs.');
} finally {
  const resolvedSandbox = resolve(sandbox);
  if (!resolvedSandbox.startsWith(resolve(tmpdir()))) {
    throw new Error('Refusing to remove test data outside system temp.');
  }
  rmSync(resolvedSandbox, { recursive: true, force: true });
}

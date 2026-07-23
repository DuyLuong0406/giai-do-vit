import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const sandbox = mkdtempSync(join(tmpdir(), 'skills-for-cocos-security-'));

globalThis.Editor = {
  App: { version: '3.8.8' },
  Project: { name: 'security-smoke', path: sandbox },
};

const previousEnv = process.env.COCOS_IMAGEGEN_API_KEY;
delete process.env.COCOS_IMAGEGEN_API_KEY;

try {
  const { AccessControl } = require(join(root, 'dist', 'core', 'AccessControl.js'));
  const { Config } = require(join(root, 'dist', 'core', 'Config.js'));
  const { SecretStore } = require(join(root, 'dist', 'core', 'SecretStore.js'));

  const accessToken = AccessControl.ensureToken();
  assert.ok(accessToken.length >= 32, 'REST access token is too short.');
  assert.ok(existsSync(AccessControl.tokenFile), 'REST access token file was not created.');

  SecretStore.setImageGenApiKey('smoke-secret-value');
  assert.deepEqual(SecretStore.getImageGenApiKey(), {
    value: 'smoke-secret-value',
    source: 'project-file',
  });

  Config.load();
  Config.set('imageGenEndpoint', 'https://example.invalid');
  const configText = readFileSync(Config.filePath, 'utf8');
  assert.doesNotMatch(configText, /smoke-secret-value/, 'Credential leaked into ordinary config.');
  assert.equal(Config.get('imageGenModel'), 'gpt-image-2');

  process.env.COCOS_IMAGEGEN_API_KEY = 'environment-secret-value';
  assert.deepEqual(SecretStore.getImageGenApiKey(), {
    value: 'environment-secret-value',
    source: 'environment',
  });

  delete process.env.COCOS_IMAGEGEN_API_KEY;
  SecretStore.clearImageGenApiKey();
  assert.equal(SecretStore.getImageGenApiKey().source, 'not-set');
  console.log('Security smoke passed: access token and image credential remain outside ordinary config.');
} finally {
  if (previousEnv === undefined) delete process.env.COCOS_IMAGEGEN_API_KEY;
  else process.env.COCOS_IMAGEGEN_API_KEY = previousEnv;
  const resolvedSandbox = resolve(sandbox);
  const resolvedTemp = resolve(tmpdir());
  if (!resolvedSandbox.startsWith(resolvedTemp)) throw new Error('Refusing to remove test data outside system temp.');
  rmSync(resolvedSandbox, { recursive: true, force: true });
}

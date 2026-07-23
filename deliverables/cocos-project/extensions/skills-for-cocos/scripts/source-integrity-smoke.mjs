import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distRoot = join(root, 'dist');
const sourceRoot = join(root, 'source');

function walk(dir, predicate) {
  const output = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) output.push(...walk(path, predicate));
    else if (predicate(path)) output.push(path);
  }
  return output;
}

const maps = walk(distRoot, (path) => path.endsWith('.js.map'));
const sources = walk(sourceRoot, (path) => path.endsWith('.ts'));
assert.ok(maps.length > 0, 'No compiled source maps were found.');
assert.equal(sources.length, maps.length, 'Every compiled module must have one recovered source file.');

for (const mapPath of maps) {
  const map = JSON.parse(readFileSync(mapPath, 'utf8'));
  assert.equal(map.sources?.length, 1, `Unexpected source-map topology: ${relative(root, mapPath)}`);
  const sourcePath = resolve(dirname(mapPath), map.sourceRoot || '', map.sources[0]);
  assert.ok(sourcePath.startsWith(sourceRoot), `Source map escapes source root: ${sourcePath}`);
  assert.ok(existsSync(sourcePath), `Missing mapped source: ${relative(root, sourcePath)}`);
}

const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const pathsSource = readFileSync(join(sourceRoot, 'core', 'Paths.ts'), 'utf8');
assert.match(pathsSource, new RegExp(`return ['\"]${packageJson.version.replaceAll('.', '\\.')}['\"]`));

const configSource = readFileSync(join(sourceRoot, 'core', 'Config.ts'), 'utf8');
const secretStoreSource = readFileSync(join(sourceRoot, 'core', 'SecretStore.ts'), 'utf8');
assert.match(configSource, /imageGenEndpoint:\s*'https:\/\/aawp-litellm-testing\.vnggames\.net'/);
assert.match(configSource, /imageGenModel:\s*'gpt-image-2'/);
assert.match(secretStoreSource, /COCOS_IMAGEGEN_API_KEY/);
assert.doesNotMatch(configSource, /sk-[A-Za-z0-9]{16,}/, 'Config source contains an API-key-like literal.');

console.log(`Source integrity smoke passed: ${sources.length} modules mapped and version ${packageJson.version} aligned.`);

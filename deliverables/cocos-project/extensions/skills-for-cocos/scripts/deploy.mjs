import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, watch } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const extensionRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const projectIndex = args.indexOf('--project');
const projectPath = resolve(
  projectIndex >= 0 ? args[projectIndex + 1] || '' : process.env.COCOS_PROJECT_PATH || '',
);
const watchMode = args.includes('--watch');

if (!projectPath || projectPath === resolve('')) {
  throw new Error('Provide --project <cocos-project-path> or set COCOS_PROJECT_PATH.');
}
if (!existsSync(join(projectPath, 'package.json')) || !existsSync(join(projectPath, 'assets'))) {
  throw new Error(`Not a Cocos project: ${projectPath}`);
}

const destination = join(projectPath, 'extensions', 'skills-for-cocos');
const releaseEntries = ['dist', 'cocos-skills~', 'package.json'];

function deploy() {
  mkdirSync(destination, { recursive: true });
  for (const entry of releaseEntries) {
    const source = join(extensionRoot, entry);
    const target = join(destination, entry);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
    cpSync(source, target, { recursive: true });
  }
  const packageJson = JSON.parse(readFileSync(join(destination, 'package.json'), 'utf8'));
  console.log(`Deployed skills-for-cocos ${packageJson.version} to ${destination}`);
}

deploy();
if (watchMode) {
  let timer;
  for (const entry of ['dist', 'cocos-skills~']) {
    watch(join(extensionRoot, entry), { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(deploy, 250);
    });
  }
  console.log('Watching release artifacts for changes. Press Ctrl+C to stop.');
}

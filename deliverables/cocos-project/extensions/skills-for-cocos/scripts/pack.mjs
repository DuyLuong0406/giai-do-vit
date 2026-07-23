import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import AdmZip from 'adm-zip';

const extensionRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const outIndex = args.indexOf('--out');
const packageJson = JSON.parse(readFileSync(join(extensionRoot, 'package.json'), 'utf8'));
const output = resolve(
  outIndex >= 0 ? args[outIndex + 1] || '' : join(extensionRoot, `SkillsForCocos-${packageJson.version}.zip`),
);

if (!output.toLowerCase().endsWith('.zip')) throw new Error('Package output must end with .zip.');
mkdirSync(dirname(output), { recursive: true });
if (existsSync(output)) rmSync(output, { force: true });

const zip = new AdmZip();
zip.addLocalFolder(join(extensionRoot, 'dist'), 'skills-for-cocos/dist');
zip.addLocalFolder(join(extensionRoot, 'cocos-skills~'), 'skills-for-cocos/cocos-skills~');
zip.addLocalFile(join(extensionRoot, 'package.json'), 'skills-for-cocos');
zip.writeZip(output);
console.log(`Packed skills-for-cocos ${packageJson.version} to ${output}`);

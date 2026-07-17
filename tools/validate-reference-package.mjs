#!/usr/bin/env node

import Ajv from 'ajv';
import {
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseDocument } from 'yaml';

const scriptPath = fileURLToPath(import.meta.url);
const projectRoot = resolve(dirname(scriptPath), '..');
const defaultSchemaPath = join(projectRoot, 'schemas/game-reference-package.schema.json');
const manifestNames = ['manifest.yaml', 'manifest.yml', 'manifest.json'];
const basicCategories = ['source-code', 'game-design', 'user-flow', 'art-visual', 'product-link'];
const forbiddenDirectories = new Set(['.git', '.cache', 'node_modules', 'library', 'temp', 'local']);
const secretNames = [
  /^\.env(?:\..+)?$/i,
  /^access-token$/i,
  /^credentials?(?:\..+)?$/i,
  /^secrets?(?:\..+)?$/i,
  /\.(?:pem|key|p12|pfx)$/i,
];
const textExtensions = new Set(['.env', '.json', '.md', '.txt', '.yaml', '.yml', '.js', '.mjs', '.cjs', '.ts']);

export function validateReferencePackage(packagePath, options = {}) {
  const packageRoot = resolve(packagePath);
  const schemaPath = resolve(options.schemaPath ?? defaultSchemaPath);
  const errors = [];
  const gaps = [];
  const warnings = [];

  if (!existsSync(packageRoot) || !statSync(packageRoot).isDirectory()) {
    return result('invalid', packageRoot, undefined, [
      issue('package-not-found', `Package directory does not exist: ${packageRoot}`),
    ], gaps, warnings);
  }

  const manifests = manifestNames
    .map((name) => join(packageRoot, name))
    .filter((path) => existsSync(path));

  if (manifests.length !== 1) {
    errors.push(issue(
      'manifest-count',
      manifests.length === 0
        ? `Expected one of ${manifestNames.join(', ')}.`
        : `Expected exactly one manifest, found: ${manifests.map((path) => relative(packageRoot, path)).join(', ')}.`,
    ));
    return result('invalid', packageRoot, undefined, errors, gaps, warnings);
  }

  let manifest;
  try {
    manifest = readManifest(manifests[0]);
  } catch (cause) {
    errors.push(issue('manifest-parse', cause instanceof Error ? cause.message : String(cause)));
    return result('invalid', packageRoot, undefined, errors, gaps, warnings);
  }

  try {
    const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
    const ajv = new Ajv({ allErrors: true, strict: true, strictRequired: false });
    const validate = ajv.compile(schema);
    if (!validate(manifest)) {
      for (const validationError of validate.errors ?? []) {
        const location = validationError.instancePath || '/';
        errors.push(issue(
          'schema',
          `${location} ${validationError.message ?? 'is invalid'}`,
          { keyword: validationError.keyword },
        ));
      }
    }
  } catch (cause) {
    errors.push(issue('schema-load', `Could not load manifest schema: ${String(cause)}`));
  }

  if (errors.length === 0) {
    validateSemantics(manifest, packageRoot, errors, gaps, warnings);
    scanPackage(packageRoot, errors, warnings);
  }

  const status = errors.length > 0
    ? 'invalid'
    : gaps.length > 0 || warnings.length > 0
      ? 'valid-with-gaps'
      : 'valid';
  return result(status, packageRoot, manifest, errors, gaps, warnings);
}

function readManifest(path) {
  const source = readFileSync(path, 'utf8');
  if (path.endsWith('.json')) return JSON.parse(source);

  const document = parseDocument(source, {
    maxAliasCount: 20,
    prettyErrors: true,
    uniqueKeys: true,
  });
  if (document.errors.length > 0) {
    throw new Error(document.errors.map((error) => error.message).join('\n'));
  }
  return document.toJS({ maxAliasCount: 20 });
}

function validateSemantics(manifest, packageRoot, errors, gaps, warnings) {
  const ids = new Set();
  const categories = new Map();
  let suppliedCount = 0;

  for (const artifact of manifest.artifacts) {
    if (ids.has(artifact.id)) {
      errors.push(issue('duplicate-artifact-id', `Artifact id "${artifact.id}" is duplicated.`));
    }
    ids.add(artifact.id);
    const categoryEntries = categories.get(artifact.category) ?? [];
    categoryEntries.push(artifact);
    categories.set(artifact.category, categoryEntries);

    if (artifact.status === 'missing') {
      gaps.push(issue('artifact-missing', `${artifact.category} is declared missing.`, { artifactId: artifact.id }));
      continue;
    }

    suppliedCount += 1;
    if (artifact.status === 'partial' || artifact.completeness !== 'complete') {
      gaps.push(issue(
        'artifact-incomplete',
        `${artifact.category} is ${artifact.status}/${artifact.completeness}.`,
        { artifactId: artifact.id },
      ));
    }
    if (artifact.usage === 'unknown') {
      gaps.push(issue('artifact-usage-unknown', `${artifact.category} usage is unknown.`, { artifactId: artifact.id }));
    }

    if (artifact.locationType === 'url') {
      try {
        const url = new URL(artifact.location);
        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error('Only HTTP(S) URLs are allowed.');
        }
      } catch (cause) {
        errors.push(issue(
          'artifact-url',
          `Artifact "${artifact.id}" has an invalid URL: ${String(cause)}`,
        ));
      }
      continue;
    }

    const artifactPath = resolveDeclaredPath(packageRoot, artifact.location, errors, artifact.id);
    if (!artifactPath) continue;
    if (!existsSync(artifactPath)) {
      errors.push(issue(
        'artifact-path-missing',
        `Artifact "${artifact.id}" path does not exist: ${artifact.location}`,
      ));
      continue;
    }
    if (isEmptyPath(artifactPath)) {
      errors.push(issue('artifact-empty', `Artifact "${artifact.id}" points to empty content.`));
    }

    if (artifact.category === 'source-code') {
      if (!statSync(artifactPath).isDirectory()) {
        errors.push(issue('source-root', `Source artifact "${artifact.id}" must point to a directory.`));
        continue;
      }
      const entryPoint = resolveDeclaredPath(artifactPath, artifact.entryPoint, errors, artifact.id);
      if (entryPoint && !existsSync(entryPoint)) {
        errors.push(issue(
          'source-entry-point',
          `Source artifact "${artifact.id}" entry point does not exist: ${artifact.entryPoint}`,
        ));
      }
      if (!artifact.runCommand) {
        warnings.push(issue(
          'source-run-command',
          `Source artifact "${artifact.id}" has no runCommand; intake must rely on its README.`,
        ));
      }
    }
  }

  for (const category of basicCategories) {
    if (!categories.has(category)) {
      errors.push(issue(
        'basic-category-undeclared',
        `Basic category "${category}" must be declared even when missing.`,
      ));
    }
  }
  if (suppliedCount === 0) {
    errors.push(issue('no-supplied-artifact', 'At least one artifact must be provided or partial.'));
  }

  validateRequiredFile(packageRoot, 'README.md', 'package-readme', errors);
  const rightsPath = resolveDeclaredPath(
    packageRoot,
    manifest.rights.declarationPath,
    errors,
    'rights',
  );
  if (rightsPath) {
    if (!existsSync(rightsPath) || !statSync(rightsPath).isFile() || isEmptyPath(rightsPath)) {
      errors.push(issue(
        'rights-declaration',
        `Rights declaration is missing or empty: ${manifest.rights.declarationPath}`,
      ));
    }
  }
  if (manifest.rights.defaultUsage === 'unknown') {
    gaps.push(issue('default-usage-unknown', 'Default package usage is unknown.'));
  }
}

function resolveDeclaredPath(root, declaredPath, errors, owner) {
  if (typeof declaredPath !== 'string' || !declaredPath.trim()) return undefined;
  if (isAbsolute(declaredPath)) {
    errors.push(issue('absolute-path', `"${owner}" uses an absolute path: ${declaredPath}`));
    return undefined;
  }
  const resolvedPath = resolve(root, declaredPath);
  if (!isInside(root, resolvedPath)) {
    errors.push(issue('path-escape', `"${owner}" path escapes the package: ${declaredPath}`));
    return undefined;
  }
  return resolvedPath;
}

function validateRequiredFile(root, relativePath, code, errors) {
  const path = join(root, relativePath);
  if (!existsSync(path) || !statSync(path).isFile() || isEmptyPath(path)) {
    errors.push(issue(code, `Required file is missing or empty: ${relativePath}`));
  }
}

function isEmptyPath(path) {
  const info = statSync(path);
  if (info.isFile()) return info.size === 0;
  return listFiles(path).length === 0;
}

function listFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

function scanPackage(packageRoot, errors, warnings) {
  const pending = [packageRoot];
  while (pending.length > 0) {
    const directory = pending.pop();
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      const relativePath = relative(packageRoot, path).replaceAll(sep, '/');
      const info = lstatSync(path);

      if (info.isSymbolicLink()) {
        errors.push(issue('symlink', `Symlinks are not allowed in a reference package: ${relativePath}`));
        continue;
      }
      if (entry.isDirectory()) {
        if (forbiddenDirectories.has(entry.name.toLowerCase())) {
          errors.push(issue('generated-directory', `Forbidden generated/cache directory: ${relativePath}`));
          continue;
        }
        pending.push(path);
        continue;
      }
      if (!entry.isFile()) continue;

      if (entry.name === '.DS_Store') {
        warnings.push(issue('os-metadata', `Remove OS metadata file: ${relativePath}`));
      }
      if (secretNames.some((pattern) => pattern.test(entry.name)) && entry.name !== '.env.example') {
        errors.push(issue('secret-file', `Potential credential/secret file is forbidden: ${relativePath}`));
        continue;
      }
      if (info.size <= 2_000_000 && looksTextual(entry.name)) {
        const content = readFileSync(path, 'utf8');
        if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(content)) {
          errors.push(issue('private-key', `Private key material is forbidden: ${relativePath}`));
        }
      }
    }
  }
}

function looksTextual(filename) {
  const dot = filename.lastIndexOf('.');
  return dot >= 0 && textExtensions.has(filename.slice(dot).toLowerCase());
}

function isInside(root, candidate) {
  const path = relative(root, candidate);
  return path === '' || (!path.startsWith(`..${sep}`) && path !== '..' && !isAbsolute(path));
}

function issue(code, message, context) {
  return context ? { code, message, ...context } : { code, message };
}

function result(status, packageRoot, manifest, errors, gaps, warnings) {
  return {
    status,
    packageRoot,
    packageId: manifest?.package?.id,
    schemaVersion: manifest?.schemaVersion,
    errors,
    gaps,
    warnings,
  };
}

function parseCliArgs(argv) {
  const parsed = { json: false };
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === '--json') {
      parsed.json = true;
      continue;
    }
    if (value === '--package' || value === '--schema') {
      const next = argv[index + 1];
      if (!next || next.startsWith('--')) throw new Error(`Missing value for ${value}.`);
      parsed[value.slice(2)] = next;
      index += 1;
      continue;
    }
    if (!value.startsWith('--') && !parsed.package) {
      parsed.package = value;
      continue;
    }
    throw new Error(`Unknown argument: ${value}`);
  }
  return parsed;
}

function printHuman(validation) {
  console.log(`Game Reference Package: ${validation.status}`);
  console.log(`Path: ${validation.packageRoot}`);
  if (validation.packageId) console.log(`Package: ${validation.packageId} (schema ${validation.schemaVersion})`);
  printIssues('Errors', validation.errors);
  printIssues('Gaps', validation.gaps);
  printIssues('Warnings', validation.warnings);
}

function printIssues(label, issues) {
  if (issues.length === 0) return;
  console.log(`${label}:`);
  for (const item of issues) console.log(`- [${item.code}] ${item.message}`);
}

async function main() {
  try {
    const args = parseCliArgs(process.argv.slice(2));
    const packagePath = args.package ?? join(process.cwd(), 'inputs/game-reference');
    const validation = validateReferencePackage(packagePath, { schemaPath: args.schema });
    if (args.json) console.log(JSON.stringify(validation, null, 2));
    else printHuman(validation);
    process.exitCode = validation.status === 'invalid' ? 1 : 0;
  } catch (cause) {
    console.error(cause instanceof Error ? cause.message : String(cause));
    process.exitCode = 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main();
}

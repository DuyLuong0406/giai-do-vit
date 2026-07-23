import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import Ajv from 'ajv/dist/2020.js';

export const ART_KINDS = ['style-probe', 'character', 'sprite', 'background', 'ui-art', 'animation-frames', 'vfx'];

export function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function sha256(value) {
  const bytes = Buffer.isBuffer(value) ? value : Buffer.from(String(value));
  return `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
}

export function computeContractHash(contract) {
  const { contractHash: _ignored, ...semantic } = contract;
  return sha256(canonicalJson(semantic));
}

export function createStyleContract(input) {
  const contract = { schemaVersion: 1, ...input, contractHash: 'pending' };
  contract.contractHash = computeContractHash(contract);
  return contract;
}

export function assertStyleContractHash(contract) {
  const expected = computeContractHash(contract);
  if (contract.contractHash !== expected) {
    throw new Error(`Style contract hash mismatch: expected ${expected}, received ${contract.contractHash}`);
  }
}

export function compilePrompt(style, request, output) {
  assertStyleContractHash(style);
  const parts = [
    style.promptBlock.trim(),
    `Asset type: ${request.kind}.`,
    `Brief: ${request.brief.trim()}`,
    `Output: ${output.width}x${output.height} ${output.format}${output.alpha ? ', transparent background where appropriate' : ''}.`,
  ];
  if (output.notes) parts.push(`Composition: ${output.notes.trim()}`);
  if (style.negativePrompt) parts.push(`Avoid: ${style.negativePrompt.trim()}`);
  return parts.join('\n');
}

export function readJson(path) {
  return JSON.parse(readFileSync(resolve(path), 'utf8'));
}

export function writeJson(path, value) {
  const target = resolve(path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`);
  return target;
}

export function createValidator(schemaRoot) {
  const ajv = new Ajv({ allErrors: true, strict: true, formats: { 'date-time': true } });
  const schemaNames = [
    'asset-contract.schema.json', 'background-spec.schema.json', 'character-spec.schema.json', 'sprite-spec.schema.json', 'style-contract.schema.json', 'art-job-request.schema.json',
    'art-job-result.schema.json', 'batch-manifest.schema.json', 'layout-spec.schema.json', 'motion-spec.schema.json', 'ui-element-inventory.schema.json', 'vfx-spec.schema.json',
  ];
  for (const name of schemaNames) ajv.addSchema(readJson(resolve(schemaRoot, name)), name);
  return {
    validate(name, value) {
      const validate = ajv.getSchema(name);
      if (!validate) throw new Error(`Unknown game-art schema: ${name}`);
      if (!validate(value)) {
        const details = validate.errors.map((error) => `${error.instancePath || '/'} ${error.message}`).join('; ');
        throw new Error(`${name} validation failed: ${details}`);
      }
      return value;
    },
  };
}

export function styleContractMarkdown(contract) {
  assertStyleContractHash(contract);
  return `# ${contract.name}\n\n` +
    `- Style ID: \`${contract.styleId}\`\n- Schema: \`${contract.schemaVersion}\`\n- Contract hash: \`${contract.contractHash}\`\n\n` +
    `## Intent\n\n${contract.intent || 'Not specified.'}\n\n` +
    `## Visual language\n\n` + Object.entries(contract.visualLanguage).map(([key, value]) => `- ${key}: ${value}`).join('\n') + '\n\n' +
    `## Palette\n\n${(contract.palette || []).map((color) => `- \`${color}\``).join('\n') || 'Not fixed.'}\n\n` +
    `## Provider-neutral prompt block\n\n${contract.promptBlock}\n\n` +
    `## Avoid\n\n${contract.negativePrompt || 'No additional exclusions.'}\n\n` +
    `## Technical constraints\n\n- Platform: ${contract.constraints.platform}\n- Camera: ${contract.constraints.camera}\n` +
    `- Aspect ratios: ${contract.constraints.aspectRatios.join(', ')}\n- Readability: ${contract.constraints.readabilityScale}\n\n` +
    `## References\n\n${contract.references.map((ref) => `- ${ref.id}: \`${ref.path}\` (${ref.rights}) — ${ref.observations.join('; ')}`).join('\n')}\n`;
}

import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { ART_KINDS, compilePrompt, computeContractHash, createStyleContract, createValidator } from '../game-art/lib/contracts.mjs';
import { createLabPlan, createUILayoutPlan } from '../game-art/lib/lab.mjs';
import { FakeArtProvider, ProviderError, generateWithRetry } from '../game-art/lib/provider.mjs';

const root = resolve(import.meta.dirname, '../..');
const validator = createValidator(join(root, 'schemas', 'game-art'));
const style = createStyleContract({
  styleId: 'test-style', name: 'Test Style', intent: 'Readable mobile fantasy art.',
  references: [{ id: 'ref-1', path: 'references/ref-1.png', rights: 'owned', observations: ['rounded silhouettes', 'warm rim light'] }],
  visualLanguage: { medium: 'painted 2D', shape: 'large rounded masses', line: 'selective dark contour', color: 'warm saturated focal colors', lighting: 'soft key with warm rim', texture: 'controlled painterly grain', composition: 'single readable focal point', ui: 'beveled fantasy panels with simple icon silhouettes' },
  palette: ['#24324A', '#F2B84B'], promptBlock: 'Painted mobile-game fantasy art with rounded silhouettes, selective contours, and warm readable lighting.',
  negativePrompt: 'photorealism, noisy detail, illegible silhouettes',
  constraints: { platform: 'mobile', camera: 'three-quarter gameplay camera', aspectRatios: ['16:9', '9:16'], readabilityScale: 'recognizable at 96 px', technical: ['sRGB'] },
});
const request = {
  schemaVersion: 1, jobId: 'test-character', kind: 'character', brief: 'A friendly forest guardian.',
  style: { path: '../../style/style-contract.json', contractHash: style.contractHash },
  outputs: [{ id: 'guardian', width: 512, height: 512, format: 'png', alpha: true, pivot: { x: 0.5, y: 0 } }],
  providerPreference: 'fake', createdAt: '2026-07-14T00:00:00.000Z',
};

test('style contract validates and hash is stable across key order', () => {
  validator.validate('style-contract.schema.json', style);
  assert.equal(style.contractHash, computeContractHash(style));
  const reordered = { ...style, visualLanguage: Object.fromEntries(Object.entries(style.visualLanguage).reverse()) };
  assert.equal(computeContractHash(reordered), style.contractHash);
});

test('request validates and rejects credential leakage', () => {
  validator.validate('art-job-request.schema.json', request);
  assert.throws(() => validator.validate('art-job-request.schema.json', { ...request, apiKey: 'must-not-appear' }), /additional properties/);
});

test('prompt compiler is provider-neutral and includes output constraints', () => {
  const prompt = compilePrompt(style, request, request.outputs[0]);
  assert.match(prompt, /512x512 png/); assert.doesNotMatch(prompt, /litellm|openai|api key/i);
});

test('fake provider covers success, retry, timeout, and unavailable behavior', async () => {
  const sandbox = mkdtempSync(join(tmpdir(), 'game-art-provider-'));
  try {
    const success = new FakeArtProvider();
    const generated = await generateWithRetry(success, { request, style, output: request.outputs[0], targetPath: join(sandbox, 'asset.png') });
    assert.equal(readFileSync(generated.asset.path).subarray(1, 4).toString(), 'PNG');

    const retryRequest = { ...request, metadata: { fakeBehavior: 'retry-once' } };
    const retry = new FakeArtProvider(); await generateWithRetry(retry, { request: retryRequest, style, output: request.outputs[0], targetPath: join(sandbox, 'retry.png') });
    assert.equal(retry.attempts, 2);

    for (const behavior of ['timeout', 'unavailable']) {
      const provider = new FakeArtProvider();
      await assert.rejects(generateWithRetry(provider, { request: { ...request, metadata: { fakeBehavior: behavior } }, style, output: request.outputs[0], targetPath: join(sandbox, `${behavior}.png`) }), ProviderError);
    }
  } finally {
    const target = resolve(sandbox); if (!target.startsWith(resolve(tmpdir()))) throw new Error('Unsafe cleanup target.');
    rmSync(target, { recursive: true, force: true });
  }
});

test('every art kind has an independent Cocos Lab plan', () => {
  for (const kind of ART_KINDS) {
    const plan = createLabPlan(kind, { items: [{ id: 'proof' }], ...(kind === 'animation-frames' ? { frames: [{ spriteFrameUuid: 'a', durationFrames: 1 }, { spriteFrameUuid: 'b', durationFrames: 1 }] } : {}), ...(kind === 'vfx' ? { particleConfig: { loop: true, emissionRate: 10, maxParticles: 32 } } : {}) });
    assert.equal(plan.kind, kind); assert.match(plan.name, /Lab$/); assert.equal(plan.calls.at(-1).skill, 'scene_reload');
  }
});

test('UI Lab rejects missing parents and hierarchy cycles before Cocos mutation', () => {
  const element = (id, parentId) => ({ id, ...(parentId ? { parentId } : {}), type: 'panel', rect: { x: 0, y: 0, width: 10, height: 10 }, anchor: { x: 0.5, y: 0.5 }, assetId: id });
  assert.throws(() => createUILayoutPlan({ elements: [element('child', 'missing')] }), /Unknown UI parent/);
  assert.throws(() => createUILayoutPlan({ elements: [element('a', 'b'), element('b', 'a')] }), /parent cycle/);
});

test('UI Lab authors each shared nine-slice once and creates sliced sprites/buttons', () => {
  const slice = { left: 24, right: 24, top: 16, bottom: 16 };
  const layout = { schemaVersion: 1, designSize: { width: 640, height: 1136 }, elements: [
    { id: 'panel', type: 'panel', rect: { x: 0, y: 0, width: 560, height: 800 }, anchor: { x: 0.5, y: 0.5 }, assetId: 'frame', nineSlice: slice },
    { id: 'dialog', type: 'panel', rect: { x: 0, y: 0, width: 420, height: 300 }, anchor: { x: 0.5, y: 0.5 }, assetId: 'frame', nineSlice: slice },
    { id: 'confirm', parentId: 'dialog', type: 'button', rect: { x: 0, y: -90, width: 220, height: 72 }, anchor: { x: 0.5, y: 0.5 }, assetId: 'button', text: 'Confirm', nineSlice: { left: 20, right: 20, top: 20, bottom: 20 } },
  ] };
  validator.validate('layout-spec.schema.json', layout);
  const plan = createUILayoutPlan(layout, { assets: {
    frame: { path: 'db://assets/ui/frame.png', spriteFrameUuid: 'frame@f9941' },
    button: { path: 'db://assets/ui/button.png', spriteFrameUuid: 'button@f9941' },
  } });
  assert.equal(plan.nineSliceAssetCount, 2);
  assert.equal(plan.calls.filter((call) => call.skill === 'texture_set_slice').length, 2);
  assert.ok(plan.calls.some((call) => call.skill === 'ui_create_sprite' && call.args.name === 'panel' && call.args.spriteType === 'sliced' && call.args.sizeMode === 'custom'));
  assert.ok(plan.calls.some((call) => call.skill === 'ui_create_button' && call.args.name === 'confirm' && call.args.spriteFrameUuid === 'button@f9941' && call.args.spriteType === 'sliced'));
});

test('UI Lab rejects malformed, conflicting, and non-project nine-slice declarations', () => {
  const element = (id, nineSlice) => ({ id, type: 'panel', rect: { x: 0, y: 0, width: 100, height: 100 }, anchor: { x: 0.5, y: 0.5 }, assetId: 'shared', nineSlice });
  assert.throws(() => createUILayoutPlan({ elements: [element('bad', { left: -1, right: 1, top: 1, bottom: 1 })] }, { assets: { shared: { path: 'db://assets/ui/shared.png' } } }), /Invalid nine-slice/);
  assert.throws(() => createUILayoutPlan({ elements: [element('a', { left: 1, right: 1, top: 1, bottom: 1 }), element('b', { left: 2, right: 1, top: 1, bottom: 1 })] }, { assets: { shared: { path: 'db://assets/ui/shared.png' } } }), /Conflicting nine-slice/);
  assert.throws(() => createUILayoutPlan({ elements: [element('internal', { left: 1, right: 1, top: 1, bottom: 1 })] }, { assets: { shared: { path: 'db://internal/default_ui/default_sprite.png' } } }), /project-owned/);
});

test('UI element inventory validates explicit visual evidence and coverage', () => {
  const inventory = {
    schemaVersion: 1,
    screenId: 'hero-loadout',
    reference: { path: 'inputs/layout.png', rightsDeclaration: 'owned', width: 640, height: 1136 },
    review: { status: 'draft' },
    coverage: { minimumRatio: 1, zones: [{
      id: 'screen', name: 'Full screen', sourceRect: { x: 0, y: 0, width: 640, height: 1136 },
      elementIds: ['screen-panel', 'title'], ignoredRegionIds: [],
    }] },
    elements: [
      {
        id: 'screen-panel', name: 'Screen panel', category: 'panel', semanticRole: 'screen frame', componentId: 'screen-panel', state: 'default',
        sourceRect: { x: 0, y: 0, width: 640, height: 1136 }, illustration: 'element-crops/screen-panel.png',
        contentPolicy: 'generated-bitmap', assetStrategy: 'generate', dynamic: false, localized: false,
        interaction: { type: 'none' }, nineSlice: { required: true }, responsive: { mode: 'stretch', anchor: 'center', safeArea: true },
        confidence: 0.95, status: 'captured', questions: [],
      },
      {
        id: 'title', name: 'Hero title', category: 'label', semanticRole: 'screen title', parentId: 'screen-panel', componentId: 'title', state: 'default',
        sourceRect: { x: 180, y: 90, width: 280, height: 54 }, illustration: 'element-crops/title.png',
        contentPolicy: 'runtime-text', assetStrategy: 'runtime', visibleContent: 'Hero', dynamic: true, localized: true,
        interaction: { type: 'none' }, responsive: { mode: 'pin', anchor: 'top-center', safeArea: true },
        confidence: 0.9, status: 'captured', questions: [],
      },
    ],
    ignoredRegions: [],
  };
  validator.validate('ui-element-inventory.schema.json', inventory);
});

test('UI Lab schema v2 refuses mutation without unique approved inventory mappings', () => {
  const baseElement = { type: 'panel', rect: { x: 0, y: 0, width: 100, height: 100 }, anchor: { x: 0.5, y: 0.5 }, assetId: 'panel' };
  const inventory = { path: '.game-art/ui/test/ui-element-inventory.json', contentHash: `sha256:${'a'.repeat(64)}`, approvalStatus: 'approved' };
  assert.throws(() => createUILayoutPlan({ schemaVersion: 2, inventory, elements: [{ id: 'panel', ...baseElement }] }), /missing inventoryElementId/);
  assert.throws(() => createUILayoutPlan({ schemaVersion: 2, inventory, elements: [
    { id: 'a', inventoryElementId: 'shared', ...baseElement }, { id: 'b', inventoryElementId: 'shared', ...baseElement },
  ] }), /Duplicate UI inventory mapping/);
  assert.throws(() => createUILayoutPlan({ schemaVersion: 2, inventory: { ...inventory, approvalStatus: 'draft' }, elements: [
    { id: 'panel', inventoryElementId: 'panel', ...baseElement },
  ] }), /requires an approved element inventory/);
});

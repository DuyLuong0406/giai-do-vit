#!/usr/bin/env node
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createLabPlan, createUILayoutPlan } from './lib/lab.mjs';
import { createStyleContract, createValidator, styleContractMarkdown } from './lib/contracts.mjs';
import { FakeArtProvider, generateWithRetry } from './lib/provider.mjs';

const index = process.argv.indexOf('--kind');
const kind = index >= 0 ? process.argv[index + 1] : undefined;
if (!kind) throw new Error('Missing --kind.');
const root = resolve(import.meta.dirname, '../..');
const validator = createValidator(join(root, 'schemas', 'game-art'));
const sandbox = mkdtempSync(join(tmpdir(), `game-art-${kind}-`));

const style = createStyleContract({
  styleId: 'workflow-smoke', name: 'Workflow Smoke', intent: 'Deterministic technical proof.',
  references: [{ id: 'owned-ref', path: 'inputs/owned-ref.png', rights: 'owned', observations: ['clear silhouette'] }],
  visualLanguage: { medium: 'painted 2D', shape: 'clear large masses', line: 'selective contour', color: 'controlled saturated palette', lighting: 'soft key light', texture: 'subtle grain', composition: 'single focal hierarchy', ui: 'chunky readable panels' },
  palette: ['#25314D', '#F2B84B'], promptBlock: 'Painted 2D mobile game art with clear silhouettes and controlled warm lighting.',
  negativePrompt: 'photorealism, illegible detail', constraints: { platform: 'mobile', camera: 'gameplay camera', aspectRatios: ['16:9'], readabilityScale: '96 px' },
});
const outputs = kind === 'style-probe'
  ? [
      { id: 'character-proof', width: 256, height: 256, format: 'png', alpha: true },
      { id: 'prop-proof', width: 256, height: 256, format: 'png', alpha: true },
      { id: 'ui-proof', width: 256, height: 256, format: 'png', alpha: true },
      { id: 'background-proof', width: 256, height: 256, format: 'png', alpha: false },
    ]
  : [{ id: `${kind}-proof`, width: 256, height: 256, format: 'png', alpha: kind !== 'background', pivot: { x: 0.5, y: 0.5 } }];
const request = {
  schemaVersion: 1, jobId: `${kind}-smoke`, kind, brief: `Technical smoke asset for ${kind}.`,
  style: { path: '../../style/style-contract.json', contractHash: style.contractHash },
  outputs,
  providerPreference: 'fake', createdAt: new Date().toISOString(),
};

try {
  validator.validate('style-contract.schema.json', style);
  validator.validate('art-job-request.schema.json', request);
  const generatedAssets = [];
  for (const output of request.outputs) {
    const generated = await generateWithRetry(new FakeArtProvider(), { request, style, output, targetPath: join(sandbox, `${output.id}.png`) });
    assert.equal(generated.asset.styleContractHash, style.contractHash); generatedAssets.push(generated.asset);
  }
  if (kind === 'style-probe') assert.match(styleContractMarkdown(style), new RegExp(style.contractHash));
  const labSpec = { title: `${kind} smoke`, items: generatedAssets.map((asset) => ({ id: asset.assetId })) };
  if (kind === 'animation-frames') labSpec.frames = [{ spriteFrameUuid: 'frame-0', durationFrames: 1 }, { spriteFrameUuid: 'frame-1', durationFrames: 1 }];
  if (kind === 'vfx') labSpec.particleConfig = { loop: true, emissionRate: 24, maxParticles: 64, life: 0.8, speed: 90, startSize: 42, endSize: 8, startColor: [255, 190, 60, 255], endColor: [180, 30, 10, 0], blendMode: 'additive' };
  const plan = createLabPlan(kind, labSpec);
  assert.equal(plan.kind, kind); assert.ok(plan.calls.length >= 5);

  if (kind === 'ui-art') {
    const layout = { schemaVersion: 2, designSize: { width: 1080, height: 1920 }, inventory: {
      path: '.game-art/ui/smoke/ui-element-inventory.json', contentHash: `sha256:${'0'.repeat(64)}`, approvalStatus: 'approved',
    }, elements: [
      { id: 'panel', inventoryElementId: 'panel', type: 'panel', rect: { x: 0, y: 0, width: 800, height: 600 }, anchor: { x: 0.5, y: 0.5 }, assetId: 'panel', nineSlice: { left: 32, right: 32, top: 32, bottom: 32 } },
      { id: 'title', inventoryElementId: 'title', parentId: 'panel', type: 'label', rect: { x: 0, y: 220, width: 500, height: 80 }, anchor: { x: 0.5, y: 0.5 }, assetId: 'runtime-label', text: 'Title' },
      { id: 'confirm', inventoryElementId: 'confirm', parentId: 'panel', type: 'button', rect: { x: 0, y: -220, width: 320, height: 96 }, anchor: { x: 0.5, y: 0.5 }, assetId: 'button', text: 'Confirm', nineSlice: { left: 24, right: 24, top: 24, bottom: 24 } },
    ] };
    validator.validate('layout-spec.schema.json', layout);
    const uiPlan = createUILayoutPlan(layout, { assets: {
      panel: { path: 'db://assets/ui/panel.png', spriteFrameUuid: 'panel@f9941' },
      button: { path: 'db://assets/ui/button.png', spriteFrameUuid: 'button@f9941' },
    } });
    assert.equal(uiPlan.nineSliceAssetCount, 2);
    assert.ok(uiPlan.calls.some((call) => call.skill === 'texture_set_slice'));
    assert.ok(uiPlan.calls.some((call) => call.skill === 'ui_create_button' && call.args.spriteType === 'sliced'));
  }
  if (kind === 'character') validator.validate('character-spec.schema.json', { schemaVersion: 1, role: 'hero', identityInvariants: ['silver side braid', 'blue left-eye mark', 'red waist sash'], views: ['front', 'back', 'three-quarter-right'], gameplayScale: '128 px tall', canvas: { width: 512, height: 512 }, alpha: true, pivot: { x: 0.5, y: 0 } });
  if (kind === 'sprite') validator.validate('sprite-spec.schema.json', { schemaVersion: 1, sourceAsset: 'assets/original/prop.png', canvas: { width: 256, height: 256 }, alpha: true, pivot: { x: 0.5, y: 0.1 }, occupiedBounds: { x: 16, y: 8, width: 224, height: 240 }, atlas: 'gameplay', gameplayFootprint: '2x2 grid cells' });
  if (kind === 'background') validator.validate('background-spec.schema.json', { schemaVersion: 1, camera: 'orthographic landscape', masterSize: { width: 2048, height: 1024 }, aspectRatios: ['16:9', '19:9'], mode: 'parallax', safeZones: [{ id: 'gameplay', x: 0.1, y: 0.2, width: 0.8, height: 0.6 }], parallaxLayers: [{ id: 'far', speed: 0.2 }, { id: 'near', speed: 0.8 }], textureBudgetBytes: 16777216 });
  if (kind === 'animation-frames') validator.validate('motion-spec.schema.json', { schemaVersion: 1, name: 'idle', fps: 12, loop: true, frames: [{ index: 0, assetId: 'frame-0', durationFrames: 1 }, { index: 1, assetId: 'frame-1', durationFrames: 1 }] });
  if (kind === 'vfx') validator.validate('vfx-spec.schema.json', { schemaVersion: 1, name: 'fire', implementation: 'particle-2d', durationMs: 1000, loop: true, budget: { maxParticles: 64, maxDrawCalls: 2, maxTextureBytes: 1048576 }, layers: [{ id: 'core', role: 'core', assetId: 'fire-core', blend: 'additive' }], particle: { emissionRate: 24, life: 0.8, lifeVar: 0.2, speed: 90, speedVar: 15, gravity: { x: 0, y: 18 }, startSize: 42, endSize: 8, startColor: [255, 190, 60, 255], endColor: [180, 30, 10, 0], blendMode: 'additive' } });
  console.log(`${kind} workflow smoke passed with ${plan.name}.`);
} finally {
  const target = resolve(sandbox); if (!target.startsWith(resolve(tmpdir()))) throw new Error('Unsafe cleanup target.');
  rmSync(target, { recursive: true, force: true });
}

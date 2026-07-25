import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('GBX-S3-RUNTIME-BRIDGE-001 pure controller has no transitive cc import and Cocos wrapper exposes the exact eight-member bridge', () => {
  const controller = source(
    '../../../assets/app/gearbox/lab/GearboxLabController.ts',
  );
  const component = source(
    '../../../assets/app/gearbox/lab/CocosGearboxLabComponent.ts',
  );
  assert.doesNotMatch(controller, /from ['"]cc['"]/);
  assert.match(controller, /new BaseLayerRunAdapter/);
  assert.match(controller, /new SelectorModel/);
  assert.match(controller, /new ScrewPuzzlePreparationPhase/);
  assert.match(controller, /new ScrewPuzzlePostPhase/);
  assert.match(controller, /new ScrewPuzzleGearbox/);
  assert.match(component, /from 'cc'/);
  assert.match(component, /await base\.initializeRuntime\(\)/);
  assert.match(component, /base\.levelCatalog\.json/);
  assert.match(component, /__GIAI_DO_VIT_GEARBOX_LAB__/);
  assert.match(component, /selectorRoot: Node \| null/);
  assert.match(component, /selectedLevelLabel: Label \| null/);
  assert.match(component, /challengeButton: Button \| null/);
  assert.match(component, /challengeLabelOutline: LabelOutline \| null/);
  assert.match(component, /previousLevelButton: Button \| null/);
  assert.match(component, /nextLevelButton: Button \| null/);
  assert.match(component, /lockedStateCallout: Node \| null/);
  assert.match(component, /completedStateCallout: Node \| null/);
  assert.match(component, /this\.#setVisibleLayer\('base'\)/);
  assert.match(component, /this\.#setVisibleLayer\('selector'\)/);
  assert.match(component, /this\.challengeButtonSprite\.grayscale/);
  assert.match(component, /this\.challengeButton\.interactable/);
  assert.match(component, /new Color\(0x35, 0xab, 0x01, 255\)/);
  assert.match(component, /new Color\(0x67, 0x69, 0x73, 255\)/);
  assert.match(component, /this\.challengeLabelOutline\.width = 2/);
  assert.match(component, /#applyArrowOrientation\(\)/);
  assert.match(component, /previousNode\.setScale\(Math\.abs\(scale\.x\) \|\| 1, scale\.y, scale\.z\)/);
  assert.match(component, /nextNode\.setScale\(-\(Math\.abs\(scale\.x\) \|\| 1\), scale\.y, scale\.z\)/);
  assert.match(component, /labelAt\(\['SelectorShell', 'Title'\]\)/);
  for (const method of [
    'state',
    'loadScenario',
    'select',
    'previous',
    'next',
    'challenge',
    'cancel',
    'reset',
  ]) {
    assert.match(component, new RegExp(`${method}:`));
  }
  assert.doesNotMatch(component, /getChildByName|director\.getScene/);
});

test('GBX-S3-IMPORT-001 machine specs are approved, finite and map all ten supplied resources without important missing art', () => {
  const layout = JSON.parse(source(
    '../../../.game-art/ui/gearbox-selector/layout-spec.json',
  ));
  const resources = JSON.parse(source(
    '../../../.game-art/ui/gearbox-selector/runtime-resource-map.json',
  ));
  assert.equal(layout.schemaVersion, 2);
  assert.equal(layout.inventory.approvalStatus, 'approved');
  assert.equal(
    layout.inventory.contentHash,
    'sha256:4b670513fb8d80f783e0ba21d79655766e951fd1806220b574ec385cd66f1dae',
  );
  assert.equal(resources.resources.length, 10);
  assert.equal(resources.stateRules.catalog.minimumIndex, 0);
  assert.equal(resources.stateRules.catalog.maximumIndex, 9);
  assert.equal(resources.stateRules.catalog.wrap, false);
  assert.equal(resources.summary.reusedBitmapCount, 1);
  assert.equal(resources.summary.importantMissingAssets, 'NONE');
  assert.equal(
    resources.resources.filter((entry: { reuse: boolean }) => entry.reuse)
      .length,
    resources.summary.reusedBitmapCount,
  );
  const elementIds = new Set(layout.elements.map(
    (entry: { id: string }) => entry.id,
  ));
  const elementOrder = layout.elements.map(
    (entry: { id: string }) => entry.id,
  );
  const previewOrder = elementOrder.indexOf('selector-preview-composite');
  assert.notEqual(previewOrder, -1, 'selector preview exists in layout order');
  for (const arrowId of ['next-level-arrow', 'previous-level-arrow']) {
    const arrow = layout.elements.find(
      (entry: { id: string }) => entry.id === arrowId,
    ) as {
      parentId: string;
      rect: { y: number };
    } | undefined;
    assert.ok(arrow, `${arrowId} exists`);
    assert.equal(arrow.parentId, 'selector-screen', `${arrowId} parent`);
    assert.ok(
      Math.abs(arrow.rect.y - 100.968) < 1e-6,
      `${arrowId} root-local y`,
    );
    assert.ok(
      elementOrder.indexOf(arrowId) > previewOrder,
      `${arrowId} is authored after selector preview`,
    );
  }
  const titleElement = layout.elements.find(
    (entry: { id: string }) => entry.id === 'selector-title-label',
  ) as { parentId: string; scenePath: string; rect: { y: number }; text: string };
  assert.equal(titleElement.parentId, 'selector-shell');
  assert.equal(
    titleElement.scenePath,
    'BaseLayerCanvas/GearboxLab/GearboxSelectorRoot/SelectorShell/Title',
  );
  assert.equal(titleElement.rect.y, 381.939);
  assert.equal(titleElement.text, 'Tháo ốc');
  assert.equal(resources.layoutRuntime.zOrder.every(
    (elementId: string) => elementIds.has(elementId),
  ), true);
  assert.deepEqual(resources.runtimeMarkers, [
    'READY',
    'SELECTION',
    'BASE_ENTER',
    'RESULT',
    'TRACE',
    'LOCKED_BLOCKED',
    'CANCELLED',
    'ERROR',
  ]);
  const sliced = new Map(resources.resources
    .filter((entry: { capInsets: unknown }) => entry.capInsets)
    .map((entry: { id: string; capInsets: unknown }) =>
      [entry.id, entry.capInsets]));
  assert.deepEqual(sliced.get('selector-shell'), {
    left: 206,
    right: 215,
    top: 157,
    bottom: 98,
  });
  assert.deepEqual(sliced.get('first-clear-panel'), {
    left: 47,
    right: 46,
    top: 48,
    bottom: 47,
  });
  for (const entry of resources.resources.filter(
    (resource: { destinationPath?: string }) => resource.destinationPath,
  )) {
    const meta = JSON.parse(source(`../../../${entry.destinationPath}.meta`));
    const textureMeta = Object.values(meta.subMetas).find(
      (subMeta: unknown) => (
        typeof subMeta === 'object'
        && subMeta !== null
        && (subMeta as { importer?: string }).importer === 'texture'
      ),
    ) as { userData: { wrapModeS: string; wrapModeT: string } } | undefined;
    assert.ok(textureMeta, `texture sub-meta: ${entry.id}`);
    assert.equal(textureMeta.userData.wrapModeS, 'clamp-to-edge');
    assert.equal(textureMeta.userData.wrapModeT, 'clamp-to-edge');
  }
});

test('FB12-SEL-001 and F13-SEL-Z-001 selector arrows preserve direction and render above preview', () => {
  const scene = JSON.parse(source(
    '../../../assets/app/gearbox/lab/GearboxLab.scene',
  )) as Array<Record<string, unknown>>;
  const byName = new Map(scene.map((entry, index) => [
    entry._name as string,
    { entry, index },
  ]));
  const root = byName.get('GearboxSelectorRoot');
  const preview = byName.get('SelectorPreview');
  const next = byName.get('NextLevelButton');
  const previous = byName.get('PreviousLevelButton');
  assert.ok(root);
  assert.ok(preview);
  assert.ok(next);
  assert.ok(previous);

  const rootChildIds = (
    root.entry._children as Array<{ __id__: number }>
  ).map((child) => child.__id__);
  const previewSiblingIndex = rootChildIds.indexOf(preview.index);
  assert.notEqual(previewSiblingIndex, -1, 'selector preview is a root child');

  for (const [label, node, x, scaleX] of [
    ['next', next, 260, -1],
    ['previous', previous, -260, 1],
  ] as const) {
    assert.deepEqual(
      node.entry._parent,
      { __id__: root.index },
      `${label} parent`,
    );
    const position = node.entry._lpos as { x: number; y: number; z: number };
    const scale = node.entry._lscale as { x: number; y: number; z: number };
    assert.equal(position.x, x, `${label} local x`);
    assert.ok(
      Math.abs(position.y - 100.968) < 1e-6,
      `${label} root-local y`,
    );
    assert.equal(scale.x, scaleX, `${label} serialized scaleX`);
    assert.equal(scale.y, 1, `${label} serialized scaleY`);
    assert.equal(scale.z, 1, `${label} serialized scaleZ`);
    assert.ok(
      rootChildIds.indexOf(node.index) > previewSiblingIndex,
      `${label} renders after selector preview`,
    );
  }
});

test('F19/F20 cold boot serializes safe Level-1 defaults and gates controls until the first validated projection', () => {
  const scene = JSON.parse(source(
    '../../../assets/app/gearbox/lab/GearboxLab.scene',
  )) as Array<Record<string, unknown>>;
  for (const name of ['StateCallout', 'CompletedCallout']) {
    const node = scene.find((entry) => entry._name === name);
    assert.ok(node, `${name} exists`);
    assert.equal(node._active, false, `${name} is serialized inactive`);
  }
  const previousLevelButton = scene.find(
    (entry) => entry._name === 'PreviousLevelButton',
  );
  const nextLevelButton = scene.find(
    (entry) => entry._name === 'NextLevelButton',
  );
  assert.ok(previousLevelButton, 'PreviousLevelButton exists');
  assert.ok(nextLevelButton, 'NextLevelButton exists');
  assert.equal(
    previousLevelButton._active,
    false,
    'PreviousLevelButton is serialized inactive for the Level-1 lower bound',
  );
  assert.equal(
    nextLevelButton._active,
    true,
    'NextLevelButton remains serialized active for Level 1',
  );

  const component = source(
    '../../../assets/app/gearbox/lab/CocosGearboxLabComponent.ts',
  );
  const onLoadStart = component.indexOf('protected override onLoad(): void {');
  const onLoadEnd = component.indexOf('\n  state():', onLoadStart);
  const onLoad = component.slice(onLoadStart, onLoadEnd);
  const pendingIndex = onLoad.indexOf(
    'this.#initializePendingSelectorPresentation();',
  );
  const selectorVisibleIndex = onLoad.indexOf(
    "this.#setVisibleLayer('selector');",
  );
  const asynchronousInitializeIndex = onLoad.indexOf(
    'void this.#initialize();',
  );
  assert.ok(pendingIndex >= 0, 'pending selector initializer exists in onLoad');
  assert.ok(
    pendingIndex < selectorVisibleIndex,
    'pending selector initializer runs before selector visibility',
  );
  assert.ok(
    pendingIndex < asynchronousInitializeIndex,
    'pending selector initializer runs before asynchronous initialization',
  );

  const initializerStart = component.indexOf(
    '  #initializePendingSelectorPresentation(): void {',
  );
  const initializerEnd = component.indexOf(
    '\n  #applyStaticText(): void {',
    initializerStart,
  );
  const initializer = component.slice(initializerStart, initializerEnd);
  assert.match(
    initializer,
    /this\.lockedStateCallout\.active = false/,
  );
  assert.match(
    initializer,
    /this\.completedStateCallout\.active = false/,
  );
  assert.match(
    initializer,
    /this\.previousLevelButton\.node\.active = false/,
    'PreviousLevelButton is hidden before the first validated projection',
  );
  for (const control of [
    'challengeButton',
    'previousLevelButton',
    'nextLevelButton',
  ]) {
    assert.match(
      initializer,
      new RegExp(`this\\.${control}\\.interactable = false`),
      `${control} is noninteractive before the first projection`,
    );
  }

  const renderStart = component.indexOf('  #renderSelector(');
  const renderEnd = component.indexOf(
    '\n  #applyArrowOrientation(): void {',
    renderStart,
  );
  const renderSelector = component.slice(renderStart, renderEnd);
  assert.match(
    renderSelector,
    /this\.challengeButton\.interactable =\s*projection\.challengeEnabled && !running/,
  );
  assert.match(
    renderSelector,
    /this\.previousLevelButton\.node\.active =\s*projection\.arrows\.previousAvailable/,
    'validated projection restores Previous visibility for Level 2 and above',
  );
  assert.match(
    renderSelector,
    /this\.nextLevelButton\.node\.active = projection\.arrows\.nextAvailable/,
    'validated projection retains ownership of Next visibility',
  );
  assert.match(
    renderSelector,
    /this\.lockedStateCallout\.active = projection\.stateKind === 'locked'/,
  );
  assert.match(
    renderSelector,
    /this\.completedStateCallout\.active = projection\.stateKind === 'completed'/,
  );

  const controller = source(
    '../../../assets/app/gearbox/lab/GearboxLabController.ts',
  );
  assert.match(controller, /scenarioId: 'default-fresh-level-1'/);
  assert.match(controller, /levelIndex: 0/);
  assert.match(controller, /currentPlayableLevelIndex: 0/);
});

test('GBX-S3-COCOS-LAB-004 dockable extension delegates to the open production bridge without owning duplicate state', () => {
  const controller = source(
    '../../../assets/app/gearbox/lab/GearboxLabController.ts',
  );
  const component = source(
    '../../../assets/app/gearbox/lab/CocosGearboxLabComponent.ts',
  );
  const packageJson = JSON.parse(source(
    '../../../extensions/gearbox-lab/package.json',
  ));
  const main = source('../../../extensions/gearbox-lab/dist/main.js');
  const scene = source('../../../extensions/gearbox-lab/dist/scene.js');
  const panel = source(
    '../../../extensions/gearbox-lab/dist/panels/default/index.js',
  );
  assert.equal(packageJson.package_version, 2);
  assert.equal(packageJson.editor, '>=3.8.0');
  assert.equal(
    packageJson.contributions.scene.script,
    './dist/scene.js',
  );
  assert.match(main, /Editor\.Panel\.open\('gearbox-lab'\)/);
  assert.match(scene, /component\.getLabBridge\(\)/);
  assert.match(scene, /return bridge\[method\]\(\.\.\.args\)/);
  assert.doesNotMatch(scene, /currentPlayableLevelIndex\s*=/);
  assert.match(panel, /'execute-scene-script'/);
  const scenarioLiteral = panel.match(
    /const DEFAULT_SCENARIO = Object\.freeze\((\{[\s\S]*?\})\);/,
  );
  assert.ok(scenarioLiteral);
  const defaultScenario = Function(
    `"use strict"; return (${scenarioLiteral[1]});`,
  )();
  assert.deepEqual(defaultScenario, {
    schemaVersion: 1,
    scenarioId: 'default-fresh-level-1',
    levelIndex: 0,
    randomSeed: 18,
    currentPlayableLevelIndex: 0,
    commandMode: 'success',
    saveMode: 'success',
  });
  assert.match(panel, /<ui-input id="level" value="0"><\/ui-input>/);
  assert.match(controller, /scenarioId: 'default-fresh-level-1'/);
  assert.match(controller, /levelIndex: 0/);
  assert.match(controller, /currentPlayableLevelIndex: 0/);
  assert.doesNotMatch(controller, /default-in-progress-level-6/);
  assert.doesNotMatch(panel, /default-in-progress-level-6/);
  assert.match(
    component,
    /reset\(\) \{\s*return this\.loadScenario\(DEFAULT_GEARBOX_LAB_SCENARIO\);\s*\}/,
  );
  assert.match(
    component,
    /this\.#discardPendingResultDismissal\(\);\s*this\.#controller = replacement\.value;/,
  );
  assert.equal(
    (component.match(
      /DEFAULT_GEARBOX_LAB_SCENARIO/g,
    ) ?? []).length,
    3,
    'component import, Reset and cold boot use the same default constant',
  );
  for (const method of [
    'state',
    'loadScenario',
    'select',
    'previous',
    'next',
    'challenge',
    'cancel',
    'reset',
  ]) {
    assert.match(scene, new RegExp(`'${method}'`));
  }
});

function source(relativePath: string): string {
  return readFileSync(new URL(relativePath, import.meta.url), 'utf8');
}

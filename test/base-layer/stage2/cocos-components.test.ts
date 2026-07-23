import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import {
  REFERENCE_BUNDLE_CONFIG_SOURCE_ROOT_KEYS,
  serializeReferenceBundleConfigForIntegrity,
  serializeSourceLayoutForIntegrity,
} from '../../../assets/app/gameplay/config/runtime-config.ts';
import { sha256Utf8 } from '../../../assets/app/gameplay/crypto/sha256.ts';

const COMPONENT_PATH =
  'assets/app/gameplay/presentation/CocosBaseLayerComponent.ts';
const LAB_PATH = 'assets/app/gameplay/lab/BaseLayerLabComponent.ts';
const PORTS_PATH =
  'assets/app/gameplay/presentation/CocosBaseScenePorts.ts';
const DRIVER_PATH =
  'assets/app/gameplay/presentation/CocosBaseRunDriver.ts';
const RUNTIME_BUNDLE_META_PATH =
  'assets/app/gameplay/resources.meta';

test('Cocos Base component composes only the production config/run/driver APIs', () => {
  const source = readFileSync(COMPONENT_PATH, 'utf8');
  assert.match(source, /from\s+['"]cc['"]/);
  assert.match(source, /RuntimeLevelRepository\.create\(bundle\)/);
  assert.match(source, /new\s+CocosBaseRunDriver\(ports\)/);
  assert.match(source, /new\s+GameBaseLayer\(repository,\s*this\.#driver\)/);
  assert.match(source, /createScrewPuzzleRunInput\(Object\.freeze\(\{/);
  assert.match(source, /requestCancel\(\)/);
  assert.match(source, /RuntimeLevelRepository\.create\(bundle\)/);
  assert.match(source, /__GIAI_DO_VIT_BASE_LAB__/);
  assert.match(source, /\[GIAI_DO_VIT_BASE_LAB_READY\]/);
  assert.match(source, /RUNTIME_BUNDLE_NAME\s*=\s*'base-runtime'/);
  assert.match(source, /assetManager\.loadBundle\(name/);
  assert.match(source, /bundle\.load\(path, type/);
  assert.doesNotMatch(source, /assetManager\.loadAny|loadByUuid|@f9941/);
  assert.match(source, /Array\.from\(declaredPathSet\)\.sort\(\)/);
  assert.doesNotMatch(source, /\[\.\.\.declaredPathSet\]/);
  assert.match(
    source,
    /path === SERIALIZED_RUNTIME_PATHS\.config[\s\S]*serializeReferenceBundleConfigForIntegrity\(serializedConfig\.json\)/,
  );
  assert.doesNotMatch(
    source,
    /serializeReferenceBundleConfigForIntegrity\(serializedPack\.json\)/,
  );
  assertNoNonArrayIterableArraySpreads();
  assert.equal(source.includes('text: serializeJson(asset, true),'), false);
  assert.match(source, /text: serializeSourceLayoutForIntegrity\(asset\.json\)/);
  assert.match(
    source,
    /\[GIAI_DO_VIT_BASE_LAB_ERROR\] \$\{serializeRuntimeError\(error\)\}/,
  );
  for (const field of [
    'code', 'message', 'invariant', 'reference', 'expectedDigest', 'actualDigest',
  ]) assert.match(source, new RegExp(`['"]?${field}['"]?`));
  const bundlePaths = [...new Set(
    source.match(/source\/(?:textures\/[^'\s]+\/spriteFrame|audio\/[^'\s]+|serialized\/[^'\s]+)/g)
      ?? [],
  )].filter((path) => !/\.(?:png|mp3|ogg|json)$/.test(path));
  assert.equal(bundlePaths.filter((path) => path.includes('/textures/')).length, 22);
  assert.equal(bundlePaths.filter((path) => path.includes('/audio/')).length, 7);
  assert.equal(bundlePaths.filter((path) => path.includes('/serialized/')).length, 2);
  const bundleMeta = JSON.parse(readFileSync(RUNTIME_BUNDLE_META_PATH, 'utf8')) as {
    readonly userData: Readonly<Record<string, unknown>>;
  };
  assert.deepEqual(bundleMeta.userData, {
    isBundle: true,
    bundleName: 'base-runtime',
  });
  assert.match(source, /levelCatalog:\s*JsonAsset\s*\|\s*null/);
  assert.match(source, /runtimeActivation:\s*JsonAsset\s*\|\s*null/);
  for (let index = 1; index <= 8; index += 1) {
    const field = `sourceLayout${String(index).padStart(2, '0')}`;
    assert.match(source, new RegExp(`${field}:\\s*JsonAsset\\s*\\|\\s*null`));
    assert.match(source, new RegExp(`requireJsonAsset\\('${field}'`));
  }
  assert.doesNotMatch(source, /loadByUuid\(JSON_UUIDS\.(?:catalog|activation)/);
  assert.doesNotMatch(
    source,
    /getChildByName|find\(|querySelector|director\.getScene|scene\.get/,
  );
  for (const forbidden of ['gearbox', 'retention', 'storage', 'reward', 'platform']) {
    assert.doesNotMatch(
      source,
      new RegExp(`from\\s+['"][^'"]*${forbidden}`, 'i'),
      forbidden,
    );
  }
});

function assertNoNonArrayIterableArraySpreads(): void {
  const paths = collectTypeScriptFiles('assets/app/gameplay');
  const requiredArrayFromByPath = new Map<string, readonly RegExp[]>([
    ['assets/app/gameplay/config/runtime-config.ts', [
      /Array\.from\(packagedResources\.value\.keys\(\)\)/,
      /Array\.from\(ids\)\.sort\(\)/,
    ]],
    ['assets/app/gameplay/domain/ScrewPuzzleDomain.ts', [
      /Array\.from\(this\.#coverageByHole\.get\(holeId\) \?\? \[\]\)/,
      /Array\.from\(this\.#transactions\.values\(\)\)/,
      /Array\.from\(this\.#replacementTransactions\.values\(\)\)/,
      /Array\.from\(this\.#drainTransactions\.values\(\)\)/,
      /Array\.from\(this\.#holes\.values\(\)\)/,
      /Array\.from\(this\.#plates\.values\(\)\)/,
    ]],
    ['assets/app/gameplay/domain/ScrewPuzzleSolver.ts', [
      /Array\.from\(nextByChecksum\.values\(\)\)/,
    ]],
    ['assets/app/gameplay/presentation/CocosBaseRunDriver.ts', [
      /Array\.from\(active\.pending\)/,
    ]],
    ['assets/app/gameplay/presentation/CocosBaseScenePorts.ts', [
      /Array\.from\(this\.#screwDestinations\.entries\(\)\)/,
    ]],
  ]);

  for (const path of paths) {
    const source = readFileSync(path, 'utf8');
    assert.doesNotMatch(
      source,
      /\[\s*\.\.\.(?:(?!\]).)*\.(?:keys|values|entries)\(\)(?:(?!\]).)*\]/gs,
      `${path} spreads a Map iterator into an array; Cocos downlevel concat collapses it`,
    );
    assert.doesNotMatch(
      source,
      /\[\s*\.\.\.(?:(?!\]).)*#coverageByHole(?:(?!\]).)*\]/gs,
      `${path} spreads a Set-valued coverage lookup into an array`,
    );

    const setNames = new Set<string>();
    for (const match of source.matchAll(
      /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)[^=\r\n]*=\s*new\s+Set\b/g,
    )) setNames.add(match[1]);
    for (const match of source.matchAll(
      /\b(?:readonly\s+)?([A-Za-z_$][\w$]*)\s*:\s*(?:Readonly)?Set\s*</g,
    )) setNames.add(match[1]);
    for (const match of source.matchAll(
      /#([A-Za-z_$][\w$]*)\s*=\s*new\s+Set\b/g,
    )) setNames.add(match[1]);
    for (const setName of setNames) {
      const escaped = setName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      assert.doesNotMatch(
        source,
        new RegExp(
          `\\[\\s*\\.\\.\\.(?:(?!\\]).)*(?:#|\\.)?${escaped}\\b(?:(?!\\]).)*\\]`,
          'gs',
        ),
        `${path} spreads Set ${setName} into an array; use Array.from`,
      );
    }

    for (const required of requiredArrayFromByPath.get(path) ?? []) {
      assert.match(source, required, `${path} must retain its Array.from lowering guard`);
    }
  }
}

function collectTypeScriptFiles(directory: string): string[] {
  const result: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) result.push(...collectTypeScriptFiles(path));
    else if (entry.isFile() && entry.name.endsWith('.ts')) result.push(path);
  }
  return result.sort();
}

test('concrete Cocos ports project config nodes and never own puzzle rules', () => {
  const source = readFileSync(PORTS_PATH, 'utf8');
  const driver = readFileSync(DRIVER_PATH, 'utf8');
  assert.match(source, /TRAY_X\s*=\s*Object\.freeze\(\[-128, -64, 0, 64, 128\]/);
  assert.match(source, /BOX_X\s*=\s*Object\.freeze\(\[-178, 0, 178\]/);
  assert.match(source, /configureLevel\(level: Readonly<PreparedRuntimeLevel>\)/);
  assert.match(source, /#supportPoints\.set\(plate\.id/);
  assert.match(source, /const centroidX = present\.reduce/);
  assert.match(source, /Math\.max\(-850, motion\.y - motion\.velocity \* dt\)/);
  assert.match(source, /Math\.min\(300, motion\.angularVelocity \+ 420 \* dt\)/);
  assert.match(source, /motion\.velocity|Math\.max\(-901/);
  assert.match(source, /GameplayBackgroundFill/);
  assert.match(source, /fillGraphics\.fillColor = new Color\(136, 214, 240, 255\)/);
  assert.match(source, /this\.input\.registerHole\(hole\.id, node\)/);
  assert.match(source, /this\.#track\(node\)/);
  assert.match(source, /node\.layer\s*=\s*parent\.layer/);
  assert.match(source, /snapshot\.completedTargetBoxCount\s*\*\s*3/);
  assert.doesNotMatch(source, /snapshot\.remainingBoardScrewCount/);
  assert.match(source, /node\.setParent\(this\.roots\.hudRoot, true\)/);
  assert.match(source, /#screwDestinations\.set\(/);
  assert.match(source, /#placeAtDestination\(/);
  assert.match(source, /\(box\?\.committed \?\? 0\) \+ \(box\?\.reserved \?\? 0\) - 1/);
  assert.match(source, /this\.art\.tutorialHand/);
  assert.match(source, /tutorial\.source-god-finger-v1/);
  assert.match(source, /Node\.EventType\.TOUCH_END/);
  assert.match(source, /repeatForever\(\)/);
  assert.match(source, /Tween\.stopAllByTarget\(node\);\s*finish\(false\)/);
  assert.match(driver, /const transfer = active\.session\.beginTap\(holeId\);[\s\S]*const snapshot = active\.session\.snapshot\(\);/);
  assert.doesNotMatch(
    source,
    /getChildByName|find\(|querySelector|director\.getScene|scene\.get/,
  );
  for (const forbidden of ['gearbox', 'retention', 'storage', 'reward', 'platform']) {
    assert.doesNotMatch(
      source,
      new RegExp(`from\\s+['"][^'"]*${forbidden}`, 'i'),
      forbidden,
    );
  }
});

test('JsonAsset reserialization preserves every digest-bound layout and resource JSON byte', () => {
  for (let index = 1; index <= 8; index += 1) {
    const path = `assets/app/gameplay/config/source-layouts/level-${String(index).padStart(2, '0')}.json`;
    const source = readFileSync(path, 'utf8');
    assert.equal(`${JSON.stringify(JSON.parse(source), null, 2)}\n`, source, path);
    const imported = simulateCocosSourceLayoutImport(JSON.parse(source));
    const runtimePretty = JSON.stringify(imported, null, 2);
    if (index === 1) {
      assert.equal(
        sha256Utf8(runtimePretty),
        'e39906f4739e4e33dd6d07e5b651bbe95de4739655b6ec95f5e1c03e9e87c733',
      );
    }
    const reconstructed = serializeSourceLayoutForIntegrity(imported);
    assert.equal(reconstructed, source, path);
    assert.equal(sha256Utf8(reconstructed), sha256Utf8(source), path);
    const importedRecord = imported as Record<string, unknown>;
    const layoutMissing = structuredClone(importedRecord);
    delete (layoutMissing.layout as Record<string, unknown>).rootChildOrder;
    assert.throws(
      () => serializeSourceLayoutForIntegrity(layoutMissing),
      /object shape is not approved at \/layout/,
      path,
    );
    const layoutExtra = structuredClone(importedRecord);
    (layoutExtra.layout as Record<string, unknown>).unapproved = true;
    assert.throws(
      () => serializeSourceLayoutForIntegrity(layoutExtra),
      /object shape is not approved at \/layout/,
      path,
    );
    const layoutDrifted = structuredClone(importedRecord);
    const importedLayout = layoutDrifted.layout as Record<string, unknown>;
    layoutDrifted.layout = objectWithKeyOrder(importedLayout, [
      'prefabName', 'sourceDisplayLevel', 'packAssetIndex', 'assetUuid',
      'layerCount', 'plateCount', 'holeCount', 'tripleCount', 'rootChildOrder',
      'layerNamesInRuntimeOrder', 'plateInstances', 'tutorialRoots',
      'rootComponentTypes',
    ]);
    assert.throws(
      () => serializeSourceLayoutForIntegrity(layoutDrifted),
      /layout key order is not approved at \/layout/,
      path,
    );
  }
  for (const path of [
    'assets/app/gameplay/resources/source/serialized/0fbac74ab.25e1b.json',
    'assets/app/gameplay/resources/source/serialized/config.5c69d.json',
  ]) {
    const source = readFileSync(path, 'utf8');
    assert.equal(JSON.stringify(JSON.parse(source)), source, path);
  }

  const configPath =
    'assets/app/gameplay/resources/source/serialized/config.5c69d.json';
  const source = readFileSync(configPath, 'utf8');
  const parsed = JSON.parse(source) as Record<string, unknown>;
  assert.deepEqual(Object.keys(parsed), REFERENCE_BUNDLE_CONFIG_SOURCE_ROOT_KEYS);
  const cocosRootOrder = [
    'name', 'importBase', 'nativeBase', 'debug', 'isZip', 'encrypted',
    'paths', 'types', 'uuids', 'scenes', 'redirect', 'deps', 'packs', 'versions',
  ] as const;
  const cocosImported = objectWithKeyOrder(parsed, cocosRootOrder);
  assert.notEqual(JSON.stringify(cocosImported), source);
  const reconstructed = serializeReferenceBundleConfigForIntegrity(cocosImported);
  assert.equal(reconstructed, source);
  assert.equal(new TextEncoder().encode(reconstructed).length, 5460);
  assert.equal(
    sha256Utf8(reconstructed),
    '97796a609b3d0c357c7d86d81f874268778b700259c6c923fb53ba0daf5dc4b5',
  );

  assert.throws(
    () => serializeReferenceBundleConfigForIntegrity(
      objectWithKeyOrder(parsed, cocosRootOrder.slice(0, -1)),
    ),
    /exact approved root key set/,
  );
  const extra = objectWithKeyOrder(parsed, cocosRootOrder);
  extra.unapproved = true;
  assert.throws(
    () => serializeReferenceBundleConfigForIntegrity(extra),
    /exact approved root key set/,
  );
  const driftedOrder = Array.from(REFERENCE_BUNDLE_CONFIG_SOURCE_ROOT_KEYS);
  [driftedOrder[0], driftedOrder[1]] = [driftedOrder[1], driftedOrder[0]];
  assert.throws(
    () => serializeReferenceBundleConfigForIntegrity(
      objectWithKeyOrder(parsed, driftedOrder),
    ),
    /root key order is not an approved source or pinned Cocos import order/,
  );
});

function objectWithKeyOrder(
  source: Readonly<Record<string, unknown>>,
  keys: readonly string[],
): Record<string, unknown> {
  const value: Record<string, unknown> = {};
  for (const key of keys) value[key] = source[key];
  return value;
}

function simulateCocosSourceLayoutImport(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(simulateCocosSourceLayoutImport);
  if (value === null || typeof value !== 'object') return value;
  const source = value as Record<string, unknown>;
  let keys = Object.keys(source);
  if (keys.includes('sourceDisplayLevel') && keys.includes('plateInstances')) {
    keys = [
      'sourceDisplayLevel', 'prefabName', 'packAssetIndex', 'assetUuid',
      'layerCount', 'plateCount', 'holeCount', 'tripleCount', 'rootChildOrder',
      'layerNamesInRuntimeOrder', 'plateInstances', 'tutorialRoots',
      'rootComponentTypes',
    ];
  } else if (keys.includes('rotationZDegrees') && keys.includes('raw')) {
    keys = source.raw === null
      ? ['rotationZDegrees', 'raw', 'position', 'quaternion', 'scale']
      : ['rotationZDegrees', 'position', 'quaternion', 'scale', 'raw'];
  }
  const imported: Record<string, unknown> = {};
  for (const key of keys) imported[key] = simulateCocosSourceLayoutImport(source[key]);
  return imported;
}

test('BaseLayerLab delegates to the production component and freezes ten-level controls', () => {
  const source = readFileSync(LAB_PATH, 'utf8');
  assert.match(source, /CocosBaseLayerComponent/);
  assert.match(source, /MAX_CONFIGURED_LEVEL_INDEX\s*=\s*9/);
  assert.match(source, /this\.baseLayer\.runLevel\(/);
  assert.match(source, /this\.baseLayer\?\.requestCancel\(\)/);
  assert.match(source, /0x1234_5678/);
  assert.match(source, /0xdead_beef/);
  assert.match(source, /globalThis\.crypto/);
  assert.match(source, /input\.on\(Input\.EventType\.KEY_DOWN, this\.#onKeyDown, this\)/);
  assert.match(source, /input\.off\(Input\.EventType\.KEY_DOWN, this\.#onKeyDown, this\)/);
  for (const binding of [
    'KeyCode.DIGIT_0',
    'KeyCode.DIGIT_1',
    'KeyCode.DIGIT_9',
    'KeyCode.ARROW_LEFT',
    'KeyCode.ARROW_RIGHT',
    'KeyCode.ENTER',
    'KeyCode.ESCAPE',
  ]) assert.match(source, new RegExp(binding.replace('.', '\\.')));
  for (const marker of [
    'KEYBOARD_READY', 'SELECTION', 'RUN', 'CANCEL_REQUEST', 'STATE', 'COMPLETION',
  ]) {
    assert.match(source, new RegExp(`['"]${marker}['"]`));
  }
  assert.match(source, /if \(!this\.baseLayer\?\.requestCancel\(\)\) return;/);
  assert.doesNotMatch(source, /GameBaseLayer|RuntimeLevelRepository|ScrewPuzzleDomain/);
  assert.doesNotMatch(
    source,
    /getChildByName|find\(|querySelector|director\.getScene|scene\.get/,
  );
});

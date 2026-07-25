import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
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
  assert.match(source, /diagnostics:\s*\(\)\s*=>\s*this\.runtimeDiagnostics\(\)/);
  assert.match(source, /return this\.#scenePorts\?\.diagnostics\(\) \?\? null/);
  assert.match(
    source,
    /COCOS_BASE_RUNTIME_DIAGNOSTICS_MARKER\s*=\s*[\r\n\s]*'\[GIAI_DO_VIT_BASE_RUNTIME_DIAGNOSTICS\]'/,
  );
  assert.match(
    source,
    /input\.on\(Input\.EventType\.KEY_DOWN,\s*this\.#onDiagnosticsKeyDown,\s*this\)/,
  );
  assert.match(
    source,
    /input\.off\(Input\.EventType\.KEY_DOWN,\s*this\.#onDiagnosticsKeyDown,\s*this\)/,
  );
  assert.match(
    source,
    /isRuntimeDiagnosticsShortcut\(event\.keyCode,\s*KeyCode\.KEY_D\)/,
  );
  assert.match(
    source,
    /COCOS_BASE_RUNTIME_DIAGNOSTICS_MARKER[\s\S]*JSON\.stringify\(\{[\s\S]*runtimeDiagnostics:\s*this\.runtimeDiagnostics\(\)/,
  );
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
  assert.doesNotMatch(source, /progressFill/);
  assert.match(
    source,
    /progressLegacyIntegrity:[\s\S]*59a5b89c-ab61-4142-8c07-6694c3c3e390[\s\S]*frameByRuntimePath[\s\S]*59a5b89c-ab61-4142-8c07-6694c3c3e390\.14238\.png', progressLegacyIntegrity/,
  );
  const scenePorts = readFileSync(PORTS_PATH, 'utf8');
  assert.doesNotMatch(
    scenePorts,
    /progressLegacyIntegrity|59a5b89c-ab61-4142-8c07-6694c3c3e390/,
    'the legacy activation texture is integrity-only and must not reach rendered scene art',
  );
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
  const physicsSource = source.slice(
    source.indexOf('class ScenePhysicsPort'),
    source.indexOf('interface ColliderSpec'),
  );
  const boxColliderMount = physicsSource.slice(
    physicsSource.lastIndexOf('#attachPlate('),
    physicsSource.lastIndexOf('#attachHoleFixture('),
  );
  const circleColliderMount = physicsSource.slice(
    physicsSource.lastIndexOf('#attachHoleFixture('),
    physicsSource.lastIndexOf('colliders.push(collider)'),
  );
  assert.match(source, /TRAY_X\s*=\s*Object\.freeze\(\[-128, -64, 0, 64, 128\]/);
  assert.match(source, /BOX_X\s*=\s*Object\.freeze\(\[-178, 0, 178\]/);
  assert.match(source, /configureLevel\(level: Readonly<PreparedRuntimeLevel>\)/);
  assert.match(source, /PhysicsSystem2D\.instance/);
  assert.match(source, /fixedTimeStep\s*=\s*1\s*\/\s*60/);
  assert.match(source, /maxSubSteps\s*=\s*2/);
  assert.match(source, /function hudLayout\(\): HudLayout/);
  assert.match(source, /titleY:\s*top\s*-\s*92/);
  assert.match(source, /closeY:\s*top\s*-\s*62/);
  assert.match(source, /boxY:\s*top\s*-\s*259/);
  assert.match(source, /trayY\s*=\s*top\s*-\s*440/);
  assert.match(source, /splitY:\s*top\s*-\s*500/);
  assert.doesNotMatch(source, /\b(?:BOX_Y|TRAY_Y)\b/);
  assert.equal((physicsSource.match(/addComponent\(RigidBody2D\)/g) ?? []).length, 2);
  assert.match(physicsSource, /#attachSupportPin\(hole\)/);
  assert.match(physicsSource, /new Node\(`ScrewPinAnchor:\$\{hole\.id\}`\)/);
  assert.match(physicsSource, /plateNode\.addComponent\(HingeJoint2D\)/);
  assert.match(physicsSource, /joint\.connectedBody = anchorBody/);
  assert.match(physicsSource, /joint\.collideConnected = false/);
  assert.match(physicsSource, /isScrewSupportPinEnabled\(\{[\s\S]*holeLifecycle: hole\.lifecycle[\s\S]*ownerDynamic: owner\.dynamic/);
  assert.doesNotMatch(physicsSource, /anchorNode\.addComponent\(CircleCollider2D\)/);
  assert.match(physicsSource, /this\.#supportJoints\.get\(holeId\)\?\.enabled === true/);
  assert.match(physicsSource, /if \(this\.#pinTransitions\.length > 32\) this\.#pinTransitions\.shift\(\)/);
  assert.match(physicsSource, /checksum:\s*snapshot\.checksum/);
  assert.match(physicsSource, /this\.disposeAll\(true\)/);
  assert.match(
    physicsSource,
    /const retainedDiagnostics = retainDiagnostics && this\.#snapshot[\s\S]*\? this\.diagnostics\(\)[\s\S]*this\.#retainedDiagnostics = retainedDiagnostics/,
  );
  assert.match(
    physicsSource,
    /if \(!snapshot && this\.#retainedDiagnostics\) return this\.#retainedDiagnostics/,
  );
  assert.match(physicsSource, /const node = this\.#presentation\.plateNode\(hole\.plateId\)/);
  assert.match(physicsSource, /const collider = node\.addComponent\(CircleCollider2D\)/);
  assert.match(physicsSource, /collider\.offset = new Vec2\(hole\.localCenter\.x, hole\.localCenter\.y\)/);
  assert.match(physicsSource, /collider\.radius = 27/);
  assert.match(physicsSource, /colliders\.push\(collider\)/);
  assert.match(physicsSource, /node\.addComponent\(BoxCollider2D\)/);
  assert.match(physicsSource, /const dynamic = plate\.dynamic \|\| dynamicPlateIds\.has\(plate\.id\)/);
  assert.match(physicsSource, /body\.type\s*=\s*ERigidBody2DType\.Dynamic/);
  assert.match(physicsSource, /body\.gravityScale = 2/);
  assert.match(physicsSource, /body\.angularDamping = 0\.2/);
  assert.match(physicsSource, /Plate_3H_2[\s\S]*Plate_4H_1[\s\S]*Plate_5H_1/);
  assert.match(physicsSource, /plate\.layerIndex % 2 === 0 \? 1 : 16/);
  assert.match(physicsSource, /for \(const collider of colliders\) collider\.enabled = dynamic/);
  assert.match(
    physicsSource,
    /const stagedNodes[\s\S]*node\.active = false[\s\S]*try \{[\s\S]*#attachPlate[\s\S]*#attachHoleFixture[\s\S]*finally \{[\s\S]*staged\.node\.active = staged\.active/,
  );
  for (const [name, block] of [
    ['box', boxColliderMount],
    ['circle', circleColliderMount],
  ] as const) {
    const addIndex = block.indexOf(`addComponent(${name === 'box' ? 'Box' : 'Circle'}Collider2D)`);
    const disableIndex = block.indexOf('collider.enabled = false');
    const groupIndex = block.indexOf('collider.group = body.group');
    assert.ok(addIndex >= 0, `${name} collider must be mounted`);
    assert.ok(
      addIndex < disableIndex && disableIndex < groupIndex,
      `${name} collider must be disabled before group can refilter a live default fixture`,
    );
    assert.doesNotMatch(
      block,
      /collider\.apply\(\)/,
      `${name} collider must not regenerate a native fixture while staged disabled`,
    );
  }
  assert.doesNotMatch(
    physicsSource,
    /node\.setPosition\(plate\.transform|node\.angle = plate\.transform/,
    'PhysicsPort must not dirty scene transforms after native bodies are attached',
  );
  assert.match(source, /if \(this\.#listener === listener\) this\.#listener = null;[\s\S]*this\.disposeAll\(\);/);
  assert.doesNotMatch(source, /#supportPoints|const centroidX = present\.reduce/);
  assert.doesNotMatch(source, /Math\.max\(-850, motion\.y - motion\.velocity \* dt\)/);
  assert.doesNotMatch(source, /Math\.min\(300, motion\.angularVelocity \+ 420 \* dt\)/);
  assert.match(source, /GameplayBackgroundFill/);
  assert.match(source, /fillGraphics\.fillColor = new Color\(136, 214, 240, 255\)/);
  assert.match(source, /new Node\('TemporaryTrayBackdropRoot'\)/);
  assert.match(
    source,
    /this\.#temporaryTrayBackdropRoot\.setParent\(this\.roots\.runtimeRoot\)/,
  );
  assert.match(
    source,
    /'TemporaryTray',[\s\S]*this\.#temporaryTrayBackdropRoot,[\s\S]*336,[\s\S]*40/,
  );
  assert.match(
    source,
    /`TrayHole:\$\{index\}`,[\s\S]*this\.#temporaryTrayBackdropRoot,[\s\S]*40,[\s\S]*40/,
  );
  assert.match(
    source,
    /this\.#temporaryTrayBackdropRoot\.setSiblingIndex\(siblingIndex\)[\s\S]*this\.roots\.boardRoot\.setSiblingIndex\(siblingIndex\)[\s\S]*this\.roots\.hudRoot\.setSiblingIndex\(siblingIndex\)/,
  );
  assert.match(source, /overlay\.setSiblingIndex\(this\.roots\.runtimeRoot\.children\.length - 1\)/);
  assert.match(source, /renderOrder:\s*presentation\.renderOrderDiagnostics\(\)/);
  assert.match(source, /presentation\.destroy\(\)/);
  assert.match(
    source,
    /destroy\(\): void \{[\s\S]*this\.disposeAll\(\)[\s\S]*this\.#temporaryTrayBackdropRoot\.removeFromParent\(\)[\s\S]*this\.#temporaryTrayBackdropRoot\.destroy\(\)/,
  );
  assert.match(source, /node\.removeFromParent\(\);\s*node\.destroy\(\)/);
  assert.match(driver, /orderedChildren:\s*\[\.\.\.input\.orderedChildren\]/);
  assert.match(driver, /backgrounds:\s*\[\.\.\.input\.indices\.backgrounds\]/);
  assert.match(source, /backdropIndex < boardIndex[\s\S]*boardIndex < hudIndex/);
  assert.match(source, /traySlots\.length === 5/);
  assert.match(source, /slot\.parent === 'TemporaryTrayBackdropRoot'/);
  assert.match(source, /targetBoxes\.length === 3/);
  assert.match(source, /box\.parent === this\.roots\.hudRoot\.name/);
  assert.match(source, /`Hole:\$\{hole\.id\}`[\s\S]*this\.art\.hole[\s\S]*plateNode[\s\S]*40,\s*40/);
  assert.match(source, /`Screw:\$\{hole\.id\}`[\s\S]*this\.art\.screws\[hole\.paletteId\][\s\S]*holeNode[\s\S]*54,\s*54/);
  assert.match(source, /this\.input\.registerHole\(hole\.id, screwNode\)/);
  assert.match(source, /isDescendantOf\(node, this\.boardRoot\)/);
  assert.match(source, /node\.setParent\(home, false\);\s*node\.setPosition\(Vec3\.ZERO\)/);
  assert.match(driver, /isPlatePresentationVisible\([\s\S]*plate\.lifecycle !== 'removed'/);
  assert.match(source, /node\.active = isPlatePresentationVisible\(plate\)/);
  assert.doesNotMatch(source, /node\.active\s*=\s*[^;\r\n]*visiblePlateIds/);
  assert.doesNotMatch(source, /isPlatePresentationVisible\(plate,\s*visiblePlateIds\)/);
  assert.match(
    source,
    /if \(!shouldSynchronizeTargetBoxVisual\(box\)\) continue;[\s\S]*sprite\.spriteFrame = this\.art\.targetBoxes\[box\.paletteId\][\s\S]*node\.active = box\.lifecycle !== 'inactive'[\s\S]*node\.setPosition\(BOX_X\[box\.index\], layout\.boxY\)/,
  );
  assert.match(source, /this\.#track\(node\)/);
  assert.match(source, /node\.layer\s*=\s*parent\.layer/);
  assert.match(source, /snapshot\.completedTargetBoxCount\s*\*\s*3/);
  assert.doesNotMatch(source, /snapshot\.remainingBoardScrewCount/);
  assert.match(source, /progressSprite\.color = new Color\(176, 176, 176, 255\)/);
  assert.match(source, /'ProgressFill'[\s\S]*this\.art\.progressFrame[\s\S]*148,\s*96/);
  assert.match(source, /fillClipTransform\.anchorY = 0/);
  assert.match(source, /fillClipTransform\.setContentSize\(148, 0\)/);
  assert.match(source, /const reveal = verticalProgressReveal\(ratio\)/);
  assert.match(source, /this\.#progressFillTransform\.setContentSize\(148, reveal\.height\)/);
  assert.match(source, /holeWorld:\s*point2\(holeNode\?\.worldPosition\)/);
  assert.match(source, /screwWorld:\s*point2\(screwNode\?\.worldPosition\)/);
  assert.match(source, /createCocosPresentationParityDiagnostics\(\{/);
  assert.match(source, /plates:\s*\(snapshot\?\.plates \?\? \[\]\)\.map/);
  assert.match(source, /legacyVisiblePlateIds = new Set\(snapshot\?\.visiblePlateIds \?\? \[\]\)/);
  assert.match(source, /visibleBySnapshot:\s*legacyVisiblePlateIds\.has\(plate\.id\)/);
  assert.match(source, /active:\s*node\?\.active === true/);
  assert.match(source, /targetBoxes:\s*\(snapshot\?\.boxes \?\? \[\]\)\.map/);
  assert.match(source, /lifecycle:\s*box\.lifecycle/);
  assert.match(source, /domainPaletteId:\s*box\.paletteId/);
  assert.match(source, /frameId:\s*frame\?\.uuid \?\? null/);
  assert.match(source, /framePaletteId:\s*targetBoxPaletteId\(this\.art\.targetBoxes, frame\)/);
  assert.match(source, /rotationDegrees:\s*node\?\.angle \?\? 0/);
  assert.match(source, /bottomWorldY:\s*this\.#progressFill\.worldPosition\.y/);
  assert.match(source, /progressBaseFrame !== null[\s\S]*progressFillFrame !== null[\s\S]*progressBaseFrame === progressFillFrame/);
  assert.match(source, /view\.getViewportRect\(\)/);
  assert.doesNotMatch(source, /#progressFill\.setScale/);
  assert.match(source, /node\.setParent\(this\.roots\.hudRoot, true\)/);
  assert.match(source, /#screwDestinations\.set\(/);
  assert.match(source, /#placeAtDestination\(/);
  const replacementTransition = source.slice(
    source.indexOf('async animateReplacementTransition('),
    source.indexOf('async animateDrainLift('),
  );
  const departureGuard = replacementTransition.indexOf('if (!departed) return false;');
  const retire = replacementTransition.indexOf('retireTargetBoxOccupantDestinations(');
  const hide = replacementTransition.indexOf('occupant.active = false;');
  const replacementDelay = replacementTransition.indexOf(
    'await delay(request.timing.replacementDelaySeconds);',
  );
  assert.ok(departureGuard >= 0 && departureGuard < retire);
  assert.ok(retire < hide && hide < replacementDelay);
  assert.match(
    replacementTransition,
    /if \(!entered\) \{[\s\S]*restoreTargetBoxOccupantDestinations\([\s\S]*#placeAtDestination\(occupant, retired\.destination\);[\s\S]*occupant\.active = retired\.wasActive;/,
  );
  assert.doesNotMatch(
    replacementTransition.slice(replacementDelay),
    /#screwDestinations\.delete\(/,
    'success must not defer old-destination retirement until after replacement waits',
  );
  assert.match(source, /\(box\?\.committed \?\? 0\) \+ \(box\?\.reserved \?\? 0\) - 1/);
  assert.match(source, /this\.art\.tutorialHand/);
  assert.match(source, /tutorial\.source-god-finger-v1/);
  assert.match(source, /insetSprite\.type\s*=\s*Sprite\.Type\.SLICED/);
  assert.match(source, /abandon\.setPosition\(-120, -219\.304\)/);
  assert.match(source, /keepPlaying\.setPosition\(120, -219\.304\)/);
  assert.match(source, /Bạn có chắc chắn muốn thoát không\?/);
  assert.match(source, /labelNode\('Từ bỏ'/);
  assert.match(source, /labelNode\('Tiếp tục'/);
  assert.match(source, /ResultRewardTile/);
  assert.match(source, /this\.art\.resultFlatPanel/);
  assert.match(source, /rewardKind === 'first-clear'/);
  assert.match(source, /const panelHeight = firstClear \? 448 : 300/);
  assert.match(source, /const panelY = firstClear \? -60 : 0/);
  assert.match(source, /630,\s*\n\s*422,/);
  assert.match(source, /button\.setPosition\(0, firstClear \? -208\.9 : -5\.206\)/);
  assert.match(source, /const panel = spriteNode\('ExitPanel',[\s\S]*616, 520\)/);
  assert.match(source, /rewardTitle\.node\.setPosition\(0, 74\.419\)/);
  assert.match(source, /multiplier\.node\.setPosition\(0, -75\.662\)/);
  assert.doesNotMatch(source, /Đã vượt ải|Chưa có phần thưởng/);
  assert.match(source, /if \(outcome === 'passed'\) this\.#buildWinVfx\(root, firstClear\)/);
  assert.doesNotMatch(source, /ResultConfettiWide/);
  assert.match(source, /sprite\.spriteFrame = null/);
  assert.match(source, /if \(sprite\.isValid\) sprite\.spriteFrame = null/);
  assert.match(source, /if \(node\.isValid\) node\.active = false/);
  assert.match(
    source,
    /animateReplacementTransition[\s\S]*const boxY = hudLayout\(\)\.boxY/,
  );
  assert.match(source, /stopTweensRecursively\(this\.#resultRoot\)/);
  assert.match(source, /Node\.EventType\.TOUCH_END/);
  assert.match(source, /repeatForever\(\)/);
  assert.match(source, /Tween\.stopAllByTarget\(node\);\s*finish\(false\)/);
  assert.match(
    driver,
    /this\.#samplePlateMotions\(active, false\);\s*const transfer = active\.session\.beginTap\(holeId\);/,
  );
  assert.match(driver, /updatePlateTransform[\s\S]*updatePlateMotion[\s\S]*return changed/);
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

test('plate silhouettes preserve the supplied reference alpha without tinting other sprites', () => {
  const source = readFileSync(PORTS_PATH, 'utf8');
  const mountStart = source.indexOf(
    'for (const plate of level.board.plates) {',
    source.indexOf('async mount('),
  );
  const holesStart = source.indexOf(
    'for (const hole of level.board.holes) {',
    mountStart,
  );
  assert.ok(mountStart >= 0, 'mount must retain its config-driven plate loop');
  assert.ok(holesStart > mountStart, 'plate projection must precede screw projection');
  const plateProjection = source.slice(mountStart, holesStart);
  const spriteHelper = source.slice(
    source.indexOf('function spriteNode('),
    source.indexOf('function createResultSequence('),
  );

  assert.match(source, /const PLATE_SILHOUETTE_ALPHA\s*=\s*180;/);
  assert.equal(
    (source.match(/PLATE_SILHOUETTE_ALPHA/g) ?? []).length,
    2,
    'the reference alpha must remain scoped to one declaration and one plate assignment',
  );
  assert.equal(
    (plateProjection.match(/\bspriteNode\(/g) ?? []).length,
    2,
    'each config plate must be reconstructed from exactly two supplied half sprites',
  );
  assert.match(plateProjection, /for \(const half of \[normal, mirrored\]\)/);
  assert.match(plateProjection, /const halfSprite = half\.getComponent\(Sprite\)/);
  assert.match(
    plateProjection,
    /halfSprite\.color = new Color\(\s*tint\.r,\s*tint\.g,\s*tint\.b,\s*PLATE_SILHOUETTE_ALPHA,\s*\)/,
  );
  assert.doesNotMatch(
    spriteHelper,
    /PLATE_SILHOUETTE_ALPHA/,
    'the generic sprite helper must leave screws, holes, HUD and target boxes opaque',
  );
});

test('terminal victory VFX uses the supplied yanhua and caidai one-shot clip exactly', () => {
  const component = readFileSync(COMPONENT_PATH, 'utf8');
  const ports = readFileSync(PORTS_PATH, 'utf8');
  const caidaiIds = [
    'd15d8ea2-0f32-49be-a0c3-4e60e992397d.1dcba',
    'e5122ef1-777c-4b4b-a046-1dd62a678f9f.73202',
    'ec6de3dc-32ec-4024-a79c-32706ddd79d5.108f3',
    'bf494bb6-8022-4e1d-a17e-bbf4e0e09a9c.9f2ab',
    'b4831fc4-4969-4dd5-ad14-2bb6d18503cc.98f30',
    'a2e3e680-f788-47c9-b292-67400a86d919.a37c8',
    '660bd0fd-279b-430e-9503-a797591ad1c0.162cd',
    '64380bcf-8e03-494e-a603-f8decedeff15.67206',
    '911da401-d3e9-4820-a65d-c606e8bc2df4.54e1b',
  ];
  const yanhuaIds = [
    '646b05cc-6827-4a5e-86a3-dfc6261a54f2.7c5c0',
    'c7a17ae7-cdd4-4913-a2c5-7a583ce4eb08.77a42',
    '08fd83a9-0f23-4c83-a286-6f582ec3f6b5.aec02',
    '1f323b8b-2be4-4546-b927-958deeeb55c4.9e29f',
    '232e41de-c817-477c-a016-99e413e68f54.a792c',
    'a7d3bc19-021d-44ef-a7df-5348aac7e597.ee0d0',
    '3a89c133-f33d-45b6-9581-9b13abffc67d.2f683',
    '68946127-18bf-4994-a78b-8c97b9442849.18bd1',
    'f2bc2448-91cd-4253-8b8a-f7df425e55a0.69aea',
    '2d062528-7434-4a75-b0c3-4644fbf5840b.ee5e8',
    'f396fae6-719b-4a4a-8ebb-35b65e3026d4.6bd8c',
    'b4381538-76e0-4e1f-82f6-4f33d7ea4edb.0ec6d',
    'e1ca0f3e-47dc-48a1-a488-c62293cc38d6.eab58',
  ];
  let previousOffset = -1;
  for (const id of [...caidaiIds, ...yanhuaIds]) {
    const offset = component.indexOf(id);
    assert.ok(offset > previousOffset, `${id} must retain authored frame order`);
    previousOffset = offset;
  }
  for (const id of yanhuaIds) {
    const assetPath = `assets/app/gameplay/resources/feedback/yanhua/${id}.png`;
    assert.equal(existsSync(assetPath), true, assetPath);
    const metaPath = `${assetPath}.meta`;
    assert.equal(existsSync(metaPath), true, metaPath);
    const meta = JSON.parse(readFileSync(metaPath, 'utf8')) as {
      readonly userData?: Readonly<{ type?: string }>;
      readonly subMetas?: Readonly<Record<
        string,
        Readonly<{ importer?: string; name?: string; uuid?: string }>
      >>;
    };
    assert.equal(meta.userData?.type, 'sprite-frame', metaPath);
    assert.equal(meta.subMetas?.f9941?.importer, 'sprite-frame', metaPath);
    assert.equal(meta.subMetas?.f9941?.name, 'spriteFrame', metaPath);
    assert.match(meta.subMetas?.f9941?.uuid ?? '', /@f9941$/, metaPath);
  }
  assert.match(component, /winConfettiFrames:\s*Object\.freeze\(Object\.values\(winConfettiFrameRecord\)\)/);
  assert.match(component, /winFireworkFrames:\s*Object\.freeze\(Object\.values\(winFireworkFrameRecord\)\)/);
  assert.match(
    component,
    /const assets = await Promise\.all\([\s\S]*keys\.map\(\(key\) => loadFromBundle\(bundle, paths\[key\], type\)\)[\s\S]*for \(let index = 0; index < keys\.length; index \+= 1\)[\s\S]*result\[keys\[index\]\] = assets\[index\]/,
  );
  assert.match(ports, /group\.setPosition\(0, firstClear \? 202\.514 : 207\.554\)/);
  assert.match(ports, /\.delay\(11 \/ 6\)[\s\S]*group\.active = false/);
  const vfxSection = ports.slice(
    ports.indexOf('#buildWinVfx'),
    ports.indexOf('requestExitConfirmation'),
  );
  assert.doesNotMatch(vfxSection, /repeat(?:Forever)?\(\)/);

  const exactSequences = [
    ['ResultYanhua1', '121\\.624, 372\\.693', '0\\.7, 0\\.7, 1', '0\\.25', '1 / 24', '0\\.7916666666666666'],
    ['ResultYanhua2', '-229\\.893, 186\\.387', '0\\.7, 0\\.7, 1', '0\\.75', '1 / 24', '1\\.2916666666666667'],
    ['ResultYanhua3', '227\\.668, 78\\.282', '0\\.7, 0\\.7, 1', '1\\.25', '1 / 24', '1\\.7916666666666667'],
    ['ResultCaidai1', '2\\.501, 33\\.826', '1\\.9, 2\\.4, 1', '1 / 12', '1 / 12', '5 / 6'],
    ['ResultCaidai2', '2\\.501, 135\\.596', '1\\.9, 2\\.4, 1', '1', '1 / 12', '1\\.75'],
  ] as const;
  for (const [name, position, scale, start, step, clear] of exactSequences) {
    assert.match(
      ports,
      new RegExp(
        `'${name}'[\\s\\S]*?new Vec3\\(${position}\\)[\\s\\S]*?`
        + `new Vec3\\(${scale}\\)[\\s\\S]*?${start.replaceAll('/', '\\/')}\\s*,`
        + `[\\s\\S]*?${step.replaceAll('/', '\\/')}\\s*,`
        + `[\\s\\S]*?${clear.replaceAll('/', '\\/')}\\s*,`,
      ),
      name,
    );
  }
});

test('terminal presentation art is wired in both standalone and integrated Base scenes', () => {
  for (const scenePath of [
    'assets/app/gameplay/lab/BaseLayerLab.scene',
    'assets/app/gearbox/lab/GearboxLab.scene',
  ]) {
    const scene = readFileSync(scenePath, 'utf8');
    assert.match(scene, /"resultFlatPanelArt"[\s\S]*46b0ebc3-2631-4794-99f8-7644b93b925d@f9941/);
    assert.match(scene, /"rewardTileArt"[\s\S]*da5e2170-eee6-46b1-bf06-0167d3147a7b@f9941/);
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
    'KeyCode.KEY_D',
  ]) assert.match(source, new RegExp(binding.replace('.', '\\.')));
  for (const marker of [
    'KEYBOARD_READY', 'SELECTION', 'RUN', 'CANCEL_REQUEST', 'STATE', 'COMPLETION',
    'DIAGNOSTICS',
  ]) {
    assert.match(source, new RegExp(`['"]${marker}['"]`));
  }
  assert.match(source, /if \(!this\.baseLayer\?\.requestCancel\(\)\) return;/);
  assert.match(source, /runtimeDiagnostics\(\) \?\? null/);
  assert.match(source, /D=diagnostics/);
  assert.doesNotMatch(source, /GameBaseLayer|RuntimeLevelRepository|ScrewPuzzleDomain/);
  assert.doesNotMatch(
    source,
    /getChildByName|find\(|querySelector|director\.getScene|scene\.get/,
  );
});

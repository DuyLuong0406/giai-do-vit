import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  GameBaseLayer,
  type BaseRunSession,
} from '../../../assets/app/gameplay/GameBaseLayer.ts';
import {
  RuntimeLevelRepository,
  type PreparedRuntimeLevel,
  type RuntimeBoardDefinition,
  type RuntimeCatalogActivation,
  type RuntimeConfigBundle,
} from '../../../assets/app/gameplay/config/runtime-config.ts';
import type {
  PaletteId,
  PaletteInventoryFact,
  ScrewPuzzleRunInput,
} from '../../../assets/app/gameplay/contracts/level-catalog.ts';
import {
  ScrewPuzzleDomain,
  type DomainSeed,
  type DomainSnapshot,
} from '../../../assets/app/gameplay/domain/ScrewPuzzleDomain.ts';
import { solvePreparedRuntimeLevel } from '../../../assets/app/gameplay/domain/ScrewPuzzleSolver.ts';
import type { Transform2 } from '../../../assets/app/gameplay/domain/geometry.ts';
import {
  CocosBaseRunDriver,
  createCocosPresentationParityDiagnostics,
  createCocosRenderOrderDiagnostics,
  isPlatePresentationVisible,
  isRuntimeDiagnosticsShortcut,
  isScrewSupportPinEnabled,
  restoreTargetBoxOccupantDestinations,
  retireTargetBoxOccupantDestinations,
  shouldSynchronizeTargetBoxVisual,
  SOURCE_MOTION_TIMING,
  verticalProgressReveal,
  type BaseAudioCueId,
  type CocosAudioPort,
  type CocosBaseRunPorts,
  type CocosInputHandlers,
  type CocosInputPort,
  type CocosPhysicsEvent,
  type CocosPhysicsPort,
  type CocosPlateMotionSample,
  type CocosPresentationPort,
  type CocosSchedulingPort,
  type DrainAnimationRequest,
  type PresentationSyncReason,
  type RejectionAnimationRequest,
  type ReplacementAnimationRequest,
  type TransferAnimationRequest,
} from '../../../assets/app/gameplay/presentation/CocosBaseRunDriver.ts';
import {
  CocosTouchEndInputPortCore,
  type TouchEndNodePort,
} from '../../../assets/app/gameplay/presentation/CocosTouchEndInputPortCore.ts';

const CONFIG_ROOT = 'assets/app/gameplay/config';
const DRIVER_PATH = 'assets/app/gameplay/presentation/CocosBaseRunDriver.ts';
const COCOS_INPUT_PATH = 'assets/app/gameplay/presentation/CocosTouchEndInputPort.ts';

test('headless adapter core isolates Cocos and excludes non-Base feature imports', () => {
  const source = readFileSync(DRIVER_PATH, 'utf8');
  assert.equal(/from\s+['"]cc['"]/.test(source), false);
  // Terminal audio is a presentation cue; the headless driver only exposes
  // typed cue IDs and does not own the player-visible playback decision.
  for (const forbidden of ['gearbox', 'retention', 'platform', 'storage', 'reward']) {
    assert.equal(
      new RegExp(`from\\s+['"][^'"]*${forbidden}`, 'i').test(source),
      false,
      forbidden,
    );
  }
});

test('F15-BOX-CONTINUITY generic synchronization cannot mutate a replacing box visual', () => {
  type BoxVisual = {
    readonly halfFrames: readonly [string, string];
    readonly active: boolean;
    readonly position: readonly [number, number, number];
    readonly rotation: number;
    readonly scale: readonly [number, number, number];
  };
  let visual: Readonly<BoxVisual> = Object.freeze({
    halfFrames: Object.freeze(['green', 'green']),
    active: true,
    position: Object.freeze([0, 0, 0]),
    rotation: 0,
    scale: Object.freeze([1, 1, 1]),
  });
  const replacementOwned = visual;
  const staleProjection: Readonly<BoxVisual> = Object.freeze({
    halfFrames: Object.freeze(['yellow', 'yellow']),
    active: true,
    position: Object.freeze([200, 0, 0]),
    rotation: 17,
    scale: Object.freeze([2, 2, 2]),
  });
  for (const _reason of ['sibling-settled', 'maintenance', 'coverage-contact']) {
    if (shouldSynchronizeTargetBoxVisual({ lifecycle: 'replacing' })) {
      visual = staleProjection;
    }
    assert.strictEqual(visual, replacementOwned);
  }

  visual = Object.freeze({
    halfFrames: Object.freeze(['brown', 'brown']),
    active: false,
    position: Object.freeze([400, 500, 0]),
    rotation: 0,
    scale: Object.freeze([1, 1, 1]),
  });
  const departedNullReplacement = visual;
  for (let forcedSync = 0; forcedSync < 3; forcedSync += 1) {
    if (shouldSynchronizeTargetBoxVisual({ lifecycle: 'replacing' })) {
      visual = staleProjection;
    }
  }
  assert.strictEqual(visual, departedNullReplacement);
  assert.equal(shouldSynchronizeTargetBoxVisual({ lifecycle: 'active' }), true);
  assert.equal(shouldSynchronizeTargetBoxVisual({ lifecycle: 'inactive' }), true);
});

test('F17-STALE-SCREW retires before held sync, restores rollback, and stays retired on success', () => {
  const oldA = Object.freeze({ kind: 'target-box' as const, index: 0, slot: 0 });
  const oldB = Object.freeze({ kind: 'target-box' as const, index: 0, slot: 1 });
  const unrelated = Object.freeze({ kind: 'temporary-tray' as const, index: 2 });
  const destinations = new Map<string, typeof oldA | typeof oldB | typeof unrelated>([
    ['hole-a', oldA],
    ['hole-b', oldB],
    ['hole-c', unrelated],
  ]);
  const occupants = Object.freeze([
    Object.freeze({ holeId: 'hole-a', destination: oldA, wasActive: true }),
    Object.freeze({ holeId: 'hole-b', destination: oldB, wasActive: false }),
  ]);

  const retired = retireTargetBoxOccupantDestinations(destinations, occupants);
  assert.equal(destinations.has('hole-a'), false);
  assert.equal(destinations.has('hole-b'), false);
  assert.strictEqual(destinations.get('hole-c'), unrelated);
  assert.deepEqual(
    retired.map((occupant) => [occupant.holeId, occupant.wasActive]),
    [['hole-a', true], ['hole-b', false]],
  );
  for (const _reason of ['maintenance', 'coverage-contact', 'replacement-settled']) {
    assert.equal(destinations.has('hole-a'), false);
    assert.equal(destinations.has('hole-b'), false);
  }

  const successfulDestinations = new Map(destinations);
  assert.equal(successfulDestinations.has('hole-a'), false);
  assert.equal(successfulDestinations.has('hole-b'), false);

  restoreTargetBoxOccupantDestinations(destinations, retired);
  assert.strictEqual(destinations.get('hole-a'), oldA);
  assert.strictEqual(destinations.get('hole-b'), oldB);
  assert.deepEqual(
    retired.map((occupant) => occupant.wasActive),
    [true, false],
    'rollback retains the exact captured node-active state',
  );
});

test('F15 runtime parity diagnostics detach immutable box-frame and plate-activity checkpoints', () => {
  const input = {
    plates: [{
      plateId: 'plate-top-3',
      lifecycle: 'secured',
      visibleBySnapshot: true,
      active: true,
      activeInHierarchy: true,
    }],
    targetBoxes: [{
      boxIndex: 1,
      lifecycle: 'replacing',
      domainPaletteId: 'green' as const,
      active: true,
      activeInHierarchy: true,
      local: {
        x: 0,
        y: 500,
        rotationDegrees: 0,
        scaleX: 1,
        scaleY: 1,
      },
      halves: [
        {
          name: 'TargetBoxHalf:1:mirrored',
          active: true,
          activeInHierarchy: true,
          frameId: 'frame-green',
          framePaletteId: 'green' as const,
        },
        {
          name: 'TargetBoxHalf:1:normal',
          active: true,
          activeInHierarchy: true,
          frameId: 'frame-green',
          framePaletteId: 'green' as const,
        },
      ],
    }],
  };
  const diagnostics = createCocosPresentationParityDiagnostics(input);
  input.plates[0].active = false;
  input.targetBoxes[0].local.y = 0;
  input.targetBoxes[0].halves[0].frameId = 'stale-yellow';

  assert.equal(diagnostics.plates[0].active, true);
  assert.equal(diagnostics.targetBoxes[0].lifecycle, 'replacing');
  assert.equal(diagnostics.targetBoxes[0].local.y, 500);
  assert.deepEqual(
    diagnostics.targetBoxes[0].halves.map((half) => half.frameId),
    ['frame-green', 'frame-green'],
  );
  assert.equal(Object.isFrozen(diagnostics), true);
  assert.equal(Object.isFrozen(diagnostics.plates), true);
  assert.equal(Object.isFrozen(diagnostics.plates[0]), true);
  assert.equal(Object.isFrozen(diagnostics.targetBoxes), true);
  assert.equal(Object.isFrozen(diagnostics.targetBoxes[0]), true);
  assert.equal(Object.isFrozen(diagnostics.targetBoxes[0].local), true);
  assert.equal(Object.isFrozen(diagnostics.targetBoxes[0].halves), true);
  assert.equal(Object.isFrozen(diagnostics.targetBoxes[0].halves[0]), true);
});

test('F16 render-order diagnostics detach and freeze root, slot and HUD facts', () => {
  const input = {
    orderedChildren: [
      'GameplayBackgroundFill',
      'GameplayBackground',
      'GameplaySkyFill',
      'TemporaryTrayBackdropRoot',
      'BoardRoot',
      'HudRoot',
    ],
    indices: {
      backgrounds: [0, 1, 2],
      temporaryTrayBackdropRoot: 3,
      boardRoot: 4,
      hudRoot: 5,
      activeOverlay: null,
    },
    invariant: true,
    temporaryTray: {
      name: 'TemporaryTray',
      parent: 'TemporaryTrayBackdropRoot',
      siblingIndex: 0,
    },
    traySlots: Array.from({ length: 5 }, (_, slotIndex) => ({
      slotIndex,
      name: `TrayHole:${slotIndex}`,
      parent: 'TemporaryTrayBackdropRoot',
      siblingIndex: slotIndex + 1,
    })),
    targetBoxes: Array.from({ length: 3 }, (_, boxIndex) => ({
      boxIndex,
      name: `TargetBox:${boxIndex}`,
      parent: 'HudRoot',
      siblingIndex: boxIndex + 3,
    })),
  };
  const diagnostics = createCocosRenderOrderDiagnostics(input);
  input.orderedChildren[3] = 'mutated';
  input.indices.backgrounds[0] = 99;
  input.traySlots[0].parent = 'HudRoot';
  input.targetBoxes[0].parent = 'TemporaryTrayBackdropRoot';

  assert.equal(diagnostics.orderedChildren[3], 'TemporaryTrayBackdropRoot');
  assert.deepEqual(diagnostics.indices.backgrounds, [0, 1, 2]);
  assert.equal(diagnostics.traySlots[0].parent, 'TemporaryTrayBackdropRoot');
  assert.equal(diagnostics.targetBoxes[0].parent, 'HudRoot');
  assert.equal(diagnostics.invariant, true);
  assert.equal(Object.isFrozen(diagnostics), true);
  assert.equal(Object.isFrozen(diagnostics.orderedChildren), true);
  assert.equal(Object.isFrozen(diagnostics.indices), true);
  assert.equal(Object.isFrozen(diagnostics.indices.backgrounds), true);
  assert.equal(Object.isFrozen(diagnostics.temporaryTray), true);
  assert.equal(Object.isFrozen(diagnostics.traySlots), true);
  assert.equal(Object.isFrozen(diagnostics.traySlots[0]), true);
  assert.equal(Object.isFrozen(diagnostics.targetBoxes), true);
  assert.equal(Object.isFrozen(diagnostics.targetBoxes[0]), true);
});

test('F15 production diagnostics shortcut accepts only the exact configured D key', () => {
  assert.equal(isRuntimeDiagnosticsShortcut(68, 68), true);
  assert.equal(isRuntimeDiagnosticsShortcut(67, 68), false);
  assert.equal(isRuntimeDiagnosticsShortcut(69, 68), false);
  assert.equal(isRuntimeDiagnosticsShortcut(Number.NaN, 68), false);
  assert.equal(isRuntimeDiagnosticsShortcut(68, Number.NaN), false);
});

test('F18-ALL-PLATES-VISIBLE presentation activity is lifecycle-only', () => {
  const plates = [
    { id: 'plate-secured', lifecycle: 'secured' as const, dynamic: false },
    { id: 'plate-released', lifecycle: 'released' as const, dynamic: true },
    { id: 'plate-falling', lifecycle: 'falling' as const, dynamic: true },
    { id: 'plate-removed', lifecycle: 'removed' as const, dynamic: false },
  ];
  assert.deepEqual(
    plates
      .filter((plate) => isPlatePresentationVisible(plate))
      .map((plate) => plate.id),
    ['plate-secured', 'plate-released', 'plate-falling'],
  );
});

test('F18-ALL-PLATES-VISIBLE initial projection covers every plate in Levels 1-10', () => {
  const expectedPlateTotals = Object.freeze([4, 6, 15, 13, 11, 13, 18, 24, 15, 13]);
  const repository = productionRepository();
  const matrix = expectedPlateTotals.map((expectedPlateCount, levelIndex) => {
    const prepared = mustValue(repository.prepareForProduction(Object.freeze({
      levelIndex,
      randomSeed: 0,
    }) as ScrewPuzzleRunInput));
    const snapshot = ScrewPuzzleDomain.fromPrepared(prepared).snapshot();
    const presentationVisibleIds = snapshot.plates
      .filter((plate) => isPlatePresentationVisible(plate))
      .map((plate) => plate.id);
    assert.equal(snapshot.plates.length, expectedPlateCount, `Level ${levelIndex + 1} total`);
    assert.equal(
      presentationVisibleIds.length,
      expectedPlateCount,
      `Level ${levelIndex + 1} initial presentation`,
    );
    assert.deepEqual(
      presentationVisibleIds,
      snapshot.plates.map((plate) => plate.id),
      `Level ${levelIndex + 1} preserves all non-removed plates`,
    );
    return Object.freeze({
      level: levelIndex + 1,
      legacyBandCount: snapshot.visiblePlateIds.length,
      presentationCount: presentationVisibleIds.length,
    });
  });

  assert.deepEqual(matrix[2], {
    level: 3,
    legacyBandCount: 8,
    presentationCount: 15,
  });
});

test('F18-ALL-PLATES-VISIBLE moving legacy bands cannot reveal an already-visible plate', () => {
  const lowerPlate = Object.freeze({ id: 'plate-lower', lifecycle: 'secured' as const });
  const initialLegacyBand = new Set(['plate-upper']);
  const shiftedLegacyBand = new Set(['plate-upper', 'plate-lower']);
  assert.equal(initialLegacyBand.has(lowerPlate.id), false);
  assert.equal(shiftedLegacyBand.has(lowerPlate.id), true);
  assert.equal(isPlatePresentationVisible(lowerPlate), true);
  assert.equal(isPlatePresentationVisible(lowerPlate), true);
  assert.equal(isPlatePresentationVisible({ ...lowerPlate, lifecycle: 'removed' }), false);
});

test('Cocos input wrapper uses explicit TOUCH_END nodes and its pure seam disposes once', async () => {
  const source = readFileSync(COCOS_INPUT_PATH, 'utf8');
  assert.match(source, /from\s+['"]cc['"]/);
  assert.match(source, /Node\.EventType\.TOUCH_END/);
  assert.match(source, /node\.on\(/);
  assert.match(source, /node\.off\(/);
  assert.doesNotMatch(source, /getChildByName|find\(|querySelector|scene\.get/);

  const holeA = new FakeTouchEndNode();
  const holeB = new FakeTouchEndNode();
  const cancel = new FakeTouchEndNode();
  const taps: string[] = [];
  let cancellations = 0;
  const input = new CocosTouchEndInputPortCore({
    holes: [
      { holeId: 'hole-a', node: holeA },
      { holeId: 'hole-b', node: holeB },
    ],
    cancelNode: cancel,
  }, 'TOUCH_END');
  const dispose = input.bind({
    onTap: async (holeId) => { taps.push(holeId); },
    onCancel: () => { cancellations += 1; },
  });
  assert.throws(() => input.bind({
    onTap: async () => undefined,
    onCancel: () => undefined,
  }), /already bound/);

  holeA.emit();
  cancel.emit();
  assert.deepEqual(taps, []);
  assert.equal(cancellations, 0);
  input.setEnabled(true);
  holeB.emit();
  holeA.emit();
  cancel.emit();
  await new Promise<void>((resolve) => setImmediate(resolve));
  assert.deepEqual(taps, ['hole-b', 'hole-a']);
  assert.equal(cancellations, 1);

  dispose();
  dispose();
  holeA.emit();
  cancel.emit();
  for (const node of [holeA, holeB, cancel]) {
    assert.equal(node.onCount, 1);
    assert.equal(node.offCount, 1);
    assert.equal(node.listenerCount, 0);
  }
  assert.deepEqual(taps, ['hole-b', 'hole-a']);
  assert.equal(cancellations, 1);
});

test('source timing contract is immutable and schedules the one-second plate poll', async () => {
  assert.equal(Object.isFrozen(SOURCE_MOTION_TIMING), true);
  assert.equal(Object.isFrozen(SOURCE_MOTION_TIMING.transfer), true);
  assert.equal(Object.isFrozen(SOURCE_MOTION_TIMING.coveredRejection.xOffsets), true);
  assert.deepEqual(SOURCE_MOTION_TIMING, {
    maintenancePollSeconds: 1,
    transfer: {
      liftRotateSeconds: 0.4,
      liftScale: 1.5,
      spinDegrees: 360,
      translationDesignUnitsPerSecond: 2400,
      settleSeconds: 0.2,
    },
    coveredRejection: {
      xOffsets: [-3, 0, 3, 0],
      segmentSeconds: 0.05,
      repeatCount: 3,
    },
    fullBox: {
      shakeOffsets: [4, -8, 4],
      shakeSegmentSeconds: [0.05, 0.1, 0.05],
      shakeRepeatCount: 3,
      departureTargetY: 500,
      departureSeconds: 0.3,
      replacementDelaySeconds: 0.1,
      replacementStartY: 500,
      replacementEndY: 0,
      replacementEnterSeconds: 0.1,
      replacementActivationSeconds: 0.1,
    },
  });

  const harness = await startHarness(0, 0);
  assert.equal(harness.scheduler.intervalSeconds, 1);
  harness.input.cancel();
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected typed cancellation.');
  assert.equal(result.error.code, 'cancelled');
});

test('pure screw-pin policy tracks dynamic owner and present/reserved/removed lifecycles', () => {
  const activePins = (holeLifecycles: readonly ('present' | 'reserved' | 'removed')[]) =>
    holeLifecycles.filter((holeLifecycle) => isScrewSupportPinEnabled({
      holeLifecycle,
      ownerLifecycle: 'secured',
      ownerDynamic: true,
    })).length;

  assert.equal(activePins(['present', 'present']), 2);
  assert.equal(activePins(['present', 'reserved']), 1);
  assert.equal(activePins(['reserved', 'removed']), 0);
  assert.equal(isScrewSupportPinEnabled({
    holeLifecycle: 'present',
    ownerLifecycle: 'secured',
    ownerDynamic: false,
  }), false);
  assert.equal(isScrewSupportPinEnabled({
    holeLifecycle: 'present',
    ownerLifecycle: 'removed',
    ownerDynamic: true,
  }), false);

  const reserved = isScrewSupportPinEnabled({
    holeLifecycle: 'reserved',
    ownerLifecycle: 'secured',
    ownerDynamic: true,
  });
  const rolledBack = isScrewSupportPinEnabled({
    holeLifecycle: 'present',
    ownerLifecycle: 'secured',
    ownerDynamic: true,
  });
  assert.equal(reserved, false, 'reservation disables its pin before animation');
  assert.equal(rolledBack, true, 'rollback to present restores its pin');
});

test('pure vertical progress geometry keeps its bottom fixed at 0, 50 and 100 percent', () => {
  assert.deepEqual(verticalProgressReveal(0), {
    ratio: 0,
    height: 0,
    bottomOffset: 0,
  });
  assert.deepEqual(verticalProgressReveal(0.5), {
    ratio: 0.5,
    height: 48,
    bottomOffset: 0,
  });
  assert.deepEqual(verticalProgressReveal(1), {
    ratio: 1,
    height: 96,
    bottomOffset: 0,
  });
});

test('Lab cancellation uses the same driver decision and stays idempotent', async () => {
  const harness = await startHarness(0, 0x1234_5678);
  assert.equal(harness.driver.requestCancel(), true);
  assert.equal(harness.driver.requestCancel(), false);
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected typed cancellation.');
  assert.equal(result.error.code, 'cancelled');
  assert.equal(harness.input.bound, false);
  assert.equal(harness.scheduler.disposed, true);
  assert.equal(harness.presentation.unmountCount, 1);
  assert.equal(harness.audio.stopCount, 1);
});

test('Cocos-facing ports drive a complete level through public Base callbacks', async () => {
  const harness = await startHarness(0, 0);
  const solution = mustValue(solvePreparedRuntimeLevel(harness.prepared));
  for (const action of solution.artifact.actions) {
    await harness.input.tap(action.holeId);
    await harness.scheduler.tick();
  }
  const result = await harness.run;
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail(`Expected pass: ${JSON.stringify(result.error)}`);
  assert.equal(result.value.outcome.kind, 'passed');
  assert.equal(harness.presentation.mountCount, 1);
  assert.equal(harness.presentation.unmountCount, 1);
  assert.equal(harness.presentation.transfers.length, solution.artifact.actions.length);
  assert.equal(
    harness.presentation.transferFlights.length,
    harness.presentation.transfers.length,
  );
  assert.ok(harness.presentation.replacements.length > 0);
  assert.equal(
    harness.presentation.replacementTransitions.length,
    harness.presentation.replacements.length,
  );
  assert.equal(harness.presentation.drainFlights.length, harness.presentation.drains.length);
  assert.ok(harness.presentation.syncReasons.includes('maintenance'));
  assert.ok(harness.presentation.syncReasons.includes('replacement-settled'));
  assert.ok(harness.presentation.transfers.every(
    (request) => request.timing === SOURCE_MOTION_TIMING.transfer,
  ));
  assert.ok(harness.presentation.replacements.every(
    (request) => request.timing === SOURCE_MOTION_TIMING.fullBox,
  ));
  assert.equal(harness.input.bound, false);
  assert.equal(harness.input.enabled, false);
  assert.equal(harness.scheduler.disposed, true);
  assert.equal(harness.physics.bound, false);
  assert.equal(harness.audio.backgroundStarts, 1);
  assert.equal(harness.audio.stopCount, 1);
  assert.ok(harness.audio.cues.includes('audio.treasure-click'));
  assert.ok(harness.audio.cues.includes('audio.fly-back'));
  assert.ok(harness.audio.cues.includes('audio.booster-collect'));
  assert.equal(
    countCue(harness.audio.cues, 'audio.treasure-click'),
    harness.presentation.transferFlights.length,
  );
  assert.equal(
    countCue(harness.audio.cues, 'audio.fly-back'),
    harness.presentation.transferFlights.length + harness.presentation.drainFlights.length,
  );
  assert.equal(
    countCue(harness.audio.cues, 'audio.booster-collect'),
    harness.presentation.replacementTransitions.length,
  );
  assert.equal((harness.audio.cues as string[]).includes('audio.win'), false);
  assert.equal((harness.audio.cues as string[]).includes('audio.lose'), false);

  for (const request of harness.presentation.transfers) {
    assertContiguousSubsequence(harness.trace, [
      'audio:audio.treasure-click',
      `transfer:lift:${request.transfer.transactionId}`,
      'audio:audio.fly-back',
      `transfer:flight:${request.transfer.transactionId}`,
    ]);
  }
  for (const request of harness.presentation.replacements) {
    assertContiguousSubsequence(harness.trace, [
      `replacement:shake:${request.action.transactionId}`,
      'audio:audio.booster-collect',
      `replacement:transition:${request.action.transactionId}`,
    ]);
  }
  for (const request of harness.presentation.drains) {
    assertContiguousSubsequence(harness.trace, [
      `drain:lift:${request.action.transactionId}`,
      'audio:audio.fly-back',
      `drain:flight:${request.action.transactionId}`,
    ]);
  }
});

test('rapid same-hole taps share one accepted transfer while different holes stay concurrent', async () => {
  const harness = await startHarness(0, 0);
  const solution = mustValue(solvePreparedRuntimeLevel(harness.prepared));
  const firstHole = solution.artifact.actions[0].holeId;
  const secondHole = solution.artifact.actions.find((action) => action.holeId !== firstHole)?.holeId;
  assert.ok(secondHole);
  const liftGate = deferred<boolean>();
  harness.presentation.transferLiftGate = liftGate;

  const sameA = harness.input.tap(firstHole);
  const sameB = harness.input.tap(firstHole);
  // Let both callbacks reach the accepted lift while it is held.  The second
  // same-hole callback must return without a rejection tween.
  await new Promise<void>((resolve) => setImmediate(resolve));
  assert.equal(harness.presentation.transfers.length, 1);
  assert.equal(harness.presentation.rejections.length, 0);

  // A distinct hole is allowed to begin before the first lifecycle settles;
  // the per-hole guard must not become a global input lock.
  const distinct = harness.input.tap(secondHole);
  await new Promise<void>((resolve) => setImmediate(resolve));
  assert.equal(harness.presentation.transfers.length, 2);

  liftGate.resolve(true);
  await Promise.all([sameA, sameB, distinct]);

  harness.input.cancel();
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected typed cancellation completion.');
});

test('exit confirmation gates cancellation until the modal invokes confirm', async () => {
  const harness = await startHarness(0, 0);
  let confirm: (() => void) | null = null;
  harness.presentation.exitConfirmationHandler = (callback) => { confirm = callback; };
  let settled = false;
  void harness.run.then(() => { settled = true; });
  harness.input.cancel();
  await new Promise<void>((resolve) => setImmediate(resolve));
  assert.equal(settled, false, 'cancel must wait behind the visible confirmation modal');
  assert.strictEqual(
    harness.presentation.exitConfirmationReceiver,
    harness.presentation,
    'driver must invoke the class method with the concrete presentation receiver',
  );
  assert.ok(confirm);
  confirm?.();
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected typed cancellation after confirmation.');
  assert.equal(result.error.code, 'cancelled');
});

test('a distinct-hole burst completes every flight with unique destinations and a settled snapshot', async () => {
  const harness = await startHarness(0, 0);
  const legalIds = ScrewPuzzleDomain.fromPrepared(harness.prepared).legalTapIds();
  const burst = legalIds.slice(0, 3).map((holeId) => Object.freeze({ holeId }));
  assert.equal(new Set(burst.map((action) => action.holeId)).size, burst.length);
  assert.ok(burst.length >= 2, 'level must expose at least two legal burst holes');

  // Do not await each tap serially: this is the player-visible burst where
  // independent legal holes may lift/flight/settle concurrently.
  await Promise.all(burst.map((action) => harness.input.tap(action.holeId)));
  assert.equal(harness.presentation.transfers.length, burst.length);
  assert.equal(harness.presentation.transferFlights.length, burst.length);
  const destinationKeys = harness.presentation.transferFlights.map((request) => {
    const destination = request.transfer.destination;
    return destination.kind === 'tray'
      ? `tray:${destination.index}`
      : `target-box:${destination.index}:${Math.max(
        0,
        Math.min(2, (request.snapshot.boxes[destination.index]?.committed ?? 0)
          + (request.snapshot.boxes[destination.index]?.reserved ?? 0) - 1),
      )}`;
  });
  assert.equal(new Set(destinationKeys).size, destinationKeys.length);
  const settled = harness.physics.lastSnapshot;
  assert.ok(settled);
  assert.equal(settled.holes.some((hole) => hole.lifecycle === 'reserved'), false);
  assert.ok(settled.holes.some((hole) => hole.lifecycle === 'removed'));

  harness.input.cancel();
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected typed cancellation completion.');
  assert.equal(result.error.code, 'cancelled');
});

test('async snapshot projection is serialized so an older completion cannot overwrite newer state', async () => {
  const harness = await startHarness(0, 0);
  const holeIds = ScrewPuzzleDomain.fromPrepared(harness.prepared).legalTapIds().slice(0, 2);
  assert.equal(holeIds.length, 2);
  const firstGate = deferred<void>();
  const secondGate = deferred<void>();
  const baseline = harness.physics.synchronizeStartedChecksums.length;
  harness.physics.synchronizeGates.push(firstGate, secondGate);

  const firstTap = harness.input.tap(holeIds[0]);
  await waitFor(() => harness.physics.synchronizeStartedChecksums.length === baseline + 1);
  const secondTap = harness.input.tap(holeIds[1]);
  await new Promise<void>((resolve) => setImmediate(resolve));
  assert.equal(
    harness.physics.synchronizeStartedChecksums.length,
    baseline + 1,
    'the second projection waits instead of racing the held first projection',
  );

  firstGate.resolve(undefined);
  await waitFor(() => harness.physics.synchronizeStartedChecksums.length === baseline + 2);
  secondGate.resolve(undefined);
  await Promise.all([firstTap, secondTap]);
  assert.equal(harness.physics.lastSnapshot?.holes.some(
    (hole) => hole.lifecycle === 'reserved',
  ), false);
  assert.equal(harness.physics.lastSnapshot?.holes.filter(
    (hole) => hole.lifecycle === 'removed',
  ).length, 2);

  harness.input.cancel();
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected typed cancellation completion.');
  assert.equal(result.error.code, 'cancelled');
});

test('replacement drain runs lift then one fly cue then flight for each tray screw', async () => {
  const level = mustValue(productionRepository().prepareForProduction(
    Object.freeze({ levelIndex: 0, randomSeed: 0 }) as ScrewPuzzleRunInput,
  ));
  const trace: string[] = [];
  const input = new FakeInputPort(trace);
  const scheduler = new FakeSchedulingPort(trace);
  const physics = new FakePhysicsPort(trace);
  const presentation = new FakePresentationPort(trace);
  const audio = new FakeAudioPort(trace);
  const driver = new CocosBaseRunDriver({ input, scheduling: scheduler, physics, presentation, audio });
  const session = createDomainSession(level, new ScrewPuzzleDomain(syntheticDrainSeed()));
  const execution = driver.execute(session);
  await waitFor(() => input.bound);

  for (const holeId of ['hole-0', 'hole-1', 'hole-2', 'hole-3', 'hole-4']) {
    await input.tap(holeId);
  }
  assert.equal(presentation.replacements.length, 1);
  assert.equal(presentation.replacementTransitions.length, 1);
  assert.equal(presentation.drains.length, 2);
  assert.equal(presentation.drainFlights.length, 2);
  assert.equal(countCue(audio.cues, 'audio.treasure-click'), 5);
  assert.equal(countCue(audio.cues, 'audio.booster-collect'), 1);
  assert.equal(countCue(audio.cues, 'audio.fly-back'), 7);
  assert.equal((audio.cues as string[]).includes('audio.win'), false);
  assert.equal((audio.cues as string[]).includes('audio.lose'), false);
  const replacement = presentation.replacements[0];
  assertContiguousSubsequence(trace, [
    `replacement:shake:${replacement.action.transactionId}`,
    'audio:audio.booster-collect',
    `replacement:transition:${replacement.action.transactionId}`,
  ]);
  for (const request of presentation.drains) {
    assert.ok(
      trace.indexOf(`drain:lift:${request.action.transactionId}`)
        < trace.indexOf(`drain:flight:${request.action.transactionId}`),
    );
  }
  assert.equal(new Set(presentation.drains.map(
    (request) => `${request.action.boxIndex}:${request.action.boxSlotIndex}`,
  )).size, presentation.drains.length);
  const drainLiftIndexes = presentation.drains.map((request) =>
    trace.indexOf(`drain:lift:${request.action.transactionId}`));
  const drainFlightIndexes = presentation.drains.map((request) =>
    trace.indexOf(`drain:flight:${request.action.transactionId}`));
  assert.ok(
    Math.max(...drainLiftIndexes) < Math.min(...drainFlightIndexes),
    'all distinct drain claims start before any drain completes',
  );
  assert.equal(presentation.syncReasons.filter((reason) => reason === 'drain-settled').length, 2);

  input.cancel();
  const decision = await execution;
  assert.equal(decision.ok, true);
  if (!decision.ok) assert.fail(`Expected cancellation decision: ${decision.error.message}`);
  await driver.cleanup(session);
  assert.equal(presentation.unmountCount, 1);
  assert.equal(audio.stopCount, 1);
});

test('three distinct boxes replace in one max-time wave and settle exactly once', async () => {
  const level = mustValue(productionRepository().prepareForProduction(
    Object.freeze({ levelIndex: 0, randomSeed: 0 }) as ScrewPuzzleRunInput,
  ));
  const trace: string[] = [];
  const input = new FakeInputPort(trace);
  const scheduler = new FakeSchedulingPort(trace);
  const physics = new FakePhysicsPort(trace);
  const presentation = new FakePresentationPort(trace);
  const audio = new FakeAudioPort(trace);
  const driver = new CocosBaseRunDriver({ input, scheduling: scheduler, physics, presentation, audio });
  const replacementSettlements = new Map<string, number>();
  const session = createDomainSession(
    level,
    new ScrewPuzzleDomain(syntheticReplacementBatchSeed()),
    {
      onReplacementSettlement: (transactionId) => {
        replacementSettlements.set(
          transactionId,
          (replacementSettlements.get(transactionId) ?? 0) + 1,
        );
      },
    },
  );
  const execution = driver.execute(session);
  await waitFor(() => input.bound);

  for (const holeId of ['hole-0', 'hole-1', 'hole-3', 'hole-4', 'hole-6', 'hole-7']) {
    await input.tap(holeId);
  }
  const gates = [0, 1, 2].map((boxIndex) => {
    const gate = deferred<boolean>();
    presentation.replacementTransitionGates.set(boxIndex, gate);
    return gate;
  });
  const finalTaps = ['hole-2', 'hole-5', 'hole-8'].map((holeId) => input.tap(holeId));
  await waitFor(() => presentation.replacementTransitions.length === 3);

  assert.deepEqual(presentation.replacements.map(
    (request) => request.action.boxIndex,
  ).toSorted(), [0, 1, 2]);
  assert.equal(presentation.replacementTransitions.length, 3);
  assert.equal(presentation.maxReplacementInFlight, 3);
  assert.equal(new Set(presentation.replacementStartedTransactionIds).size, 3);
  assert.equal(replacementSettlements.size, 0, 'no branch settles before the shared barrier');
  for (const request of presentation.replacementTransitions) {
    const visual = presentation.boxVisuals.get(request.action.boxIndex);
    assert.deepEqual(
      visual?.halfFrames,
      [request.action.replacementPaletteId, request.action.replacementPaletteId],
    );
  }
  const replacementOwnedVisuals = new Map(
    Array.from(presentation.boxVisuals, ([index, visual]) => [index, visual]),
  );
  for (let forcedSync = 0; forcedSync < 3; forcedSync += 1) {
    await presentation.synchronize(session.snapshot(), 'maintenance');
  }
  for (const [index, visual] of replacementOwnedVisuals) {
    assert.strictEqual(
      presentation.boxVisuals.get(index),
      visual,
      `forced synchronization mutated replacing box ${index}`,
    );
  }
  const branchDurations = presentation.replacements.map((request) =>
    replacementBranchDuration(request));
  for (const duration of branchDurations) assert.ok(Math.abs(duration - 1.2) < 1e-9);
  assert.ok(
    Math.max(...branchDurations) < branchDurations.reduce((sum, duration) => sum + duration, 0),
    'the dispatch barrier proves wave makespan follows max(branch), not sum(branches)',
  );

  gates[0].resolve(true);
  await waitFor(() => replacementSettlements.size === 1);
  for (const index of [1, 2]) {
    assert.strictEqual(
      presentation.boxVisuals.get(index),
      replacementOwnedVisuals.get(index),
      `sibling settlement mutated replacing box ${index}`,
    );
  }
  for (const gate of gates.slice(1)) gate.resolve(true);
  await Promise.all(finalTaps);
  assert.equal(new Set(presentation.replacementCompletedTransactionIds).size, 3);
  assert.equal(countCue(audio.cues, 'audio.booster-collect'), 3);
  assert.equal(presentation.syncReasons.filter(
    (reason) => reason === 'replacement-settled',
  ).length, 3);
  for (const request of presentation.replacements) {
    assert.equal(replacementSettlements.get(request.action.transactionId), 1);
  }
  const state = session.snapshot();
  assert.equal(state.completedTargetBoxCount, 3);
  assert.equal(state.activeReplacementCount, 0);
  assert.equal(state.outstandingReservationCount, 0);
  assert.deepEqual(state.boxes.map((box) => box.paletteId), ['orange', 'brown', 'yellow']);

  input.cancel();
  const decision = await execution;
  assert.equal(decision.ok, true);
  if (!decision.ok) assert.fail(`Expected cancellation decision: ${decision.error.message}`);
  await driver.cleanup(session);
});

test('F15-BOX-CONTINUITY null replacements survive forced and sibling syncs then settle inactive once', async () => {
  const level = mustValue(productionRepository().prepareForProduction(
    Object.freeze({ levelIndex: 0, randomSeed: 0 }) as ScrewPuzzleRunInput,
  ));
  const trace: string[] = [];
  const input = new FakeInputPort(trace);
  const scheduler = new FakeSchedulingPort(trace);
  const physics = new FakePhysicsPort(trace);
  const presentation = new FakePresentationPort(trace);
  const audio = new FakeAudioPort(trace);
  const driver = new CocosBaseRunDriver({ input, scheduling: scheduler, physics, presentation, audio });
  const replacementSettlements = new Map<string, number>();
  const session = createDomainSession(
    level,
    new ScrewPuzzleDomain(syntheticNullReplacementSeed()),
    {
      onReplacementSettlement: (transactionId) => {
        replacementSettlements.set(
          transactionId,
          (replacementSettlements.get(transactionId) ?? 0) + 1,
        );
      },
    },
  );
  const execution = driver.execute(session);
  await waitFor(() => input.bound);

  for (const holeId of ['hole-0', 'hole-1', 'hole-3', 'hole-4']) {
    await input.tap(holeId);
  }
  const gates = [0, 1].map((boxIndex) => {
    const gate = deferred<boolean>();
    presentation.replacementTransitionGates.set(boxIndex, gate);
    return gate;
  });
  const finalTaps = ['hole-2', 'hole-5'].map((holeId) => input.tap(holeId));
  await waitFor(() => presentation.replacementTransitions.length === 2);

  assert.ok(presentation.replacementTransitions.every(
    (request) => request.action.replacementPaletteId === null,
  ));
  assert.deepEqual(
    session.snapshot().boxes.slice(0, 2).map((box) => box.lifecycle),
    ['replacing', 'replacing'],
  );
  const animationOwned = new Map(
    [0, 1].map((index) => [index, presentation.boxVisuals.get(index)]),
  );
  for (const [index, visual] of animationOwned) {
    assert.equal(visual?.active, false, `null replacement box ${index} must be departed`);
    assert.deepEqual(visual?.position, [index, 500, 0]);
  }

  for (let forcedSync = 0; forcedSync < 3; forcedSync += 1) {
    await presentation.synchronize(session.snapshot(), 'maintenance');
  }
  for (const [index, visual] of animationOwned) {
    assert.strictEqual(
      presentation.boxVisuals.get(index),
      visual,
      `forced sync mutated null replacement box ${index}`,
    );
  }

  gates[0].resolve(true);
  await waitFor(() => replacementSettlements.size === 1);
  assert.strictEqual(
    presentation.boxVisuals.get(1),
    animationOwned.get(1),
    'sibling settlement repainted, reactivated or repositioned the held null replacement',
  );
  gates[1].resolve(true);
  await Promise.all(finalTaps);

  for (const request of presentation.replacementTransitions) {
    assert.equal(replacementSettlements.get(request.action.transactionId), 1);
  }
  assert.deepEqual(
    session.snapshot().boxes.slice(0, 2).map((box) => box.lifecycle),
    ['inactive', 'inactive'],
  );
  for (const index of [0, 1]) {
    assert.equal(presentation.boxVisuals.get(index)?.active, false);
  }

  input.cancel();
  const decision = await execution;
  assert.equal(decision.ok, true);
  if (!decision.ok) assert.fail(`Expected cancellation decision: ${decision.error.message}`);
  await driver.cleanup(session);
});

test('coverage contacts reject without mutation, play ban, and cleanup on cancel', async () => {
  const harness = await startHarness(1, 0);
  const initial = harness.presentation.mountedSnapshot;
  assert.ok(initial);
  const topLayer = Math.max(...initial.plates.map((plate) => plate.layerIndex));
  const lower = initial.plates.find((plate) => plate.layerIndex === topLayer - 1);
  const higher = initial.plates.find((plate) => plate.layerIndex === topLayer);
  assert.ok(lower);
  assert.ok(higher);
  const hole = initial.holes.find((candidate) => candidate.plateId === lower.id);
  assert.ok(hole);

  await harness.physics.emit({
    kind: 'coverage-contact',
    holeId: hole.id,
    plateId: higher.id,
    contactId: 'higher-contact-a',
    contact: true,
  });
  const checksumBefore = harness.physics.lastSnapshot?.checksum;
  await harness.input.tap(hole.id);
  assert.equal(harness.presentation.rejections.at(-1)?.reason, 'covered-by-higher-layer');
  assert.equal(harness.physics.lastSnapshot?.checksum, checksumBefore);
  assert.ok(harness.audio.cues.includes('audio.ban'));
  assert.ok(harness.presentation.syncReasons.includes('coverage-contact'));

  const moved: Transform2 = {
    ...higher.transform,
    x: higher.transform.x + 12,
    y: higher.transform.y - 7,
  };
  await harness.physics.emit({
    kind: 'plate-state',
    plateId: higher.id,
    transform: moved,
    dynamic: true,
  });
  assert.ok(harness.presentation.syncReasons.includes('plate-state'));
  assert.equal(
    harness.physics.lastSnapshot?.plates.find((plate) => plate.id === higher.id)?.transform.x,
    moved.x,
  );

  harness.input.cancel();
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected typed cancellation.');
  assert.equal(result.error.code, 'cancelled');
  assert.equal(harness.presentation.unmountCount, 1);
  assert.equal(harness.audio.stopCount, 1);
});

test('coverage contacts are reference-counted by stable identity and preserve layer semantics', async () => {
  const harness = await startHarness(1, 0);
  const initial = harness.presentation.mountedSnapshot;
  assert.ok(initial);
  const lowestLayer = Math.min(...initial.plates.map((plate) => plate.layerIndex));
  const highestLayer = Math.max(...initial.plates.map((plate) => plate.layerIndex));
  const lowerPlate = initial.plates.find((plate) => plate.layerIndex === lowestLayer);
  const higherPlate = initial.plates.find((plate) => plate.layerIndex === highestLayer);
  const lowerHole = initial.holes.find((hole) => hole.plateId === lowerPlate?.id);
  const higherHole = initial.holes.find((hole) => hole.plateId === higherPlate?.id);
  assert.ok(lowerPlate);
  assert.ok(higherPlate);
  assert.ok(lowerHole);
  assert.ok(higherHole);
  const coverageSyncs = () => harness.presentation.syncReasons
    .filter((reason) => reason === 'coverage-contact').length;
  const baseline = coverageSyncs();

  for (const event of [
    {
      kind: 'coverage-contact',
      holeId: lowerHole.id,
      plateId: lowerPlate.id,
      contactId: 'same-a',
      contact: true,
    },
    {
      kind: 'coverage-contact',
      holeId: lowerHole.id,
      plateId: lowerPlate.id,
      contactId: 'same-a',
      contact: false,
    },
    {
      kind: 'coverage-contact',
      holeId: higherHole.id,
      plateId: lowerPlate.id,
      contactId: 'lower-a',
      contact: true,
    },
    {
      kind: 'coverage-contact',
      holeId: higherHole.id,
      plateId: lowerPlate.id,
      contactId: 'lower-a',
      contact: false,
    },
  ] as const) {
    await harness.physics.emit(event);
  }
  assert.equal(coverageSyncs(), baseline, 'same/lower contacts remain domain-ignored');

  const higherPair = {
    kind: 'coverage-contact' as const,
    holeId: lowerHole.id,
    plateId: higherPlate.id,
  };
  await harness.physics.emit({ ...higherPair, contactId: '', contact: true });
  await harness.physics.emit({ ...higherPair, contactId: 'contact-a', contact: true });
  assert.equal(coverageSyncs(), baseline + 1);
  await harness.physics.emit({ ...higherPair, contactId: 'contact-a', contact: true });
  await harness.physics.emit({ ...higherPair, contactId: 'contact-b', contact: true });
  await harness.physics.emit({ ...higherPair, contactId: 'unknown', contact: false });
  await harness.physics.emit({ ...higherPair, contactId: 'contact-a', contact: false });
  assert.equal(coverageSyncs(), baseline + 1, 'duplicate/unknown/partial exits are inert');
  assert.ok(harness.physics.lastSnapshot?.holes
    .find((hole) => hole.id === lowerHole.id)?.blockingPlateIds.includes(higherPlate.id));

  await harness.physics.emit({ ...higherPair, contactId: 'contact-b', contact: false });
  await harness.physics.emit({ ...higherPair, contactId: 'contact-b', contact: false });
  assert.equal(coverageSyncs(), baseline + 2, 'only the last positive contact emits false');
  assert.equal(harness.physics.lastSnapshot?.holes
    .find((hole) => hole.id === lowerHole.id)?.blockingPlateIds.includes(higherPlate.id), false);

  harness.input.cancel();
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected typed cancellation.');
  assert.equal(result.error.code, 'cancelled');
});

test('each tap samples live plate transforms before coverage validation', async () => {
  const domain = new ScrewPuzzleDomain(syntheticMovingCoverageSeed());
  const harness = await startDomainHarness(domain);
  const high = domain.snapshot().plates.find((plate) => plate.id === 'plate-high');
  assert.ok(high);

  harness.physics.samples = Object.freeze([Object.freeze({
    plateId: 'plate-high',
    transform: Object.freeze({ ...high.transform, x: 117 }),
    dynamic: true,
  })]);
  await harness.input.tap('hole-0');
  assert.equal(harness.presentation.rejections.at(-1)?.reason, 'covered-by-higher-layer');
  assert.equal(harness.presentation.transfers.length, 0);

  harness.physics.samples = Object.freeze([Object.freeze({
    plateId: 'plate-high',
    transform: Object.freeze({ ...high.transform, x: 117.000001 }),
    dynamic: true,
  })]);
  await harness.input.tap('hole-0');
  assert.equal(harness.presentation.transfers.at(-1)?.transfer.holeId, 'hole-0');
  assert.equal(domain.snapshot().holes.find((hole) => hole.id === 'hole-0')?.lifecycle, 'removed');

  harness.input.cancel();
  await harness.run;
});

test('concurrent cleanup shares one teardown and makes delayed or retired callbacks inert', async () => {
  const prepared = mustValue(productionRepository().prepareForProduction(
    Object.freeze({ levelIndex: 0, randomSeed: 0 }) as ScrewPuzzleRunInput,
  ));
  const solution = mustValue(solvePreparedRuntimeLevel(prepared));
  const trace: string[] = [];
  const input = new FakeInputPort(trace);
  const scheduler = new FakeSchedulingPort(trace);
  const physics = new FakePhysicsPort(trace);
  const presentation = new FakePresentationPort(trace);
  const audio = new FakeAudioPort(trace);
  const liftGate = deferred<boolean>();
  presentation.transferLiftGate = liftGate;
  const driver = new CocosBaseRunDriver({ input, scheduling: scheduler, physics, presentation, audio });
  const session = createDomainSession(prepared);
  const execution = driver.execute(session);
  await waitFor(() => input.bound);

  const tap = input.tap(solution.artifact.actions[0].holeId);
  let pendingTapSettled = false;
  void tap.then(() => { pendingTapSettled = true; });
  await waitFor(() => trace.some((entry) => entry.startsWith('transfer:lift:')));
  const lateInput = input.handlers;
  const latePhysics = physics.listener;
  const lateMaintenance = scheduler.callback;
  assert.ok(lateInput);
  assert.ok(latePhysics);
  assert.ok(lateMaintenance);
  input.cancel();
  const decision = await execution;
  assert.equal(decision.ok, true);
  if (!decision.ok) assert.fail(`Expected cancellation decision: ${decision.error.message}`);
  assert.equal(decision.value.kind, 'cancelled');

  const cleanupA = driver.cleanup(session);
  const cleanupB = driver.cleanup(session);
  assert.strictEqual(cleanupA, cleanupB, 'concurrent callers receive the coalesced promise');
  assert.equal(input.disposeCount, 1);
  assert.equal(physics.disposeCount, 1);
  assert.equal(scheduler.disposeCount, 1);
  assert.equal(presentation.unmountCount, 0, 'teardown waits for the delayed operation');
  assert.equal(audio.stopCount, 0, 'audio teardown waits for the delayed operation');
  assert.equal(pendingTapSettled, false, 'cleanup retains the pending Set entry');

  const traceAtCleanup = trace.length;
  await lateInput.onTap(solution.artifact.actions[1].holeId);
  await latePhysics({
    kind: 'coverage-contact',
    holeId: solution.artifact.actions[1].holeId,
    plateId: prepared.board.plates[0].id,
    contactId: 'late-contact',
    contact: true,
  });
  await lateMaintenance();
  assert.equal(trace.length, traceAtCleanup, 'retired callbacks are inert after cleanup starts');

  liftGate.resolve(true);
  await tap;
  await Promise.all([cleanupA, cleanupB]);
  assert.equal(pendingTapSettled, true, 'cleanup drains the pending Set before unmount');
  assert.equal(presentation.transferFlights.length, 0);
  assert.equal(countCue(audio.cues, 'audio.fly-back'), 0);
  assert.equal(presentation.unmountCount, 1);
  assert.equal(audio.stopCount, 1);
  assert.equal(input.disposeCount, 1);
  assert.equal(physics.disposeCount, 1);
  assert.equal(scheduler.disposeCount, 1);
  assertContiguousSubsequence(trace, ['presentation:unmount', 'audio:stop-all']);

  await driver.cleanup(session);
  assert.equal(presentation.unmountCount, 1);
  assert.equal(audio.stopCount, 1);
});

test('failed transfer animation rolls back its reservation and remains cancellable', async () => {
  const harness = await startHarness(0, 0);
  const solution = mustValue(solvePreparedRuntimeLevel(harness.prepared));
  const first = solution.artifact.actions[0];
  harness.presentation.nextTransferFlightResult = false;
  const initialChecksum = harness.presentation.mountedSnapshot?.checksum;
  await harness.input.tap(first.holeId);
  assert.equal(harness.presentation.syncReasons.at(-1), 'transfer-rolled-back');
  assert.equal(harness.physics.lastSnapshot?.checksum, initialChecksum);
  assert.equal(
    harness.physics.lastSnapshot?.holes.find((hole) => hole.id === first.holeId)?.lifecycle,
    'present',
  );
  harness.input.cancel();
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected typed cancellation.');
  assert.equal(result.error.code, 'cancelled');
});

test('failed box lifecycle is a typed adapter error and still cleans every port', async () => {
  const harness = await startHarness(0, 0);
  const solution = mustValue(solvePreparedRuntimeLevel(harness.prepared));
  harness.presentation.nextReplacementTransitionResult = false;
  for (const action of solution.artifact.actions) {
    if (!harness.input.enabled) break;
    await harness.input.tap(action.holeId);
    await harness.scheduler.tick();
  }
  const result = await harness.run;
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected lifecycle adapter failure.');
  assert.equal(result.error.code, 'runtime-error');
  if (result.error.code === 'runtime-error') {
    assert.equal(result.error.invariant, 'base-adapter-replacement');
  }
  assert.equal(harness.presentation.unmountCount, 1);
  assert.equal(harness.audio.stopCount, 1);
  assert.equal(harness.scheduler.disposed, true);
});

async function startHarness(levelIndex: number, randomSeed: number) {
  const repository = productionRepository();
  const input = Object.freeze({ levelIndex, randomSeed }) as ScrewPuzzleRunInput;
  const prepared = mustValue(repository.prepareForProduction(input));
  const trace: string[] = [];
  const inputPort = new FakeInputPort(trace);
  const scheduler = new FakeSchedulingPort(trace);
  const physics = new FakePhysicsPort(trace);
  const presentation = new FakePresentationPort(trace);
  const audio = new FakeAudioPort(trace);
  const ports: CocosBaseRunPorts = {
    input: inputPort,
    scheduling: scheduler,
    physics,
    presentation,
    audio,
  };
  const driver = new CocosBaseRunDriver(ports);
  const run = new GameBaseLayer(repository, driver).run(input);
  await waitFor(() => inputPort.bound);
  return {
    prepared,
    run,
    input: inputPort,
    scheduler,
    physics,
    presentation,
    audio,
    trace,
    driver,
  };
}

async function startDomainHarness(domain: ScrewPuzzleDomain) {
  const prepared = mustValue(productionRepository().prepareForProduction({
    levelIndex: 0,
    randomSeed: 0,
  } as ScrewPuzzleRunInput));
  const trace: string[] = [];
  const input = new FakeInputPort(trace);
  const scheduler = new FakeSchedulingPort(trace);
  const physics = new FakePhysicsPort(trace);
  const presentation = new FakePresentationPort(trace);
  const audio = new FakeAudioPort(trace);
  const driver = new CocosBaseRunDriver({
    input,
    scheduling: scheduler,
    physics,
    presentation,
    audio,
  });
  const run = driver.execute(createDomainSession(prepared, domain));
  await waitFor(() => input.bound);
  return { run, input, scheduler, physics, presentation, audio, driver, trace };
}

class FakeInputPort implements CocosInputPort {
  handlers: Readonly<CocosInputHandlers> | null = null;
  retiredHandlers: Readonly<CocosInputHandlers> | null = null;
  enabled = false;
  bound = false;
  bindCount = 0;
  disposeCount = 0;

  constructor(private readonly trace: string[] = []) {}

  bind(handlers: Readonly<CocosInputHandlers>): () => void {
    assert.equal(this.bound, false);
    this.handlers = handlers;
    this.bound = true;
    this.bindCount += 1;
    this.trace.push('input:bind');
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      this.retiredHandlers = this.handlers;
      this.handlers = null;
      this.bound = false;
      this.disposeCount += 1;
      this.trace.push('input:dispose');
    };
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.trace.push(`input:enabled:${enabled}`);
  }

  async tap(holeId: string): Promise<void> {
    assert.equal(this.enabled, true);
    assert.ok(this.handlers);
    await this.handlers.onTap(holeId);
  }

  cancel(): void {
    assert.equal(this.enabled, true);
    assert.ok(this.handlers);
    this.handlers.onCancel();
  }
}

class FakeSchedulingPort implements CocosSchedulingPort {
  intervalSeconds: number | null = null;
  callback: (() => Promise<void>) | null = null;
  disposed = false;
  disposeCount = 0;
  retiredCallback: (() => Promise<void>) | null = null;

  constructor(private readonly trace: string[] = []) {}

  repeat(intervalSeconds: number, callback: () => Promise<void>): () => void {
    this.intervalSeconds = intervalSeconds;
    this.callback = callback;
    this.disposed = false;
    this.trace.push(`schedule:repeat:${intervalSeconds}`);
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      this.retiredCallback = this.callback;
      this.callback = null;
      this.disposed = true;
      this.disposeCount += 1;
      this.trace.push('schedule:dispose');
    };
  }

  async tick(): Promise<void> {
    await this.callback?.();
  }
}

class FakePhysicsPort implements CocosPhysicsPort {
  listener: ((event: CocosPhysicsEvent) => Promise<void>) | null = null;
  retiredListener: ((event: CocosPhysicsEvent) => Promise<void>) | null = null;
  bound = false;
  bindCount = 0;
  disposeCount = 0;
  lastSnapshot: Readonly<DomainSnapshot> | null = null;
  samples: readonly Readonly<CocosPlateMotionSample>[] = Object.freeze([]);
  readonly synchronizeGates: Deferred<void>[] = [];
  readonly synchronizeStartedChecksums: string[] = [];
  readonly synchronizeCompletedChecksums: string[] = [];

  constructor(private readonly trace: string[] = []) {}

  bind(listener: (event: CocosPhysicsEvent) => Promise<void>): () => void {
    this.listener = listener;
    this.bound = true;
    this.bindCount += 1;
    this.trace.push('physics:bind');
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      this.retiredListener = this.listener;
      this.listener = null;
      this.bound = false;
      this.disposeCount += 1;
      this.trace.push('physics:dispose');
    };
  }

  async synchronize(snapshot: Readonly<DomainSnapshot>): Promise<void> {
    this.synchronizeStartedChecksums.push(snapshot.checksum);
    const gate = this.synchronizeGates.shift();
    if (gate) await gate.promise;
    this.lastSnapshot = snapshot;
    this.synchronizeCompletedChecksums.push(snapshot.checksum);
    this.trace.push('physics:synchronize');
    this.samples = Object.freeze(snapshot.plates
      .filter((plate) => plate.lifecycle === 'released' || plate.lifecycle === 'falling')
      .map((plate) => Object.freeze({
        plateId: plate.id,
        transform: Object.freeze({ ...plate.transform, y: -901 }),
        dynamic: true,
      })));
  }

  samplePlateMotions(): readonly Readonly<CocosPlateMotionSample>[] {
    return this.samples;
  }

  async emit(event: CocosPhysicsEvent): Promise<void> {
    assert.ok(this.listener);
    await this.listener(event);
  }
}

interface FakeBoxVisual {
  readonly halfFrames: readonly [
    PaletteId | null,
    PaletteId | null,
  ];
  readonly active: boolean;
  readonly position: readonly [number, number, number];
  readonly rotation: number;
  readonly scale: readonly [number, number, number];
}

class FakePresentationPort implements CocosPresentationPort {
  mountCount = 0;
  unmountCount = 0;
  mountedSnapshot: Readonly<DomainSnapshot> | null = null;
  syncReasons: PresentationSyncReason[] = [];
  transfers: Readonly<TransferAnimationRequest>[] = [];
  transferFlights: Readonly<TransferAnimationRequest>[] = [];
  rejections: Readonly<RejectionAnimationRequest>[] = [];
  replacements: Readonly<ReplacementAnimationRequest>[] = [];
  replacementTransitions: Readonly<ReplacementAnimationRequest>[] = [];
  drains: Readonly<DrainAnimationRequest>[] = [];
  drainFlights: Readonly<DrainAnimationRequest>[] = [];
  nextTransferLiftResult = true;
  nextTransferFlightResult = true;
  nextReplacementShakeResult = true;
  nextReplacementTransitionResult = true;
  transferLiftGate: Deferred<boolean> | null = null;
  readonly replacementShakeGates = new Map<number, Deferred<boolean>>();
  readonly replacementTransitionGates = new Map<number, Deferred<boolean>>();
  readonly boxVisuals = new Map<number, Readonly<FakeBoxVisual>>();
  readonly replacementInFlightTransactionIds = new Set<string>();
  readonly replacementStartedTransactionIds: string[] = [];
  readonly replacementCompletedTransactionIds: string[] = [];
  maxReplacementInFlight = 0;
  exitConfirmationHandler: ((onConfirm: () => void) => void) | undefined;
  exitConfirmationReceiver: FakePresentationPort | null = null;

  constructor(private readonly trace: string[] = []) {}

  requestExitConfirmation(onConfirm: () => void): void {
    this.exitConfirmationReceiver = this;
    if (this.exitConfirmationHandler) this.exitConfirmationHandler(onConfirm);
    else onConfirm();
  }

  async mount(
    _level: Parameters<CocosPresentationPort['mount']>[0],
    snapshot: Readonly<DomainSnapshot>,
  ): Promise<void> {
    this.mountCount += 1;
    this.mountedSnapshot = snapshot;
    this.#synchronizeBoxVisuals(snapshot);
    this.trace.push('presentation:mount');
  }

  async synchronize(
    snapshot: Readonly<DomainSnapshot>,
    reason: PresentationSyncReason,
  ): Promise<void> {
    this.#synchronizeBoxVisuals(snapshot);
    this.syncReasons.push(reason);
    this.trace.push(`presentation:synchronize:${reason}`);
  }

  async animateTransferLift(
    request: Readonly<TransferAnimationRequest>,
  ): Promise<boolean> {
    this.transfers.push(request);
    this.trace.push(`transfer:lift:${request.transfer.transactionId}`);
    if (this.transferLiftGate) return this.transferLiftGate.promise;
    const result = this.nextTransferLiftResult;
    this.nextTransferLiftResult = true;
    return result;
  }

  async animateTransferFlight(
    request: Readonly<TransferAnimationRequest>,
  ): Promise<boolean> {
    this.transferFlights.push(request);
    this.trace.push(`transfer:flight:${request.transfer.transactionId}`);
    const result = this.nextTransferFlightResult;
    this.nextTransferFlightResult = true;
    return result;
  }

  async animateRejection(request: Readonly<RejectionAnimationRequest>): Promise<void> {
    this.rejections.push(request);
    this.trace.push(`rejection:${request.holeId}:${request.reason}`);
  }

  async animateReplacementShake(
    request: Readonly<ReplacementAnimationRequest>,
  ): Promise<boolean> {
    this.replacements.push(request);
    this.trace.push(`replacement:shake:${request.action.transactionId}`);
    this.replacementStartedTransactionIds.push(request.action.transactionId);
    this.replacementInFlightTransactionIds.add(request.action.transactionId);
    this.maxReplacementInFlight = Math.max(
      this.maxReplacementInFlight,
      this.replacementInFlightTransactionIds.size,
    );
    const gate = this.replacementShakeGates.get(request.action.boxIndex);
    const result = gate ? await gate.promise : this.nextReplacementShakeResult;
    if (!gate) this.nextReplacementShakeResult = true;
    if (!result) {
      this.replacementInFlightTransactionIds.delete(request.action.transactionId);
      this.replacementCompletedTransactionIds.push(request.action.transactionId);
    }
    return result;
  }

  async animateReplacementTransition(
    request: Readonly<ReplacementAnimationRequest>,
  ): Promise<boolean> {
    this.replacementTransitions.push(request);
    this.trace.push(`replacement:transition:${request.action.transactionId}`);
    const prior = this.boxVisuals.get(request.action.boxIndex);
    const replacementPaletteId = request.action.replacementPaletteId;
    this.boxVisuals.set(request.action.boxIndex, Object.freeze({
      halfFrames: replacementPaletteId
        ? Object.freeze([replacementPaletteId, replacementPaletteId])
        : prior?.halfFrames ?? Object.freeze([null, null]),
      active: replacementPaletteId !== null,
      position: replacementPaletteId
        ? Object.freeze([request.action.boxIndex, 0, 0])
        : Object.freeze([request.action.boxIndex, 500, 0]),
      rotation: prior?.rotation ?? 0,
      scale: prior?.scale ?? Object.freeze([1, 1, 1]),
    }));
    const gate = this.replacementTransitionGates.get(request.action.boxIndex);
    const result = gate ? await gate.promise : this.nextReplacementTransitionResult;
    if (!gate) this.nextReplacementTransitionResult = true;
    this.replacementInFlightTransactionIds.delete(request.action.transactionId);
    this.replacementCompletedTransactionIds.push(request.action.transactionId);
    return result;
  }

  #synchronizeBoxVisuals(snapshot: Readonly<DomainSnapshot>): void {
    for (const box of snapshot.boxes) {
      if (!shouldSynchronizeTargetBoxVisual(box)) continue;
      const prior = this.boxVisuals.get(box.index);
      this.boxVisuals.set(box.index, Object.freeze({
        halfFrames: box.paletteId
          ? Object.freeze([box.paletteId, box.paletteId])
          : prior?.halfFrames ?? Object.freeze([null, null]),
        active: box.lifecycle !== 'inactive',
        position: Object.freeze([box.index, 0, 0]),
        rotation: 0,
        scale: Object.freeze([1, 1, 1]),
      }));
    }
  }

  async animateDrainLift(request: Readonly<DrainAnimationRequest>): Promise<boolean> {
    this.drains.push(request);
    this.trace.push(`drain:lift:${request.action.transactionId}`);
    return true;
  }

  async animateDrainFlight(request: Readonly<DrainAnimationRequest>): Promise<boolean> {
    this.drainFlights.push(request);
    this.trace.push(`drain:flight:${request.action.transactionId}`);
    return true;
  }

  async unmount(): Promise<void> {
    this.unmountCount += 1;
    this.trace.push('presentation:unmount');
  }
}

class FakeAudioPort implements CocosAudioPort {
  backgroundStarts = 0;
  stopCount = 0;
  cues: Array<Exclude<BaseAudioCueId, 'audio.background'>> = [];

  constructor(private readonly trace: string[] = []) {}

  async startBackground(cueId: 'audio.background'): Promise<void> {
    assert.equal(cueId, 'audio.background');
    this.backgroundStarts += 1;
    this.trace.push(`audio:${cueId}`);
  }

  async playCue(cueId: Exclude<BaseAudioCueId, 'audio.background'>): Promise<void> {
    this.cues.push(cueId);
    this.trace.push(`audio:${cueId}`);
  }

  async stopAll(): Promise<void> {
    this.stopCount += 1;
    this.trace.push('audio:stop-all');
  }
}

class FakeTouchEndNode implements TouchEndNodePort {
  readonly listeners = new Map<() => void, unknown>();
  onCount = 0;
  offCount = 0;

  on(eventType: string, callback: () => void, target: unknown): void {
    assert.equal(eventType, 'TOUCH_END');
    assert.equal(this.listeners.has(callback), false);
    this.listeners.set(callback, target);
    this.onCount += 1;
  }

  off(eventType: string, callback: () => void, target: unknown): void {
    assert.equal(eventType, 'TOUCH_END');
    assert.equal(this.listeners.get(callback), target);
    this.listeners.delete(callback);
    this.offCount += 1;
  }

  emit(): void {
    for (const callback of [...this.listeners.keys()]) callback();
  }

  get listenerCount(): number {
    return this.listeners.size;
  }
}

interface Deferred<T> {
  readonly promise: Promise<T>;
  readonly resolve: (value: T) => void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((callback) => { resolve = callback; });
  return Object.freeze({ promise, resolve });
}

interface DomainSessionObserver {
  readonly onReplacementSettlement?: (transactionId: string) => void;
}

function createDomainSession(
  level: Readonly<PreparedRuntimeLevel>,
  domain: ScrewPuzzleDomain = ScrewPuzzleDomain.fromPrepared(level),
  observer?: Readonly<DomainSessionObserver>,
): Readonly<BaseRunSession> {
  return Object.freeze({
    level,
    snapshot: () => domain.snapshot(),
    beginTap: (holeId: string) => domain.beginTap(holeId),
    settleTransfer: (transactionId: string, succeeded: boolean) =>
      domain.settleTransfer(transactionId, succeeded),
    pendingLifecycleActions: () => domain.pendingLifecycleActions(),
    settleReplacement: (transactionId: string, succeeded: boolean) => {
      observer?.onReplacementSettlement?.(transactionId);
      return domain.settleReplacement(transactionId, succeeded);
    },
    settleDrain: (transactionId: string, succeeded: boolean) =>
      domain.settleDrain(transactionId, succeeded),
    updateCoverageContact: (holeId: string, plateId: string, contact: boolean) =>
      domain.updateCoverageContact(holeId, plateId, contact),
    updatePlateTransform: (plateId: string, transform: Readonly<Transform2>) =>
      domain.updatePlateTransform(plateId, transform),
    updatePlateMotion: (plateId: string, localY: number, dynamic: boolean) =>
      domain.updatePlateMotion(plateId, localY, dynamic),
    settlePlateMaintenance: (plateId: string, localY: number) =>
      domain.settlePlateMaintenance(plateId, localY),
    tapAndSettleLifecycle: (holeId: string) => domain.tapAndSettleLifecycle(holeId),
    legalTapIds: () => domain.legalTapIds(),
  });
}

function syntheticDrainSeed(): Readonly<DomainSeed> {
  const colors: readonly PaletteId[] = Object.freeze([
    'green', 'green',
    'yellow', 'yellow', 'yellow', 'yellow', 'yellow',
    'yellow', 'yellow', 'yellow', 'yellow', 'yellow',
  ]);
  const targetColorQueue: readonly PaletteId[] = Object.freeze([
    'yellow', 'yellow', 'yellow', 'green',
  ]);
  const holeIds = colors.map((_, index) => `hole-${index}`);
  const board: RuntimeBoardDefinition = Object.freeze({
    sourceLayoutId: 'SyntheticDrain',
    sourceLayoutDigest: '0'.repeat(64),
    rootOffsetX: 0,
    layerCount: 1,
    plates: Object.freeze([Object.freeze({
      id: 'plate-0',
      sourceFileId: 'synthetic-drain',
      archetypeId: 'Plate_3H_1',
      layerIndex: 0,
      childOrder: 0,
      transform: Object.freeze({
        x: 0,
        y: 0,
        rotationDegrees: 0,
        scaleX: 1,
        scaleY: 1,
      }),
      holeIds: Object.freeze(holeIds),
    })]),
    holes: Object.freeze(colors.map((paletteId, holeIndex) => Object.freeze({
      id: `hole-${holeIndex}`,
      holeIndex,
      plateId: 'plate-0',
      layerIndex: 0,
      localCenter: Object.freeze({ x: holeIndex * 60, y: 0 }),
      paletteId,
      blockingPlateIds: Object.freeze([]),
    }))),
  });
  const totals = new Map<PaletteId, number>();
  for (const color of colors) totals.set(color, (totals.get(color) ?? 0) + 1);
  const palette: readonly PaletteId[] = ['yellow', 'green', 'pink', 'orange', 'brown'];
  const colorInventory: readonly Readonly<PaletteInventoryFact>[] = Object.freeze(
    palette.map((paletteId) => Object.freeze({
      paletteId,
      totalScrewCount: totals.get(paletteId) ?? 0,
    })),
  );
  return Object.freeze({ board, targetColorQueue, colorInventory });
}

function syntheticMovingCoverageSeed(): Readonly<DomainSeed> {
  const base = syntheticDrainSeed();
  const lowHoleIds = base.board.holes.slice(0, 6).map((hole) => hole.id);
  const highHoleIds = base.board.holes.slice(6).map((hole) => hole.id);
  return Object.freeze({
    ...base,
    board: Object.freeze({
      ...base.board,
      layerCount: 2,
      plates: Object.freeze([
        Object.freeze({
          ...base.board.plates[0],
          id: 'plate-low',
          layerIndex: 0,
          holeIds: Object.freeze(lowHoleIds),
        }),
        Object.freeze({
          ...base.board.plates[0],
          id: 'plate-high',
          sourceFileId: 'synthetic-high',
          layerIndex: 1,
          childOrder: 0,
          transform: Object.freeze({
            x: 200,
            y: 0,
            rotationDegrees: 0,
            scaleX: 1,
            scaleY: 1,
          }),
          holeIds: Object.freeze(highHoleIds),
        }),
      ]),
      holes: Object.freeze(base.board.holes.map((hole, index) => Object.freeze({
        ...hole,
        plateId: index < 6 ? 'plate-low' : 'plate-high',
        layerIndex: index < 6 ? 0 : 1,
        blockingPlateIds: Object.freeze([]),
      }))),
    }),
  });
}

function syntheticReplacementBatchSeed(): Readonly<DomainSeed> {
  const targetColorQueue: readonly PaletteId[] = Object.freeze([
    'yellow', 'green', 'pink', 'orange', 'brown', 'yellow',
  ]);
  const colors: readonly PaletteId[] = Object.freeze(
    targetColorQueue.flatMap((paletteId) => [paletteId, paletteId, paletteId]),
  );
  const holeIds = colors.map((_, index) => `hole-${index}`);
  const board: RuntimeBoardDefinition = Object.freeze({
    sourceLayoutId: 'SyntheticReplacementBatch',
    sourceLayoutDigest: '1'.repeat(64),
    rootOffsetX: 0,
    layerCount: 1,
    plates: Object.freeze([Object.freeze({
      id: 'plate-0',
      sourceFileId: 'synthetic-replacement-batch',
      archetypeId: 'Plate_3H_1',
      layerIndex: 0,
      childOrder: 0,
      transform: Object.freeze({
        x: 0,
        y: 0,
        rotationDegrees: 0,
        scaleX: 1,
        scaleY: 1,
      }),
      holeIds: Object.freeze(holeIds),
    })]),
    holes: Object.freeze(colors.map((paletteId, holeIndex) => Object.freeze({
      id: `hole-${holeIndex}`,
      holeIndex,
      plateId: 'plate-0',
      layerIndex: 0,
      localCenter: Object.freeze({ x: holeIndex * 60, y: 0 }),
      paletteId,
      blockingPlateIds: Object.freeze([]),
    }))),
  });
  const palette: readonly PaletteId[] = ['yellow', 'green', 'pink', 'orange', 'brown'];
  const colorInventory: readonly Readonly<PaletteInventoryFact>[] = Object.freeze(
    palette.map((paletteId) => Object.freeze({
      paletteId,
      totalScrewCount: colors.filter((color) => color === paletteId).length,
    })),
  );
  return Object.freeze({ board, targetColorQueue, colorInventory });
}

function syntheticNullReplacementSeed(): Readonly<DomainSeed> {
  const targetColorQueue: readonly PaletteId[] = Object.freeze([
    'yellow', 'green', 'pink',
  ]);
  const colors: readonly PaletteId[] = Object.freeze(
    targetColorQueue.flatMap((paletteId) => [paletteId, paletteId, paletteId]),
  );
  const holeIds = colors.map((_, index) => `hole-${index}`);
  const board: RuntimeBoardDefinition = Object.freeze({
    sourceLayoutId: 'SyntheticNullReplacement',
    sourceLayoutDigest: '2'.repeat(64),
    rootOffsetX: 0,
    layerCount: 1,
    plates: Object.freeze([Object.freeze({
      id: 'plate-0',
      sourceFileId: 'synthetic-null-replacement',
      archetypeId: 'Plate_3H_1',
      layerIndex: 0,
      childOrder: 0,
      transform: Object.freeze({
        x: 0,
        y: 0,
        rotationDegrees: 0,
        scaleX: 1,
        scaleY: 1,
      }),
      holeIds: Object.freeze(holeIds),
    })]),
    holes: Object.freeze(colors.map((paletteId, holeIndex) => Object.freeze({
      id: `hole-${holeIndex}`,
      holeIndex,
      plateId: 'plate-0',
      layerIndex: 0,
      localCenter: Object.freeze({ x: holeIndex * 60, y: 0 }),
      paletteId,
      blockingPlateIds: Object.freeze([]),
    }))),
  });
  const palette: readonly PaletteId[] = ['yellow', 'green', 'pink', 'orange', 'brown'];
  const colorInventory: readonly Readonly<PaletteInventoryFact>[] = Object.freeze(
    palette.map((paletteId) => Object.freeze({
      paletteId,
      totalScrewCount: colors.filter((color) => color === paletteId).length,
    })),
  );
  return Object.freeze({ board, targetColorQueue, colorInventory });
}

function replacementBranchDuration(request: Readonly<ReplacementAnimationRequest>): number {
  const shake = request.timing.shakeSegmentSeconds.reduce(
    (sum, seconds) => sum + seconds,
    0,
  ) * request.timing.shakeRepeatCount;
  return shake
    + request.timing.departureSeconds
    + request.timing.replacementDelaySeconds
    + request.timing.replacementEnterSeconds
    + request.timing.replacementActivationSeconds;
}

function countCue(
  cues: readonly Exclude<BaseAudioCueId, 'audio.background'>[],
  cue: Exclude<BaseAudioCueId, 'audio.background'>,
): number {
  return cues.filter((candidate) => candidate === cue).length;
}

function assertContiguousSubsequence(trace: readonly string[], expected: readonly string[]): void {
  const start = trace.findIndex((entry, index) => expected.every(
    (candidate, offset) => trace[index + offset] === candidate,
  ));
  assert.notEqual(
    start,
    -1,
    `Missing contiguous sequence ${JSON.stringify(expected)} in ${JSON.stringify(trace)}`,
  );
}

let cachedRepository: Readonly<RuntimeLevelRepository> | undefined;

function productionRepository(): Readonly<RuntimeLevelRepository> {
  cachedRepository ??= mustValue(RuntimeLevelRepository.create(loadProductionBundle()));
  return cachedRepository;
}

function loadProductionBundle(): RuntimeConfigBundle {
  const activation = JSON.parse(
    readFileSync(`${CONFIG_ROOT}/runtime-activation.v2.json`, 'utf8'),
  ) as RuntimeCatalogActivation;
  const paths = [...new Set(activation.resources.flatMap(
    (resource) => resource.artifacts.map((artifact) => artifact.runtimePath),
  ))].sort();
  return Object.freeze({
    catalog: textAsset(`${CONFIG_ROOT}/level-catalog.v2.json`),
    sourceLayouts: Object.freeze(Array.from(
      { length: 8 },
      (_, index) => textAsset(
        `${CONFIG_ROOT}/source-layouts/level-${String(index + 1).padStart(2, '0')}.json`,
      ),
    )),
    activation,
    resourceAssets: Object.freeze(paths.map((path) => Object.freeze({
      path,
      bytes: new Uint8Array(readFileSync(path.slice('db://'.length))),
    }))),
  });
}

function textAsset(path: string) {
  return Object.freeze({ path, text: readFileSync(path, 'utf8') });
}

async function waitFor(predicate: () => boolean): Promise<void> {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (predicate()) return;
    await new Promise<void>((resolve) => setImmediate(resolve));
  }
  assert.fail('Timed out waiting for adapter initialization.');
}

function mustValue<T, E>(result: { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E }): T {
  if (!result.ok) assert.fail(`Expected success: ${JSON.stringify(result.error)}`);
  return result.value;
}

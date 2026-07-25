import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  RuntimeLevelRepository,
  type RuntimeBoardDefinition,
  type RuntimeConfigBundle,
} from '../../../assets/app/gameplay/config/runtime-config.ts';
import {
  ScrewPuzzleDomain,
  type DomainSeed,
} from '../../../assets/app/gameplay/domain/ScrewPuzzleDomain.ts';
import type {
  PaletteId,
  PaletteInventoryFact,
} from '../../../assets/app/gameplay/contracts/level-catalog.ts';
import { solvePreparedRuntimeLevel } from '../../../assets/app/gameplay/domain/ScrewPuzzleSolver.ts';

test('F15-VISIBILITY-HIERARCHY keeps visibility top..top-3 separate from dynamic top..top-1', () => {
  const prepared = mustValue(repository().prepareForVerification({ levelIndex: 7, randomSeed: 0 }));
  const domain = ScrewPuzzleDomain.fromPrepared(prepared);
  const state = domain.snapshot();
  assert.equal(state.topActiveLayer, 7);
  assert.deepEqual(
    activeLayers(prepared.board, state.visiblePlateIds),
    [4, 5, 6, 7],
  );
  assert.deepEqual(
    activeLayers(prepared.board, state.tappablePlateIds),
    [0, 1, 2, 3, 4, 5, 6, 7],
  );
  assert.deepEqual(
    activeLayers(prepared.board, state.dynamicPlateIds),
    [6, 7],
  );
});

test('F15-TRUE-OCCLUSION accepts remote higher layers and rejects only a true higher contact', () => {
  const exposed = new ScrewPuzzleDomain(syntheticRemoteHigherPlateSeed());
  const initial = exposed.snapshot();
  assert.equal(initial.topActiveLayer, 2);
  assert.deepEqual(initial.holes.find((hole) => hole.id === 'hole-0')?.blockingPlateIds, []);
  assert.ok(exposed.legalTapIds().includes('hole-0'));
  const accepted = exposed.beginTap('hole-0');
  assert.equal(accepted.kind, 'accepted');
  if (accepted.kind === 'accepted') exposed.settleTransfer(accepted.transactionId, false);

  const covered = new ScrewPuzzleDomain(syntheticRemoteHigherPlateSeed());
  assert.equal(covered.updateCoverageContact('hole-0', 'plate-high', true).kind, 'updated');
  assert.equal(covered.legalTapIds().includes('hole-0'), false);
  const before = covered.checksum();
  const rejected = covered.beginTap('hole-0');
  assert.equal(rejected.kind, 'rejected');
  if (rejected.kind === 'rejected') {
    assert.equal(rejected.reason, 'covered-by-higher-layer');
    assert.deepEqual(rejected.blockingPlateIds, ['plate-high']);
  }
  assert.equal(covered.checksum(), before);
  assert.equal(covered.updateCoverageContact('hole-0', 'plate-low', true).kind, 'ignored');
  assert.equal(covered.updateCoverageContact('hole-8', 'plate-low', true).kind, 'ignored');
});

test('F15-TRUE-OCCLUSION falling higher plates block by live overlap, not existence', () => {
  const overlapping = new ScrewPuzzleDomain(syntheticCoveredSeed());
  releaseHighPlate(overlapping);
  assert.equal(
    overlapping.snapshot().plates.find((plate) => plate.id === 'plate-high')?.lifecycle,
    'released',
  );
  assert.equal(overlapping.updatePlateMotion('plate-high', 0, true), true);
  assert.equal(
    overlapping.snapshot().plates.find((plate) => plate.id === 'plate-high')?.lifecycle,
    'falling',
  );
  assert.deepEqual(
    overlapping.snapshot().holes.find((hole) => hole.id === 'hole-0')?.blockingPlateIds,
    ['plate-high'],
  );
  const overlapChecksum = overlapping.checksum();
  const blocked = overlapping.beginTap('hole-0');
  assert.equal(blocked.kind, 'rejected');
  if (blocked.kind === 'rejected') {
    assert.equal(blocked.reason, 'covered-by-higher-layer');
    assert.deepEqual(blocked.blockingPlateIds, ['plate-high']);
  }
  assert.equal(overlapping.checksum(), overlapChecksum);

  const remote = new ScrewPuzzleDomain(syntheticRemoteHigherPlateSeed());
  releaseHighPlate(remote);
  assert.equal(
    remote.snapshot().plates.find((plate) => plate.id === 'plate-high')?.lifecycle,
    'released',
  );
  assert.equal(remote.updatePlateMotion('plate-high', 0, true), true);
  assert.equal(
    remote.snapshot().plates.find((plate) => plate.id === 'plate-high')?.lifecycle,
    'falling',
  );
  assert.deepEqual(
    remote.snapshot().holes.find((hole) => hole.id === 'hole-0')?.blockingPlateIds,
    [],
  );
  assert.ok(remote.legalTapIds().includes('hole-0'));
  const accepted = remote.beginTap('hole-0');
  assert.equal(accepted.kind, 'accepted');
  if (accepted.kind === 'accepted') remote.settleTransfer(accepted.transactionId, false);
});

test('F15-TRUE-OCCLUSION keeps an exposed top-3 owner tappable until a live higher plate overlaps', () => {
  const domain = new ScrewPuzzleDomain(syntheticTopThreeBoundarySeed());
  const initial = domain.snapshot();
  assert.equal(initial.topActiveLayer, 6);
  assert.deepEqual(
    initial.visiblePlateIds,
    ['plate-owner-top-3', 'plate-higher-1', 'plate-higher-2', 'plate-top'],
  );
  assert.deepEqual(
    initial.holes.find((hole) => hole.id === 'hole-0')?.blockingPlateIds,
    [],
  );
  assert.ok(domain.legalTapIds().includes('hole-0'));
  const initiallyExposed = domain.beginTap('hole-0');
  assert.equal(initiallyExposed.kind, 'accepted');
  if (initiallyExposed.kind === 'accepted') {
    assert.equal(
      domain.settleTransfer(initiallyExposed.transactionId, false).kind,
      'rolled-back',
    );
  }

  assert.equal(domain.updatePlateTransform('plate-higher-2', {
    x: 0,
    y: 0,
    rotationDegrees: 0,
    scaleX: 1,
    scaleY: 1,
  }), true);
  assert.deepEqual(
    domain.snapshot().holes.find((hole) => hole.id === 'hole-0')?.blockingPlateIds,
    ['plate-higher-2'],
  );
  const overlapChecksum = domain.checksum();
  const blocked = domain.beginTap('hole-0');
  assert.equal(blocked.kind, 'rejected');
  if (blocked.kind === 'rejected') {
    assert.equal(blocked.reason, 'covered-by-higher-layer');
    assert.deepEqual(blocked.blockingPlateIds, ['plate-higher-2']);
  }
  assert.equal(domain.checksum(), overlapChecksum);

  assert.equal(domain.updatePlateTransform('plate-higher-2', {
    x: 500,
    y: 0,
    rotationDegrees: 17,
    scaleX: 1.1,
    scaleY: 0.9,
  }), true);
  assert.deepEqual(
    domain.snapshot().holes.find((hole) => hole.id === 'hole-0')?.blockingPlateIds,
    [],
  );
  const exposedAgain = domain.beginTap('hole-0');
  assert.equal(exposedAgain.kind, 'accepted');
  if (exposedAgain.kind === 'accepted') {
    domain.settleTransfer(exposedAgain.transactionId, false);
  }
});

test('covered rejection is immutable and only active strictly-higher plate blockers count', () => {
  let blockerRelationCount = 0;
  for (let levelIndex = 0; levelIndex < 8; levelIndex += 1) {
    const board = mustValue(repository().prepareForVerification({ levelIndex, randomSeed: 0 })).board;
    const layerByPlate = new Map(board.plates.map((plate) => [plate.id, plate.layerIndex]));
    for (const hole of board.holes) {
      for (const blockerId of hole.blockingPlateIds) {
        assert.ok((layerByPlate.get(blockerId) ?? -1) > hole.layerIndex);
        blockerRelationCount += 1;
      }
    }
  }
  assert.ok(blockerRelationCount > 0);

  const domain = new ScrewPuzzleDomain(syntheticCoveredSeed());
  const covered = domain.snapshot().holes[0];
  const before = domain.checksum();
  const result = domain.beginTap(covered.id);
  assert.equal(result.kind, 'rejected');
  if (result.kind === 'rejected') {
    assert.equal(result.reason, 'covered-by-higher-layer');
    assert.deepEqual(result.blockingPlateIds, ['plate-high']);
    assert.equal(Object.isFrozen(result.blockingPlateIds), true);
  }
  assert.deepEqual(domain.snapshot().holes[0].blockingPlateIds, ['plate-high']);
  assert.equal(domain.checksum(), before);
});

test('destination reservation precedes source removal and transfer failure rolls back once', () => {
  const prepared = mustValue(repository().prepareForVerification({ levelIndex: 0, randomSeed: 0 }));
  const domain = ScrewPuzzleDomain.fromPrepared(prepared);
  const holeId = domain.legalTapIds()[0];
  assert.ok(holeId);
  const before = domain.checksum();
  const begin = domain.beginTap(holeId);
  assert.equal(begin.kind, 'accepted');
  if (begin.kind !== 'accepted') assert.fail('Expected accepted transfer.');
  const reserved = domain.snapshot();
  assert.equal(
    reserved.holes.find((hole) => hole.id === holeId)?.lifecycle,
    'reserved',
  );
  assert.equal(reserved.remainingBoardScrewCount, prepared.board.holes.length);
  assert.equal(reserved.outstandingReservationCount, 1);
  if (begin.destination.kind === 'target-box') {
    assert.equal(reserved.boxes[begin.destination.index].reserved, 1);
  } else {
    assert.equal(
      reserved.tray[begin.destination.index].reservedTransactionId,
      begin.transactionId,
    );
  }
  const rolledBack = domain.settleTransfer(begin.transactionId, false);
  assert.equal(rolledBack.kind, 'rolled-back');
  assert.equal(domain.checksum(), before);
  const duplicate = domain.settleTransfer(begin.transactionId, true);
  assert.equal(duplicate.kind, 'ignored');
  assert.equal(domain.checksum(), before);
});

test('headless tap settles explicit lifecycles once and emits a checksum-bound action row', () => {
  const prepared = mustValue(repository().prepareForVerification({ levelIndex: 0, randomSeed: 0 }));
  const domain = ScrewPuzzleDomain.fromPrepared(prepared);
  const holeId = domain.legalTapIds()[0];
  const tap = domain.tapAndSettleLifecycle(holeId);
  assert.equal(tap.begin.kind, 'accepted');
  assert.equal(tap.settlement?.kind, 'committed');
  assert.notEqual(tap.beforeChecksum, tap.afterChecksum);
  assert.equal(domain.snapshot().remainingBoardScrewCount, 14);
  assert.deepEqual(domain.actionTrace(), [{
    sequence: 0,
    kind: 'tap',
    holeId,
    outcome: 'committed',
    destination: tap.begin.kind === 'accepted' ? tap.begin.destination : undefined,
    beforeChecksum: tap.beforeChecksum,
    afterChecksum: tap.afterChecksum,
  }]);
});

test('full or reserved tray rejects even a matching target-box player tap', () => {
  const domain = new ScrewPuzzleDomain(syntheticSeed(
    ['green', 'green', 'green', 'green', 'green', 'yellow',
      'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow'],
    ['yellow', 'yellow', 'yellow', 'yellow'],
  ));
  for (const holeId of ['hole-0', 'hole-1', 'hole-2', 'hole-3']) {
    assert.equal(domain.tapAndSettleLifecycle(holeId).settlement?.kind, 'committed');
  }
  const fifth = domain.beginTap('hole-4');
  assert.equal(fifth.kind, 'accepted');
  if (fifth.kind !== 'accepted') assert.fail('Expected fifth tray reservation.');
  assert.deepEqual(fifth.destination, { kind: 'temporary-tray', index: 4 });
  const matching = domain.beginTap('hole-5');
  assert.deepEqual(matching, {
    kind: 'rejected',
    holeId: 'hole-5',
    reason: 'temporary-tray-full',
  });
  assert.equal(domain.settleTransfer(fifth.transactionId, false).kind, 'rolled-back');
  const nowAccepted = domain.beginTap('hole-5');
  assert.equal(nowAccepted.kind, 'accepted');
  if (nowAccepted.kind === 'accepted') {
    assert.equal(nowAccepted.destination.kind, 'target-box');
  }
});

test('fifth settled tray screw fails only after outstanding work settles', () => {
  const domain = new ScrewPuzzleDomain(syntheticFailureLayeredSeed());
  for (let index = 0; index < 4; index += 1) {
    domain.tapAndSettleLifecycle(`hole-${index}`);
  }
  const fifth = domain.beginTap('hole-4');
  assert.equal(domain.snapshot().terminal, 'running');
  if (fifth.kind !== 'accepted') assert.fail('Expected fifth accepted transfer.');
  assert.equal(domain.settleTransfer(fifth.transactionId, true).terminal, 'failed');
  const state = domain.snapshot();
  assert.equal(state.terminal, 'failed');
  assert.equal(state.outstandingReservationCount, 0);
  assert.equal(state.tray.filter((slot) => slot.paletteId !== null).length, 5);
  assertPhysicsCallbacksInert(domain, 'hole-0', 'plate-high');
});

test('replacement activation drains matching tray screws in box/slot order', () => {
  const domain = new ScrewPuzzleDomain(syntheticSeed(
    ['green', 'green', 'yellow', 'yellow', 'yellow', 'yellow',
      'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow'],
    ['yellow', 'yellow', 'yellow', 'green'],
  ));
  domain.tapAndSettleLifecycle('hole-0');
  domain.tapAndSettleLifecycle('hole-1');
  assert.deepEqual(
    domain.snapshot().tray.map((slot) => slot.paletteId),
    ['green', 'green', null, null, null],
  );
  domain.tapAndSettleLifecycle('hole-2');
  domain.tapAndSettleLifecycle('hole-3');
  const third = domain.beginTap('hole-4');
  assert.equal(third.kind, 'accepted');
  if (third.kind !== 'accepted') assert.fail('Expected third target screw.');
  domain.settleTransfer(third.transactionId, true);
  let state = domain.snapshot();
  assert.equal(state.activeReplacementCount, 1);
  assert.equal(state.activeDrainCount, 0);
  assert.equal(state.completedTargetBoxCount, 0);
  const replacement = domain.pendingLifecycleActions()[0];
  assert.equal(replacement?.kind, 'replacement');
  if (!replacement || replacement.kind !== 'replacement') {
    assert.fail('Expected explicit replacement callback.');
  }
  domain.settleReplacement(replacement.transactionId, true);
  assert.equal(domain.snapshot().activeDrainCount, 2);
  const drains = domain.pendingLifecycleActions().filter(
    (action) => action.kind === 'drain',
  );
  assert.deepEqual(drains.map((action) => action.trayIndex), [0, 1]);
  assert.deepEqual(drains.map((action) => action.boxSlotIndex), [0, 1]);
  assert.equal(new Set(drains.map(
    (action) => `${action.boxIndex}:${action.boxSlotIndex}`,
  )).size, drains.length);
  for (const action of drains.toReversed()) {
    assert.equal(domain.settleDrain(action.transactionId, true).kind, 'settled');
    const checksum = domain.checksum();
    assert.equal(domain.settleDrain(action.transactionId, true).kind, 'ignored');
    assert.equal(domain.checksum(), checksum);
  }
  state = domain.snapshot();
  assert.equal(state.completedTargetBoxCount, 1);
  assert.deepEqual(state.tray.map((slot) => slot.paletteId), [null, null, null, null, null]);
  assert.deepEqual(state.boxes[0], {
    index: 0,
    paletteId: 'green',
    committed: 2,
    reserved: 0,
    lifecycle: 'active',
  });
  assert.equal(state.matchedScrewCount, 5);
});

test('three distinct full boxes expose one exact-once replacement transaction each', () => {
  const domain = new ScrewPuzzleDomain(syntheticSeed(
    ['yellow', 'yellow', 'yellow', 'green', 'green', 'green', 'pink', 'pink', 'pink'],
    ['yellow', 'green', 'pink'],
  ));
  for (let index = 0; index < 9; index += 1) {
    const transfer = domain.beginTap(`hole-${index}`);
    assert.equal(transfer.kind, 'accepted');
    if (transfer.kind !== 'accepted') assert.fail(`Expected hole-${index} to be accepted.`);
    assert.equal(domain.settleTransfer(transfer.transactionId, true).kind, 'committed');
  }

  const replacements = domain.pendingLifecycleActions().filter(
    (action) => action.kind === 'replacement',
  );
  assert.deepEqual(replacements.map((action) => action.boxIndex), [0, 1, 2]);
  assert.equal(new Set(replacements.map((action) => action.transactionId)).size, 3);
  assert.equal(domain.snapshot().activeReplacementCount, 3);
  assert.equal(domain.snapshot().completedTargetBoxCount, 0);

  for (const action of replacements) {
    assert.equal(domain.settleReplacement(action.transactionId, true).kind, 'settled');
    const checksum = domain.checksum();
    assert.equal(domain.settleReplacement(action.transactionId, true).kind, 'ignored');
    assert.equal(domain.checksum(), checksum);
  }
  const state = domain.snapshot();
  assert.equal(state.activeReplacementCount, 0);
  assert.equal(state.completedTargetBoxCount, 3);
  assert.equal(state.terminal, 'running', 'released plate settlement still gates terminal output');
});

test('final box, replacement and falling plate callbacks gate factual terminal output', () => {
  const prepared = mustValue(repository().prepareForVerification({
    levelIndex: 7,
    randomSeed: 0,
  }));
  const solution = mustValue(solvePreparedRuntimeLevel(prepared));
  const domain = ScrewPuzzleDomain.fromPrepared(prepared);
  const actions = solution.artifact.actions;
  for (const action of actions.slice(0, -1)) {
    domain.tapAndSettleLifecycle(action.holeId);
  }
  const finalAction = actions.at(-1);
  assert.ok(finalAction);
  const begin = domain.beginTap(finalAction.holeId);
  assert.equal(begin.kind, 'accepted');
  if (begin.kind !== 'accepted') assert.fail('Expected final accepted tap.');
  domain.settleTransfer(begin.transactionId, true);

  let state = domain.snapshot();
  assert.equal(state.remainingBoardScrewCount, 0);
  assert.equal(state.terminal, 'running');
  assert.equal(state.activeReplacementCount, 1);
  assert.ok(state.activePlateSettlementCount >= 1);
  const premature = domain.completion();
  assert.equal(premature.ok, false);
  if (!premature.ok && premature.error.code === 'runtime-error') {
    assert.equal(premature.error.invariant, 'run-not-terminal');
  }

  for (const action of domain.pendingLifecycleActions()) {
    if (action.kind === 'replacement') {
      domain.settleReplacement(action.transactionId, true);
    } else {
      domain.settleDrain(action.transactionId, true);
    }
  }
  state = domain.snapshot();
  assert.equal(state.terminal, 'running');
  assert.equal(state.activeReplacementCount, 0);
  assert.ok(state.activePlateSettlementCount >= 1);

  for (const plate of state.plates) {
    if (plate.lifecycle !== 'released' && plate.lifecycle !== 'falling') continue;
    assert.equal(domain.updatePlateMotion(plate.id, -900, true), true);
    assert.equal(domain.settlePlateMaintenance(plate.id, -900), 'retained');
    assert.equal(domain.settlePlateMaintenance(plate.id, -901), 'removed');
  }
  assert.equal(domain.snapshot().terminal, 'passed');
  assert.equal(mustValue(domain.completion()).outcome.kind, 'passed');
  const passPair = strictHigherPair(prepared.board);
  assertPhysicsCallbacksInert(domain, passPair.holeId, passPair.plateId);
});

test('released plate remains active/blocking until strict below-minus-900 maintenance removal', () => {
  const domain = new ScrewPuzzleDomain(syntheticCoveredSeed());
  domain.tapAndSettleLifecycle('hole-6');
  domain.tapAndSettleLifecycle('hole-7');
  const third = domain.beginTap('hole-8');
  assert.equal(third.kind, 'accepted');
  if (third.kind !== 'accepted') assert.fail('Expected final high-plate screw.');
  domain.settleTransfer(third.transactionId, true);
  for (const action of domain.pendingLifecycleActions()) {
    if (action.kind === 'replacement') {
      domain.settleReplacement(action.transactionId, true);
    }
  }
  let high = domain.snapshot().plates.find((plate) => plate.id === 'plate-high');
  assert.equal(high?.lifecycle, 'released');
  const stillBlocked = domain.beginTap('hole-0');
  assert.equal(stillBlocked.kind, 'rejected');
  if (stillBlocked.kind === 'rejected') {
    assert.equal(stillBlocked.reason, 'covered-by-higher-layer');
  }
  assert.equal(domain.settlePlateMaintenance('plate-high', -900), 'retained');
  assert.equal(domain.beginTap('hole-0').kind, 'rejected');
  assert.equal(domain.settlePlateMaintenance('plate-high', -901), 'removed');
  high = domain.snapshot().plates.find((plate) => plate.id === 'plate-high');
  assert.equal(high?.lifecycle, 'removed');
  assert.equal(domain.beginTap('hole-0').kind, 'accepted');
});

test('live world-transform coverage enters on exact edge, exits on separation and ignores same/lower', () => {
  const domain = new ScrewPuzzleDomain(syntheticMovingCoverageSeed());
  assert.equal(domain.updateCoverageContact('hole-0', 'plate-low', true).kind, 'ignored');
  assert.equal(domain.updateCoverageContact('hole-6', 'plate-low', true).kind, 'ignored');
  assert.equal(domain.updatePlateTransform('plate-high', {
    x: 117,
    y: 0,
    rotationDegrees: 0,
    scaleX: 1,
    scaleY: 1,
  }), true);
  const edgeBlocked = domain.beginTap('hole-0');
  assert.equal(edgeBlocked.kind, 'rejected');
  if (edgeBlocked.kind === 'rejected') {
    assert.equal(edgeBlocked.reason, 'covered-by-higher-layer');
  }
  assert.equal(domain.updatePlateTransform('plate-high', {
    x: 117.000001,
    y: 0,
    rotationDegrees: 0,
    scaleX: 1,
    scaleY: 1,
  }), true);
  const separated = domain.beginTap('hole-0');
  assert.equal(separated.kind, 'accepted');
  if (separated.kind === 'accepted') {
    domain.settleTransfer(separated.transactionId, false);
  }
});

test('authoritative x/rotation/scale transforms change checksum even when contact topology does not', () => {
  const domain = new ScrewPuzzleDomain(syntheticMovingCoverageSeed());
  const initial = domain.snapshot();
  const initialContacts = initial.holes.find((hole) => hole.id === 'hole-0')
    ?.blockingPlateIds;
  assert.deepEqual(initialContacts, []);
  let priorChecksum = initial.checksum;
  for (const transform of [
    { x: 201, y: 0, rotationDegrees: 0, scaleX: 1, scaleY: 1 },
    { x: 201, y: 0, rotationDegrees: 0.001, scaleX: 1, scaleY: 1 },
    { x: 201, y: 0, rotationDegrees: 0.001, scaleX: 1.001, scaleY: 0.999 },
  ]) {
    assert.equal(domain.updatePlateTransform('plate-high', transform), true);
    const state = domain.snapshot();
    assert.notEqual(state.checksum, priorChecksum);
    assert.deepEqual(
      state.holes.find((hole) => hole.id === 'hole-0')?.blockingPlateIds,
      [],
    );
    assert.deepEqual(
      state.plates.find((plate) => plate.id === 'plate-high')?.transform,
      transform,
    );
    priorChecksum = state.checksum;
  }
});

test('typed cancellation rolls back pending reservations and is idempotent no-output', () => {
  const prepared = mustValue(repository().prepareForVerification({ levelIndex: 7, randomSeed: 0 }));
  const domain = ScrewPuzzleDomain.fromPrepared(prepared);
  const begin = domain.beginTap(domain.legalTapIds()[0]);
  assert.equal(begin.kind, 'accepted');
  const first = domain.cancel();
  const second = domain.cancel();
  assert.equal(first.ok, false);
  assert.equal(second.ok, false);
  if (first.ok || second.ok) assert.fail('Cancellation cannot produce output.');
  assert.deepEqual(second.error, first.error);
  assert.equal(first.error.code, 'cancelled');
  assert.equal(domain.snapshot().outstandingReservationCount, 0);
  assert.equal(domain.snapshot().terminal, 'cancelled');
  if (begin.kind === 'accepted') {
    assert.equal(domain.settleTransfer(begin.transactionId, true).kind, 'ignored');
  }
  const cancelPair = strictHigherPair(prepared.board);
  assertPhysicsCallbacksInert(domain, cancelPair.holeId, cancelPair.plateId);
});

let cachedRepository: Readonly<RuntimeLevelRepository> | undefined;
function repository(): Readonly<RuntimeLevelRepository> {
  cachedRepository ??= mustValue(RuntimeLevelRepository.createVerificationFixture(loadBundle()));
  return cachedRepository;
}

function syntheticCoveredSeed(): Readonly<DomainSeed> {
  const colors: PaletteId[] = Array.from({ length: 9 }, () => 'yellow');
  const base = syntheticSeed(colors, ['yellow', 'yellow', 'yellow']);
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
          holeIds: Object.freeze(highHoleIds),
        }),
      ]),
      holes: Object.freeze(base.board.holes.map((hole, index) => Object.freeze({
        ...hole,
        plateId: index < 6 ? 'plate-low' : 'plate-high',
        layerIndex: index < 6 ? 0 : 1,
        blockingPlateIds: index === 0 ? Object.freeze(['plate-high']) : Object.freeze([]),
      }))),
    }),
  });
}

function syntheticMovingCoverageSeed(): Readonly<DomainSeed> {
  const base = syntheticCoveredSeed();
  return Object.freeze({
    ...base,
    board: Object.freeze({
      ...base.board,
      plates: Object.freeze(base.board.plates.map((plate) => Object.freeze({
        ...plate,
        transform: plate.id === 'plate-high'
          ? Object.freeze({
            x: 200,
            y: 0,
            rotationDegrees: 0,
            scaleX: 1,
            scaleY: 1,
          })
          : plate.transform,
      }))),
      holes: Object.freeze(base.board.holes.map((hole) => Object.freeze({
        ...hole,
        blockingPlateIds: Object.freeze([]),
      }))),
    }),
  });
}

function syntheticRemoteHigherPlateSeed(): Readonly<DomainSeed> {
  const base = syntheticCoveredSeed();
  return Object.freeze({
    ...base,
    board: Object.freeze({
      ...base.board,
      layerCount: 3,
      plates: Object.freeze(base.board.plates.map((plate) => Object.freeze({
        ...plate,
        layerIndex: plate.id === 'plate-high' ? 2 : plate.layerIndex,
        transform: plate.id === 'plate-high'
          ? Object.freeze({
            ...plate.transform,
            x: 500,
          })
          : plate.transform,
      }))),
      holes: Object.freeze(base.board.holes.map((hole) => Object.freeze({
        ...hole,
        layerIndex: hole.plateId === 'plate-high' ? 2 : hole.layerIndex,
        blockingPlateIds: Object.freeze([]),
      }))),
    }),
  });
}

function syntheticTopThreeBoundarySeed(): Readonly<DomainSeed> {
  const colors: PaletteId[] = Array.from({ length: 12 }, () => 'yellow');
  const base = syntheticSeed(colors, ['yellow', 'yellow', 'yellow', 'yellow']);
  const plateIds = [
    'plate-owner-top-3',
    'plate-higher-1',
    'plate-higher-2',
    'plate-top',
  ] as const;
  const layers = [3, 4, 5, 6] as const;
  return Object.freeze({
    ...base,
    board: Object.freeze({
      ...base.board,
      layerCount: 7,
      plates: Object.freeze(plateIds.map((id, plateIndex) => Object.freeze({
        ...base.board.plates[0],
        id,
        sourceFileId: `synthetic-${id}`,
        layerIndex: layers[plateIndex],
        childOrder: plateIndex,
        transform: Object.freeze({
          x: plateIndex === 0 ? 0 : 500,
          y: 0,
          rotationDegrees: 0,
          scaleX: 1,
          scaleY: 1,
        }),
        holeIds: Object.freeze(base.board.holes
          .slice(plateIndex * 3, plateIndex * 3 + 3)
          .map((hole) => hole.id)),
      }))),
      holes: Object.freeze(base.board.holes.map((hole, holeIndex) => {
        const plateIndex = Math.floor(holeIndex / 3);
        return Object.freeze({
          ...hole,
          plateId: plateIds[plateIndex],
          layerIndex: layers[plateIndex],
          localCenter: Object.freeze({
            x: (holeIndex % 3) * 60,
            y: 0,
          }),
          blockingPlateIds: Object.freeze([]),
        });
      })),
    }),
  });
}

function syntheticFailureLayeredSeed(): Readonly<DomainSeed> {
  const base = syntheticSeed(
    ['green', 'green', 'green', 'green', 'green', 'yellow',
      'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow'],
    ['yellow', 'yellow', 'yellow', 'yellow'],
  );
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

function loadBundle(): RuntimeConfigBundle {
  const root = 'assets/app/gameplay/config';
  return {
    catalog: asset(`${root}/level-catalog.v2.json`),
    sourceLayouts: Array.from({ length: 8 }, (_, index) => asset(
      `${root}/source-layouts/level-${String(index + 1).padStart(2, '0')}.json`,
    )),
  };
}

function asset(path: string) {
  return { path, text: readFileSync(path, 'utf8') };
}

function syntheticSeed(
  colors: readonly PaletteId[],
  targetColorQueue: readonly PaletteId[],
): Readonly<DomainSeed> {
  assert.equal(colors.length, targetColorQueue.length * 3);
  const holeIds = colors.map((_, index) => `hole-${index}`);
  const board: RuntimeBoardDefinition = Object.freeze({
    sourceLayoutId: 'Customs1',
    sourceLayoutDigest: '0'.repeat(64),
    rootOffsetX: 0,
    layerCount: 1,
    plates: Object.freeze([Object.freeze({
      id: 'plate-0',
      sourceFileId: 'synthetic',
      archetypeId: 'Plate_3H_1',
      layerIndex: 0,
      childOrder: 0,
      transform: Object.freeze({
        x: 0, y: 0, rotationDegrees: 0, scaleX: 1, scaleY: 1,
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
  const palette: PaletteId[] = ['yellow', 'green', 'pink', 'orange', 'brown'];
  const colorInventory: readonly Readonly<PaletteInventoryFact>[] = Object.freeze(
    palette.map((paletteId) => Object.freeze({
      paletteId,
      totalScrewCount: totals.get(paletteId) ?? 0,
    })),
  );
  return Object.freeze({ board, targetColorQueue, colorInventory });
}

function activeLayers(
  board: Readonly<RuntimeBoardDefinition>,
  plateIds: readonly string[],
): number[] {
  return [...new Set(board.plates
    .filter((plate) => plateIds.includes(plate.id))
    .map((plate) => plate.layerIndex))];
}

function releaseHighPlate(domain: ScrewPuzzleDomain): void {
  for (const holeId of ['hole-6', 'hole-7', 'hole-8']) {
    const begin = domain.beginTap(holeId);
    assert.equal(begin.kind, 'accepted');
    if (begin.kind !== 'accepted') assert.fail(`Expected ${holeId} to be accepted.`);
    assert.equal(domain.settleTransfer(begin.transactionId, true).kind, 'committed');
  }
  for (const action of domain.pendingLifecycleActions()) {
    if (action.kind === 'replacement') {
      assert.equal(domain.settleReplacement(action.transactionId, true).kind, 'settled');
    }
  }
}

function strictHigherPair(board: Readonly<RuntimeBoardDefinition>): {
  readonly holeId: string;
  readonly plateId: string;
} {
  for (const hole of board.holes) {
    const plate = board.plates.find((candidate) =>
      candidate.layerIndex > hole.layerIndex);
    if (plate) return { holeId: hole.id, plateId: plate.id };
  }
  assert.fail('Expected a strict higher-layer plate/hole pair.');
}

function assertPhysicsCallbacksInert(
  domain: ScrewPuzzleDomain,
  holeId: string,
  plateId: string,
): void {
  const before = domain.checksum();
  assert.equal(domain.updateCoverageContact(holeId, plateId, true).kind, 'ignored');
  assert.equal(domain.updatePlateTransform(plateId, {
    x: 321,
    y: 123,
    rotationDegrees: 17,
    scaleX: 1.5,
    scaleY: 0.75,
  }), false);
  assert.equal(domain.updatePlateMotion(plateId, 123, true), false);
  assert.equal(domain.settlePlateMaintenance(plateId, -901), 'ignored');
  assert.equal(domain.checksum(), before);
}

function mustValue<T, E>(result: { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E }): T {
  if (!result.ok) assert.fail(`Expected success: ${JSON.stringify(result.error)}`);
  return result.value;
}

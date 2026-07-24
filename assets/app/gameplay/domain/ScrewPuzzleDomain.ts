import type { Result } from '../../../game-kit/src/core/result.ts';
import type {
  PreparedRuntimeLevel,
  RuntimeBoardDefinition,
  RuntimeHoleDefinition,
} from '../config/runtime-config.ts';
import {
  CONFIGURED_PALETTE_IDS,
  createCancelledRunError,
  validateScrewPuzzleRunOutput,
  type BaseRunError,
  type BaseRunOutputValidationContext,
  type CancelledRunError,
  type PaletteId,
  type PaletteInventoryFact,
  type ScrewPuzzleRunOutput,
} from '../contracts/level-catalog.ts';
import { sha256Utf8 } from '../crypto/sha256.ts';
import {
  getPlateArchetype,
  holeContactsPlateCoverage,
  type Transform2,
} from './geometry.ts';

export type HoleLifecycle = 'present' | 'reserved' | 'removed';
export type PlateLifecycle = 'secured' | 'released' | 'falling' | 'removed';
export type DomainTerminal = 'running' | 'passed' | 'failed' | 'cancelled';
export type TapRejectionReason =
  | 'run-settled'
  | 'hole-not-found'
  | 'hole-unavailable'
  | 'plate-not-tappable'
  | 'covered-by-higher-layer'
  | 'temporary-tray-full';

export interface DomainSeed {
  readonly board: Readonly<RuntimeBoardDefinition>;
  readonly targetColorQueue: readonly PaletteId[];
  readonly colorInventory: readonly Readonly<PaletteInventoryFact>[];
  readonly outputContext?: Readonly<BaseRunOutputValidationContext>;
}

export interface DestinationReservation {
  readonly kind: 'target-box' | 'temporary-tray';
  readonly index: number;
}

export interface AcceptedTransfer {
  readonly kind: 'accepted';
  readonly transactionId: string;
  readonly holeId: string;
  readonly paletteId: PaletteId;
  readonly destination: Readonly<DestinationReservation>;
}

export interface RejectedTransfer {
  readonly kind: 'rejected';
  readonly holeId: string;
  readonly reason: TapRejectionReason;
  readonly blockingPlateIds?: readonly string[];
}

export type BeginTapResult = Readonly<AcceptedTransfer | RejectedTransfer>;

export interface TransferSettlement {
  readonly kind: 'committed' | 'rolled-back' | 'ignored';
  readonly transactionId: string;
  readonly terminal: DomainTerminal;
}

export interface AtomicTapResult {
  readonly begin: BeginTapResult;
  readonly settlement?: Readonly<TransferSettlement>;
  readonly beforeChecksum: string;
  readonly afterChecksum: string;
}

export type PendingLifecycleAction =
  | Readonly<{
    readonly kind: 'replacement';
    readonly transactionId: string;
    readonly boxIndex: number;
    readonly completedPaletteId: PaletteId;
    readonly replacementPaletteId: PaletteId | null;
  }>
  | Readonly<{
    readonly kind: 'drain';
    readonly transactionId: string;
    readonly boxIndex: number;
    readonly boxSlotIndex: number;
    readonly trayIndex: number;
    readonly holeId: string;
    readonly paletteId: PaletteId;
  }>;

export interface LifecycleSettlement {
  readonly kind: 'settled' | 'rolled-back' | 'ignored';
  readonly transactionId: string;
  readonly terminal: DomainTerminal;
}

export interface CoverageUpdateResult {
  readonly kind: 'updated' | 'ignored';
  readonly holeId: string;
  readonly plateId: string;
  readonly contact: boolean;
}

export interface DomainActionTraceRow {
  readonly sequence: number;
  readonly kind: 'tap';
  readonly holeId: string;
  readonly outcome: 'committed' | 'rejected';
  readonly rejectionReason?: TapRejectionReason;
  readonly destination?: Readonly<DestinationReservation>;
  readonly beforeChecksum: string;
  readonly afterChecksum: string;
}

export interface DomainHoleState {
  readonly id: string;
  readonly holeIndex: number;
  readonly plateId: string;
  readonly layerIndex: number;
  readonly paletteId: PaletteId;
  readonly lifecycle: HoleLifecycle;
  readonly blockingPlateIds: readonly string[];
}

export interface DomainBoxState {
  readonly index: number;
  readonly paletteId: PaletteId | null;
  readonly committed: number;
  readonly reserved: number;
  readonly lifecycle: 'active' | 'replacing' | 'inactive';
}

export interface DomainPlateState {
  readonly id: string;
  readonly layerIndex: number;
  readonly remainingScrewCount: number;
  readonly lifecycle: PlateLifecycle;
  readonly dynamic: boolean;
  readonly localY: number;
  readonly transform: Readonly<Transform2>;
}

export interface DomainTraySlotState {
  readonly index: number;
  readonly paletteId: PaletteId | null;
  readonly holeId: string | null;
  readonly reservedTransactionId: string | null;
}

export interface DomainSnapshot {
  readonly terminal: DomainTerminal;
  readonly topActiveLayer: number | null;
  readonly visiblePlateIds: readonly string[];
  readonly tappablePlateIds: readonly string[];
  readonly dynamicPlateIds: readonly string[];
  readonly plates: readonly Readonly<DomainPlateState>[];
  readonly holes: readonly Readonly<DomainHoleState>[];
  readonly boxes: readonly Readonly<DomainBoxState>[];
  readonly tray: readonly Readonly<DomainTraySlotState>[];
  readonly remainingTargetColorQueue: readonly PaletteId[];
  readonly completedTargetBoxCount: number;
  readonly matchedScrewCount: number;
  readonly remainingBoardScrewCount: number;
  readonly outstandingReservationCount: number;
  readonly activeTransferCount: number;
  readonly activeReplacementCount: number;
  readonly activeDrainCount: number;
  readonly activePlateSettlementCount: number;
  readonly pendingTerminalTransactionCount: number;
  readonly checksum: string;
}

interface MutableHole {
  readonly definition: Readonly<RuntimeHoleDefinition>;
  lifecycle: HoleLifecycle;
}

interface MutablePlate {
  readonly id: string;
  readonly layerIndex: number;
  readonly holeIds: readonly string[];
  remaining: number;
  lifecycle: PlateLifecycle;
  dynamic: boolean;
  localY: number;
  transform: Readonly<Transform2>;
}

interface MutableBox {
  readonly index: number;
  paletteId: PaletteId | null;
  committed: number;
  reserved: number;
  lifecycle: 'active' | 'replacing' | 'inactive';
}

interface MutableTraySlot {
  readonly index: number;
  paletteId: PaletteId | null;
  holeId: string | null;
  reservedTransactionId: string | null;
}

interface MutableTransaction {
  readonly id: string;
  readonly holeId: string;
  readonly paletteId: PaletteId;
  readonly destination: Readonly<DestinationReservation>;
  status: 'pending' | 'committed' | 'rolled-back';
}

interface MutableReplacementTransaction {
  readonly id: string;
  readonly boxIndex: number;
  readonly completedPaletteId: PaletteId;
  readonly replacementPaletteId: PaletteId | null;
  status: 'pending' | 'settled' | 'rolled-back';
}

interface MutableDrainTransaction {
  readonly id: string;
  readonly boxIndex: number;
  readonly boxSlotIndex: number;
  readonly trayIndex: number;
  readonly holeId: string;
  readonly paletteId: PaletteId;
  status: 'pending' | 'settled' | 'rolled-back';
}

export class ScrewPuzzleDomain {
  readonly #seed: Readonly<DomainSeed>;
  readonly #holes = new Map<string, MutableHole>();
  readonly #plates = new Map<string, MutablePlate>();
  readonly #coverageByHole = new Map<string, Set<string>>();
  readonly #boxes: MutableBox[];
  readonly #tray: MutableTraySlot[];
  readonly #replacementQueue: PaletteId[];
  readonly #transactions = new Map<string, MutableTransaction>();
  readonly #replacementTransactions = new Map<string, MutableReplacementTransaction>();
  readonly #drainTransactions = new Map<string, MutableDrainTransaction>();
  readonly #matchedByColor = new Map<PaletteId, number>();
  readonly #trace: DomainActionTraceRow[] = [];
  #transactionSequence = 0;
  #lifecycleSequence = 0;
  #completedTargetBoxCount = 0;
  #terminal: DomainTerminal = 'running';
  #cancelledError: Readonly<CancelledRunError> | undefined;
  #lifecycleFault: string | undefined;

  constructor(seed: Readonly<DomainSeed>) {
    assertSeed(seed);
    this.#seed = seed;
    for (const paletteId of CONFIGURED_PALETTE_IDS) {
      this.#matchedByColor.set(paletteId, 0);
    }
    for (const plate of seed.board.plates) {
      this.#plates.set(plate.id, {
        id: plate.id,
        layerIndex: plate.layerIndex,
        holeIds: plate.holeIds,
        remaining: plate.holeIds.length,
        lifecycle: 'secured',
        dynamic: false,
        localY: plate.transform.y,
        transform: plate.transform,
      });
    }
    for (const definition of seed.board.holes) {
      this.#holes.set(definition.id, { definition, lifecycle: 'present' });
      this.#coverageByHole.set(
        definition.id,
        new Set(definition.blockingPlateIds),
      );
    }
    this.#boxes = Array.from({ length: 3 }, (_, index) => ({
      index,
      paletteId: seed.targetColorQueue[index] ?? null,
      committed: 0,
      reserved: 0,
      lifecycle: seed.targetColorQueue[index] === undefined ? 'inactive' : 'active',
    }));
    this.#replacementQueue = [...seed.targetColorQueue.slice(3)];
    this.#tray = Array.from({ length: 5 }, (_, index) => ({
      index,
      paletteId: null,
      holeId: null,
      reservedTransactionId: null,
    }));
    this.#refreshDynamicBands();
  }

  static fromPrepared(level: Readonly<PreparedRuntimeLevel>): ScrewPuzzleDomain {
    return new ScrewPuzzleDomain(Object.freeze({
      board: level.board,
      targetColorQueue: level.startFacts.targetColorQueue,
      colorInventory: level.startFacts.colorInventory,
      outputContext: level.outputContext,
    }));
  }

  /** Isolated deterministic branch used by the legal solver and BaseLayerLab. */
  fork(): ScrewPuzzleDomain {
    const copy = new ScrewPuzzleDomain(this.#seed);
    for (const [id, source] of this.#holes) {
      const target = copy.#holes.get(id);
      if (target) target.lifecycle = source.lifecycle;
    }
    for (const [id, source] of this.#plates) {
      const target = copy.#plates.get(id);
      if (target) {
        target.remaining = source.remaining;
        target.lifecycle = source.lifecycle;
        target.dynamic = source.dynamic;
        target.localY = source.localY;
        target.transform = source.transform;
      }
    }
    copy.#coverageByHole.clear();
    for (const [holeId, contacts] of this.#coverageByHole) {
      copy.#coverageByHole.set(holeId, new Set(contacts));
    }
    this.#boxes.forEach((source, index) => {
      Object.assign(copy.#boxes[index], source);
    });
    this.#tray.forEach((source, index) => {
      Object.assign(copy.#tray[index], source);
    });
    copy.#replacementQueue.splice(
      0,
      copy.#replacementQueue.length,
      ...this.#replacementQueue,
    );
    copy.#transactions.clear();
    for (const [id, transaction] of this.#transactions) {
      copy.#transactions.set(id, { ...transaction });
    }
    copy.#replacementTransactions.clear();
    for (const [id, transaction] of this.#replacementTransactions) {
      copy.#replacementTransactions.set(id, { ...transaction });
    }
    copy.#drainTransactions.clear();
    for (const [id, transaction] of this.#drainTransactions) {
      copy.#drainTransactions.set(id, { ...transaction });
    }
    copy.#matchedByColor.clear();
    for (const [paletteId, count] of this.#matchedByColor) {
      copy.#matchedByColor.set(paletteId, count);
    }
    copy.#trace.push(...this.#trace);
    copy.#transactionSequence = this.#transactionSequence;
    copy.#lifecycleSequence = this.#lifecycleSequence;
    copy.#completedTargetBoxCount = this.#completedTargetBoxCount;
    copy.#terminal = this.#terminal;
    copy.#cancelledError = this.#cancelledError;
    copy.#lifecycleFault = this.#lifecycleFault;
    return copy;
  }

  beginTap(holeId: string): BeginTapResult {
    if (this.#terminal !== 'running') {
      return rejected(holeId, 'run-settled');
    }
    const hole = this.#holes.get(holeId);
    if (!hole) return rejected(holeId, 'hole-not-found');
    if (hole.lifecycle !== 'present') return rejected(holeId, 'hole-unavailable');
    const plate = this.#plates.get(hole.definition.plateId);
    if (!plate || !isPlateActive(plate) || !this.#isTappableLayer(plate.layerIndex)) {
      return rejected(holeId, 'plate-not-tappable');
    }
    const blockers = Array.from(this.#coverageByHole.get(holeId) ?? []).filter(
      (plateId) => {
        const blocker = this.#plates.get(plateId);
        return blocker !== undefined
          && isPlateActive(blocker)
          && blocker.layerIndex > hole.definition.layerIndex;
      },
    );
    if (blockers.length > 0) {
      return Object.freeze({
        kind: 'rejected',
        holeId,
        reason: 'covered-by-higher-layer',
        blockingPlateIds: Object.freeze(blockers),
      });
    }

    // Compiled player-tap quirk: a free/unreserved tray slot gates the entire
    // request before matching boxes are scanned.
    const traySlot = this.#tray.find(
      (slot) => slot.paletteId === null && slot.reservedTransactionId === null,
    );
    if (!traySlot) return rejected(holeId, 'temporary-tray-full');

    const box = this.#boxes.find((candidate) =>
      candidate.lifecycle === 'active'
      &&
      candidate.paletteId === hole.definition.paletteId
      && candidate.committed + candidate.reserved < 3);
    const destination: DestinationReservation = box
      ? Object.freeze({ kind: 'target-box', index: box.index })
      : Object.freeze({ kind: 'temporary-tray', index: traySlot.index });
    const transactionId = `transfer-${this.#transactionSequence}`;
    this.#transactionSequence += 1;
    const transaction: MutableTransaction = {
      id: transactionId,
      holeId,
      paletteId: hole.definition.paletteId,
      destination,
      status: 'pending',
    };
    // Project-hardening normalization: reserve destination before source
    // removal, so asynchronous adapters cannot double-occupy a slot.
    if (destination.kind === 'target-box') {
      this.#boxes[destination.index].reserved += 1;
    } else {
      this.#tray[destination.index].reservedTransactionId = transactionId;
    }
    hole.lifecycle = 'reserved';
    this.#transactions.set(transactionId, transaction);
    return Object.freeze({
      kind: 'accepted',
      transactionId,
      holeId,
      paletteId: transaction.paletteId,
      destination,
    });
  }

  settleTransfer(transactionId: string, succeeded: boolean): Readonly<TransferSettlement> {
    const transaction = this.#transactions.get(transactionId);
    if (!transaction || transaction.status !== 'pending'
      || this.#terminal !== 'running') {
      return Object.freeze({
        kind: 'ignored',
        transactionId,
        terminal: this.#terminal,
      });
    }
    const hole = this.#holes.get(transaction.holeId);
    if (!hole || hole.lifecycle !== 'reserved') {
      this.#rollbackReservation(transaction);
      transaction.status = 'rolled-back';
      return Object.freeze({
        kind: 'rolled-back',
        transactionId,
        terminal: this.#terminal,
      });
    }
    if (!succeeded) {
      this.#rollbackReservation(transaction);
      hole.lifecycle = 'present';
      transaction.status = 'rolled-back';
      this.#evaluateTerminal();
      return Object.freeze({
        kind: 'rolled-back',
        transactionId,
        terminal: this.#terminal,
      });
    }

    if (transaction.destination.kind === 'target-box') {
      const box = this.#boxes[transaction.destination.index];
      box.reserved -= 1;
      box.committed += 1;
      this.#incrementMatched(transaction.paletteId);
      this.#scheduleReplacementIfFull(box);
    } else {
      const slot = this.#tray[transaction.destination.index];
      slot.reservedTransactionId = null;
      slot.paletteId = transaction.paletteId;
      slot.holeId = transaction.holeId;
      this.#scheduleAvailableDrains();
    }
    hole.lifecycle = 'removed';
    transaction.status = 'committed';
    const plate = this.#plates.get(hole.definition.plateId);
    if (plate && isPlateActive(plate)) {
      plate.remaining -= 1;
      if (plate.remaining === 0 && plate.lifecycle === 'secured') {
        plate.lifecycle = 'released';
        plate.dynamic = true;
      }
    }
    this.#evaluateTerminal();
    return Object.freeze({
      kind: 'committed',
      transactionId,
      terminal: this.#terminal,
    });
  }

  pendingLifecycleActions(): readonly PendingLifecycleAction[] {
    const actions: PendingLifecycleAction[] = [];
    for (const transaction of this.#replacementTransactions.values()) {
      if (transaction.status !== 'pending') continue;
      actions.push(Object.freeze({
        kind: 'replacement',
        transactionId: transaction.id,
        boxIndex: transaction.boxIndex,
        completedPaletteId: transaction.completedPaletteId,
        replacementPaletteId: transaction.replacementPaletteId,
      }));
    }
    for (const transaction of this.#drainTransactions.values()) {
      if (transaction.status !== 'pending') continue;
      actions.push(Object.freeze({
        kind: 'drain',
        transactionId: transaction.id,
        boxIndex: transaction.boxIndex,
        boxSlotIndex: transaction.boxSlotIndex,
        trayIndex: transaction.trayIndex,
        holeId: transaction.holeId,
        paletteId: transaction.paletteId,
      }));
    }
    return Object.freeze(actions);
  }

  settleReplacement(
    transactionId: string,
    succeeded: boolean,
  ): Readonly<LifecycleSettlement> {
    const transaction = this.#replacementTransactions.get(transactionId);
    if (!transaction || transaction.status !== 'pending'
      || this.#terminal !== 'running') {
      return lifecycleSettlement('ignored', transactionId, this.#terminal);
    }
    const box = this.#boxes[transaction.boxIndex];
    if (!succeeded || box.lifecycle !== 'replacing' || box.committed !== 3) {
      transaction.status = 'rolled-back';
      box.lifecycle = 'inactive';
      this.#lifecycleFault = `Replacement ${transactionId} did not settle.`;
      this.#evaluateTerminal();
      return lifecycleSettlement('rolled-back', transactionId, this.#terminal);
    }
    transaction.status = 'settled';
    this.#completedTargetBoxCount += 1;
    box.committed = 0;
    box.paletteId = transaction.replacementPaletteId;
    box.lifecycle = box.paletteId === null ? 'inactive' : 'active';
    this.#scheduleAvailableDrains();
    this.#evaluateTerminal();
    return lifecycleSettlement('settled', transactionId, this.#terminal);
  }

  settleDrain(
    transactionId: string,
    succeeded: boolean,
  ): Readonly<LifecycleSettlement> {
    const transaction = this.#drainTransactions.get(transactionId);
    if (!transaction || transaction.status !== 'pending'
      || this.#terminal !== 'running') {
      return lifecycleSettlement('ignored', transactionId, this.#terminal);
    }
    const box = this.#boxes[transaction.boxIndex];
    const slot = this.#tray[transaction.trayIndex];
    if (!succeeded
      || box.paletteId !== transaction.paletteId
      || slot.paletteId !== transaction.paletteId
      || slot.holeId !== transaction.holeId
      || slot.reservedTransactionId !== transaction.id) {
      box.reserved = Math.max(0, box.reserved - 1);
      if (slot.reservedTransactionId === transaction.id) {
        slot.reservedTransactionId = null;
      }
      transaction.status = 'rolled-back';
      this.#lifecycleFault = `Drain ${transactionId} did not settle.`;
      this.#evaluateTerminal();
      return lifecycleSettlement('rolled-back', transactionId, this.#terminal);
    }
    box.reserved -= 1;
    slot.reservedTransactionId = null;
    slot.paletteId = null;
    slot.holeId = null;
    box.committed += 1;
    this.#incrementMatched(transaction.paletteId);
    transaction.status = 'settled';
    this.#scheduleReplacementIfFull(box);
    this.#scheduleAvailableDrains();
    this.#evaluateTerminal();
    return lifecycleSettlement('settled', transactionId, this.#terminal);
  }

  updateCoverageContact(
    holeId: string,
    plateId: string,
    contact: boolean,
  ): Readonly<CoverageUpdateResult> {
    if (this.#terminal !== 'running') {
      return Object.freeze({ kind: 'ignored', holeId, plateId, contact });
    }
    const hole = this.#holes.get(holeId);
    const plate = this.#plates.get(plateId);
    if (!hole || !plate || plate.layerIndex <= hole.definition.layerIndex) {
      return Object.freeze({ kind: 'ignored', holeId, plateId, contact });
    }
    const contacts = this.#coverageByHole.get(holeId) ?? new Set<string>();
    this.#coverageByHole.set(holeId, contacts);
    if (contact) contacts.add(plateId);
    else contacts.delete(plateId);
    return Object.freeze({ kind: 'updated', holeId, plateId, contact });
  }

  updatePlateTransform(
    plateId: string,
    transform: Readonly<Transform2>,
  ): boolean {
    if (this.#terminal !== 'running') return false;
    const plate = this.#plates.get(plateId);
    if (!plate || !isFiniteTransform(transform) || plate.lifecycle === 'removed') {
      return false;
    }
    plate.transform = Object.freeze({ ...transform });
    plate.localY = transform.y;
    this.#recomputeAllCoverage();
    return true;
  }

  updatePlateMotion(
    plateId: string,
    localY: number,
    dynamic: boolean,
  ): boolean {
    if (this.#terminal !== 'running') return false;
    const plate = this.#plates.get(plateId);
    if (!plate || !Number.isFinite(localY) || plate.lifecycle === 'removed') return false;
    plate.localY = localY;
    plate.transform = Object.freeze({ ...plate.transform, y: localY });
    plate.dynamic = dynamic;
    if (dynamic && plate.lifecycle === 'released') plate.lifecycle = 'falling';
    this.#recomputeAllCoverage();
    return true;
  }

  settlePlateMaintenance(plateId: string, localY: number): 'removed' | 'retained' | 'ignored' {
    if (this.#terminal !== 'running') return 'ignored';
    const plate = this.#plates.get(plateId);
    if (!plate || !Number.isFinite(localY) || plate.lifecycle === 'removed') return 'ignored';
    plate.localY = localY;
    if ((plate.lifecycle === 'released' || plate.lifecycle === 'falling')
      && localY < -900) {
      plate.lifecycle = 'removed';
      plate.dynamic = false;
      this.#refreshDynamicBands();
      this.#evaluateTerminal();
      return 'removed';
    }
    return 'retained';
  }

  /** Headless/Lab helper that settles through every public callback API. */
  tapAndSettleLifecycle(holeId: string): Readonly<AtomicTapResult> {
    const beforeChecksum = this.checksum();
    const begin = this.beginTap(holeId);
    let settlement: Readonly<TransferSettlement> | undefined;
    if (begin.kind === 'accepted') {
      settlement = this.settleTransfer(begin.transactionId, true);
      this.#settleLifecycleForHeadless();
      settlement = Object.freeze({ ...settlement, terminal: this.#terminal });
    }
    const afterChecksum = this.checksum();
    this.#trace.push(Object.freeze({
      sequence: this.#trace.length,
      kind: 'tap',
      holeId,
      outcome: settlement?.kind === 'committed' ? 'committed' : 'rejected',
      ...(begin.kind === 'rejected' ? { rejectionReason: begin.reason } : {}),
      ...(begin.kind === 'accepted' ? { destination: begin.destination } : {}),
      beforeChecksum,
      afterChecksum,
    }));
    return Object.freeze({
      begin,
      ...(settlement === undefined ? {} : { settlement }),
      beforeChecksum,
      afterChecksum,
    });
  }

  cancel(): Result<never, BaseRunError> {
    if (this.#cancelledError) return failure(this.#cancelledError);
    for (const transaction of this.#transactions.values()) {
      if (transaction.status !== 'pending') continue;
      this.#rollbackReservation(transaction);
      const hole = this.#holes.get(transaction.holeId);
      if (hole?.lifecycle === 'reserved') hole.lifecycle = 'present';
      transaction.status = 'rolled-back';
    }
    for (const transaction of this.#drainTransactions.values()) {
      if (transaction.status !== 'pending') continue;
      const box = this.#boxes[transaction.boxIndex];
      const slot = this.#tray[transaction.trayIndex];
      box.reserved = Math.max(0, box.reserved - 1);
      if (slot.reservedTransactionId === transaction.id) {
        slot.reservedTransactionId = null;
      }
      transaction.status = 'rolled-back';
    }
    for (const transaction of this.#replacementTransactions.values()) {
      if (transaction.status === 'pending') transaction.status = 'rolled-back';
    }
    this.#terminal = 'cancelled';
    if (!this.#seed.outputContext) {
      const error = Object.freeze({
        code: 'runtime-error' as const,
        invariant: 'cancel-output-context',
        message: 'Typed cancellation requires a verified run output context.',
      });
      return failure(error);
    }
    const cancelled = createCancelledRunError(this.#seed.outputContext);
    if (!cancelled.ok) return cancelled;
    this.#cancelledError = cancelled.value;
    return failure(cancelled.value);
  }

  completion(): Result<Readonly<ScrewPuzzleRunOutput>, BaseRunError> {
    if (!this.#seed.outputContext) {
      return failure(runtimeError(
        'completion-output-context',
        'Factual completion requires a verified run output context.',
      ));
    }
    if (this.#terminal === 'cancelled') {
      return this.#cancelledError
        ? failure(this.#cancelledError)
        : failure(runtimeError('cancel-completion', 'Cancelled run has no normal output.'));
    }
    if (this.#terminal !== 'passed' && this.#terminal !== 'failed') {
      return failure(runtimeError(
        'run-not-terminal',
        'Run output is unavailable until a settled pass or failure.',
      ));
    }
    const snapshot = this.snapshot();
    const byColor = this.#seed.colorInventory.map((row) => {
      const matchedScrewCount = this.#matchedByColor.get(row.paletteId) ?? 0;
      const temporaryTrayScrewCount = this.#tray.filter(
        (slot) => slot.paletteId === row.paletteId,
      ).length;
      return {
        paletteId: row.paletteId,
        totalScrewCount: row.totalScrewCount,
        matchedScrewCount,
        temporaryTrayScrewCount,
        remainingScrewCount:
          row.totalScrewCount - matchedScrewCount - temporaryTrayScrewCount,
      };
    });
    const temporaryTrayScrewCount = occupiedTrayCount(this.#tray);
    const matchedScrewCount = this.#matchedCount();
    return validateScrewPuzzleRunOutput({
      outcome: this.#terminal === 'passed'
        ? { kind: 'passed', reason: 'board-cleared' }
        : { kind: 'failed', reason: 'temporary-tray-settled-full' },
      resolvedLevel: this.#seed.outputContext.resolvedLevel,
      board: {
        totalPlateCount: this.#seed.board.plates.length,
        totalScrewCount: this.#seed.board.holes.length,
        removedScrewCount: matchedScrewCount + temporaryTrayScrewCount,
        matchedScrewCount,
        temporaryTrayScrewCount,
        remainingScrewCount: snapshot.remainingBoardScrewCount,
      },
      byColor,
      destination: {
        completedTargetBoxCount: this.#completedTargetBoxCount,
        targetBoxCommittedScrewCount: matchedScrewCount,
        temporaryTrayCommittedScrewCount: temporaryTrayScrewCount,
        remainingTargetColorQueueCount: this.#replacementQueue.length,
      },
      settlement: {
        outstandingReservationCount: 0,
        activeTransferCount: 0,
        activeReplacementCount: 0,
        activeDrainCount: 0,
        pendingTerminalTransactionCount: 0,
      },
    }, this.#seed.outputContext);
  }

  legalTapIds(): readonly string[] {
    if (this.#terminal !== 'running' || this.#firstFreeTraySlot() === null) {
      return Object.freeze([]);
    }
    return Object.freeze(this.#seed.board.holes
      .filter((definition) => {
        const hole = this.#holes.get(definition.id);
        const plate = this.#plates.get(definition.plateId);
        return hole?.lifecycle === 'present'
          && plate !== undefined
          && isPlateActive(plate)
          && this.#isTappableLayer(plate.layerIndex)
          && !Array.from(this.#coverageByHole.get(definition.id) ?? []).some(
            (plateId) => {
              const blocker = this.#plates.get(plateId);
              return blocker !== undefined
                && isPlateActive(blocker)
                && blocker.layerIndex > definition.layerIndex;
            },
          );
      })
      .map((definition) => definition.id));
  }

  actionTrace(): readonly Readonly<DomainActionTraceRow>[] {
    return Object.freeze([...this.#trace]);
  }

  snapshot(): Readonly<DomainSnapshot> {
    const topActiveLayer = this.#topActiveLayer();
    const visiblePlateIds = this.#seed.board.plates
      .filter((plate) => {
        const state = this.#plates.get(plate.id);
        return state !== undefined && isPlateActive(state)
        && topActiveLayer !== null
        && plate.layerIndex >= topActiveLayer - 3;
      })
      .map((plate) => plate.id);
    const tappablePlateIds = this.#seed.board.plates
      .filter((plate) => {
        const state = this.#plates.get(plate.id);
        return state !== undefined && isPlateActive(state)
        && topActiveLayer !== null
        && plate.layerIndex >= topActiveLayer - 1;
      })
      .map((plate) => plate.id);
    const dynamicPlateIds = this.#seed.board.plates
      .filter((plate) => this.#plates.get(plate.id)?.dynamic === true)
      .map((plate) => plate.id);
    const plates = this.#seed.board.plates.map((definition) => {
      const plate = this.#plates.get(definition.id);
      if (!plate) throw new Error(`Missing plate state ${definition.id}.`);
      return Object.freeze({
        id: plate.id,
        layerIndex: plate.layerIndex,
        remainingScrewCount: plate.remaining,
        lifecycle: plate.lifecycle,
        dynamic: plate.dynamic,
        localY: plate.localY,
        transform: plate.transform,
      });
    });
    const holes = this.#seed.board.holes.map((definition) => Object.freeze({
      id: definition.id,
      holeIndex: definition.holeIndex,
      plateId: definition.plateId,
      layerIndex: definition.layerIndex,
      paletteId: definition.paletteId,
      lifecycle: this.#holes.get(definition.id)?.lifecycle ?? 'removed',
      blockingPlateIds: Object.freeze(Array.from(
        this.#coverageByHole.get(definition.id) ?? [],
      )),
    }));
    const boxes = this.#boxes.map((box) => Object.freeze({
      index: box.index,
      paletteId: box.paletteId,
      committed: box.committed,
      reserved: box.reserved,
      lifecycle: box.lifecycle,
    }));
    const tray = this.#tray.map((slot) => Object.freeze({
      index: slot.index,
      paletteId: slot.paletteId,
      holeId: slot.holeId,
      reservedTransactionId: slot.reservedTransactionId,
    }));
    const compact = {
      terminal: this.#terminal,
      topActiveLayer,
      plates: plates.map((plate) => [
        plate.id,
        plate.remainingScrewCount,
        plate.lifecycle,
        plate.dynamic,
        plate.localY,
        plate.transform.x,
        plate.transform.y,
        plate.transform.rotationDegrees,
        plate.transform.scaleX,
        plate.transform.scaleY,
      ]),
      holeLifecycles: holes.map((hole) => hole.lifecycle),
      coverage: holes.map((hole) => hole.blockingPlateIds),
      boxes: boxes.map((box) => [
        box.paletteId, box.committed, box.reserved, box.lifecycle,
      ]),
      tray: tray.map((slot) => [
        slot.paletteId, slot.holeId, slot.reservedTransactionId,
      ]),
      replacementQueue: this.#replacementQueue,
      completedTargetBoxCount: this.#completedTargetBoxCount,
      matchedByColor: CONFIGURED_PALETTE_IDS.map(
        (paletteId) => this.#matchedByColor.get(paletteId) ?? 0,
      ),
      pendingTransactionIds: Array.from(this.#transactions.values())
        .filter((transaction) => transaction.status === 'pending')
        .map((transaction) => transaction.id),
      pendingReplacementIds: Array.from(this.#replacementTransactions.values())
        .filter((transaction) => transaction.status === 'pending')
        .map((transaction) => transaction.id),
      pendingDrainIds: Array.from(this.#drainTransactions.values())
        .filter((transaction) => transaction.status === 'pending')
        .map((transaction) => transaction.id),
      lifecycleFault: this.#lifecycleFault ?? null,
    };
    const pendingTransfers = this.#pendingTransactionCount();
    const pendingReplacements = this.#pendingReplacementCount();
    const pendingDrains = this.#pendingDrainCount();
    const pendingPlates = this.#pendingPlateSettlementCount();
    const pending = pendingTransfers + pendingReplacements + pendingDrains;
    return Object.freeze({
      terminal: this.#terminal,
      topActiveLayer,
      visiblePlateIds: Object.freeze(visiblePlateIds),
      tappablePlateIds: Object.freeze(tappablePlateIds),
      dynamicPlateIds: Object.freeze(dynamicPlateIds),
      plates: Object.freeze(plates),
      holes: Object.freeze(holes),
      boxes: Object.freeze(boxes),
      tray: Object.freeze(tray),
      remainingTargetColorQueue: Object.freeze([...this.#replacementQueue]),
      completedTargetBoxCount: this.#completedTargetBoxCount,
      matchedScrewCount: this.#matchedCount(),
      remainingBoardScrewCount: holes.filter(
        (hole) => hole.lifecycle !== 'removed',
      ).length,
      outstandingReservationCount: pending,
      activeTransferCount: pendingTransfers,
      activeReplacementCount: pendingReplacements,
      activeDrainCount: pendingDrains,
      activePlateSettlementCount: pendingPlates,
      pendingTerminalTransactionCount: pending + pendingPlates,
      checksum: sha256Utf8(JSON.stringify(compact)),
    });
  }

  checksum(): string {
    return this.snapshot().checksum;
  }

  #rollbackReservation(transaction: MutableTransaction): void {
    if (transaction.destination.kind === 'target-box') {
      const box = this.#boxes[transaction.destination.index];
      box.reserved = Math.max(0, box.reserved - 1);
    } else {
      const slot = this.#tray[transaction.destination.index];
      if (slot.reservedTransactionId === transaction.id) {
        slot.reservedTransactionId = null;
      }
    }
  }

  #scheduleReplacementIfFull(box: MutableBox): void {
    if (box.committed !== 3 || box.reserved !== 0
      || box.lifecycle !== 'active') return;
    const completedPaletteId = box.paletteId;
    if (!completedPaletteId) return;
    const transactionId = `replacement-${this.#lifecycleSequence}`;
    this.#lifecycleSequence += 1;
    const replacementPaletteId = this.#replacementQueue.shift() ?? null;
    box.lifecycle = 'replacing';
    this.#replacementTransactions.set(transactionId, {
      id: transactionId,
      boxIndex: box.index,
      completedPaletteId,
      replacementPaletteId,
      status: 'pending',
    });
  }

  #scheduleAvailableDrains(): void {
    for (const box of this.#boxes) {
      if (box.lifecycle !== 'active' || box.paletteId === null) continue;
      while (box.committed + box.reserved < 3) {
        const slot = this.#tray.find(
          (candidate) => candidate.paletteId === box.paletteId
            && candidate.reservedTransactionId === null,
        );
        if (!slot || slot.paletteId === null || slot.holeId === null) break;
        const transactionId = `drain-${this.#lifecycleSequence}`;
        this.#lifecycleSequence += 1;
        const boxSlotIndex = box.committed + box.reserved;
        box.reserved += 1;
        slot.reservedTransactionId = transactionId;
        this.#drainTransactions.set(transactionId, {
          id: transactionId,
          boxIndex: box.index,
          boxSlotIndex,
          trayIndex: slot.index,
          holeId: slot.holeId,
          paletteId: slot.paletteId,
          status: 'pending',
        });
      }
    }
  }

  #settleLifecycleForHeadless(): void {
    const maximum = this.#seed.board.holes.length * 3 + this.#seed.board.plates.length;
    let steps = 0;
    while (this.pendingLifecycleActions().length > 0) {
      if (steps >= maximum) {
        this.#lifecycleFault = 'Headless lifecycle settlement exceeded its deterministic bound.';
        return;
      }
      const action = this.pendingLifecycleActions()[0];
      if (action.kind === 'replacement') {
        this.settleReplacement(action.transactionId, true);
      } else {
        this.settleDrain(action.transactionId, true);
      }
      steps += 1;
    }
    for (const plate of this.#plates.values()) {
      if (plate.lifecycle !== 'released' && plate.lifecycle !== 'falling') continue;
      this.updatePlateMotion(plate.id, -901, true);
      this.settlePlateMaintenance(plate.id, -901);
    }
    this.#evaluateTerminal();
  }

  #recomputeAllCoverage(): void {
    for (const contacts of this.#coverageByHole.values()) contacts.clear();
    const plateDefinitionById = new Map(
      this.#seed.board.plates.map((plate) => [plate.id, plate]),
    );
    for (const hole of this.#holes.values()) {
      const owner = this.#plates.get(hole.definition.plateId);
      if (!owner) continue;
      const contacts = this.#coverageByHole.get(hole.definition.id) ?? new Set<string>();
      this.#coverageByHole.set(hole.definition.id, contacts);
      for (const blocker of this.#plates.values()) {
        if (blocker.layerIndex <= hole.definition.layerIndex
          || blocker.lifecycle === 'removed') continue;
        const blockerDefinition = plateDefinitionById.get(blocker.id);
        const archetype = blockerDefinition
          ? getPlateArchetype(blockerDefinition.archetypeId)
          : undefined;
        if (archetype && holeContactsPlateCoverage(
          hole.definition.localCenter,
          owner.transform,
          archetype,
          blocker.transform,
        )) contacts.add(blocker.id);
      }
    }
  }

  #refreshDynamicBands(): void {
    const top = this.#topActiveLayer();
    for (const plate of this.#plates.values()) {
      if (plate.lifecycle === 'removed') {
        plate.dynamic = false;
      } else if (plate.lifecycle === 'released' || plate.lifecycle === 'falling') {
        plate.dynamic = true;
      } else {
        plate.dynamic = top !== null && plate.layerIndex >= top - 1;
      }
    }
  }

  #evaluateTerminal(): void {
    if (this.#terminal !== 'running' || this.#lifecycleFault
      || this.#pendingTransactionCount() > 0
      || this.#pendingReplacementCount() > 0
      || this.#pendingDrainCount() > 0
      || this.#pendingPlateSettlementCount() > 0) return;
    const remainingBoardScrewCount = Array.from(this.#holes.values()).filter(
      (hole) => hole.lifecycle !== 'removed',
    ).length;
    const trayCount = occupiedTrayCount(this.#tray);
    if (remainingBoardScrewCount === 0 && trayCount === 0
      && this.#matchedCount() === this.#seed.board.holes.length) {
      this.#terminal = 'passed';
      return;
    }
    if (trayCount === this.#tray.length && remainingBoardScrewCount > 0) {
      this.#terminal = 'failed';
    }
  }

  #incrementMatched(paletteId: PaletteId): void {
    this.#matchedByColor.set(
      paletteId,
      (this.#matchedByColor.get(paletteId) ?? 0) + 1,
    );
  }

  #matchedCount(): number {
    let total = 0;
    for (const value of this.#matchedByColor.values()) total += value;
    return total;
  }

  #pendingTransactionCount(): number {
    let count = 0;
    for (const transaction of this.#transactions.values()) {
      if (transaction.status === 'pending') count += 1;
    }
    return count;
  }

  #pendingReplacementCount(): number {
    return Array.from(this.#replacementTransactions.values()).filter(
      (transaction) => transaction.status === 'pending',
    ).length;
  }

  #pendingDrainCount(): number {
    return Array.from(this.#drainTransactions.values()).filter(
      (transaction) => transaction.status === 'pending',
    ).length;
  }

  #pendingPlateSettlementCount(): number {
    return Array.from(this.#plates.values()).filter(
      (plate) => plate.lifecycle === 'released' || plate.lifecycle === 'falling',
    ).length;
  }

  #firstFreeTraySlot(): number | null {
    const slot = this.#tray.find(
      (candidate) => candidate.paletteId === null
        && candidate.reservedTransactionId === null,
    );
    return slot?.index ?? null;
  }

  #topActiveLayer(): number | null {
    let top: number | null = null;
    for (const plate of this.#plates.values()) {
      if (isPlateActive(plate)) {
        top = top === null ? plate.layerIndex : Math.max(top, plate.layerIndex);
      }
    }
    return top;
  }

  #isTappableLayer(layerIndex: number): boolean {
    const top = this.#topActiveLayer();
    return top !== null && layerIndex >= top - 1;
  }
}

function assertSeed(seed: Readonly<DomainSeed>): void {
  if (seed.targetColorQueue.length * 3 !== seed.board.holes.length
    || seed.targetColorQueue.length < 3
    || seed.colorInventory.length !== CONFIGURED_PALETTE_IDS.length
    || seed.colorInventory.reduce((sum, row) => sum + row.totalScrewCount, 0)
      !== seed.board.holes.length) {
    throw new Error('Domain seed accounting must match one whole configured board.');
  }
  const holeIds = new Set(seed.board.holes.map((hole) => hole.id));
  if (holeIds.size !== seed.board.holes.length
    || seed.board.plates.some((plate) =>
      plate.holeIds.some((holeId) => !holeIds.has(holeId)))) {
    throw new Error('Domain seed plate/hole identities must be complete and unique.');
  }
}

function rejected(holeId: string, reason: TapRejectionReason): RejectedTransfer {
  return Object.freeze({ kind: 'rejected', holeId, reason });
}

function occupiedTrayCount(tray: readonly MutableTraySlot[]): number {
  return tray.filter((slot) => slot.paletteId !== null).length;
}

function isPlateActive(plate: Readonly<MutablePlate>): boolean {
  return plate.lifecycle !== 'removed';
}

function lifecycleSettlement(
  kind: LifecycleSettlement['kind'],
  transactionId: string,
  terminal: DomainTerminal,
): Readonly<LifecycleSettlement> {
  return Object.freeze({ kind, transactionId, terminal });
}

function isFiniteTransform(value: Readonly<Transform2>): boolean {
  return [
    value.x,
    value.y,
    value.rotationDegrees,
    value.scaleX,
    value.scaleY,
  ].every(Number.isFinite) && value.scaleX !== 0 && value.scaleY !== 0;
}

function runtimeError(invariant: string, message: string) {
  return Object.freeze({ code: 'runtime-error' as const, invariant, message });
}

function failure<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

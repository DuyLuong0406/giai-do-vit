import type { Result } from '../../../game-kit/src/core/result.ts';
import type {
  BaseDriverDecision,
  BaseDriverError,
  BaseRunDriver,
  BaseRunSession,
} from '../GameBaseLayer.ts';
import type { PreparedRuntimeLevel } from '../config/runtime-config.ts';
import type {
  BeginTapResult,
  DomainBoxState,
  DomainPlateState,
  DomainSnapshot,
  HoleLifecycle,
  PendingLifecycleAction,
  PlateLifecycle,
  TapRejectionReason,
} from '../domain/ScrewPuzzleDomain.ts';
import type { Transform2 } from '../domain/geometry.ts';

export type BaseAudioCueId =
  | 'audio.background'
  | 'audio.booster-collect'
  | 'audio.fly-back'
  | 'audio.treasure-click'
  | 'audio.ban'
  | 'audio.win'
  | 'audio.lose';

export type PresentationSyncReason =
  | 'transfer-committed'
  | 'transfer-rolled-back'
  | 'replacement-settled'
  | 'drain-settled'
  | 'coverage-contact'
  | 'plate-state'
  | 'maintenance';

export interface SourceMotionTiming {
  readonly maintenancePollSeconds: number;
  readonly transfer: Readonly<{
    readonly liftRotateSeconds: 0.4;
    readonly liftScale: 1.5;
    readonly spinDegrees: 360;
    readonly translationDesignUnitsPerSecond: 2400;
    readonly settleSeconds: 0.2;
  }>;
  readonly coveredRejection: Readonly<{
    readonly xOffsets: readonly [-3, 0, 3, 0];
    readonly segmentSeconds: 0.05;
    readonly repeatCount: 3;
  }>;
  readonly fullBox: Readonly<{
    readonly shakeOffsets: readonly [4, -8, 4];
    readonly shakeSegmentSeconds: readonly [0.05, 0.1, 0.05];
    readonly shakeRepeatCount: 3;
    readonly departureTargetY: 500;
    readonly departureSeconds: 0.3;
    readonly replacementDelaySeconds: 0.1;
    readonly replacementStartY: 500;
    readonly replacementEndY: 0;
    readonly replacementEnterSeconds: 0.1;
    readonly replacementActivationSeconds: 0.1;
  }>;
}

export const SOURCE_MOTION_TIMING: Readonly<SourceMotionTiming> = deepFreeze({
  // The domain maintenance cadence remains the source-approved one second;
  // the scene physics adapter integrates the full interval and the
  // presentation tween renders the motion continuously between callbacks.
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

export interface ScrewSupportPinPolicyInput {
  readonly holeLifecycle: HoleLifecycle;
  readonly ownerLifecycle: PlateLifecycle;
  readonly ownerDynamic: boolean;
}

/** Pure policy shared by the Cocos physics adapter and deterministic tests. */
export function isScrewSupportPinEnabled(
  input: Readonly<ScrewSupportPinPolicyInput>,
): boolean {
  return input.holeLifecycle === 'present'
    && input.ownerLifecycle !== 'removed'
    && input.ownerDynamic;
}

/**
 * Replacement animation exclusively owns both half frames, active state and
 * transform until its two-phase domain transaction settles.
 */
export function shouldSynchronizeTargetBoxVisual(
  box: Readonly<Pick<DomainBoxState, 'lifecycle'>>,
): boolean {
  return box.lifecycle !== 'replacing';
}

export interface TargetBoxOccupantDestination<TDestination> {
  readonly holeId: string;
  readonly destination: TDestination;
}

/**
 * Retires only the exact captured destination ownership. A later destination
 * for the same hole is never deleted by a stale replacement branch.
 */
export function retireTargetBoxOccupantDestinations<
  TDestination,
  TOccupant extends Readonly<TargetBoxOccupantDestination<TDestination>>,
>(
  destinations: Map<string, TDestination>,
  occupants: readonly TOccupant[],
): readonly TOccupant[] {
  const retired = occupants.filter((occupant) =>
    destinations.get(occupant.holeId) === occupant.destination);
  for (const occupant of retired) destinations.delete(occupant.holeId);
  return Object.freeze(Array.from(retired));
}

/** Restores the exact captured ownership when replacement animation rolls back. */
export function restoreTargetBoxOccupantDestinations<TDestination>(
  destinations: Map<string, TDestination>,
  occupants: readonly Readonly<TargetBoxOccupantDestination<TDestination>>[],
): void {
  for (const occupant of occupants) {
    destinations.set(occupant.holeId, occupant.destination);
  }
}

/** Pure projection policy: every plate remains visible until it is removed. */
export function isPlatePresentationVisible(
  plate: Readonly<Pick<DomainPlateState, 'lifecycle'>>,
): boolean {
  return plate.lifecycle !== 'removed';
}

export interface CocosPresentationParityDiagnostics {
  readonly plates: readonly Readonly<{
    readonly plateId: string;
    readonly lifecycle: string;
    readonly visibleBySnapshot: boolean;
    readonly active: boolean;
    readonly activeInHierarchy: boolean;
  }>[];
  readonly targetBoxes: readonly Readonly<{
    readonly boxIndex: number;
    readonly lifecycle: string;
    readonly domainPaletteId: DomainBoxState['paletteId'];
    readonly active: boolean;
    readonly activeInHierarchy: boolean;
    readonly local: Readonly<{
      readonly x: number;
      readonly y: number;
      readonly rotationDegrees: number;
      readonly scaleX: number;
      readonly scaleY: number;
    }>;
    readonly halves: readonly Readonly<{
      readonly name: string;
      readonly active: boolean;
      readonly activeInHierarchy: boolean;
      readonly frameId: string | null;
      readonly framePaletteId: DomainBoxState['paletteId'];
    }>[];
  }>[];
}

/**
 * Detaches and freezes objective scene checkpoints before exposing them through
 * the production Lab bridge. It reads projection facts only and owns no rule.
 */
export function createCocosPresentationParityDiagnostics(
  input: Readonly<CocosPresentationParityDiagnostics>,
): Readonly<CocosPresentationParityDiagnostics> {
  return deepFreeze({
    plates: input.plates.map((plate) => ({ ...plate })),
    targetBoxes: input.targetBoxes.map((box) => ({
      ...box,
      local: { ...box.local },
      halves: box.halves.map((half) => ({ ...half })),
    })),
  });
}

export interface CocosRenderOrderDiagnostics {
  /** Runtime-root children in concrete sibling/draw order. */
  readonly orderedChildren: readonly string[];
  readonly indices: Readonly<{
    readonly backgrounds: readonly number[];
    readonly temporaryTrayBackdropRoot: number;
    readonly boardRoot: number;
    readonly hudRoot: number;
    readonly activeOverlay: number | null;
  }>;
  /** True only when every background/backdrop/board/HUD/overlay fact agrees. */
  readonly invariant: boolean;
  readonly temporaryTray: Readonly<{
    readonly name: string;
    readonly parent: string | null;
    readonly siblingIndex: number;
  }> | null;
  readonly traySlots: readonly Readonly<{
    readonly slotIndex: number;
    readonly name: string;
    readonly parent: string | null;
    readonly siblingIndex: number;
  }>[];
  readonly targetBoxes: readonly Readonly<{
    readonly boxIndex: number;
    readonly name: string;
    readonly parent: string | null;
    readonly siblingIndex: number;
  }>[];
}

/**
 * Detaches and freezes the objective runtime draw-order checkpoint used by the
 * production Lab bridge. It is diagnostic-only and cannot change gameplay.
 */
export function createCocosRenderOrderDiagnostics(
  input: Readonly<CocosRenderOrderDiagnostics>,
): Readonly<CocosRenderOrderDiagnostics> {
  return deepFreeze({
    orderedChildren: [...input.orderedChildren],
    indices: {
      ...input.indices,
      backgrounds: [...input.indices.backgrounds],
    },
    invariant: input.invariant,
    temporaryTray: input.temporaryTray ? { ...input.temporaryTray } : null,
    traySlots: input.traySlots.map((slot) => ({ ...slot })),
    targetBoxes: input.targetBoxes.map((box) => ({ ...box })),
  });
}

/** Pure shortcut policy shared by the production component and Node tests. */
export function isRuntimeDiagnosticsShortcut(
  keyCode: number,
  diagnosticsKeyCode: number,
): boolean {
  return Number.isFinite(keyCode)
    && Number.isFinite(diagnosticsKeyCode)
    && keyCode === diagnosticsKeyCode;
}

export interface VerticalProgressReveal {
  readonly ratio: number;
  readonly height: number;
  /** The mask's bottom edge remains fixed for every progress value. */
  readonly bottomOffset: 0;
}

/** Returns bottom-anchored reveal geometry without depending on Cocos UI. */
export function verticalProgressReveal(
  ratio: number,
  fullHeight = 96,
): Readonly<VerticalProgressReveal> {
  const normalized = Number.isFinite(ratio) ? Math.max(0, Math.min(1, ratio)) : 0;
  const height = Number.isFinite(fullHeight) && fullHeight > 0 ? fullHeight : 0;
  return Object.freeze({
    ratio: normalized,
    height: height * normalized,
    bottomOffset: 0,
  });
}

export interface CocosInputHandlers {
  readonly onTap: (holeId: string) => Promise<void>;
  readonly onCancel: () => void;
}

/** A Cocos implementation binds explicit serialized nodes; it never finds them by name. */
export interface CocosInputPort {
  bind(handlers: Readonly<CocosInputHandlers>): () => void;
  setEnabled(enabled: boolean): void;
}

export interface CocosSchedulingPort {
  repeat(
    intervalSeconds: number,
    callback: () => Promise<void>,
  ): () => void;
}

export type CocosPhysicsEvent =
  | Readonly<{
    readonly kind: 'coverage-contact';
    readonly holeId: string;
    readonly plateId: string;
    /** Stable engine-contact identity for balanced enter/exit reference counting. */
    readonly contactId: string;
    readonly contact: boolean;
  }>
  | Readonly<{
    readonly kind: 'plate-state';
    readonly plateId: string;
    readonly transform: Readonly<Transform2>;
    readonly dynamic: boolean;
  }>;

export interface CocosPlateMotionSample {
  readonly plateId: string;
  readonly transform: Readonly<Transform2>;
  readonly dynamic: boolean;
}

export interface CocosPhysicsPort {
  bind(listener: (event: CocosPhysicsEvent) => Promise<void>): () => void;
  /** Optional level geometry hook used by the Cocos physics adapter. */
  configureLevel?(level: Readonly<PreparedRuntimeLevel>): void;
  synchronize(snapshot: Readonly<DomainSnapshot>): Promise<void>;
  samplePlateMotions(): readonly Readonly<CocosPlateMotionSample>[];
}

export interface TransferAnimationRequest {
  readonly transfer: Readonly<Extract<BeginTapResult, { readonly kind: 'accepted' }>>;
  readonly snapshot: Readonly<DomainSnapshot>;
  readonly timing: Readonly<SourceMotionTiming['transfer']>;
}

export interface RejectionAnimationRequest {
  readonly holeId: string;
  readonly reason: TapRejectionReason;
  readonly blockingPlateIds: readonly string[];
  readonly timing: Readonly<SourceMotionTiming['coveredRejection']>;
}

export interface ReplacementAnimationRequest {
  readonly action: Readonly<Extract<PendingLifecycleAction, { readonly kind: 'replacement' }>>;
  readonly snapshot: Readonly<DomainSnapshot>;
  readonly timing: Readonly<SourceMotionTiming['fullBox']>;
}

export interface DrainAnimationRequest {
  readonly action: Readonly<Extract<PendingLifecycleAction, { readonly kind: 'drain' }>>;
  readonly snapshot: Readonly<DomainSnapshot>;
  readonly timing: Readonly<SourceMotionTiming['transfer']>;
}

export interface CocosPresentationPort {
  /** Keep the mounted board behind the terminal overlay until its action is tapped. */
  readonly retainTerminalPresentation?: boolean;
  mount(
    level: Readonly<PreparedRuntimeLevel>,
    snapshot: Readonly<DomainSnapshot>,
  ): Promise<void>;
  synchronize(
    snapshot: Readonly<DomainSnapshot>,
    reason: PresentationSyncReason,
  ): Promise<void>;
  animateTransferLift(request: Readonly<TransferAnimationRequest>): Promise<boolean>;
  animateTransferFlight(request: Readonly<TransferAnimationRequest>): Promise<boolean>;
  animateRejection(request: Readonly<RejectionAnimationRequest>): Promise<void>;
  animateReplacementShake(request: Readonly<ReplacementAnimationRequest>): Promise<boolean>;
  animateReplacementTransition(request: Readonly<ReplacementAnimationRequest>): Promise<boolean>;
  animateDrainLift(request: Readonly<DrainAnimationRequest>): Promise<boolean>;
  animateDrainFlight(request: Readonly<DrainAnimationRequest>): Promise<boolean>;
  /** Presentation-only terminal result overlay. Gameplay output remains factual. */
  showResult(outcome: 'passed' | 'failed', rewardKind?: CocosResultRewardKind): void;
  /**
   * Optional presentation-owned confirmation before a close/cancel request.
   * Test/fallback ports may omit it and receive the historical immediate
   * cancellation behaviour.
   */
  requestExitConfirmation?(onConfirm: () => void): void;
  unmount(): Promise<void>;
}

/** Presentation-only reward copy; it never changes Base output or grants. */
export type CocosResultRewardKind = 'first-clear' | 'replay' | 'none';

export interface CocosAudioPort {
  startBackground(cueId: 'audio.background'): Promise<void>;
  playCue(cueId: Exclude<BaseAudioCueId, 'audio.background'>): Promise<void>;
  stopAll(): Promise<void>;
}

export interface CocosBaseRunPorts {
  readonly input: CocosInputPort;
  readonly scheduling: CocosSchedulingPort;
  readonly physics: CocosPhysicsPort;
  readonly presentation: CocosPresentationPort;
  readonly audio: CocosAudioPort;
}

interface ActiveRun {
  readonly session: Readonly<BaseRunSession>;
  readonly resolve: (
    result: Result<BaseDriverDecision, BaseDriverError>,
  ) => void;
  readonly pending: Set<Promise<void>>;
  readonly disposers: Array<() => void>;
  readonly coverageContacts: Map<string, CoverageContactState>;
  /** Per-hole reservation guard; different holes remain fully concurrent. */
  readonly inFlightHoles: Set<string>;
  /** Exact-once lifecycle claim by domain transaction. */
  readonly lifecyclePipelines: Map<string, Promise<void>>;
  /** Replacement animation is single-flight per box, not run-wide. */
  readonly replacementTransactionsByBox: Map<number, string>;
  /** Animations overlap; authoritative domain settlement alone is ordered. */
  lifecycleSettlementTail: Promise<void>;
  lifecycleSettlementFailure: unknown | null;
  /** Prevent an older async projection from overwriting a newer snapshot. */
  projectionTail: Promise<void>;
  cleanupPromise: Promise<void> | null;
  finished: boolean;
}

interface CoverageContactState {
  readonly holeId: string;
  readonly plateId: string;
  readonly contactIds: Set<string>;
}

/**
 * Production orchestration around the typed Base session. This file has no
 * `cc` import; engine-only implementations are injected behind the five ports.
 */
export class CocosBaseRunDriver implements BaseRunDriver {
  #active: ActiveRun | null = null;

  constructor(
    private readonly ports: Readonly<CocosBaseRunPorts>,
    private readonly timing: Readonly<SourceMotionTiming> = SOURCE_MOTION_TIMING,
  ) {}

  async execute(
    session: Readonly<BaseRunSession>,
  ): Promise<Result<BaseDriverDecision, BaseDriverError>> {
    if (this.#active) {
      return failure(driverError(
        'base-adapter-single-run',
        'Cocos Base adapter already owns an active run.',
      ));
    }
    let resolve!: ActiveRun['resolve'];
    const completion = new Promise<Result<BaseDriverDecision, BaseDriverError>>(
      (callback) => { resolve = callback; },
    );
    const active: ActiveRun = {
      session,
      resolve,
      pending: new Set(),
      disposers: [],
      coverageContacts: new Map(),
      inFlightHoles: new Set(),
      lifecyclePipelines: new Map(),
      replacementTransactionsByBox: new Map(),
      lifecycleSettlementTail: Promise.resolve(),
      lifecycleSettlementFailure: null,
      projectionTail: Promise.resolve(),
      cleanupPromise: null,
      finished: false,
    };
    this.#active = active;
    try {
      const initial = session.snapshot();
      await this.ports.presentation.mount(session.level, initial);
      if (active.finished) return completion;
      this.ports.physics.configureLevel?.(session.level);
      await this.ports.physics.synchronize(initial);
      if (active.finished) return completion;
      await this.ports.audio.startBackground('audio.background');
      if (active.finished) return completion;
      active.disposers.push(this.ports.input.bind({
        onTap: (holeId) => this.#runGuarded(active, () => this.#handleTap(active, holeId)),
        onCancel: () => {
          const confirm = () => this.#finish(active, { kind: 'cancelled' });
          if (this.ports.presentation.requestExitConfirmation) {
            this.ports.presentation.requestExitConfirmation(confirm);
          } else confirm();
        },
      }));
      active.disposers.push(this.ports.physics.bind(
        (event) => this.#runGuarded(active, () => this.#handlePhysics(active, event)),
      ));
      active.disposers.push(this.ports.scheduling.repeat(
        this.timing.maintenancePollSeconds,
        () => this.#runGuarded(active, () => this.#runMaintenance(active)),
      ));
      this.ports.input.setEnabled(true);
      this.#finishIfTerminal(active);
    } catch (cause) {
      this.#fail(active, 'base-adapter-initialize', cause);
    }
    return completion;
  }

  /**
   * Requests cancellation through the same typed decision boundary used by
   * the serialized cancel control. Lab Stop/Restart never mutates the domain
   * or fabricates an output.
   */
  requestCancel(): boolean {
    const active = this.#active;
    if (!active || active.finished) return false;
    this.#finish(active, { kind: 'cancelled' });
    return true;
  }

  cleanup(session: Readonly<BaseRunSession>): Promise<void> {
    const active = this.#active;
    if (!active || active.session !== session) return Promise.resolve();
    active.cleanupPromise ??= this.#teardown(active);
    return active.cleanupPromise;
  }

  async #teardown(active: ActiveRun): Promise<void> {
    active.finished = true;
    active.coverageContacts.clear();
    let firstFailure: unknown;
    try {
      this.ports.input.setEnabled(false);
    } catch (cause) {
      firstFailure = cause;
    }
    for (const dispose of [...active.disposers].reverse()) {
      try {
        dispose();
      } catch (cause) {
        firstFailure ??= cause;
      }
    }
    active.disposers.length = 0;
    await Promise.all(Array.from(active.pending).map((pending) =>
      pending.then(() => undefined, () => undefined)));
    const terminal = active.session.snapshot().terminal;
    const retainTerminal = (terminal === 'passed' || terminal === 'failed')
      && this.ports.presentation.retainTerminalPresentation === true;
    if (!retainTerminal) {
      try {
        await this.ports.presentation.unmount();
      } catch (cause) {
        firstFailure ??= cause;
      }
    }
    try {
      await this.ports.audio.stopAll();
    } catch (cause) {
      firstFailure ??= cause;
    }
    if (this.#active === active) this.#active = null;
    if (firstFailure !== undefined) throw firstFailure;
  }

  async #handleTap(active: ActiveRun, holeId: string): Promise<void> {
    // A rapid same-hole burst can deliver multiple TOUCH_END callbacks in a
    // single frame.  Domain reservation is authoritative, but suppressing a
    // second presentation operation prevents a rejection tween from fighting
    // the accepted hole's lift/flight.  This guard is intentionally per-hole;
    // taps on different holes continue concurrently.
    if (active.inFlightHoles.has(holeId)) return;
    active.inFlightHoles.add(holeId);
    try {
      await this.#performTap(active, holeId);
    } finally {
      active.inFlightHoles.delete(holeId);
    }
  }

  async #performTap(active: ActiveRun, holeId: string): Promise<void> {
    if (active.finished) return;
    // Box2D advances every render frame while the domain maintenance cadence
    // is intentionally slower. Pull the live transforms into the domain before
    // reserving so coverage is correct in this exact input cycle.
    this.#samplePlateMotions(active, false);
    const transfer = active.session.beginTap(holeId);
    if (transfer.kind === 'rejected') {
      if (transfer.reason === 'covered-by-higher-layer') {
        await this.ports.audio.playCue('audio.ban');
        if (active.finished) return;
      }
      await this.ports.presentation.animateRejection({
        holeId: transfer.holeId,
        reason: transfer.reason,
        blockingPlateIds: transfer.blockingPlateIds ?? Object.freeze([]),
        timing: this.timing.coveredRejection,
      });
      return;
    }

    // Capture the accepted transaction after beginTap so presentation sees the
    // authoritative reservation and can choose the exact destination slot.
    const snapshot = active.session.snapshot();
    // Synchronize the accepted reservation before the visual lift. Plate-owned
    // fixtures follow the plate's authored dynamic band as one compound body.
    await this.#projectSnapshot(active, snapshot);

    await this.ports.audio.playCue('audio.treasure-click');
    if (active.finished) return;
    const request: Readonly<TransferAnimationRequest> = {
      transfer,
      snapshot,
      timing: this.timing.transfer,
    };
    const lifted = await this.ports.presentation.animateTransferLift(request);
    if (active.finished) return;
    let succeeded = false;
    if (lifted) {
      await this.ports.audio.playCue('audio.fly-back');
      if (active.finished) return;
      succeeded = await this.ports.presentation.animateTransferFlight(request);
    }
    if (active.finished) return;
    const settlement = active.session.settleTransfer(transfer.transactionId, succeeded);
    await this.#synchronize(
      active,
      settlement.kind === 'committed' ? 'transfer-committed' : 'transfer-rolled-back',
    );
    if (settlement.kind === 'committed') await this.#pumpLifecycle(active);
    this.#finishIfTerminal(active);
  }

  async #pumpLifecycle(active: ActiveRun): Promise<void> {
    while (!active.finished) {
      const actions = active.session.pendingLifecycleActions();
      if (actions.length === 0) return;
      await Promise.all(actions.map((action) => this.#ensureLifecyclePipeline(active, action)));
    }
  }

  #ensureLifecyclePipeline(
    active: ActiveRun,
    action: Readonly<PendingLifecycleAction>,
  ): Promise<void> {
    const claimed = active.lifecyclePipelines.get(action.transactionId);
    if (claimed) return claimed;
    if (action.kind === 'replacement') {
      const boxTransaction = active.replacementTransactionsByBox.get(action.boxIndex);
      if (boxTransaction && boxTransaction !== action.transactionId) {
        throw new AdapterFault(
          'base-adapter-replacement-single-flight',
          `Box ${action.boxIndex} already owns replacement ${boxTransaction}.`,
        );
      }
      active.replacementTransactionsByBox.set(action.boxIndex, action.transactionId);
    }
    const animation = this.#animateLifecycleAction(active, action).then(
      (succeeded) => Object.freeze({ ok: true as const, succeeded }),
      (cause) => Object.freeze({ ok: false as const, cause }),
    );
    const previousSettlement = active.lifecycleSettlementTail;
    const pipeline = (async () => {
      try {
        const outcome = await animation;
        await previousSettlement;
        if (active.finished || active.lifecycleSettlementFailure !== null) return;
        if (!outcome.ok) throw outcome.cause;
        await this.#settleLifecycleAction(active, action, outcome.succeeded);
      } catch (cause) {
        active.lifecycleSettlementFailure ??= cause;
        throw cause;
      } finally {
        active.lifecyclePipelines.delete(action.transactionId);
        if (action.kind === 'replacement'
          && active.replacementTransactionsByBox.get(action.boxIndex) === action.transactionId) {
          active.replacementTransactionsByBox.delete(action.boxIndex);
        }
      }
    })();
    active.lifecyclePipelines.set(action.transactionId, pipeline);
    // Track each branch independently as well as through its caller's batch:
    // Promise.all rejects early, but teardown must still await sibling motion.
    active.pending.add(pipeline);
    void pipeline.then(
      () => active.pending.delete(pipeline),
      () => active.pending.delete(pipeline),
    );
    active.lifecycleSettlementTail = pipeline.then(
      () => undefined,
      () => undefined,
    );
    return pipeline;
  }

  async #animateLifecycleAction(
    active: ActiveRun,
    action: Readonly<PendingLifecycleAction>,
  ): Promise<boolean> {
    if (action.kind === 'replacement') {
      const request: Readonly<ReplacementAnimationRequest> = {
        action,
        snapshot: active.session.snapshot(),
        timing: this.timing.fullBox,
      };
      const shaken = await this.ports.presentation.animateReplacementShake(request);
      if (active.finished) return false;
      let succeeded = false;
      if (shaken) {
        await this.ports.audio.playCue('audio.booster-collect');
        if (active.finished) return false;
        succeeded = await this.ports.presentation.animateReplacementTransition(request);
      }
      return succeeded;
    }

    const request: Readonly<DrainAnimationRequest> = {
      action,
      snapshot: active.session.snapshot(),
      timing: this.timing.transfer,
    };
    const lifted = await this.ports.presentation.animateDrainLift(request);
    if (active.finished) return false;
    let succeeded = false;
    if (lifted) {
      await this.ports.audio.playCue('audio.fly-back');
      if (active.finished) return false;
      succeeded = await this.ports.presentation.animateDrainFlight(request);
    }
    return succeeded;
  }

  async #settleLifecycleAction(
    active: ActiveRun,
    action: Readonly<PendingLifecycleAction>,
    succeeded: boolean,
  ): Promise<void> {
    if (action.kind === 'replacement') {
      const settlement = active.session.settleReplacement(action.transactionId, succeeded);
      await this.#synchronize(active, 'replacement-settled');
      if (settlement.kind !== 'settled') {
        throw new AdapterFault(
          'base-adapter-replacement',
          `Replacement ${action.transactionId} did not settle.`,
        );
      }
      return;
    }

    const settlement = active.session.settleDrain(action.transactionId, succeeded);
    await this.#synchronize(active, 'drain-settled');
    if (settlement.kind !== 'settled') {
      throw new AdapterFault(
        'base-adapter-drain',
        `Drain ${action.transactionId} did not settle.`,
      );
    }
  }

  async #handlePhysics(active: ActiveRun, event: CocosPhysicsEvent): Promise<void> {
    if (active.finished) return;
    if (event.kind === 'coverage-contact') {
      const result = this.#applyCoverageContact(active, event);
      if (result.kind === 'updated') await this.#synchronize(active, 'coverage-contact');
      return;
    }
    const transformUpdated = active.session.updatePlateTransform(
      event.plateId,
      event.transform,
    );
    const motionUpdated = active.session.updatePlateMotion(
      event.plateId,
      event.transform.y,
      event.dynamic,
    );
    if (transformUpdated || motionUpdated) await this.#synchronize(active, 'plate-state');
    this.#finishIfTerminal(active);
  }

  #applyCoverageContact(
    active: ActiveRun,
    event: Extract<CocosPhysicsEvent, { readonly kind: 'coverage-contact' }>,
  ): ReturnType<BaseRunSession['updateCoverageContact']> {
    if (event.contactId.length === 0) return ignoredCoverage(event);
    const pairKey = JSON.stringify([event.holeId, event.plateId]);
    if (event.contact) {
      let state = active.coverageContacts.get(pairKey);
      if (!state) {
        state = {
          holeId: event.holeId,
          plateId: event.plateId,
          contactIds: new Set(),
        };
        active.coverageContacts.set(pairKey, state);
      }
      if (state.contactIds.has(event.contactId)) return ignoredCoverage(event);
      const isFirstContact = state.contactIds.size === 0;
      state.contactIds.add(event.contactId);
      if (!isFirstContact) return ignoredCoverage(event);
      return active.session.updateCoverageContact(event.holeId, event.plateId, true);
    }

    const state = active.coverageContacts.get(pairKey);
    if (!state || !state.contactIds.delete(event.contactId)) return ignoredCoverage(event);
    if (state.contactIds.size > 0) return ignoredCoverage(event);
    active.coverageContacts.delete(pairKey);
    return active.session.updateCoverageContact(event.holeId, event.plateId, false);
  }

  async #runMaintenance(active: ActiveRun): Promise<void> {
    if (active.finished) return;
    const changed = this.#samplePlateMotions(active, true);
    if (changed) await this.#synchronize(active, 'maintenance');
    this.#finishIfTerminal(active);
  }

  #samplePlateMotions(active: ActiveRun, settleReleasedPlates: boolean): boolean {
    let changed = false;
    for (const sample of this.ports.physics.samplePlateMotions()) {
      const transformUpdated = active.session.updatePlateTransform(
        sample.plateId,
        sample.transform,
      );
      const motionUpdated = active.session.updatePlateMotion(
        sample.plateId,
        sample.transform.y,
        sample.dynamic,
      );
      const settlement = settleReleasedPlates
        ? active.session.settlePlateMaintenance(sample.plateId, sample.transform.y)
        : 'retained';
      changed ||= transformUpdated || motionUpdated || settlement === 'removed';
    }
    return changed;
  }

  async #synchronize(
    active: ActiveRun,
    reason: PresentationSyncReason,
  ): Promise<void> {
    const snapshot = active.session.snapshot();
    await this.#projectSnapshot(active, snapshot, reason);
  }

  async #projectSnapshot(
    active: ActiveRun,
    snapshot: Readonly<DomainSnapshot>,
    reason?: PresentationSyncReason,
  ): Promise<void> {
    const previous = active.projectionTail;
    const projection = (async () => {
      await previous;
      if (active.finished) return;
      await this.ports.physics.synchronize(snapshot);
      if (active.finished || reason === undefined) return;
      await this.ports.presentation.synchronize(snapshot, reason);
    })();
    active.projectionTail = projection.then(
      () => undefined,
      () => undefined,
    );
    await projection;
  }

  #runGuarded(active: ActiveRun, operation: () => Promise<void>): Promise<void> {
    if (active.finished) return Promise.resolve();
    const pending = (async () => {
      try {
        await operation();
      } catch (cause) {
        const fault = cause instanceof AdapterFault ? cause : undefined;
        this.#fail(active, fault?.invariant ?? 'base-adapter-runtime', cause);
      }
    })();
    active.pending.add(pending);
    void pending.then(
      () => active.pending.delete(pending),
      () => active.pending.delete(pending),
    );
    return pending;
  }

  #finishIfTerminal(active: ActiveRun): void {
    const terminal = active.session.snapshot().terminal;
    if (terminal === 'passed' || terminal === 'failed') {
      this.#finish(active, { kind: 'settled' });
    }
  }

  #finish(active: ActiveRun, decision: BaseDriverDecision): void {
    if (active.finished) return;
    try {
      this.ports.input.setEnabled(false);
    } catch (cause) {
      this.#fail(active, 'base-adapter-input-disable', cause);
      return;
    }
    active.finished = true;
    active.resolve(success(Object.freeze(decision)));
  }

  #fail(active: ActiveRun, invariant: string, cause: unknown): void {
    if (active.finished) return;
    active.finished = true;
    try {
      this.ports.input.setEnabled(false);
    } catch {
      // The original adapter fault remains the stable failure reason.
    }
    active.resolve(failure(driverError(
      invariant,
      cause instanceof Error ? cause.message : String(cause),
      cause,
    )));
  }
}

class AdapterFault extends Error {
  constructor(
    readonly invariant: string,
    message: string,
  ) {
    super(message);
  }
}

function driverError(
  invariant: string,
  message: string,
  cause?: unknown,
): Readonly<BaseDriverError> {
  return Object.freeze({
    code: 'driver-error',
    invariant,
    message,
    ...(cause === undefined ? {} : { cause }),
  });
}

function success<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

function failure<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

function ignoredCoverage(
  event: Extract<CocosPhysicsEvent, { readonly kind: 'coverage-contact' }>,
): ReturnType<BaseRunSession['updateCoverageContact']> {
  return Object.freeze({
    kind: 'ignored',
    holeId: event.holeId,
    plateId: event.plateId,
    contact: event.contact,
  });
}

function deepFreeze<T>(value: T): Readonly<T> {
  if (value !== null && typeof value === 'object') {
    Object.freeze(value);
    const record = value as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      deepFreeze(record[key]);
    }
  }
  return value;
}

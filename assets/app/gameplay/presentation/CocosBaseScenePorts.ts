import {
  AudioClip,
  AudioSource,
  Color,
  Component,
  Graphics,
  HingeJoint2D,
  HorizontalTextAlignment,
  Label,
  LabelOutline,
  Mask,
  Node,
  PhysicsSystem2D,
  RigidBody2D,
  BoxCollider2D,
  CircleCollider2D,
  ERigidBody2DType,
  Vec2,
  Size,
  Sprite,
  SpriteFrame,
  Tween,
  UITransform,
  Vec3,
  VerticalTextAlignment,
  view,
  tween,
} from 'cc';
import type { PaletteId } from '../contracts/level-catalog.ts';
import type { PreparedRuntimeLevel } from '../config/runtime-config.ts';
import type { DomainSnapshot } from '../domain/ScrewPuzzleDomain.ts';
import type {
  BaseAudioCueId,
  CocosAudioPort,
  CocosBaseRunPorts,
  CocosInputHandlers,
  CocosInputPort,
  CocosPhysicsEvent,
  CocosPhysicsPort,
  CocosPlateMotionSample,
  CocosPresentationPort,
  CocosResultRewardKind,
  CocosSchedulingPort,
  CocosPresentationParityDiagnostics,
  CocosRenderOrderDiagnostics,
  DrainAnimationRequest,
  PresentationSyncReason,
  RejectionAnimationRequest,
  ReplacementAnimationRequest,
  TransferAnimationRequest,
} from './CocosBaseRunDriver.ts';
import {
  createCocosPresentationParityDiagnostics,
  createCocosRenderOrderDiagnostics,
  isPlatePresentationVisible,
  isScrewSupportPinEnabled,
  restoreTargetBoxOccupantDestinations,
  retireTargetBoxOccupantDestinations,
  shouldSynchronizeTargetBoxVisual,
  verticalProgressReveal,
} from './CocosBaseRunDriver.ts';

export interface CocosBaseSceneRoots {
  readonly runtimeRoot: Node;
  readonly boardRoot: Node;
  readonly hudRoot: Node;
}

export interface CocosBaseSceneArt {
  readonly background: SpriteFrame;
  readonly tray: SpriteFrame;
  readonly hole: SpriteFrame;
  readonly close: SpriteFrame;
  readonly progressFrame: SpriteFrame;
  readonly tutorialHand: SpriteFrame;
  readonly plates: Readonly<Record<
    'Plate_3H_1' | 'Plate_3H_2' | 'Plate_4H_1' | 'Plate_5H_1',
    SpriteFrame
  >>;
  readonly screws: Readonly<Record<PaletteId, SpriteFrame>>;
  readonly targetBoxes: Readonly<Record<PaletteId, SpriteFrame>>;
  readonly resultPanel: SpriteFrame;
  /** Flat sliced panel used by replay-win and fail terminal cards. */
  readonly resultFlatPanel: SpriteFrame;
  /** Native 142x142 pale reward tile shown behind first-clear reward icon. */
  readonly rewardTile: SpriteFrame;
  /** Pale-blue inset backing from the supplied exit confirmation modal. */
  readonly exitInset: SpriteFrame;
  /** Supplied broken-heart terminal art used in the exit confirmation modal. */
  readonly brokenHeart: SpriteFrame | null;
  readonly winBanner: SpriteFrame;
  readonly loseBanner: SpriteFrame;
  readonly resultButton: SpriteFrame;
  /** Yellow source button used by the exit confirmation's resume action. */
  readonly exitContinueButton: SpriteFrame;
  readonly rewardIcon: SpriteFrame;
  readonly winConfetti: SpriteFrame;
  readonly winConfettiWide: SpriteFrame;
  /** Imported source animation frames used for the terminal victory burst. */
  readonly winConfettiFrames: readonly SpriteFrame[];
  /** Imported 333x333 firework sequence shared by the three delayed bursts. */
  readonly winFireworkFrames: readonly SpriteFrame[];
}

export interface CocosBaseSceneAudio {
  readonly background: AudioClip;
  readonly boosterCollect: AudioClip;
  readonly flyBack: AudioClip;
  readonly treasureClick: AudioClip;
  readonly ban: AudioClip;
  readonly win: AudioClip;
  readonly lose: AudioClip;
}

export interface CocosBaseScenePortBundle {
  readonly ports: Readonly<CocosBaseRunPorts>;
  readonly diagnostics: () => Readonly<CocosBaseRuntimeDiagnostics>;
  readonly dispose: () => void;
}

export interface CocosBaseRuntimeDiagnostics {
  readonly renderOrder: CocosRenderOrderDiagnostics;
  readonly physics: Readonly<{
    readonly plates: readonly Readonly<{
      readonly plateId: string;
      readonly lifecycle: string;
      readonly bodyType: 'static' | 'kinematic' | 'dynamic' | 'unknown';
      readonly bodyTypeValue: number;
      readonly bodyEnabled: boolean;
      readonly enabledPinCount: number;
      readonly totalPinCount: number;
      readonly presentScrewCount: number;
    }>[];
    readonly pinTransitions: readonly Readonly<{
      readonly sequence: number;
      readonly checksum: string;
      readonly plates: readonly Readonly<{
        readonly plateId: string;
        readonly bodyType: 'static' | 'kinematic' | 'dynamic' | 'unknown';
        readonly bodyEnabled: boolean;
        readonly enabledPinCount: number;
        readonly totalPinCount: number;
        readonly presentScrewCount: number;
      }>[];
    }>[];
  }>;
  readonly presentation: Readonly<{
    /**
     * Read-only node projection checkpoints. These report both the domain
     * visibility decision and the concrete Cocos node state.
     */
    readonly plates: CocosPresentationParityDiagnostics['plates'];
    /**
     * Both target-box halves are reported independently because replacement
     * owns their frames, active state and transform between generic syncs.
     */
    readonly targetBoxes: CocosPresentationParityDiagnostics['targetBoxes'];
    readonly holes: readonly Readonly<{
      readonly holeId: string;
      readonly lifecycle: string;
      readonly holeParent: string | null;
      readonly holeLocal: Readonly<{ readonly x: number; readonly y: number }>;
      readonly holeWorld: Readonly<{ readonly x: number; readonly y: number }>;
      readonly screwParent: string | null;
      readonly screwLocal: Readonly<{ readonly x: number; readonly y: number }>;
      readonly screwWorld: Readonly<{ readonly x: number; readonly y: number }>;
      readonly screwActive: boolean;
    }>[];
    readonly progress: Readonly<{
      readonly height: number;
      readonly bottomWorldY: number;
      readonly sharedSpriteFrame: boolean;
    }> | null;
    readonly view: Readonly<{
      readonly visibleWidth: number;
      readonly visibleHeight: number;
      readonly designWidth: number;
      readonly designHeight: number;
      readonly scaleX: number;
      readonly scaleY: number;
      readonly viewportX: number;
      readonly viewportY: number;
      readonly viewportWidth: number;
      readonly viewportHeight: number;
    }>;
  }>;
}

export type BaseResultOutcome = 'passed' | 'failed';

export interface CocosBaseScenePortOptions {
  /** Invoked only after the player taps the terminal result action. */
  readonly onResultDismissed?: (outcome: BaseResultOutcome) => void;
}

// Geometry is copied from the supplied GameScrewView projection: each target
// box uses the source 84x240 art at a 2x horizontal projection, with 168-unit
// centres and the first row centred around screen y=260 on a 720x1280 canvas.
const BOX_X = Object.freeze([-178, 0, 178] as const);
// Fixed-width portrait projection. Positions derive from visible design height
// so source margins hold at narrow and tall portrait browser viewports.
const BOX_SLOT_OFFSETS = Object.freeze([
  Object.freeze({ x: -40, y: -26 }),
  Object.freeze({ x: 40, y: -26 }),
  Object.freeze({ x: 0, y: 26 }),
]);
const TRAY_X = Object.freeze([-128, -64, 0, 64, 128] as const);
// Packed reference GameScrewView.gameContent transform.
const BOARD_Y = -163.187;
const PLATE_SILHOUETTE_ALPHA = 180;

interface HudLayout {
  readonly titleY: number;
  readonly closeY: number;
  readonly boxY: number;
  readonly trayY: number;
  readonly splitY: number;
  readonly progressFrameY: number;
  readonly progressY: number;
}

function hudLayout(): HudLayout {
  const top = (view.getVisibleSize().height || 1280) / 2;
  const trayY = top - 440;
  return Object.freeze({
    titleY: top - 92,
    closeY: top - 62,
    boxY: top - 259,
    trayY,
    splitY: top - 500,
    progressFrameY: trayY + 2,
    progressY: trayY - 38,
  });
}

type SettledScrewDestination =
  | Readonly<{ kind: 'target-box'; index: number; slot: number }>
  | Readonly<{ kind: 'tray'; index: number }>;

/**
 * Concrete, minimal Cocos ports. Domain state remains authoritative; nodes,
 * tweens, touch listeners, audio sources and maintenance samples are only
 * projections/adapters.
 */
export function createCocosBaseScenePorts(
  owner: Component,
  roots: Readonly<CocosBaseSceneRoots>,
  art: Readonly<CocosBaseSceneArt>,
  audio: Readonly<CocosBaseSceneAudio>,
  options: Readonly<CocosBaseScenePortOptions> = {},
): Readonly<CocosBaseScenePortBundle> {
  const input = new SceneInputPort(roots.boardRoot);
  const presentation = new ScenePresentationPort(
    roots,
    art,
    input,
    options.onResultDismissed,
  );
  const physics = new ScenePhysicsPort(presentation);
  const audioPort = new SceneAudioPort(roots.runtimeRoot, audio);
  const scheduling = new SceneSchedulingPort(owner);
  let disposed = false;
  return Object.freeze({
    ports: Object.freeze({ input, physics, presentation, scheduling, audio: audioPort }),
    diagnostics: () => Object.freeze({
      renderOrder: presentation.renderOrderDiagnostics(),
      physics: physics.diagnostics(),
      presentation: presentation.diagnostics(),
    }),
    dispose: () => {
      if (disposed) return;
      disposed = true;
      input.disposeAll();
      scheduling.disposeAll();
      presentation.destroy();
      physics.disposeAll();
      void audioPort.stopAll();
    },
  });
}

class SceneInputPort implements CocosInputPort {
  readonly #holes = new Map<string, Node>();
  #cancelNode: Node | null = null;
  #handlers: Readonly<CocosInputHandlers> | null = null;
  #enabled = false;
  #dispose: (() => void) | null = null;

  constructor(private readonly boardRoot: Node) {}

  registerHole(holeId: string, node: Node): void {
    if (this.#handlers || this.#holes.has(holeId)) {
      throw new Error(`Invalid runtime hole binding: ${holeId}`);
    }
    this.#holes.set(holeId, node);
  }

  registerCancel(node: Node): void {
    if (this.#handlers) throw new Error('Cancel binding is already active.');
    this.#cancelNode = node;
  }

  bind(handlers: Readonly<CocosInputHandlers>): () => void {
    if (this.#handlers) throw new Error('Runtime input is already bound.');
    this.#handlers = handlers;
    const listeners: Array<Readonly<{ node: Node; callback: () => void }>> = [];
    for (const [holeId, node] of this.#holes) {
      const callback = () => {
        // A screw node keeps its listener after transfer, but once reparented
        // to the HUD destination it is no longer an interactive board hole.
        if (!this.#enabled || this.#handlers !== handlers
          || !isDescendantOf(node, this.boardRoot)) return;
        void handlers.onTap(holeId);
      };
      node.on(Node.EventType.TOUCH_END, callback, this);
      listeners.push(Object.freeze({ node, callback }));
    }
    if (this.#cancelNode) {
      const callback = () => {
        if (!this.#enabled || this.#handlers !== handlers) return;
        handlers.onCancel();
      };
      this.#cancelNode.on(Node.EventType.TOUCH_END, callback, this);
      listeners.push(Object.freeze({ node: this.#cancelNode, callback }));
    }
    let disposed = false;
    this.#dispose = () => {
      if (disposed) return;
      disposed = true;
      this.#enabled = false;
      for (const listener of listeners.reverse()) {
        listener.node.off(Node.EventType.TOUCH_END, listener.callback, this);
      }
      if (this.#handlers === handlers) this.#handlers = null;
      this.#dispose = null;
    };
    return this.#dispose;
  }

  setEnabled(enabled: boolean): void {
    this.#enabled = enabled;
  }

  disposeAll(): void {
    this.#dispose?.();
    this.#holes.clear();
    this.#cancelNode = null;
  }
}

class SceneSchedulingPort implements CocosSchedulingPort {
  readonly #callbacks = new Set<() => void>();

  constructor(private readonly owner: Component) {}

  repeat(intervalSeconds: number, callback: () => Promise<void>): () => void {
    const scheduled = () => { void callback(); };
    this.#callbacks.add(scheduled);
    this.owner.schedule(scheduled, intervalSeconds);
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      this.owner.unschedule(scheduled);
      this.#callbacks.delete(scheduled);
    };
  }

  disposeAll(): void {
    for (const callback of this.#callbacks) this.owner.unschedule(callback);
    this.#callbacks.clear();
  }
}

class ScenePhysicsPort implements CocosPhysicsPort {
  #listener: ((event: CocosPhysicsEvent) => Promise<void>) | null = null;
  #snapshot: Readonly<DomainSnapshot> | null = null;
  #level: Readonly<PreparedRuntimeLevel> | null = null;
  readonly #presentation: ScenePresentationPort;
  readonly #plateBodies = new Map<string, RigidBody2D>();
  readonly #plateColliders = new Map<string, Array<BoxCollider2D | CircleCollider2D>>();
  readonly #supportJoints = new Map<string, HingeJoint2D>();
  readonly #supportAnchorNodes = new Map<string, Node>();
  readonly #pinTransitions: Array<CocosBaseRuntimeDiagnostics['physics']['pinTransitions'][number]> = [];
  #diagnosticSequence = 0;
  #lastPinTransitionSignature = '';
  #retainedDiagnostics: CocosBaseRuntimeDiagnostics['physics'] | null = null;

  constructor(presentation: ScenePresentationPort) { this.#presentation = presentation; }

  configureLevel(level: Readonly<PreparedRuntimeLevel>): void {
    this.disposeAll();
    this.#level = level;
    const physics = PhysicsSystem2D.instance;
    physics.enable = true;
    physics.autoSimulation = true;
    physics.gravity = new Vec2(0, -320);
    physics.fixedTimeStep = 1 / 60;
    physics.maxSubSteps = 2;
    physics.allowSleep = true;
    physics.collisionMatrix[1] = 1;
    physics.collisionMatrix[16] = 16;
    // Collider2D.addComponent() initializes a native Box2D fixture immediately
    // when its node is active. Configuring `group` on that live default fixture
    // refilters and buffers its proxy a second time; disabling it afterwards
    // leaves a stale move-buffer entry in Cocos 3.8.8's JS Box2D backend.
    // Assemble every compound body while its plate node is inactive so the
    // first native fixture is created only after the final config is enabled.
    const stagedNodes = level.board.plates.flatMap((plate) => {
      const node = this.#presentation.plateNode(plate.id);
      if (!node) return [];
      const active = node.active;
      node.active = false;
      return [{ node, active }];
    });
    try {
      for (const plate of level.board.plates) this.#attachPlate(plate);
      for (const hole of level.board.holes) this.#attachHoleFixture(hole);
      for (const hole of level.board.holes) this.#attachSupportPin(hole);
    } finally {
      for (const staged of stagedNodes) staged.node.active = staged.active;
    }
  }

  bind(listener: (event: CocosPhysicsEvent) => Promise<void>): () => void {
    this.#listener = listener;
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      if (this.#listener === listener) this.#listener = null;
      // Driver teardown may retain the terminal result overlay. Remove native
      // bodies/fixtures now so the visible board freezes at its last sampled
      // transform instead of continuing to simulate behind the overlay. Keep
      // the frozen last-run diagnostics until the next level or full disposal.
      this.disposeAll(true);
    };
  }

  async synchronize(snapshot: Readonly<DomainSnapshot>): Promise<void> {
    this.#retainedDiagnostics = null;
    this.#snapshot = snapshot;
    const dynamicPlateIds = new Set(snapshot.dynamicPlateIds);
    const plateById = new Map(snapshot.plates.map((plate) => [plate.id, plate]));
    for (const plate of snapshot.plates) {
      const body = this.#plateBodies.get(plate.id);
      const colliders = this.#plateColliders.get(plate.id) ?? [];
      if (!body) continue;
      if (plate.lifecycle === 'removed') {
        body.enabled = false;
        for (const collider of colliders) collider.enabled = false;
        const node = this.#presentation.plateNode(plate.id);
        if (node) node.active = false;
        continue;
      }
      const dynamic = plate.dynamic || dynamicPlateIds.has(plate.id);
      if (!dynamic) {
        if (body.type !== ERigidBody2DType.Static) body.type = ERigidBody2DType.Static;
      } else if (body.type !== ERigidBody2DType.Dynamic) {
        body.type = ERigidBody2DType.Dynamic;
        body.wakeUp();
      }
      body.enabled = true;
      for (const collider of colliders) collider.enabled = dynamic;
    }
    for (const hole of snapshot.holes) {
      const joint = this.#supportJoints.get(hole.id);
      if (!joint) continue;
      const owner = plateById.get(hole.plateId);
      const enabled = owner !== undefined && isScrewSupportPinEnabled({
        holeLifecycle: hole.lifecycle,
        ownerLifecycle: owner.lifecycle,
        ownerDynamic: owner.dynamic || dynamicPlateIds.has(owner.id),
      });
      if (joint.enabled !== enabled) joint.enabled = enabled;
      if (enabled) this.#plateBodies.get(hole.plateId)?.wakeUp();
    }
    this.#recordPinTransition(snapshot);
  }

  diagnostics(): CocosBaseRuntimeDiagnostics['physics'] {
    const snapshot = this.#snapshot;
    if (!snapshot && this.#retainedDiagnostics) return this.#retainedDiagnostics;
    return Object.freeze({
      plates: Object.freeze(snapshot ? this.#diagnosticPlateRows(snapshot, true) : []),
      pinTransitions: Object.freeze(this.#pinTransitions.map((transition) => Object.freeze({
        ...transition,
        plates: Object.freeze(transition.plates.map((plate) => Object.freeze({ ...plate }))),
      }))),
    });
  }

  samplePlateMotions(): readonly Readonly<CocosPlateMotionSample>[] {
    const snapshot = this.#snapshot;
    const rootOffset = this.#level?.board.rootOffsetX ?? 0;
    if (!snapshot) return Object.freeze([]);
    return Object.freeze(snapshot.plates
      .filter((plate) => plate.lifecycle !== 'removed')
      .map((plate) => {
        const node = this.#presentation.plateNode(plate.id);
        const transform = node
          ? Object.freeze({
            x: node.position.x - rootOffset,
            y: node.position.y - BOARD_Y,
            rotationDegrees: node.angle,
            scaleX: node.scale.x,
            scaleY: node.scale.y,
          })
          : plate.transform;
        return Object.freeze({
          plateId: plate.id,
          transform,
          dynamic: this.#plateBodies.get(plate.id)?.type === ERigidBody2DType.Dynamic,
        });
      }));
  }

  disposeAll(retainDiagnostics = false): void {
    const retainedDiagnostics = retainDiagnostics && this.#snapshot
      ? this.diagnostics()
      : null;
    // Remove native fixtures before their bodies so a level reconfiguration
    // never leaves stale Box2D shapes attached to the reused plate nodes.
    for (const [plateId, body] of this.#plateBodies) {
      const node = body.node;
      if (!node.isValid) continue;
      for (const joint of this.#supportJoints.values()) {
        if (joint.node === node && joint.isValid) node.removeComponent(joint);
      }
      for (const collider of this.#plateColliders.get(plateId) ?? []) {
        if (collider.isValid) node.removeComponent(collider);
      }
      if (body.isValid) node.removeComponent(body);
    }
    this.#plateBodies.clear();
    this.#plateColliders.clear();
    this.#supportJoints.clear();
    for (const anchor of this.#supportAnchorNodes.values()) {
      if (anchor.isValid) anchor.destroy();
    }
    this.#supportAnchorNodes.clear();
    this.#pinTransitions.length = 0;
    this.#diagnosticSequence = 0;
    this.#lastPinTransitionSignature = '';
    this.#snapshot = null;
    this.#level = null;
    this.#retainedDiagnostics = retainedDiagnostics;
  }

  #attachPlate(plate: Readonly<PreparedRuntimeLevel['board']['plates'][number]>): void {
    const node = this.#presentation.plateNode(plate.id);
    if (!node) return;
    const body = node.addComponent(RigidBody2D);
    body.type = ERigidBody2DType.Static;
    body.gravityScale = 2;
    body.angularDamping = 0.2;
    body.bullet = plate.archetypeId === 'Plate_3H_2'
      || plate.archetypeId === 'Plate_4H_1'
      || plate.archetypeId === 'Plate_5H_1';
    body.group = plate.layerIndex % 2 === 0 ? 1 : 16;
    const colliders: Array<BoxCollider2D | CircleCollider2D> = [];
    for (const spec of COLLIDER_TABLE[plate.archetypeId]) {
      const collider = node.addComponent(BoxCollider2D);
      // Defense in depth: even if construction is later called with an active
      // node, disable before any property (especially group) can refilter a
      // transient default fixture.
      collider.enabled = false;
      collider.offset = new Vec2(spec.x, spec.y);
      collider.size = new Size(spec.w, spec.h);
      collider.group = body.group;
      collider.density = 1;
      collider.friction = 0.2;
      collider.restitution = 0;
      collider.sensor = false;
      colliders.push(collider);
    }
    body.enabled = true;
    this.#plateBodies.set(plate.id, body);
    this.#plateColliders.set(plate.id, colliders);
  }

  #attachHoleFixture(
    hole: Readonly<PreparedRuntimeLevel['board']['holes'][number]>,
  ): void {
    const node = this.#presentation.plateNode(hole.plateId);
    const body = this.#plateBodies.get(hole.plateId);
    const colliders = this.#plateColliders.get(hole.plateId);
    if (!node || !body || !colliders) return;
    const collider = node.addComponent(CircleCollider2D);
    collider.enabled = false;
    collider.offset = new Vec2(hole.localCenter.x, hole.localCenter.y);
    collider.radius = 27;
    collider.group = body.group;
    collider.density = 1;
    collider.friction = 0.2;
    collider.restitution = 0;
    collider.sensor = false;
    colliders.push(collider);
  }

  #attachSupportPin(
    hole: Readonly<PreparedRuntimeLevel['board']['holes'][number]>,
  ): void {
    const plateNode = this.#presentation.plateNode(hole.plateId);
    const holeNode = this.#presentation.holeNode(hole.id);
    if (!plateNode || !holeNode) return;

    // Cocos names its native revolute joint HingeJoint2D. The connected body
    // has no collider: it is only a world-space screw pin, avoiding the old
    // static circle supports that could jam against the plate fixtures.
    const anchorNode = new Node(`ScrewPinAnchor:${hole.id}`);
    anchorNode.setParent(this.#presentation.boardRootNode());
    anchorNode.layer = this.#presentation.boardRootNode().layer;
    anchorNode.setWorldPosition(holeNode.worldPosition);
    const anchorBody = anchorNode.addComponent(RigidBody2D);
    anchorBody.type = ERigidBody2DType.Static;
    anchorBody.enabled = true;

    const joint = plateNode.addComponent(HingeJoint2D);
    joint.enabled = false;
    joint.connectedBody = anchorBody;
    joint.anchor = new Vec2(hole.localCenter.x, hole.localCenter.y);
    joint.connectedAnchor = Vec2.ZERO;
    joint.collideConnected = false;
    joint.enableLimit = false;
    joint.enableMotor = false;
    this.#supportAnchorNodes.set(hole.id, anchorNode);
    this.#supportJoints.set(hole.id, joint);
  }

  #diagnosticPlateRows(
    snapshot: Readonly<DomainSnapshot>,
    includeTypeValue: boolean,
  ): Array<CocosBaseRuntimeDiagnostics['physics']['plates'][number]> {
    const holesByPlate = new Map<string, string[]>();
    for (const hole of snapshot.holes) {
      const ids = holesByPlate.get(hole.plateId) ?? [];
      ids.push(hole.id);
      holesByPlate.set(hole.plateId, ids);
    }
    return snapshot.plates.map((plate) => {
      const holeIds = holesByPlate.get(plate.id) ?? [];
      const body = this.#plateBodies.get(plate.id);
      const typeValue = body?.type ?? -1;
      return Object.freeze({
        plateId: plate.id,
        lifecycle: plate.lifecycle,
        bodyType: rigidBodyTypeName(typeValue),
        bodyTypeValue: includeTypeValue ? typeValue : -1,
        bodyEnabled: body?.enabled === true,
        enabledPinCount: holeIds.filter((holeId) =>
          this.#supportJoints.get(holeId)?.enabled === true).length,
        totalPinCount: holeIds.filter((holeId) => this.#supportJoints.has(holeId)).length,
        presentScrewCount: snapshot.holes.filter((hole) =>
          hole.plateId === plate.id && hole.lifecycle === 'present').length,
      });
    });
  }

  #recordPinTransition(snapshot: Readonly<DomainSnapshot>): void {
    const plates = this.#diagnosticPlateRows(snapshot, false).map((plate) => Object.freeze({
      plateId: plate.plateId,
      bodyType: plate.bodyType,
      bodyEnabled: plate.bodyEnabled,
      enabledPinCount: plate.enabledPinCount,
      totalPinCount: plate.totalPinCount,
      presentScrewCount: plate.presentScrewCount,
    }));
    const signature = JSON.stringify(plates);
    if (signature === this.#lastPinTransitionSignature) return;
    this.#lastPinTransitionSignature = signature;
    this.#diagnosticSequence += 1;
    this.#pinTransitions.push(Object.freeze({
      sequence: this.#diagnosticSequence,
      checksum: snapshot.checksum,
      plates: Object.freeze(plates),
    }));
    if (this.#pinTransitions.length > 32) this.#pinTransitions.shift();
  }
}

interface ColliderSpec { readonly x: number; readonly y: number; readonly w: number; readonly h: number; }
const c = (x: number, y: number, w: number, h: number): ColliderSpec => Object.freeze({ x, y, w, h });
const COLLIDER_TABLE: Readonly<Record<string, readonly ColliderSpec[]>> = Object.freeze({
  Plate_3H_1: Object.freeze([
    c(0, -68, 40, 14), c(37, -40, 20, 20), c(-37, -40, 20, 20), c(-47, -20, 40, 20), c(47, -20, 40, 20), c(0, 0, 160, 14), c(0, 34, 34, 54), c(81, 34, 20, 30), c(-81, 34, 20, 30), c(-44, 66, 54, 10), c(44, 66, 54, 10),
  ]),
  Plate_3H_2: Object.freeze([
    c(0, -10, 330, 44), c(65, -60, 76, 20), c(-65, -60, 76, 20), c(0, -97, 130, 20), c(0, -117, 80, 10), c(-107, 40, 60, 20), c(107, 40, 60, 20), c(-117, 20, 80, 10), c(117, 20, 80, 10), c(-92, 60, 30, 10), c(92, 60, 30, 10), c(0, 77, 180, 20), c(0, 107, 110, 20),
  ]),
  Plate_4H_1: Object.freeze([
    c(-132, 95, 20, 45), c(-132, -95, 20, 45), c(132, -95, 20, 45), c(132, 95, 20, 45), c(0, -95, 136, 45), c(0, 95, 136, 45), c(0, 127, 258, 10), c(0, -127, 258, 10), c(0, -48, 258, 40), c(0, 48, 258, 40), c(0, 0, 250, 44),
  ]),
  Plate_5H_1: Object.freeze([
    c(-132, 95, 20, 45), c(-132, -95, 20, 45), c(132, -95, 20, 45), c(132, 95, 20, 45), c(0, -95, 136, 45), c(0, 95, 136, 45), c(0, 127, 258, 10), c(0, -127, 258, 10), c(0, -48, 258, 40), c(0, 48, 258, 40), c(-76, 0, 98, 44), c(76, 0, 98, 44),
  ]),
});

class SceneAudioPort implements CocosAudioPort {
  readonly #background: AudioSource;
  readonly #effects: AudioSource;
  readonly #clips: Readonly<Record<BaseAudioCueId, AudioClip>>;

  constructor(node: Node, audio: Readonly<CocosBaseSceneAudio>) {
    this.#background = node.addComponent(AudioSource);
    this.#effects = node.addComponent(AudioSource);
    this.#clips = Object.freeze({
      'audio.background': audio.background,
      'audio.booster-collect': audio.boosterCollect,
      'audio.fly-back': audio.flyBack,
      'audio.treasure-click': audio.treasureClick,
      'audio.ban': audio.ban,
      'audio.win': audio.win,
      'audio.lose': audio.lose,
    });
  }

  async startBackground(cueId: 'audio.background'): Promise<void> {
    this.#background.stop();
    this.#background.clip = this.#clips[cueId];
    this.#background.loop = true;
    this.#background.play();
  }

  async playCue(cueId: Exclude<BaseAudioCueId, 'audio.background'>): Promise<void> {
    this.#effects.playOneShot(this.#clips[cueId], 1);
  }

  async stopAll(): Promise<void> {
    this.#background.stop();
    this.#effects.stop();
  }
}

class ScenePresentationPort implements CocosPresentationPort {
  readonly retainTerminalPresentation = true;
  readonly #temporaryTrayBackdropRoot: Node;
  readonly #backgroundNodes: Node[] = [];
  readonly #plateNodes = new Map<string, Node>();
  readonly #holeNodes = new Map<string, Node>();
  readonly #screwNodes = new Map<string, Node>();
  readonly #boxNodes: Node[] = [];
  readonly #boxHalfNodes = new Map<number, readonly [Node, Node]>();
  readonly #traySlotNodes: Node[] = [];
  readonly #screwDestinations = new Map<string, SettledScrewDestination>();
  readonly #transientNodes = new Set<Node>();
  #temporaryTray: Node | null = null;
  #progressFill: Node | null = null;
  #progressFillTransform: UITransform | null = null;
  #progressBaseSprite: Sprite | null = null;
  #progressFillSprite: Sprite | null = null;
  #progressLabel: Label | null = null;
  #snapshot: Readonly<DomainSnapshot> | null = null;
  #totalScrews = 0;
  #rootOffsetX = 0;
  #resultRoot: Node | null = null;
  #exitRoot: Node | null = null;

  plateNode(plateId: string): Node | null { return this.#plateNodes.get(plateId) ?? null; }
  holeNode(holeId: string): Node | null { return this.#holeNodes.get(holeId) ?? null; }
  screwNode(holeId: string): Node | null { return this.#screwNodes.get(holeId) ?? null; }
  boardRootNode(): Node { return this.roots.boardRoot; }

  constructor(
    private readonly roots: Readonly<CocosBaseSceneRoots>,
    private readonly art: Readonly<CocosBaseSceneArt>,
    private readonly input: SceneInputPort,
    private readonly onResultDismissed: ((outcome: BaseResultOutcome) => void) | undefined,
  ) {
    this.#temporaryTrayBackdropRoot = new Node('TemporaryTrayBackdropRoot');
    this.#temporaryTrayBackdropRoot.setParent(this.roots.runtimeRoot);
    this.#temporaryTrayBackdropRoot.layer = this.roots.runtimeRoot.layer;
    this.#enforceRootRenderOrder();
  }

  async mount(
    level: Parameters<CocosPresentationPort['mount']>[0],
    snapshot: Readonly<DomainSnapshot>,
  ): Promise<void> {
    this.disposeAll();
    this.#snapshot = snapshot;
    this.#totalScrews = level.board.holes.length;
    this.#rootOffsetX = level.board.rootOffsetX;
    this.#buildHud(level.snapshot.identity.levelIndex + 1, snapshot);
    this.#buildTutorial(level);

    for (const plate of level.board.plates) {
      // Supplied plate art is a single cut half (the straight edge is the
      // image boundary).  The packed reference prefab places the same frame
      // twice at one pivot, mirroring the second child to reconstruct the
      // complete plate/heart silhouette.
      const node = new Node(`Plate:${plate.id}`);
      node.setParent(this.roots.boardRoot);
      node.layer = this.roots.boardRoot.layer;
      const plateTransform = node.addComponent(UITransform);
      plateTransform.setContentSize(
        this.art.plates[plate.archetypeId].originalSize.width,
        this.art.plates[plate.archetypeId].originalSize.height,
      );
      // Source prefab uses the straight image edge as the seam (anchorX=0),
      // not the default centered sprite pivot.
      plateTransform.anchorX = 0;
      plateTransform.anchorY = 0.5;
      const mirrored = spriteNode(
        `PlateHalf:${plate.id}:mirrored`,
        this.art.plates[plate.archetypeId],
        node,
      );
      const normal = spriteNode(
        `PlateHalf:${plate.id}:normal`,
        this.art.plates[plate.archetypeId],
        node,
      );
      for (const half of [normal, mirrored]) {
        const halfTransform = half.getComponent(UITransform);
        if (halfTransform) {
          halfTransform.anchorX = 0;
          halfTransform.anchorY = 0.5;
        }
        const halfSprite = half.getComponent(Sprite);
        if (halfSprite) {
          const tint = halfSprite.color;
          halfSprite.color = new Color(
            tint.r,
            tint.g,
            tint.b,
            PLATE_SILHOUETTE_ALPHA,
          );
        }
      }
      mirrored.setScale(-1, 1, 1);
      this.#track(normal);
      this.#track(mirrored);
      node.setPosition(
        plate.transform.x + level.board.rootOffsetX,
        plate.transform.y + BOARD_Y,
      );
      node.angle = plate.transform.rotationDegrees;
      node.setScale(plate.transform.scaleX, plate.transform.scaleY, 1);
      this.#plateNodes.set(plate.id, node);
      this.#track(node);
    }
    for (const hole of level.board.holes) {
      const plateNode = this.#plateNodes.get(hole.plateId);
      if (!plateNode) throw new Error(`Missing plate projection for ${hole.id}.`);
      const holeNode = spriteNode(
        `Hole:${hole.id}`,
        this.art.hole,
        plateNode,
        40,
        40,
      );
      holeNode.setPosition(hole.localCenter.x, hole.localCenter.y);
      this.#holeNodes.set(hole.id, holeNode);
      this.#track(holeNode);
      const screwNode = spriteNode(
        `Screw:${hole.id}`,
        this.art.screws[hole.paletteId],
        holeNode,
        54,
        54,
      );
      screwNode.setPosition(Vec3.ZERO);
      this.#screwNodes.set(hole.id, screwNode);
      this.input.registerHole(hole.id, screwNode);
      this.#track(screwNode);
    }
    for (let siblingIndex = 0; siblingIndex < level.board.plates.length; siblingIndex += 1) {
      this.#plateNodes.get(level.board.plates[siblingIndex].id)?.setSiblingIndex(siblingIndex);
    }
    await this.synchronize(snapshot, 'maintenance');
  }

  async synchronize(
    snapshot: Readonly<DomainSnapshot>,
    reason: PresentationSyncReason,
  ): Promise<void> {
    this.#snapshot = snapshot;
    const layout = hudLayout();
    for (const plate of snapshot.plates) {
      const node = this.#plateNodes.get(plate.id);
      if (!node) continue;
      node.active = isPlatePresentationVisible(plate);
      if (node.active) {
        const target = new Vec3(
          plate.transform.x + this.#rootOffsetX,
          plate.transform.y + BOARD_Y,
          0,
        );
        if (plate.dynamic) {
          // Native PhysicsSystem2D owns dynamic transforms each render frame.
          // Do not overwrite them with a one-second presentation tween.
        } else {
          node.setPosition(target);
          node.angle = plate.transform.rotationDegrees;
        }
      }
    }
    for (const hole of snapshot.holes) {
      const node = this.#screwNodes.get(hole.id);
      if (!node) continue;
      const destination = this.#screwDestinations.get(hole.id);
      if (hole.lifecycle === 'present') {
        const home = this.#holeNodes.get(hole.id);
        if (!home) throw new Error(`Missing home hole projection for ${hole.id}.`);
        // A failed transfer returns the screw to its persistent plate-owned
        // hole. Local zero makes it inherit the plate's live motion again.
        node.setParent(home, false);
        node.setPosition(Vec3.ZERO);
        node.setScale(Vec3.ONE);
        node.angle = 0;
        node.active = true;
      } else if (hole.lifecycle === 'reserved') {
        node.active = true;
      } else if (destination) {
        this.#placeAtDestination(node, destination);
        node.setScale(Vec3.ONE);
        node.angle = 0;
        node.active = true;
      } else {
        node.active = false;
      }
    }
    for (const box of snapshot.boxes) {
      const node = this.#boxNodes[box.index];
      if (!node) continue;
      // Replacement animation owns the frame, active state and transform.
      // A sibling settlement or maintenance sync must leave all three intact.
      if (!shouldSynchronizeTargetBoxVisual(box)) continue;
      if (box.paletteId) {
        const halves = this.#boxHalfNodes.get(box.index);
        for (const half of halves ?? []) {
          const sprite = half.getComponent(Sprite);
          if (sprite) sprite.spriteFrame = this.art.targetBoxes[box.paletteId];
        }
      }
      node.active = box.lifecycle !== 'inactive';
      node.setPosition(BOX_X[box.index], layout.boxY);
    }
    this.#updateProgress(snapshot);
  }

  async animateTransferLift(request: Readonly<TransferAnimationRequest>): Promise<boolean> {
    const node = this.#screwNodes.get(request.transfer.holeId);
    if (!node) return false;
    // Hide the board screw immediately and animate a pooled HUD proxy while
    // the native plate body is released around its remaining supports.
    node.setParent(this.roots.hudRoot, true);
    return animate(node, request.timing.liftRotateSeconds, {
      scale: new Vec3(request.timing.liftScale, request.timing.liftScale, 1),
      angle: node.angle + request.timing.spinDegrees,
    });
  }

  async animateTransferFlight(request: Readonly<TransferAnimationRequest>): Promise<boolean> {
    const node = this.#screwNodes.get(request.transfer.holeId);
    if (!node) return false;
    node.setParent(this.roots.hudRoot, true);
    const destination: SettledScrewDestination =
      request.transfer.destination.kind === 'target-box'
        ? Object.freeze({
          kind: 'target-box',
          index: request.transfer.destination.index,
          slot: reservedBoxSlot(request.snapshot, request.transfer.destination.index),
        })
        : Object.freeze({ kind: 'tray', index: request.transfer.destination.index });
    const target = request.transfer.destination.kind === 'target-box'
      ? boxSlotPosition(destination.index, destination.kind === 'target-box' ? destination.slot : 0)
      : traySlotPosition(request.transfer.destination.index);
    const start = node.position;
    const distance = Math.hypot(target.x - start.x, target.y - start.y);
    const seconds = distance / request.timing.translationDesignUnitsPerSecond;
    const moved = await animate(node, seconds, { position: target });
    if (!moved) return false;
    const settled = await animate(node, request.timing.settleSeconds, { scale: Vec3.ONE });
    if (settled) {
      this.#screwDestinations.set(request.transfer.holeId, destination);
      this.#placeAtDestination(node, destination);
    }
    return settled;
  }

  async animateRejection(request: Readonly<RejectionAnimationRequest>): Promise<void> {
    const node = this.#screwNodes.get(request.holeId);
    if (!node) return;
    const origin = node.position.clone();
    for (let repeat = 0; repeat < request.timing.repeatCount; repeat += 1) {
      for (const offset of request.timing.xOffsets) {
        const moved = await animate(node, request.timing.segmentSeconds, {
          position: new Vec3(origin.x + offset, origin.y, origin.z),
        });
        if (!moved) {
          node.setPosition(origin);
          return;
        }
      }
    }
    node.setPosition(origin);
  }

  async animateReplacementShake(
    request: Readonly<ReplacementAnimationRequest>,
  ): Promise<boolean> {
    const node = this.#boxNodes[request.action.boxIndex];
    if (!node) return false;
    const origin = node.position.clone();
    for (let repeat = 0; repeat < request.timing.shakeRepeatCount; repeat += 1) {
      for (let index = 0; index < request.timing.shakeOffsets.length; index += 1) {
        const moved = await animate(node, request.timing.shakeSegmentSeconds[index], {
          position: new Vec3(
            origin.x + request.timing.shakeOffsets[index],
            origin.y,
            origin.z,
          ),
        });
        if (!moved) {
          node.setPosition(origin);
          return false;
        }
      }
    }
    node.setPosition(origin);
    return true;
  }

  async animateReplacementTransition(
    request: Readonly<ReplacementAnimationRequest>,
  ): Promise<boolean> {
    const node = this.#boxNodes[request.action.boxIndex];
    if (!node) return false;
    const origin = node.position.clone();
    const boxY = hudLayout().boxY;
    const oldOccupants = Array.from(this.#screwDestinations.entries())
      .filter(([, destination]) =>
        destination.kind === 'target-box' && destination.index === request.action.boxIndex)
      .map(([holeId, destination]) => Object.freeze({
        holeId,
        destination,
        wasActive: this.#screwNodes.get(holeId)?.active === true,
      }));
    const departed = await animate(node, request.timing.departureSeconds, {
      // Motion timing is authored in the full-box local 0→500 space.  The
      // HUD box itself follows the viewport-relative layout, so both the
      // departure and replacement start must use the same current box anchor.
      position: new Vec3(origin.x, boxY + request.timing.departureTargetY, origin.z),
    });
    if (!departed) return false;
    // Once the full box has left, atomically remove destination ownership and
    // hide its occupants before any replacement wait. Generic synchronization
    // can no longer re-place or reactivate them during the held window.
    const retiredOccupants = retireTargetBoxOccupantDestinations(
      this.#screwDestinations,
      oldOccupants,
    );
    for (const retired of retiredOccupants) {
      const occupant = this.#screwNodes.get(retired.holeId);
      if (occupant) occupant.active = false;
    }
    await delay(request.timing.replacementDelaySeconds);
    if (request.action.replacementPaletteId) {
      for (const half of this.#boxHalfNodes.get(request.action.boxIndex) ?? []) {
        const sprite = half.getComponent(Sprite);
        if (sprite) sprite.spriteFrame = this.art.targetBoxes[request.action.replacementPaletteId];
      }
      node.active = true;
      node.setPosition(origin.x, boxY + request.timing.replacementStartY, origin.z);
      const entered = await animate(node, request.timing.replacementEnterSeconds, {
        position: new Vec3(origin.x, request.timing.replacementEndY + boxY, origin.z),
      });
      if (!entered) {
        restoreTargetBoxOccupantDestinations(
          this.#screwDestinations,
          retiredOccupants,
        );
        for (const retired of retiredOccupants) {
          const occupant = this.#screwNodes.get(retired.holeId);
          if (!occupant) continue;
          this.#placeAtDestination(occupant, retired.destination);
          occupant.active = retired.wasActive;
        }
        return false;
      }
      await delay(request.timing.replacementActivationSeconds);
    } else {
      node.active = false;
    }
    return true;
  }

  async animateDrainLift(request: Readonly<DrainAnimationRequest>): Promise<boolean> {
    const node = this.#screwNodes.get(request.action.holeId);
    if (!node) return false;
    return animate(node, request.timing.liftRotateSeconds, {
      scale: new Vec3(request.timing.liftScale, request.timing.liftScale, 1),
      angle: node.angle + request.timing.spinDegrees,
    });
  }

  async animateDrainFlight(request: Readonly<DrainAnimationRequest>): Promise<boolean> {
    const node = this.#screwNodes.get(request.action.holeId);
    if (!node) return false;
    node.setParent(this.roots.hudRoot, true);
    const destination = Object.freeze({
      kind: 'target-box' as const,
      index: request.action.boxIndex,
      slot: request.action.boxSlotIndex,
    });
    const target = boxSlotPosition(destination.index, destination.slot);
    const start = node.position;
    const seconds = Math.hypot(target.x - start.x, target.y - start.y)
      / request.timing.translationDesignUnitsPerSecond;
    const moved = await animate(node, seconds, { position: target });
    if (!moved) return false;
    const settled = await animate(node, request.timing.settleSeconds, { scale: Vec3.ONE });
    if (settled) {
      this.#screwDestinations.set(request.action.holeId, destination);
      this.#placeAtDestination(node, destination);
    }
    return settled;
  }

  showResult(
    outcome: BaseResultOutcome,
    rewardKind: CocosResultRewardKind = 'first-clear',
  ): void {
    this.#disposeResult();
    const root = new Node('BaseResultOverlay');
    root.setParent(this.roots.runtimeRoot);
    root.layer = this.roots.runtimeRoot.layer;
    root.setSiblingIndex(this.roots.runtimeRoot.children.length - 1);
    const transform = root.addComponent(UITransform);
    transform.setContentSize(720, 1280);
    const dim = root.addComponent(Graphics);
    dim.fillColor = new Color(28, 39, 57, 166);
    fillVisibleRect(dim);
    this.#resultRoot = root;
    this.#track(root);
    this.#enforceRootRenderOrder();

    const firstClear = outcome === 'passed' && rewardKind === 'first-clear';
    // The supplied result panel is a sliced UI surface.  The reference uses a
    // tall reward body only on first-clear; replay win and fail are compact
    // terminal cards with their action centered inside the card.
    const panelWidth = 616;
    const panelHeight = firstClear ? 448 : 300;
    const panelY = firstClear ? -60 : 0;
    const panel = spriteNode(
      'ResultPanel',
      firstClear ? this.art.resultPanel : this.art.resultFlatPanel,
      root,
      panelWidth,
      panelHeight,
    );
    const panelSprite = panel.getComponent(Sprite);
    if (panelSprite) {
      panelSprite.type = Sprite.Type.SLICED;
      panelSprite.sizeMode = Sprite.SizeMode.CUSTOM;
      panelSprite.color = Color.WHITE;
    }
    panel.setPosition(0, panelY);
    tween(panel).to(0.16, { scale: Vec3.ONE }).start();
    this.#track(panel);

    if (firstClear) {
      const bodyInset = spriteNode('ResultBodyInset', this.art.exitInset, root, 570, 279);
      bodyInset.setPosition(0, 1);
      const bodyInsetSprite = bodyInset.getComponent(Sprite);
      if (bodyInsetSprite) {
        bodyInsetSprite.type = Sprite.Type.SLICED;
        bodyInsetSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        bodyInsetSprite.color = Color.WHITE;
      }
      this.#track(bodyInset);
    }

    const banner = spriteNode(
      'ResultBanner',
      outcome === 'passed' ? this.art.winBanner : this.art.loseBanner,
      root,
      630,
      422,
    );
    const bannerY = firstClear ? 256.713 : 246.399;
    banner.setPosition(0, bannerY);
    tween(banner).to(0.2, { scale: Vec3.ONE }).start();
    this.#track(banner);
    const title = labelNode(outcome === 'passed' ? 'Chiến thắng' : 'Thất bại', root, 40);
    title.node.setPosition(0, firstClear ? 200.584 : 190.27);
    title.color = new Color(255, 255, 255, 255);
    const titleOutline = title.node.addComponent(LabelOutline);
    titleOutline.width = 2;
    titleOutline.color = outcome === 'passed'
      ? new Color(182, 53, 45, 255)
      : new Color(119, 65, 173, 255);
    this.#track(title.node);
    // Gearbox/Post owns the factual reward grant; Base only projects the
    // supplied presentation context into the terminal result body.
    if (outcome === 'passed' && rewardKind === 'first-clear') {
      const rewardTitle = labelNode(
        'Tiền thưởng lần đầu',
        root,
        32,
        480,
      );
      rewardTitle.node.setPosition(0, 74.419);
      rewardTitle.color = new Color(247, 243, 30, 255);
      const rewardTitleOutline = rewardTitle.node.addComponent(LabelOutline);
      rewardTitleOutline.width = 2;
      rewardTitleOutline.color = new Color(202, 113, 60, 255);
      this.#track(rewardTitle.node);

      const rewardTile = spriteNode('ResultRewardTile', this.art.rewardTile, root, 142, 142);
      rewardTile.setPosition(0, -33.325);
      const rewardTileSprite = rewardTile.getComponent(Sprite);
      if (rewardTileSprite) {
        rewardTileSprite.type = Sprite.Type.SLICED;
        rewardTileSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        rewardTileSprite.color = Color.WHITE;
      }
      this.#track(rewardTile);

      const reward = spriteNode('ResultRewardIcon', this.art.rewardIcon, root, 98, 98);
      reward.setPosition(0, -23.949);
      this.#track(reward);
      const multiplier = labelNode('X2', root, 28, 100);
      multiplier.node.setPosition(0, -75.662);
      multiplier.color = new Color(107, 151, 194, 255);
      const multiplierOutline = multiplier.node.addComponent(LabelOutline);
      multiplierOutline.width = 2;
      multiplierOutline.color = new Color(255, 255, 255, 255);
      this.#track(multiplier.node);
    }
    const button = spriteNode('ResultButton', this.art.resultButton, root, 219, 87);
    button.setPosition(0, firstClear ? -208.9 : -5.206);
    const buttonLabel = labelNode(outcome === 'passed' ? 'Tiếp tục' : 'Trở lại', button, 30);
    buttonLabel.node.setPosition(0, 6.13);
    buttonLabel.color = new Color(255, 255, 255, 255);
    const buttonOutline = buttonLabel.node.addComponent(LabelOutline);
    buttonOutline.width = 2;
    buttonOutline.color = new Color(53, 171, 1, 255);
    this.#track(button);
    this.#track(buttonLabel.node);
    button.on(Node.EventType.TOUCH_END, () => {
      this.#disposeResult();
      this.onResultDismissed?.(outcome);
    }, this);
    if (outcome === 'passed') this.#buildWinVfx(root, firstClear);
  }

  #buildWinVfx(root: Node, firstClear: boolean): void {
    const fireworkFrames = this.art.winFireworkFrames;
    const confettiFrames = this.art.winConfettiFrames;
    if (fireworkFrames.length !== 13 || confettiFrames.length !== 9) {
      throw new Error(
        `Invalid supplied result VFX frame counts: `
        + `yanhua=${fireworkFrames.length}, caidai=${confettiFrames.length}.`,
      );
    }

    const group = new Node('ResultVfxAni');
    group.setParent(root);
    group.layer = root.layer;
    group.setPosition(0, firstClear ? 202.514 : 207.554);
    this.#track(group);

    const sequences = [
      createResultSequence(
        'ResultYanhua1',
        group,
        fireworkFrames,
        333,
        333,
        new Vec3(121.624, 372.693),
        new Vec3(0.7, 0.7, 1),
        0.25,
        1 / 24,
        0.7916666666666666,
      ),
      createResultSequence(
        'ResultYanhua2',
        group,
        fireworkFrames,
        333,
        333,
        new Vec3(-229.893, 186.387),
        new Vec3(0.7, 0.7, 1),
        0.75,
        1 / 24,
        1.2916666666666667,
      ),
      createResultSequence(
        'ResultYanhua3',
        group,
        fireworkFrames,
        333,
        333,
        new Vec3(227.668, 78.282),
        new Vec3(0.7, 0.7, 1),
        1.25,
        1 / 24,
        1.7916666666666667,
      ),
      createResultSequence(
        'ResultCaidai1',
        group,
        confettiFrames,
        398,
        216,
        new Vec3(2.501, 33.826),
        new Vec3(1.9, 2.4, 1),
        1 / 12,
        1 / 12,
        5 / 6,
      ),
      createResultSequence(
        'ResultCaidai2',
        group,
        confettiFrames,
        398,
        216,
        new Vec3(2.501, 135.596),
        new Vec3(1.9, 2.4, 1),
        1,
        1 / 12,
        1.75,
      ),
    ];
    for (const node of sequences) this.#track(node);
    tween(group)
      .delay(11 / 6)
      .call(() => {
        if (group.isValid) group.active = false;
      })
      .start();
  }

  requestExitConfirmation(onConfirm: () => void): void {
    if (this.#exitRoot || this.#resultRoot) return;
    this.input.setEnabled(false);
    const root = new Node('BaseExitConfirmation');
    root.setParent(this.roots.runtimeRoot);
    root.layer = this.roots.runtimeRoot.layer;
    root.setSiblingIndex(this.roots.runtimeRoot.children.length - 1);
    const transform = root.addComponent(UITransform);
    transform.setContentSize(720, 1280);
    const dim = root.addComponent(Graphics);
    dim.fillColor = new Color(28, 39, 57, 166);
    fillVisibleRect(dim);
    this.#exitRoot = root;
    this.#track(root);
    this.#enforceRootRenderOrder();

    const panel = spriteNode('ExitPanel', this.art.resultPanel, root, 616, 520);
    panel.setPosition(0, -34);
    const panelSprite = panel.getComponent(Sprite);
    if (panelSprite) {
      panelSprite.type = Sprite.Type.SLICED;
      panelSprite.sizeMode = Sprite.SizeMode.CUSTOM;
      panelSprite.color = Color.WHITE;
    }
    this.#track(panel);
    const title = labelNode('Thật đáng tiếc', root, 40, 500);
    title.node.setPosition(0, 180.136);
    title.color = new Color(255, 255, 255, 255);
    const titleOutline = title.node.addComponent(LabelOutline);
    titleOutline.width = 2;
    titleOutline.color = new Color(36, 129, 208, 255);
    this.#track(title.node);
    const body = labelNode('Bạn có chắc chắn muốn thoát không?', root, 24, 540);
    body.node.setPosition(0, 98.408);
    body.color = new Color(104, 133, 175, 255);
    this.#track(body.node);

    const inset = spriteNode('ExitInset', this.art.exitInset, root, 550, 230);
    inset.setPosition(0, -52.741);
    const insetSprite = inset.getComponent(Sprite);
    if (insetSprite) {
      // This 134x134 source is the same supplied first-clear panel frame.
      // Keep its authored cap insets and render it as a sliced panel so the
      // white rim/corners stay crisp at the 540x214 exit-modal projection.
      insetSprite.type = Sprite.Type.SLICED;
      insetSprite.sizeMode = Sprite.SizeMode.CUSTOM;
      insetSprite.color = Color.WHITE;
    }
    this.#track(inset);
    if (this.art.brokenHeart) {
      const heart = spriteNode('ExitBrokenHeart', this.art.brokenHeart, root, 146, 121);
      heart.setPosition(0, -52.741);
      this.#track(heart);
    }

    const abandon = spriteNode('ExitAbandonButton', this.art.resultButton, root, 219, 87);
    abandon.setPosition(-120, -219.304);
    this.#track(abandon);
    const abandonLabel = labelNode('Từ bỏ', abandon, 30, 170);
    abandonLabel.node.setPosition(0, 6.13);
    abandonLabel.color = new Color(255, 255, 255, 255);
    const abandonOutline = abandonLabel.node.addComponent(LabelOutline);
    abandonOutline.width = 2;
    abandonOutline.color = new Color(53, 171, 1, 255);
    this.#track(abandonLabel.node);
    abandon.on(Node.EventType.TOUCH_END, () => {
      this.#disposeExit(false);
      onConfirm();
    }, this);

    const keepPlaying = spriteNode('ExitContinueButton', this.art.exitContinueButton, root, 218, 87);
    keepPlaying.setPosition(120, -219.304);
    this.#track(keepPlaying);
    const keepLabel = labelNode('Tiếp tục', keepPlaying, 30, 170);
    keepLabel.node.setPosition(0, 6.13);
    keepLabel.color = new Color(255, 255, 255, 255);
    const keepOutline = keepLabel.node.addComponent(LabelOutline);
    keepOutline.width = 2;
    keepOutline.color = new Color(224, 137, 56, 255);
    this.#track(keepLabel.node);
    keepPlaying.on(Node.EventType.TOUCH_END, () => {
      this.#disposeExit(true);
    }, this);

  }

  async unmount(): Promise<void> {
    this.disposeAll();
  }

  disposeAll(): void {
    this.#disposeResult();
    this.#disposeExit(false);
    this.input.disposeAll();
    for (const node of this.#transientNodes) {
      Tween.stopAllByTarget(node);
      if (node.isValid) {
        node.removeFromParent();
        node.destroy();
      }
    }
    this.#transientNodes.clear();
    this.#plateNodes.clear();
    this.#holeNodes.clear();
    this.#screwNodes.clear();
    this.#screwDestinations.clear();
    this.#boxNodes.length = 0;
    this.#boxHalfNodes.clear();
    this.#backgroundNodes.length = 0;
    this.#traySlotNodes.length = 0;
    this.#temporaryTray = null;
    this.#progressFill = null;
    this.#progressFillTransform = null;
    this.#progressBaseSprite = null;
    this.#progressFillSprite = null;
    this.#progressLabel = null;
    this.#snapshot = null;
  }

  destroy(): void {
    this.disposeAll();
    if (!this.#temporaryTrayBackdropRoot.isValid) return;
    this.#temporaryTrayBackdropRoot.removeFromParent();
    this.#temporaryTrayBackdropRoot.destroy();
  }

  diagnostics(): CocosBaseRuntimeDiagnostics['presentation'] {
    const snapshot = this.#snapshot;
    const visible = view.getVisibleSize();
    const design = view.getDesignResolutionSize();
    const viewport = view.getViewportRect();
    // Keep the legacy top..top-3 projection observable for diagnostics only.
    // It must never gate presentation Node.active state.
    const legacyVisiblePlateIds = new Set(snapshot?.visiblePlateIds ?? []);
    const progressBaseFrame = this.#progressBaseSprite?.spriteFrame ?? null;
    const progressFillFrame = this.#progressFillSprite?.spriteFrame ?? null;
    const parity = createCocosPresentationParityDiagnostics({
      plates: (snapshot?.plates ?? []).map((plate) => {
        const node = this.#plateNodes.get(plate.id);
        return {
          plateId: plate.id,
          lifecycle: plate.lifecycle,
          visibleBySnapshot: legacyVisiblePlateIds.has(plate.id),
          active: node?.active === true,
          activeInHierarchy: node?.activeInHierarchy === true,
        };
      }),
      targetBoxes: (snapshot?.boxes ?? []).map((box) => {
        const node = this.#boxNodes[box.index];
        return {
          boxIndex: box.index,
          lifecycle: box.lifecycle,
          domainPaletteId: box.paletteId,
          active: node?.active === true,
          activeInHierarchy: node?.activeInHierarchy === true,
          local: {
            x: node?.position.x ?? 0,
            y: node?.position.y ?? 0,
            rotationDegrees: node?.angle ?? 0,
            scaleX: node?.scale.x ?? 0,
            scaleY: node?.scale.y ?? 0,
          },
          halves: (this.#boxHalfNodes.get(box.index) ?? []).map((half) => {
            const frame = half.getComponent(Sprite)?.spriteFrame ?? null;
            return {
              name: half.name,
              active: half.active,
              activeInHierarchy: half.activeInHierarchy,
              frameId: frame?.uuid ?? null,
              framePaletteId: targetBoxPaletteId(this.art.targetBoxes, frame),
            };
          }),
        };
      }),
    });
    return Object.freeze({
      plates: parity.plates,
      targetBoxes: parity.targetBoxes,
      holes: Object.freeze((snapshot?.holes ?? []).map((hole) => {
        const holeNode = this.#holeNodes.get(hole.id);
        const screwNode = this.#screwNodes.get(hole.id);
        return Object.freeze({
          holeId: hole.id,
          lifecycle: hole.lifecycle,
          holeParent: holeNode?.parent?.name ?? null,
          holeLocal: point2(holeNode?.position),
          holeWorld: point2(holeNode?.worldPosition),
          screwParent: screwNode?.parent?.name ?? null,
          screwLocal: point2(screwNode?.position),
          screwWorld: point2(screwNode?.worldPosition),
          screwActive: screwNode?.activeInHierarchy === true,
        });
      })),
      progress: this.#progressFill && this.#progressFillTransform
        ? Object.freeze({
          height: this.#progressFillTransform.contentSize.height,
          bottomWorldY: this.#progressFill.worldPosition.y,
          sharedSpriteFrame: progressBaseFrame !== null
            && progressFillFrame !== null
            && progressBaseFrame === progressFillFrame,
        })
        : null,
      view: Object.freeze({
        visibleWidth: visible.width,
        visibleHeight: visible.height,
        designWidth: design.width,
        designHeight: design.height,
        scaleX: view.getScaleX(),
        scaleY: view.getScaleY(),
        viewportX: viewport.x,
        viewportY: viewport.y,
        viewportWidth: viewport.width,
        viewportHeight: viewport.height,
      }),
    });
  }

  renderOrderDiagnostics(): Readonly<CocosRenderOrderDiagnostics> {
    const orderedNodes = this.roots.runtimeRoot.children.filter((node) => node.isValid);
    const orderedChildren = orderedNodes.map((node) => node.name);
    const backgroundIndices = this.#backgroundNodes
      .filter((node) => node.isValid && node.parent === this.roots.runtimeRoot)
      .map((node) => node.getSiblingIndex());
    const backdropIndex = this.#temporaryTrayBackdropRoot.parent === this.roots.runtimeRoot
      ? this.#temporaryTrayBackdropRoot.getSiblingIndex()
      : -1;
    const boardIndex = this.roots.boardRoot.parent === this.roots.runtimeRoot
      ? this.roots.boardRoot.getSiblingIndex()
      : -1;
    const hudIndex = this.roots.hudRoot.parent === this.roots.runtimeRoot
      ? this.roots.hudRoot.getSiblingIndex()
      : -1;
    const activeOverlay = this.#resultRoot ?? this.#exitRoot;
    const activeOverlayIndex = activeOverlay?.parent === this.roots.runtimeRoot
      ? activeOverlay.getSiblingIndex()
      : null;
    const temporaryTray = this.#temporaryTray
      ? {
        name: this.#temporaryTray.name,
        parent: this.#temporaryTray.parent?.name ?? null,
        siblingIndex: this.#temporaryTray.getSiblingIndex(),
      }
      : null;
    const traySlots = this.#traySlotNodes.map((slot, slotIndex) => ({
      slotIndex,
      name: slot.name,
      parent: slot.parent?.name ?? null,
      siblingIndex: slot.getSiblingIndex(),
    }));
    const targetBoxes = this.#boxNodes.map((box, boxIndex) => ({
      boxIndex,
      name: box.name,
      parent: box.parent?.name ?? null,
      siblingIndex: box.getSiblingIndex(),
    }));
    const backdropCount = orderedChildren
      .filter((name) => name === 'TemporaryTrayBackdropRoot').length;
    const orderedBackgrounds = backgroundIndices.length === 3
      && backgroundIndices.every((index, position) =>
        index >= 0
        && index < backdropIndex
        && (position === 0 || backgroundIndices[position - 1] < index));
    const slotsBehindBoard = temporaryTray?.parent === 'TemporaryTrayBackdropRoot'
      && traySlots.length === 5
      && traySlots.every((slot) =>
        slot.parent === 'TemporaryTrayBackdropRoot'
        && slot.name === `TrayHole:${slot.slotIndex}`);
    const targetBoxesInHud = targetBoxes.length === 3
      && targetBoxes.every((box) =>
        box.parent === this.roots.hudRoot.name
        && box.name === `TargetBox:${box.boxIndex}`);
    const invariant = backdropCount === 1
      && orderedBackgrounds
      && backdropIndex < boardIndex
      && boardIndex < hudIndex
      && (activeOverlayIndex === null || hudIndex < activeOverlayIndex)
      && slotsBehindBoard
      && targetBoxesInHud;
    return createCocosRenderOrderDiagnostics({
      orderedChildren,
      indices: {
        backgrounds: backgroundIndices,
        temporaryTrayBackdropRoot: backdropIndex,
        boardRoot: boardIndex,
        hudRoot: hudIndex,
        activeOverlay: activeOverlayIndex,
      },
      invariant,
      temporaryTray,
      traySlots,
      targetBoxes,
    });
  }

  #disposeResult(): void {
    if (!this.#resultRoot) return;
    stopTweensRecursively(this.#resultRoot);
    if (this.#resultRoot.isValid) this.#resultRoot.destroy();
    this.#transientNodes.delete(this.#resultRoot);
    this.#resultRoot = null;
  }

  #disposeExit(reenableInput: boolean): void {
    if (this.#exitRoot) {
      Tween.stopAllByTarget(this.#exitRoot);
      if (this.#exitRoot.isValid) this.#exitRoot.destroy();
      this.#transientNodes.delete(this.#exitRoot);
      this.#exitRoot = null;
    }
    if (reenableInput) this.input.setEnabled(true);
  }

  #buildHud(displayNumber: number, snapshot: Readonly<DomainSnapshot>): void {
    const backgroundFill = new Node('GameplayBackgroundFill');
    backgroundFill.setParent(this.roots.runtimeRoot);
    backgroundFill.layer = this.roots.runtimeRoot.layer;
    const fillGraphics = backgroundFill.addComponent(Graphics);
    fillGraphics.fillColor = new Color(136, 214, 240, 255);
    const layout = hudLayout();
    fillGameplayBands(fillGraphics, layout.splitY);
    backgroundFill.setSiblingIndex(0);
    this.#backgroundNodes.push(backgroundFill);
    this.#track(backgroundFill);

    const background = spriteNode(
      'GameplayBackground',
      this.art.background,
      this.roots.runtimeRoot,
      720,
      1280,
    );
    background.setSiblingIndex(1);
    this.#backgroundNodes.push(background);
    this.#track(background);

    // The reference uses the pale source primitive above the board and the
    // cyan primitive below it.  The project has no large background bitmap;
    // these exact source colours preserve the authored split at every aspect.
    const skyFill = new Node('GameplaySkyFill');
    skyFill.setParent(this.roots.runtimeRoot);
    skyFill.layer = this.roots.runtimeRoot.layer;
    const skyGraphics = skyFill.addComponent(Graphics);
    skyGraphics.fillColor = new Color(220, 246, 255, 255);
    fillGameplaySky(skyGraphics, layout.splitY);
    skyFill.setSiblingIndex(2);
    this.#backgroundNodes.push(skyFill);
    this.#track(skyFill);
    this.#enforceRootRenderOrder();

    const titlePill = new Node('LevelTitlePill');
    titlePill.setParent(this.roots.hudRoot);
    titlePill.layer = this.roots.hudRoot.layer;
    titlePill.setPosition(0, layout.titleY);
    const titlePillTransform = titlePill.addComponent(UITransform);
    titlePillTransform.setContentSize(200, 44);
    const titlePillGraphics = titlePill.addComponent(Graphics);
    titlePillGraphics.fillColor = new Color(67, 89, 97, 255);
    titlePillGraphics.roundRect(-100, -22, 200, 44, 22);
    titlePillGraphics.fill();
    this.#track(titlePill);

    const title = labelNode(`Cấp độ : ${displayNumber}`, this.roots.hudRoot, 30, 240);
    title.node.setPosition(0, layout.titleY);
    title.color = new Color(255, 255, 255, 255);
    const titleOutline = title.node.addComponent(LabelOutline);
    titleOutline.width = 2;
    titleOutline.color = new Color(40, 62, 70, 255);
    this.#track(title.node);

    const close = spriteNode('Close', this.art.close, this.roots.hudRoot, 70, 70);
    // Source hierarchy: close is under `di_4` (y=415) at local y=163.205.
    // Keep the absolute portrait projection at the source y=578.205 so the
    // 70px close sprite lands at the reference top-left position.
    close.setPosition(-311.933, layout.closeY);
    this.input.registerCancel(close);
    this.#track(close);

    for (let index = 0; index < 3; index += 1) {
      const paletteId = snapshot.boxes[index]?.paletteId ?? 'yellow';
      const box = new Node(`TargetBox:${index}`);
      box.setParent(this.roots.hudRoot);
      box.layer = this.roots.hudRoot.layer;
      const boxTransform = box.addComponent(UITransform);
      boxTransform.setContentSize(84, 240);
      boxTransform.anchorX = 0;
      boxTransform.anchorY = 0.5;
      const mirrored = spriteNode(`TargetBoxHalf:${index}:mirrored`, this.art.targetBoxes[paletteId], box, 84, 240);
      const normal = spriteNode(`TargetBoxHalf:${index}:normal`, this.art.targetBoxes[paletteId], box, 84, 240);
      for (const half of [mirrored, normal]) {
        const transform = half.getComponent(UITransform);
        if (transform) { transform.anchorX = 0; transform.anchorY = 0.5; }
      }
      mirrored.setScale(-1, 1, 1);
      this.#boxHalfNodes.set(index, Object.freeze([mirrored, normal]));
      this.#track(mirrored);
      this.#track(normal);
      box.setPosition(BOX_X[index], layout.boxY);
      this.#boxNodes.push(box);
      this.#track(box);
      for (let slot = 0; slot < 3; slot += 1) {
        const hole = spriteNode(
          `TargetHole:${index}:${slot}`,
          this.art.hole,
          box,
          40,
          40,
        );
        const offset = BOX_SLOT_OFFSETS[slot];
        hole.setPosition(offset.x, offset.y);
        this.#track(hole);
      }
    }

    const tray = spriteNode(
      'TemporaryTray',
      this.art.tray,
      this.#temporaryTrayBackdropRoot,
      336,
      40,
    );
    tray.setPosition(0, layout.trayY);
    this.#temporaryTray = tray;
    this.#track(tray);
    for (let index = 0; index < 5; index += 1) {
      const hole = spriteNode(
        `TrayHole:${index}`,
        this.art.hole,
        this.#temporaryTrayBackdropRoot,
        40,
        40,
      );
      hole.setPosition(traySlotPosition(index));
      this.#traySlotNodes.push(hole);
      this.#track(hole);
    }

    const progress = spriteNode(
      'ProgressFrame',
      this.art.progressFrame,
      this.roots.hudRoot,
      148,
      96,
    );
    progress.setPosition(278, layout.progressFrameY);
    const progressSprite = progress.getComponent(Sprite);
    if (progressSprite) progressSprite.color = new Color(176, 176, 176, 255);
    this.#progressBaseSprite = progressSprite;
    this.#track(progress);
    const fillClip = new Node('ProgressFillClip');
    fillClip.setParent(this.roots.hudRoot);
    fillClip.layer = this.roots.hudRoot.layer;
    const fillClipTransform = fillClip.addComponent(UITransform);
    fillClipTransform.anchorX = 0.5;
    fillClipTransform.anchorY = 0;
    fillClipTransform.setContentSize(148, 0);
    const fillMask = fillClip.addComponent(Mask);
    fillMask.type = Mask.Type.RECT;
    fillClip.setPosition(278, layout.progressFrameY - 48);
    const fill = spriteNode(
      'ProgressFill',
      this.art.progressFrame,
      fillClip,
      148,
      96,
    );
    this.#progressFillSprite = fill.getComponent(Sprite);
    fill.setPosition(0, 48);
    this.#progressFill = fillClip;
    this.#progressFillTransform = fillClipTransform;
    this.#track(fill);
    this.#track(fillClip);
    const progressLabel = labelNode('Tiến độ 0%', this.roots.hudRoot, 26, 190);
    progressLabel.node.setPosition(265, layout.progressY);
    progressLabel.color = new Color(255, 255, 255, 255);
    const progressOutline = progressLabel.node.addComponent(LabelOutline);
    progressOutline.width = 3;
    progressOutline.color = new Color(63, 94, 106, 255);
    this.#progressLabel = progressLabel;
    this.#track(progressLabel.node);
    this.#enforceRootRenderOrder();
  }

  #updateProgress(snapshot: Readonly<DomainSnapshot>): void {
    if (this.#totalScrews <= 0) return;
    const completedScrewUnits = snapshot.completedTargetBoxCount * 3;
    const ratio = Math.max(0, Math.min(1, completedScrewUnits / this.#totalScrews));
    const reveal = verticalProgressReveal(ratio);
    if (this.#progressFill && this.#progressFillTransform) {
      this.#progressFillTransform.setContentSize(148, reveal.height);
    }
    if (this.#progressLabel) {
      const percent = Math.floor(ratio * 100);
      this.#progressLabel.string = `Tiến độ ${percent}%`;
    }
  }

  #buildTutorial(level: Parameters<CocosPresentationPort['mount']>[0]): void {
    const tutorial = level.snapshot.definition.tutorial as Readonly<{
      profileId: string;
      sourceRootNames: readonly string[];
    }>;
    if (tutorial.profileId !== 'tutorial.source-god-finger-v1') return;
    const sourceRootName = tutorial.sourceRootNames[0];
    let sourceRoot = level.board.tutorialRoots[0];
    for (const candidate of level.board.tutorialRoots) {
      if (candidate.name === sourceRootName) sourceRoot = candidate;
    }
    if (!sourceRoot || sourceRoot.name !== sourceRootName || !sourceRoot.active) {
      throw new Error(`Missing configured tutorial root ${sourceRootName}.`);
    }
    const guide = new Node(sourceRoot.name);
    guide.setParent(this.roots.boardRoot);
    guide.layer = this.roots.boardRoot.layer;
    guide.setPosition(
      sourceRoot.transform.x + level.board.rootOffsetX,
      sourceRoot.transform.y + BOARD_Y,
    );
    guide.angle = sourceRoot.transform.rotationDegrees;
    guide.setScale(sourceRoot.transform.scaleX, sourceRoot.transform.scaleY, 1);
    guide.addComponent(UITransform).setContentSize(180, 180);
    this.#track(guide);

    const circle = spriteNode('circle', this.art.hole, guide, 88, 88);
    const circle2 = spriteNode('circle2', this.art.hole, guide, 88, 88);
    const hand = spriteNode('hand', this.art.tutorialHand, guide);
    hand.setPosition(63.882, -71.1);
    this.#track(circle);
    this.#track(circle2);
    this.#track(hand);
    tween(circle).to(0.875, { scale: new Vec3(1.35, 1.35, 1) })
      .to(0.875, { scale: Vec3.ONE }).union().repeatForever().start();
    tween(circle2).delay(0.25).to(0.875, { scale: new Vec3(1.55, 1.55, 1) })
      .to(0.625, { scale: Vec3.ONE }).union().repeatForever().start();
    tween(hand).to(0.875, { position: new Vec3(63.882, -53.1, 0) })
      .to(0.875, { position: new Vec3(63.882, -71.1, 0) }).union().repeatForever().start();
    guide.on(Node.EventType.TOUCH_END, () => { guide.active = false; }, this);
  }

  #placeAtDestination(node: Node, destination: SettledScrewDestination): void {
    if (destination.kind === 'target-box') {
      const box = this.#boxNodes[destination.index];
      if (!box) return;
      node.setParent(box, true);
      const offset = BOX_SLOT_OFFSETS[destination.slot];
      node.setPosition(offset.x, offset.y);
      return;
    }
    node.setParent(this.roots.hudRoot, true);
    node.setPosition(traySlotPosition(destination.index));
  }

  #enforceRootRenderOrder(): void {
    let siblingIndex = 0;
    for (const background of this.#backgroundNodes) {
      if (background.isValid && background.parent === this.roots.runtimeRoot) {
        background.setSiblingIndex(siblingIndex);
        siblingIndex += 1;
      }
    }
    this.#temporaryTrayBackdropRoot.setSiblingIndex(siblingIndex);
    siblingIndex += 1;
    this.roots.boardRoot.setSiblingIndex(siblingIndex);
    siblingIndex += 1;
    this.roots.hudRoot.setSiblingIndex(siblingIndex);
    for (const overlay of [this.#resultRoot, this.#exitRoot]) {
      if (overlay?.isValid && overlay.parent === this.roots.runtimeRoot) {
        overlay.setSiblingIndex(this.roots.runtimeRoot.children.length - 1);
      }
    }
  }

  #track(node: Node): void {
    this.#transientNodes.add(node);
  }
}

function visibleHalfSize(): Readonly<{ width: number; height: number }> {
  const size = view.getVisibleSize();
  return Object.freeze({ width: Math.max(360, size.width / 2 + 24), height: Math.max(640, size.height / 2 + 24) });
}

function fillVisibleRect(graphics: Graphics): void {
  const visible = visibleHalfSize();
  graphics.fillRect(-visible.width, -visible.height, visible.width * 2, visible.height * 2);
}

function fillGameplayBands(graphics: Graphics, splitY: number): void {
  const visible = visibleHalfSize();
  graphics.fillRect(-visible.width, -visible.height, visible.width * 2, splitY + visible.height);
}

function fillGameplaySky(graphics: Graphics, splitY: number): void {
  const visible = visibleHalfSize();
  graphics.fillRect(-visible.width, splitY, visible.width * 2, visible.height - splitY);
}

function stopTweensRecursively(node: Node): void {
  Tween.stopAllByTarget(node);
  for (const child of node.children) stopTweensRecursively(child);
}

function spriteNode(
  name: string,
  frame: SpriteFrame,
  parent: Node,
  width = frame.originalSize.width,
  height = frame.originalSize.height,
): Node {
  const node = new Node(name);
  node.setParent(parent);
  node.layer = parent.layer;
  const transform = node.addComponent(UITransform);
  const sprite = node.addComponent(Sprite);
  // SpriteFrame assignment may restore the frame's trimmed size while the
  // Sprite is still RAW.  Select CUSTOM first, then apply the authored
  // projection size last so boxes/plates retain their requested dimensions.
  sprite.sizeMode = Sprite.SizeMode.CUSTOM;
  sprite.spriteFrame = frame;
  sprite.sizeMode = Sprite.SizeMode.CUSTOM;
  transform.setContentSize(width, height);
  return node;
}

function createResultSequence(
  name: string,
  parent: Node,
  frames: readonly SpriteFrame[],
  width: number,
  height: number,
  position: Readonly<Vec3>,
  scale: Readonly<Vec3>,
  startSeconds: number,
  stepSeconds: number,
  clearSeconds: number,
): Node {
  if (frames.length === 0) {
    throw new Error(`Result VFX sequence ${name} requires at least one supplied frame.`);
  }
  const node = spriteNode(name, frames[0], parent, width, height);
  node.setPosition(position);
  node.setScale(scale);
  const sprite = node.getComponent(Sprite);
  if (!sprite) {
    throw new Error(`Result VFX sequence ${name} requires a Sprite component.`);
  }

  // Keep the node alive so Cocos schedules the one-shot tween, but hide its
  // sprite until the authored start time. Every callback is teardown-safe:
  // dismissing the result overlay destroys the node and makes later callbacks
  // harmless rather than resurrecting terminal VFX.
  sprite.spriteFrame = null;
  let timeline = tween(node);
  if (startSeconds > 0) timeline = timeline.delay(startSeconds);
  frames.forEach((frame, index) => {
    timeline = timeline.call(() => {
      if (!node.isValid || !sprite.isValid) return;
      node.active = true;
      sprite.spriteFrame = frame;
    });
    if (index < frames.length - 1) timeline = timeline.delay(stepSeconds);
  });
  const finalFrameSeconds = startSeconds + stepSeconds * (frames.length - 1);
  timeline
    .delay(Math.max(0, clearSeconds - finalFrameSeconds))
    .call(() => {
      if (sprite.isValid) sprite.spriteFrame = null;
      if (node.isValid) node.active = false;
    })
    .start();
  return node;
}

function labelNode(text: string, parent: Node, fontSize: number, width = 360): Label {
  const node = new Node(`Label:${text}`);
  node.setParent(parent);
  node.layer = parent.layer;
  const transform = node.addComponent(UITransform);
  transform.setContentSize(width, fontSize + 16);
  const label = node.addComponent(Label);
  label.string = text;
  label.fontSize = fontSize;
  label.lineHeight = fontSize + 4;
  label.color = new Color(66, 88, 95, 255);
  label.horizontalAlign = HorizontalTextAlignment.CENTER;
  label.verticalAlign = VerticalTextAlignment.CENTER;
  return label;
}

function boxSlotPosition(boxIndex: number, slotIndex: number): Vec3 {
  const offset = BOX_SLOT_OFFSETS[Math.max(0, Math.min(2, slotIndex))];
  return new Vec3(BOX_X[boxIndex] + offset.x, hudLayout().boxY + offset.y, 0);
}

function traySlotPosition(index: number): Vec3 {
  return new Vec3(TRAY_X[index], hudLayout().trayY, 0);
}

function reservedBoxSlot(snapshot: Readonly<DomainSnapshot>, boxIndex: number): number {
  const box = snapshot.boxes[boxIndex];
  return Math.max(0, Math.min(2, (box?.committed ?? 0) + (box?.reserved ?? 0) - 1));
}

function targetBoxPaletteId(
  frames: Readonly<Record<PaletteId, SpriteFrame>>,
  frame: SpriteFrame | null,
): PaletteId | null {
  if (!frame) return null;
  for (const paletteId of Object.keys(frames) as PaletteId[]) {
    if (frames[paletteId] === frame) return paletteId;
  }
  return null;
}

function animate(
  node: Node,
  seconds: number,
  properties: Readonly<{ position?: Vec3; scale?: Vec3; angle?: number }>,
): Promise<boolean> {
  if (!node.isValid) return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: boolean): void => {
      if (settled) return;
      settled = true;
      clearTimeout(fallback);
      resolve(value);
    };
    const fallback = setTimeout(
      () => {
        Tween.stopAllByTarget(node);
        finish(false);
      },
      (Math.max(0, seconds) + 0.25) * 1000,
    );
    tween(node)
      .to(Math.max(0, seconds), properties)
      .call(() => finish(node.isValid))
      .start();
  });
}

function isDescendantOf(node: Node, ancestor: Node): boolean {
  let cursor: Node | null = node;
  while (cursor) {
    if (cursor === ancestor) return true;
    cursor = cursor.parent;
  }
  return false;
}

function point2(value: Readonly<Vec3> | undefined): Readonly<{ x: number; y: number }> {
  return Object.freeze({ x: value?.x ?? 0, y: value?.y ?? 0 });
}

function rigidBodyTypeName(
  type: number,
): 'static' | 'kinematic' | 'dynamic' | 'unknown' {
  if (type === ERigidBody2DType.Static) return 'static';
  if (type === ERigidBody2DType.Kinematic) return 'kinematic';
  if (type === ERigidBody2DType.Dynamic) return 'dynamic';
  return 'unknown';
}

function delay(seconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, seconds) * 1000);
  });
}

import {
  AudioClip,
  AudioSource,
  Color,
  Component,
  Graphics,
  HorizontalTextAlignment,
  Label,
  LabelOutline,
  Node,
  Sprite,
  SpriteFrame,
  Tween,
  UITransform,
  Vec3,
  VerticalTextAlignment,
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
  type CocosResultRewardKind,
  CocosSchedulingPort,
  DrainAnimationRequest,
  PresentationSyncReason,
  RejectionAnimationRequest,
  ReplacementAnimationRequest,
  TransferAnimationRequest,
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
  readonly progressFill: SpriteFrame;
  readonly tutorialHand: SpriteFrame;
  readonly plates: Readonly<Record<
    'Plate_3H_1' | 'Plate_3H_2' | 'Plate_4H_1' | 'Plate_5H_1',
    SpriteFrame
  >>;
  readonly screws: Readonly<Record<PaletteId, SpriteFrame>>;
  readonly targetBoxes: Readonly<Record<PaletteId, SpriteFrame>>;
  readonly resultPanel: SpriteFrame;
  readonly winBanner: SpriteFrame;
  readonly loseBanner: SpriteFrame;
  readonly resultButton: SpriteFrame;
  readonly rewardIcon: SpriteFrame;
  readonly winConfetti: SpriteFrame;
  readonly winConfettiWide: SpriteFrame;
  /** Imported source animation frames used for the terminal victory burst. */
  readonly winConfettiFrames: readonly SpriteFrame[];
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
  readonly dispose: () => void;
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
const BOX_Y = 381;
const BOX_SLOT_OFFSETS = Object.freeze([
  Object.freeze({ x: -40, y: -26 }),
  Object.freeze({ x: 40, y: -26 }),
  Object.freeze({ x: 0, y: 26 }),
]);
const TRAY_X = Object.freeze([-128, -64, 0, 64, 128] as const);
const TRAY_Y = 200;
// Packed reference GameScrewView.gameContent transform.
const BOARD_Y = -163.187;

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
  const input = new SceneInputPort();
  const physics = new ScenePhysicsPort();
  const audioPort = new SceneAudioPort(roots.runtimeRoot, audio);
  const presentation = new ScenePresentationPort(
    roots,
    art,
    input,
    options.onResultDismissed,
  );
  const scheduling = new SceneSchedulingPort(owner);
  let disposed = false;
  return Object.freeze({
    ports: Object.freeze({ input, physics, presentation, scheduling, audio: audioPort }),
    dispose: () => {
      if (disposed) return;
      disposed = true;
      input.disposeAll();
      scheduling.disposeAll();
      presentation.disposeAll();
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
        if (!this.#enabled || this.#handlers !== handlers) return;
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
  readonly #motions = new Map<string, {
    y: number;
    velocity: number;
    angle: number;
    angularVelocity: number;
  }>();
  readonly #supportPoints = new Map<string, ReadonlyMap<number, Readonly<{ x: number; y: number }>>>();

  configureLevel(level: Readonly<PreparedRuntimeLevel>): void {
    this.#supportPoints.clear();
    this.#motions.clear();
    for (const plate of level.board.plates) {
      const points = new Map<number, Readonly<{ x: number; y: number }>>();
      for (const hole of level.board.holes) {
        if (hole.plateId !== plate.id) continue;
        points.set(hole.holeIndex, Object.freeze({
          x: hole.localCenter.x,
          y: hole.localCenter.y,
        }));
      }
      this.#supportPoints.set(plate.id, points);
    }
  }

  bind(listener: (event: CocosPhysicsEvent) => Promise<void>): () => void {
    this.#listener = listener;
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      if (this.#listener === listener) this.#listener = null;
    };
  }

  async synchronize(snapshot: Readonly<DomainSnapshot>): Promise<void> {
    this.#snapshot = snapshot;
    const live = new Set(snapshot.plates.map((plate) => plate.id));
    for (const plate of snapshot.plates) {
      if (plate.lifecycle === 'removed') {
        this.#motions.delete(plate.id);
        continue;
      }
      const current = this.#motions.get(plate.id);
      if (!current) {
        this.#motions.set(plate.id, {
          y: plate.transform.y,
          velocity: plate.lifecycle === 'falling' ? 450 : 0,
          angle: plate.transform.rotationDegrees,
          angularVelocity: 0,
        });
      }
    }
    for (const id of this.#motions.keys()) if (!live.has(id)) this.#motions.delete(id);
  }

  samplePlateMotions(): readonly Readonly<CocosPlateMotionSample>[] {
    const snapshot = this.#snapshot;
    if (!snapshot) return Object.freeze([]);
    // The driver samples once per second. Integrate that full interval here;
    // ScenePresentationPort interpolates the resulting transform over the
    // same interval so the player sees continuous motion.
    const dt = 1;
    return Object.freeze(snapshot.plates
      .filter((plate) => plate.lifecycle !== 'removed')
      .map((plate) => {
        const motion = this.#motions.get(plate.id) ?? {
          y: plate.transform.y,
          velocity: 0,
          angle: plate.transform.rotationDegrees,
          angularVelocity: 0,
        };
        if (plate.lifecycle === 'released' || plate.lifecycle === 'falling') {
          // A released plate has no remaining support. Integrate at 15 Hz
          // with a faster gravity ramp so the fall reads as physical rather
          // than a slow one-second teleport.
          motion.velocity = Math.min(4800, motion.velocity + 3600 * dt);
          // Leave one maintenance interval above the strict -900 removal
          // boundary so the presentation can visibly interpolate the fall
          // before the domain settles the plate as removed.
          motion.y = motion.y <= -850
            ? -901
            : Math.max(-850, motion.y - motion.velocity * dt);
          motion.angularVelocity = Math.min(300, motion.angularVelocity + 420 * dt);
          motion.angle += motion.angularVelocity * dt;
        } else {
          // While at least one screw remains, keep the plate attached and
          // settle it around the surviving support centroid. This produces
          // the reference hinge/tilt behaviour without inventing a second
          // authoritative physics simulation in the domain.
          const supports = this.#supportPoints.get(plate.id);
          const present = snapshot.holes
            .filter((hole) => hole.plateId === plate.id
              && (hole.lifecycle === 'present' || hole.lifecycle === 'reserved'));
          if (supports && supports.size > 0 && present.length > 0 && present.length < supports.size) {
            const centroidX = present.reduce(
              (sum, hole) => sum + (supports.get(hole.holeIndex)?.x ?? 0),
              0,
            ) / present.length;
            const targetAngle = Math.max(-16, Math.min(16, -centroidX * 0.12));
            const targetY = plate.transform.y - Math.abs(targetAngle) * 0.45;
            motion.angle += (targetAngle - motion.angle) * 0.32;
            motion.y += (targetY - motion.y) * 0.32;
          } else {
            motion.angle += (plate.transform.rotationDegrees - motion.angle) * 0.32;
            motion.y += (plate.transform.y - motion.y) * 0.32;
          }
          motion.velocity = 0;
          motion.angularVelocity = 0;
        }
        this.#motions.set(plate.id, motion);
        return Object.freeze({
          plateId: plate.id,
          transform: Object.freeze({ ...plate.transform, y: motion.y, rotationDegrees: motion.angle }),
          dynamic: plate.lifecycle === 'released' || plate.lifecycle === 'falling',
        });
      }));
  }
}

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
  readonly #plateNodes = new Map<string, Node>();
  readonly #screwNodes = new Map<string, Node>();
  readonly #boxNodes: Node[] = [];
  readonly #traySlotNodes: Node[] = [];
  readonly #screwBoardPositions = new Map<string, Vec3>();
  readonly #screwDestinations = new Map<string, SettledScrewDestination>();
  readonly #transientNodes = new Set<Node>();
  #progressFill: Node | null = null;
  #progressLabel: Label | null = null;
  #totalScrews = 0;
  #rootOffsetX = 0;
  #resultRoot: Node | null = null;
  #exitRoot: Node | null = null;

  constructor(
    private readonly roots: Readonly<CocosBaseSceneRoots>,
    private readonly art: Readonly<CocosBaseSceneArt>,
    private readonly input: SceneInputPort,
    private readonly onResultDismissed: ((outcome: BaseResultOutcome) => void) | undefined,
  ) {}

  async mount(
    level: Parameters<CocosPresentationPort['mount']>[0],
    snapshot: Readonly<DomainSnapshot>,
  ): Promise<void> {
    this.disposeAll();
    this.#totalScrews = level.board.holes.length;
    this.#rootOffsetX = level.board.rootOffsetX;
    this.#buildHud(level.snapshot.identity.levelIndex + 1, snapshot);
    this.#buildTutorial(level);

    const plateById = new Map(level.board.plates.map((plate) => [plate.id, plate]));
    for (const plate of level.board.plates) {
      const node = spriteNode(
        `Plate:${plate.id}`,
        this.art.plates[plate.archetypeId],
        this.roots.boardRoot,
      );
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
      const plate = plateById.get(hole.plateId);
      if (!plate) throw new Error(`Missing plate projection for ${hole.id}.`);
      const local = transformPoint(
        hole.localCenter.x,
        hole.localCenter.y,
        plate.transform.rotationDegrees,
        plate.transform.scaleX,
        plate.transform.scaleY,
      );
      const node = spriteNode(
        `Screw:${hole.id}`,
        this.art.screws[hole.paletteId],
        this.roots.boardRoot,
        54,
        54,
      );
      node.setPosition(
        plate.transform.x + level.board.rootOffsetX + local.x,
        plate.transform.y + BOARD_Y + local.y,
      );
      this.#screwBoardPositions.set(hole.id, node.position.clone());
      this.#screwNodes.set(hole.id, node);
      this.input.registerHole(hole.id, node);
      this.#track(node);
    }
    let siblingIndex = 0;
    for (const plate of level.board.plates) {
      this.#plateNodes.get(plate.id)?.setSiblingIndex(siblingIndex++);
      for (const holeId of plate.holeIds) {
        this.#screwNodes.get(holeId)?.setSiblingIndex(siblingIndex++);
      }
    }
    await this.synchronize(snapshot, 'maintenance');
  }

  async synchronize(
    snapshot: Readonly<DomainSnapshot>,
    reason: PresentationSyncReason,
  ): Promise<void> {
    for (const plate of snapshot.plates) {
      const node = this.#plateNodes.get(plate.id);
      if (!node) continue;
      node.active = plate.lifecycle !== 'removed';
      if (node.active) {
        const target = new Vec3(
          plate.transform.x + this.#rootOffsetX,
          plate.transform.y + BOARD_Y,
          0,
        );
        if (reason === 'maintenance'
          && (plate.lifecycle === 'released' || plate.lifecycle === 'falling')) {
          Tween.stopAllByTarget(node);
          tween(node)
            .to(0.92, { position: target, angle: plate.transform.rotationDegrees })
            .start();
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
        const boardPosition = this.#screwBoardPositions.get(hole.id);
        node.setParent(this.roots.boardRoot, true);
        if (boardPosition) node.setPosition(boardPosition);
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
      const sprite = node.getComponent(Sprite);
      if (sprite && box.paletteId) sprite.spriteFrame = this.art.targetBoxes[box.paletteId];
      node.active = box.lifecycle !== 'inactive';
      if (box.lifecycle !== 'replacing') node.setPosition(BOX_X[box.index], BOX_Y);
    }
    this.#updateProgress(snapshot);
  }

  async animateTransferLift(request: Readonly<TransferAnimationRequest>): Promise<boolean> {
    const node = this.#screwNodes.get(request.transfer.holeId);
    if (!node) return false;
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
    const oldOccupants = Array.from(this.#screwDestinations.entries())
      .filter(([, destination]) =>
        destination.kind === 'target-box' && destination.index === request.action.boxIndex);
    const departed = await animate(node, request.timing.departureSeconds, {
      position: new Vec3(origin.x, request.timing.departureTargetY, origin.z),
    });
    if (!departed) return false;
    // Once the full box has left, consume its screws immediately. Do not
    // serialize the next drain behind stale occupant sprites or a visible
    // replacement delay.
    for (const [holeId] of oldOccupants) {
      const occupant = this.#screwNodes.get(holeId);
      if (occupant) occupant.active = false;
    }
    await delay(request.timing.replacementDelaySeconds);
    if (request.action.replacementPaletteId) {
      const sprite = node.getComponent(Sprite);
      if (sprite) sprite.spriteFrame = this.art.targetBoxes[request.action.replacementPaletteId];
      node.active = true;
      node.setPosition(origin.x, request.timing.replacementStartY, origin.z);
      const entered = await animate(node, request.timing.replacementEnterSeconds, {
        position: new Vec3(origin.x, request.timing.replacementEndY + BOX_Y, origin.z),
      });
      if (!entered) {
        for (const [holeId] of oldOccupants) {
          const occupant = this.#screwNodes.get(holeId);
          if (occupant) occupant.active = true;
        }
        return false;
      }
      await delay(request.timing.replacementActivationSeconds);
    } else {
      node.active = false;
    }
    for (const [holeId] of oldOccupants) this.#screwDestinations.delete(holeId);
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
      slot: reservedBoxSlot(request.snapshot, request.action.boxIndex),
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
    dim.fillRect(-360, -640, 720, 1280);
    this.#resultRoot = root;
    this.#track(root);

    const panel = spriteNode('ResultPanel', this.art.resultPanel, root, 616, 436);
    panel.setPosition(0, -10);
    panel.setScale(0.9, 0.9, 1);
    tween(panel).to(0.16, { scale: Vec3.ONE }).start();
    this.#track(panel);

    if (outcome === 'passed') {
      const confetti = spriteNode('ResultConfetti', this.art.winConfetti, root, 620, 336);
      confetti.setPosition(0, 170);
      confetti.setScale(0.82, 0.82, 1);
      const confettiSprite = confetti.getComponent(Sprite);
      const frames = this.art.winConfettiFrames;
      const burst = tween(confetti).to(0.16, { scale: Vec3.ONE });
      for (const frame of frames) {
        burst.delay(0.075).call(() => {
          if (confettiSprite) confettiSprite.spriteFrame = frame;
        });
      }
      burst.start();
      this.#track(confetti);
      const confettiWide = spriteNode('ResultConfettiWide', this.art.winConfettiWide, root, 620, 336);
      confettiWide.setPosition(0, 168);
      confettiWide.setScale(-1, 1, 1);
      tween(confettiWide).to(0.28, { scale: new Vec3(-1, 1, 1) }).start();
      this.#track(confettiWide);
    }
    const banner = spriteNode(
      'ResultBanner',
      outcome === 'passed' ? this.art.winBanner : this.art.loseBanner,
      root,
      530,
      355,
    );
    banner.setPosition(0, 160);
    banner.setScale(0.82, 0.82, 1);
    tween(banner).to(0.2, { scale: Vec3.ONE }).start();
    this.#track(banner);
    const title = labelNode(outcome === 'passed' ? 'Chiến thắng' : 'Thất bại', root, 42);
    title.node.setPosition(0, 148);
    title.color = new Color(255, 255, 255, 255);
    const titleOutline = title.node.addComponent(LabelOutline);
    titleOutline.width = 4;
    titleOutline.color = new Color(86, 34, 37, 255);
    this.#track(title.node);
    // Gearbox/Post owns the factual reward grant; Base only projects the
    // supplied presentation context into the terminal result body.
    if (outcome === 'passed' && rewardKind !== 'none') {
      const rewardTitle = labelNode(
        rewardKind === 'first-clear' ? 'Tiền thưởng lần đầu' : 'Đã vượt ải',
        root,
        27,
        480,
      );
      rewardTitle.node.setPosition(0, 35);
      rewardTitle.color = rewardKind === 'first-clear'
        ? new Color(245, 181, 40, 255)
        : new Color(93, 133, 173, 255);
      const rewardTitleOutline = rewardTitle.node.addComponent(LabelOutline);
      rewardTitleOutline.width = 2;
      rewardTitleOutline.color = new Color(255, 255, 255, 220);
      this.#track(rewardTitle.node);

      if (rewardKind === 'first-clear') {
        const reward = spriteNode('ResultRewardIcon', this.art.rewardIcon, root, 116, 116);
        reward.setPosition(0, -26);
        this.#track(reward);
        const multiplier = labelNode('X2', root, 28, 100);
        multiplier.node.setPosition(0, -105);
        multiplier.color = new Color(78, 126, 173, 255);
        const multiplierOutline = multiplier.node.addComponent(LabelOutline);
        multiplierOutline.width = 2;
        multiplierOutline.color = new Color(255, 255, 255, 255);
        this.#track(multiplier.node);
      }
    } else if (outcome === 'failed') {
      const noReward = labelNode('Chưa có phần thưởng', root, 24, 420);
      noReward.node.setPosition(0, -20);
      noReward.color = new Color(98, 112, 126, 255);
      this.#track(noReward.node);
    }
    const button = spriteNode('ResultButton', this.art.resultButton, root, 220, 88);
    button.setPosition(0, -150);
    const buttonLabel = labelNode(outcome === 'passed' ? 'Tiếp tục' : 'Trở lại', button, 27);
    buttonLabel.node.setPosition(0, 0);
    buttonLabel.color = new Color(255, 255, 255, 255);
    const buttonOutline = buttonLabel.node.addComponent(LabelOutline);
    buttonOutline.width = 2;
    buttonOutline.color = new Color(41, 110, 44, 255);
    this.#track(button);
    this.#track(buttonLabel.node);
    button.on(Node.EventType.TOUCH_END, () => {
      this.#disposeResult();
      this.onResultDismissed?.(outcome);
    }, this);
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
    dim.fillRect(-360, -640, 720, 1280);
    this.#exitRoot = root;
    this.#track(root);

    const panel = spriteNode('ExitPanel', this.art.resultPanel, root, 560, 360);
    panel.setPosition(0, 0);
    this.#track(panel);
    const title = labelNode('Thật đáng tiếc', root, 36, 500);
    title.node.setPosition(0, 105);
    title.color = new Color(75, 78, 88, 255);
    this.#track(title.node);
    const body = labelNode('Bạn có chắc muốn thoát không?', root, 24, 500);
    body.node.setPosition(0, 46);
    body.color = new Color(87, 111, 133, 255);
    this.#track(body.node);

    const keepPlaying = spriteNode('ExitContinueButton', this.art.resultButton, root, 190, 76);
    keepPlaying.setPosition(-105, -104);
    this.#track(keepPlaying);
    const keepLabel = labelNode('Tiếp tục', keepPlaying, 24, 170);
    keepLabel.node.setPosition(0, 0);
    keepLabel.color = new Color(255, 255, 255, 255);
    this.#track(keepLabel.node);
    keepPlaying.on(Node.EventType.TOUCH_END, () => {
      this.#disposeExit(true);
    }, this);

    const abandon = spriteNode('ExitAbandonButton', this.art.resultButton, root, 190, 76);
    abandon.setPosition(105, -104);
    abandon.setScale(0.96, 0.96, 1);
    this.#track(abandon);
    const abandonLabel = labelNode('Từ bỏ', abandon, 24, 170);
    abandonLabel.node.setPosition(0, 0);
    abandonLabel.color = new Color(255, 255, 255, 255);
    this.#track(abandonLabel.node);
    abandon.on(Node.EventType.TOUCH_END, () => {
      this.#disposeExit(false);
      onConfirm();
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
      if (node.isValid) node.destroy();
    }
    this.#transientNodes.clear();
    this.#plateNodes.clear();
    this.#screwNodes.clear();
    this.#screwBoardPositions.clear();
    this.#screwDestinations.clear();
    this.#boxNodes.length = 0;
    this.#traySlotNodes.length = 0;
    this.#progressFill = null;
    this.#progressLabel = null;
  }

  #disposeResult(): void {
    if (!this.#resultRoot) return;
    Tween.stopAllByTarget(this.#resultRoot);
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
    fillGraphics.fillRect(-360, -640, 720, 780);
    backgroundFill.setSiblingIndex(0);
    this.#track(backgroundFill);

    const background = spriteNode(
      'GameplayBackground',
      this.art.background,
      this.roots.runtimeRoot,
      720,
      1280,
    );
    background.setSiblingIndex(1);
    this.#track(background);

    // The reference uses the pale source primitive above the board and the
    // cyan primitive below it.  The project has no large background bitmap;
    // these exact source colours preserve the authored split at every aspect.
    const skyFill = new Node('GameplaySkyFill');
    skyFill.setParent(this.roots.runtimeRoot);
    skyFill.layer = this.roots.runtimeRoot.layer;
    const skyGraphics = skyFill.addComponent(Graphics);
    skyGraphics.fillColor = new Color(220, 246, 255, 255);
    skyGraphics.fillRect(-360, 140, 720, 500);
    skyFill.setSiblingIndex(2);
    this.#track(skyFill);

    const titlePill = new Node('LevelTitlePill');
    titlePill.setParent(this.roots.hudRoot);
    titlePill.layer = this.roots.hudRoot.layer;
    titlePill.setPosition(0, 548);
    const titlePillTransform = titlePill.addComponent(UITransform);
    titlePillTransform.setContentSize(200, 44);
    const titlePillGraphics = titlePill.addComponent(Graphics);
    titlePillGraphics.fillColor = new Color(67, 89, 97, 255);
    titlePillGraphics.roundRect(-100, -22, 200, 44, 22);
    titlePillGraphics.fill();
    this.#track(titlePill);

    const title = labelNode(`Cấp độ : ${displayNumber}`, this.roots.hudRoot, 30, 240);
    title.node.setPosition(0, 548);
    title.color = new Color(255, 255, 255, 255);
    const titleOutline = title.node.addComponent(LabelOutline);
    titleOutline.width = 2;
    titleOutline.color = new Color(40, 62, 70, 255);
    this.#track(title.node);

    const close = spriteNode('Close', this.art.close, this.roots.hudRoot, 70, 70);
    // Source hierarchy: close is under `di_4` (y=415) at local y=163.205.
    // Keep the absolute portrait projection at the source y=578.205 so the
    // 70px close sprite lands at the reference top-left position.
    close.setPosition(-311.933, 578.205);
    this.input.registerCancel(close);
    this.#track(close);

    for (let index = 0; index < 3; index += 1) {
      const paletteId = snapshot.boxes[index]?.paletteId ?? 'yellow';
      const box = spriteNode(
        `TargetBox:${index}`,
        this.art.targetBoxes[paletteId],
        this.roots.hudRoot,
        168,
        240,
      );
      box.setPosition(BOX_X[index], BOX_Y);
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

    const tray = spriteNode('TemporaryTray', this.art.tray, this.roots.hudRoot, 336, 40);
    tray.setPosition(0, TRAY_Y);
    this.#track(tray);
    for (let index = 0; index < 5; index += 1) {
      const hole = spriteNode(
        `TrayHole:${index}`,
        this.art.hole,
        this.roots.hudRoot,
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
    progress.setPosition(278, 202);
    this.#track(progress);
    const fill = spriteNode(
      'ProgressFill',
      this.art.progressFill,
      this.roots.hudRoot,
      148,
      40,
    );
    fill.setPosition(278, 162);
    this.#progressFill = fill;
    this.#track(fill);
    const progressLabel = labelNode('Tiến độ 0%', this.roots.hudRoot, 26, 190);
    progressLabel.node.setPosition(265, 162);
    progressLabel.color = new Color(255, 255, 255, 255);
    const progressOutline = progressLabel.node.addComponent(LabelOutline);
    progressOutline.width = 3;
    progressOutline.color = new Color(63, 94, 106, 255);
    this.#progressLabel = progressLabel;
    this.#track(progressLabel.node);
  }

  #updateProgress(snapshot: Readonly<DomainSnapshot>): void {
    if (this.#totalScrews <= 0) return;
    const completedScrewUnits = snapshot.completedTargetBoxCount * 3;
    const ratio = Math.max(0, Math.min(1, completedScrewUnits / this.#totalScrews));
    if (this.#progressFill) {
      this.#progressFill.setScale(Math.max(0.001, ratio), 1, 1);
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

  #track(node: Node): void {
    this.#transientNodes.add(node);
  }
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
  transform.setContentSize(width, height);
  const sprite = node.addComponent(Sprite);
  sprite.spriteFrame = frame;
  sprite.sizeMode = Sprite.SizeMode.CUSTOM;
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
  return new Vec3(BOX_X[boxIndex] + offset.x, BOX_Y + offset.y, 0);
}

function traySlotPosition(index: number): Vec3 {
  return new Vec3(TRAY_X[index], TRAY_Y, 0);
}

function reservedBoxSlot(snapshot: Readonly<DomainSnapshot>, boxIndex: number): number {
  const box = snapshot.boxes[boxIndex];
  return Math.max(0, Math.min(2, (box?.committed ?? 0) + (box?.reserved ?? 0) - 1));
}

function transformPoint(
  x: number,
  y: number,
  rotationDegrees: number,
  scaleX: number,
  scaleY: number,
): Readonly<{ x: number; y: number }> {
  const radians = rotationDegrees * Math.PI / 180;
  const sx = x * scaleX;
  const sy = y * scaleY;
  return Object.freeze({
    x: sx * Math.cos(radians) - sy * Math.sin(radians),
    y: sx * Math.sin(radians) + sy * Math.cos(radians),
  });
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

function delay(seconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, seconds) * 1000);
  });
}

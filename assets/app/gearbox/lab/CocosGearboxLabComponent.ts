import {
  _decorator,
  Button,
  Color,
  Component,
  Label,
  LabelOutline,
  Node,
  ResolutionPolicy,
  Sprite,
  view,
} from 'cc';

import { err, ok, type Result } from '../../../game-kit/src/core/result.ts';
import {
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  type LevelCatalogCapability,
} from '../../contracts/level-catalog.ts';
import { sha256Utf8 } from '../../gameplay/crypto/sha256.ts';
import { CocosBaseLayerComponent } from '../../gameplay/presentation/CocosBaseLayerComponent.ts';
import type {
  SelectorModelError,
  SelectorProjection,
} from '../SelectorModel.ts';
import type {
  ScrewPuzzleGearboxRunResult,
} from '../ScrewPuzzleGearbox.ts';
import {
  DEFAULT_GEARBOX_LAB_SCENARIO,
  createGearboxLabController,
  type GearboxLabController,
  type GearboxLabControllerError,
  type GearboxLabControllerScenario,
  type GearboxLabControllerSnapshot,
  type GearboxLabRuntimeMarker,
} from './GearboxLabController.ts';
import type { GearboxError } from '../../../game-kit/src/core/Gearbox.ts';

const { ccclass, property } = _decorator;

export interface CocosGearboxLabComponentError {
  readonly code:
    | 'lab-not-ready'
    | 'lab-busy'
    | 'lab-destroyed'
    | 'lab-configuration-error';
  readonly message: string;
  readonly cause?: unknown;
}

export interface CocosGearboxLabState {
  readonly componentStatus:
    | 'initializing'
    | 'ready'
    | 'error'
    | 'destroyed';
  readonly controller: Readonly<GearboxLabControllerSnapshot> | null;
  readonly error: unknown | null;
}

export interface CocosGearboxLabBridge {
  state(): Readonly<CocosGearboxLabState>;
  loadScenario(value: unknown): Result<
    Readonly<CocosGearboxLabState>,
    GearboxLabControllerError | CocosGearboxLabComponentError
  >;
  select(levelIndex: unknown): Result<
    Readonly<SelectorProjection>,
    SelectorModelError | CocosGearboxLabComponentError
  >;
  previous(): Result<
    Readonly<SelectorProjection>,
    SelectorModelError | CocosGearboxLabComponentError
  >;
  next(): Result<
    Readonly<SelectorProjection>,
    SelectorModelError | CocosGearboxLabComponentError
  >;
  challenge(): Promise<Result<
    ScrewPuzzleGearboxRunResult,
    GearboxError | CocosGearboxLabComponentError
  >>;
  cancel(): boolean;
  reset(): Result<
    Readonly<CocosGearboxLabState>,
    GearboxLabControllerError | CocosGearboxLabComponentError
  >;
}

/**
 * Thin Cocos owner for startup, explicit Base wiring and the objective runtime
 * bridge. All selector/Preparation/Post behavior stays in the pure controller.
 */
@ccclass('CocosGearboxLabComponent')
export class CocosGearboxLabComponent extends Component {
  @property({
    type: CocosBaseLayerComponent,
    tooltip: 'Explicit Stage 2 production Base component used by Gearbox.',
  })
  baseLayer: CocosBaseLayerComponent | null = null;

  @property({ type: Node, tooltip: 'Owned Gearbox selector presentation root.' })
  selectorRoot: Node | null = null;

  @property({ type: Label, tooltip: 'One-based selected-level label.' })
  selectedLevelLabel: Label | null = null;

  @property({ type: Label, tooltip: 'Selector title label.' })
  titleLabel: Label | null = null;

  @property({ type: Label, tooltip: 'Selector instruction label.' })
  instructionLabel: Label | null = null;

  @property({ type: Label, tooltip: 'First-clear reward heading label.' })
  firstClearHeadingLabel: Label | null = null;

  @property({ type: Label, tooltip: 'Reward multiplier label.' })
  rewardMultiplierLabel: Label | null = null;

  @property({ type: Label, tooltip: 'Challenge button label.' })
  challengeLabel: Label | null = null;

  @property({ type: Button, tooltip: 'Challenge action bound to Gearbox.' })
  challengeButton: Button | null = null;

  @property({
    type: Sprite,
    tooltip: 'Challenge artwork grays only for the locked state.',
  })
  challengeButtonSprite: Sprite | null = null;

  @property({
    type: LabelOutline,
    tooltip: 'Challenge label outline switched by selector lock state.',
  })
  challengeLabelOutline: LabelOutline | null = null;

  @property({ type: Button, tooltip: 'Finite previous-level action.' })
  previousLevelButton: Button | null = null;

  @property({ type: Button, tooltip: 'Finite next-level action.' })
  nextLevelButton: Button | null = null;

  @property({ type: Node, tooltip: 'Baked Chưa mở khóa callout.' })
  lockedStateCallout: Node | null = null;

  @property({ type: Node, tooltip: 'Baked Đã vượt ải callout.' })
  completedStateCallout: Node | null = null;

  #componentStatus: CocosGearboxLabState['componentStatus'] = 'initializing';
  #controller: GearboxLabController | null = null;
  #catalog: LevelCatalogCapability | null = null;
  #lastError: unknown | null = null;
  #bridge: Readonly<CocosGearboxLabBridge> | null = null;
  #controlsBound = false;
  // Base resolves its factual run as soon as the terminal overlay is shown.
  // Keep the overlay-owned Base layer visible until the player dismisses it.
  #resultDismissalPending = false;
  #resultDismissUnsubscribe: (() => void) | null = null;

  protected override onLoad(): void {
    // The packed reference Canvas uses fitWidth=true/fitHeight=false.
    // FIXED_WIDTH therefore preserves its portrait composition while the
    // cyan page background fills any intentional top/bottom bands.
    view.setDesignResolutionSize(720, 1280, ResolutionPolicy.FIXED_WIDTH);
    applyPortraitPageBackground();
    this.#applyStaticText();
    // Cocos Creator 3.8 Sprite does not expose the legacy flipX property.
    // Apply the direction on the owning Node transform so the baked scene
    // remains correct even before the controller reaches its first render.
    this.#applyArrowOrientation();
    this.#initializePendingSelectorPresentation();
    this.#bindControls();
    this.#setVisibleLayer('selector');
    this.#bridge = Object.freeze({
      state: () => this.state(),
      loadScenario: (value: unknown) => this.loadScenario(value),
      select: (levelIndex: unknown) => this.select(levelIndex),
      previous: () => this.previous(),
      next: () => this.next(),
      challenge: () => this.challenge(),
      cancel: () => this.cancel(),
      reset: () => this.reset(),
    });
    gearboxLabHost().__GIAI_DO_VIT_GEARBOX_LAB__ = this.#bridge;
    void this.#initialize();
  }

  state(): Readonly<CocosGearboxLabState> {
    return Object.freeze({
      componentStatus: this.#componentStatus,
      controller: this.#controller?.state() ?? null,
      error: this.#lastError,
    });
  }

  getLabBridge(): Readonly<CocosGearboxLabBridge> | null {
    return this.#bridge;
  }

  loadScenario(value: unknown) {
    if (this.#componentStatus === 'destroyed') {
      return err(componentError(
        'lab-destroyed',
        'GearboxLab cannot load a scenario after destruction.',
      ));
    }
    const ready = this.#readyDependencies();
    if (!ready.ok) return ready;
    if (ready.value.controller.running) {
      return err(componentError(
        'lab-busy',
        'GearboxLab cannot replace mock state during an active run.',
      ));
    }
    const replacement = createGearboxLabController({
      catalog: ready.value.catalog,
      base: this.#basePort(ready.value.base),
      markerSink: (marker, detail) => printMarker(marker, detail),
    }, value);
    if (!replacement.ok) {
      this.#lastError = replacement.error;
      printMarker('ERROR', replacement.error);
      return replacement;
    }
    // A successful scenario replacement is a fresh Lab session. Detach any
    // terminal-overlay observer from the previous session before publishing
    // the new Level-1 selector so a late dismissal cannot repaint stale state.
    this.#discardPendingResultDismissal();
    this.#controller = replacement.value;
    this.#lastError = null;
    this.#componentStatus = 'ready';
    this.#renderFromController();
    return ok(this.state());
  }

  select(levelIndex: unknown) {
    const controller = this.#readyController();
    const selected = controller.ok
      ? controller.value.select(levelIndex)
      : controller;
    if (selected.ok) this.#renderFromController();
    return selected;
  }

  previous() {
    const controller = this.#readyController();
    const selected = controller.ok ? controller.value.previous() : controller;
    if (selected.ok) this.#renderFromController();
    return selected;
  }

  next() {
    const controller = this.#readyController();
    const selected = controller.ok ? controller.value.next() : controller;
    if (selected.ok) this.#renderFromController();
    return selected;
  }

  async challenge(): Promise<Result<
    ScrewPuzzleGearboxRunResult,
    GearboxError | CocosGearboxLabComponentError
  >> {
    const controller = this.#readyController();
    if (!controller.ok) return controller;
    const selection = controller.value.state().selection;
    // Result presentation is owned by Base, while the selector owns whether
    // this is a first-clear or replay presentation. Keep this context typed
    // and presentation-only; progression grants still belong to Gearbox Post.
    this.baseLayer?.setResultRewardKind(
      selection.stateKind === 'completed' ? 'replay' : 'first-clear',
    );
    this.#renderSelector(selection, true);
    try {
      return await controller.value.challenge();
    } finally {
      // Gearbox's pure controller returns to its selector view immediately
      // after Base reports a terminal outcome.  The player-facing Base result
      // overlay is still active, so do not hide it until its Continue/Back
      // action invokes the explicit result-dismiss hook.
      if (this.#resultDismissalPending) {
        this.#setVisibleLayer('base');
      } else {
        this.#renderFromController();
      }
    }
  }

  cancel(): boolean {
    return this.#controller?.cancel() ?? false;
  }

  reset() {
    return this.loadScenario(DEFAULT_GEARBOX_LAB_SCENARIO);
  }

  protected override onDestroy(): void {
    this.#discardPendingResultDismissal();
    this.#unbindControls();
    this.#controller?.cancel();
    const host = gearboxLabHost();
    if (host.__GIAI_DO_VIT_GEARBOX_LAB__ === this.#bridge) {
      delete host.__GIAI_DO_VIT_GEARBOX_LAB__;
    }
    this.#bridge = null;
    this.#controller = null;
    this.#catalog = null;
    this.#lastError = null;
    this.#componentStatus = 'destroyed';
  }

  async #initialize(): Promise<void> {
    const base = this.baseLayer;
    if (!base) {
      this.#fail(componentError(
        'lab-configuration-error',
        'CocosGearboxLabComponent requires an explicit Base component reference.',
      ));
      return;
    }
    const bindingError = this.#bindingError(base);
    if (bindingError) {
      this.#fail(bindingError);
      return;
    }

    const baseError = await base.initializeRuntime();
    if (this.#componentStatus === 'destroyed') return;
    if (baseError) {
      this.#fail(componentError(
        'lab-configuration-error',
        'GearboxLab waited for Base initialization, but Base rejected its configured runtime.',
        baseError,
      ));
      return;
    }
    if (!base.levelCatalog) {
      this.#fail(componentError(
        'lab-configuration-error',
        'The initialized Base component has no serialized level catalog.',
      ));
      return;
    }

    const summary = createLevelCatalogSummary(
      base.levelCatalog.json,
      sha256Utf8,
    );
    if (!summary.ok) {
      this.#fail(componentError(
        'lab-configuration-error',
        'GearboxLab could not validate the Base serialized level catalog.',
        summary.error,
      ));
      return;
    }
    const catalog: LevelCatalogCapability = Object.freeze({
      getSummary: () => summary.value,
      getAvailability: (levelIndex) =>
        getLevelCatalogAvailability(summary.value, levelIndex),
    });
    this.#catalog = catalog;
    const created = createGearboxLabController({
      catalog,
      base: this.#basePort(base),
      markerSink: (marker, detail) => printMarker(marker, detail),
    }, DEFAULT_GEARBOX_LAB_SCENARIO);
    if (!created.ok) {
      this.#fail(created.error);
      return;
    }
    this.#controller = created.value;
    this.#lastError = null;
    this.#componentStatus = 'ready';
    this.#renderFromController();
  }

  #readyDependencies(): Result<Readonly<{
    readonly controller: GearboxLabController;
    readonly catalog: LevelCatalogCapability;
    readonly base: CocosBaseLayerComponent;
  }>, CocosGearboxLabComponentError> {
    if (this.#componentStatus !== 'ready'
      || !this.#controller
      || !this.#catalog
      || !this.baseLayer) {
      return err(componentError(
        this.#componentStatus === 'destroyed'
          ? 'lab-destroyed'
          : 'lab-not-ready',
        'GearboxLab is not ready.',
        this.#lastError ?? undefined,
      ));
    }
    return ok(Object.freeze({
      controller: this.#controller,
      catalog: this.#catalog,
      base: this.baseLayer,
    }));
  }

  #readyController(): Result<
    GearboxLabController,
    CocosGearboxLabComponentError
  > {
    const ready = this.#readyDependencies();
    return ready.ok ? ok(ready.value.controller) : ready;
  }

  #fail(error: unknown): void {
    this.#lastError = error;
    this.#componentStatus = 'error';
    this.#setVisibleLayer('selector');
    printMarker('ERROR', error);
  }

  #basePort(base: CocosBaseLayerComponent) {
    return Object.freeze({
      runLevel: async (levelIndex: number, randomSeed: number) => {
        this.#setVisibleLayer('base');
        this.#resultDismissUnsubscribe?.();
        this.#resultDismissUnsubscribe = null;
        this.#resultDismissalPending = false;
        let dismissed = false;
        let unsubscribe = () => undefined;
        const onResultDismissed = () => {
          if (dismissed) return;
          dismissed = true;
          this.#resultDismissalPending = false;
          unsubscribe();
          this.#resultDismissUnsubscribe = null;
          if (this.#componentStatus !== 'destroyed') {
            // Re-render after the terminal action so the selector controls
            // leave their in-run disabled state before becoming interactive.
            this.#renderFromController();
          }
        };
        unsubscribe = base.subscribeResultDismissed(onResultDismissed);
        this.#resultDismissUnsubscribe = unsubscribe;
        try {
          const completion = await base.runLevel(levelIndex, randomSeed);
          const hasResultOverlay = completion.ok
            && (completion.value.outcome.kind === 'passed'
              || completion.value.outcome.kind === 'failed');
          if (hasResultOverlay) {
            // Keep the listener alive; Base invokes it only after the terminal
            // Continue/Back button removes the overlay.
            this.#resultDismissalPending = true;
          } else {
            unsubscribe();
            this.#resultDismissUnsubscribe = null;
            if (this.#componentStatus !== 'destroyed') {
              this.#setVisibleLayer('selector');
            }
          }
          return completion;
        } catch (cause) {
          unsubscribe();
          this.#resultDismissUnsubscribe = null;
          this.#resultDismissalPending = false;
          if (this.#componentStatus !== 'destroyed') {
            this.#setVisibleLayer('selector');
          }
          throw cause;
        }
      },
      cancel: () => base.requestCancel(),
    });
  }

  #discardPendingResultDismissal(): void {
    this.#resultDismissUnsubscribe?.();
    this.#resultDismissUnsubscribe = null;
    this.#resultDismissalPending = false;
  }

  #bindingError(
    base: CocosBaseLayerComponent,
  ): Readonly<CocosGearboxLabComponentError> | null {
    const missing = [
      ['selectorRoot', this.selectorRoot],
      ['selectedLevelLabel', this.selectedLevelLabel],
      ['challengeButton', this.challengeButton],
      ['challengeButtonSprite', this.challengeButtonSprite],
      ['challengeLabelOutline', this.challengeLabelOutline],
      ['previousLevelButton', this.previousLevelButton],
      ['nextLevelButton', this.nextLevelButton],
      ['lockedStateCallout', this.lockedStateCallout],
      ['completedStateCallout', this.completedStateCallout],
      ['baseLayer.runtimeRoot', base.runtimeRoot],
    ].filter(([, value]) => !value).map(([name]) => name);
    if (missing.length > 0) {
      return componentError(
        'lab-configuration-error',
        `GearboxLab explicit scene bindings are missing: ${missing.join(', ')}.`,
      );
    }
    if (this.selectorRoot === base.runtimeRoot) {
      return componentError(
        'lab-configuration-error',
        'Gearbox selectorRoot and Base runtimeRoot must be distinct nodes.',
      );
    }
    return null;
  }

  #renderFromController(): void {
    const controller = this.#controller;
    if (!controller || this.#componentStatus !== 'ready') return;
    const snapshot = controller.state();
    this.#renderSelector(snapshot.selection, snapshot.running);
    this.#setVisibleLayer(snapshot.view);
  }

  #initializePendingSelectorPresentation(): void {
    if (this.lockedStateCallout) this.lockedStateCallout.active = false;
    if (this.completedStateCallout) this.completedStateCallout.active = false;
    if (this.challengeButton) this.challengeButton.interactable = false;
    if (this.previousLevelButton) {
      this.previousLevelButton.node.active = false;
      this.previousLevelButton.interactable = false;
    }
    if (this.nextLevelButton) this.nextLevelButton.interactable = false;
  }

  #applyStaticText(): void {
    // Keep player-facing Vietnamese in the typed source rather than relying
    // on the editor's legacy scene-string encoding (which can round-trip
    // non-ASCII glyphs as replacement characters).
    const labelAt = (path: readonly string[]): Label | null => {
      let node: Node | null = this.selectorRoot;
      for (const segment of path) {
        node = node?.children.find((child) => child.name === segment) ?? null;
      }
      return node?.getComponent(Label) ?? null;
    };
    const title = this.titleLabel
      ?? labelAt(['Title'])
      ?? labelAt(['SelectorShell', 'Title']);
    const instruction = this.instructionLabel ?? labelAt(['Instruction']);
    const firstClearHeading = this.firstClearHeadingLabel
      ?? labelAt(['FirstClearPanel', 'FirstClearHeading']);
    const rewardMultiplier = this.rewardMultiplierLabel
      ?? labelAt(['RewardTile', 'RewardMultiplier']);
    const challenge = this.challengeLabel
      ?? labelAt(['ChallengeButton', 'ChallengeLabel']);
    if (title) title.string = 'Tháo ốc';
    if (instruction) {
      instruction.string =
        'Nhấp vào mũi tên trái và phải để chọn cấp độ';
    }
    if (firstClearHeading) {
      firstClearHeading.string = 'Tiền thưởng lần đầu';
    }
    if (rewardMultiplier) rewardMultiplier.string = 'X2';
    if (challenge) challenge.string = 'Thử thách';
  }

  #renderSelector(
    projection: Readonly<SelectorProjection>,
    running: boolean,
  ): void {
    if (!this.selectedLevelLabel
      || !this.challengeButton
      || !this.challengeButtonSprite
      || !this.challengeLabelOutline
      || !this.previousLevelButton
      || !this.nextLevelButton
      || !this.lockedStateCallout
      || !this.completedStateCallout) {
      return;
    }
    this.selectedLevelLabel.string =
      `Cấp độ ${projection.selectedLevelLabel.displayNumber}`;
    this.challengeButton.interactable =
      projection.challengeEnabled && !running;
    this.challengeButtonSprite.grayscale =
      projection.stateKind === 'locked';
    this.challengeLabelOutline.width = 2;
    this.challengeLabelOutline.color = projection.stateKind === 'locked'
      ? new Color(0x67, 0x69, 0x73, 255)
      : new Color(0x35, 0xab, 0x01, 255);
    this.previousLevelButton.node.active =
      projection.arrows.previousAvailable;
    this.previousLevelButton.interactable =
      projection.arrows.previousAvailable && !running;
    this.nextLevelButton.node.active = projection.arrows.nextAvailable;
    this.nextLevelButton.interactable =
      projection.arrows.nextAvailable && !running;
    this.#applyArrowOrientation();
    this.lockedStateCallout.active = projection.stateKind === 'locked';
    this.completedStateCallout.active = projection.stateKind === 'completed';
  }

  #applyArrowOrientation(): void {
    const previousNode = this.previousLevelButton?.node;
    const nextNode = this.nextLevelButton?.node;
    if (previousNode) {
      const scale = previousNode.scale;
      previousNode.setScale(Math.abs(scale.x) || 1, scale.y, scale.z);
    }
    if (nextNode) {
      const scale = nextNode.scale;
      nextNode.setScale(-(Math.abs(scale.x) || 1), scale.y, scale.z);
    }
  }

  #setVisibleLayer(view: 'selector' | 'base'): void {
    if (this.selectorRoot) this.selectorRoot.active = view === 'selector';
    const baseRoot = this.baseLayer?.runtimeRoot;
    if (baseRoot) baseRoot.active = view === 'base';
  }

  #bindControls(): void {
    if (this.#controlsBound) return;
    this.previousLevelButton?.node.on(
      Button.EventType.CLICK,
      this.#onPreviousClick,
      this,
    );
    this.nextLevelButton?.node.on(
      Button.EventType.CLICK,
      this.#onNextClick,
      this,
    );
    this.challengeButton?.node.on(
      Button.EventType.CLICK,
      this.#onChallengeClick,
      this,
    );
    this.#controlsBound = true;
  }

  #unbindControls(): void {
    if (!this.#controlsBound) return;
    this.previousLevelButton?.node.off(
      Button.EventType.CLICK,
      this.#onPreviousClick,
      this,
    );
    this.nextLevelButton?.node.off(
      Button.EventType.CLICK,
      this.#onNextClick,
      this,
    );
    this.challengeButton?.node.off(
      Button.EventType.CLICK,
      this.#onChallengeClick,
      this,
    );
    this.#controlsBound = false;
  }

  #onPreviousClick(): void {
    this.previous();
  }

  #onNextClick(): void {
    this.next();
  }

  #onChallengeClick(): void {
    void this.challenge();
  }
}

function componentError(
  code: CocosGearboxLabComponentError['code'],
  message: string,
  cause?: unknown,
): Readonly<CocosGearboxLabComponentError> {
  return Object.freeze({
    code,
    message,
    ...(cause === undefined ? {} : { cause }),
  });
}

function printMarker(
  marker: GearboxLabRuntimeMarker,
  detail: unknown,
): void {
  const serialized = safeStringify(detail);
  console.info(`[GIAI_DO_VIT_GEARBOX_LAB:${marker}] ${serialized}`);
}

function safeStringify(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return JSON.stringify({ unserializable: true });
  }
}

interface GearboxLabGlobalHost {
  __GIAI_DO_VIT_GEARBOX_LAB__?: Readonly<CocosGearboxLabBridge>;
}

function gearboxLabHost(): GearboxLabGlobalHost {
  return globalThis as unknown as GearboxLabGlobalHost;
}

function applyPortraitPageBackground(): void {
  const documentValue = (globalThis as typeof globalThis & {
    document?: { body?: { style?: { backgroundColor?: string } } };
  }).document;
  if (documentValue?.body?.style) {
    documentValue.body.style.backgroundColor = '#86d4ea';
  }
}

import {
  _decorator,
  Asset,
  AssetManager,
  assetManager,
  AudioClip,
  Camera,
  Component,
  Color,
  EventKeyboard,
  game,
  input,
  Input,
  JsonAsset,
  KeyCode,
  Node,
  ResolutionPolicy,
  SpriteFrame,
  Texture2D,
  view,
} from 'cc';
import type { Result } from '../../../game-kit/src/core/result.ts';
import {
  GameBaseLayer,
  type ProductionRuntimeLevelSource,
} from '../GameBaseLayer.ts';
import {
  RuntimeLevelRepository,
  serializeReferenceBundleConfigForIntegrity,
  serializeSourceLayoutForIntegrity,
  type PackagedBinaryAsset,
  type RuntimeCatalogActivation,
  type RuntimeConfigBundle,
} from '../config/runtime-config.ts';
import {
  createBaseRuntimeError,
  createScrewPuzzleRunInput,
  type BaseRunCompletion,
  type BaseRunError,
  type PaletteId,
  type ScrewPuzzleRunInput,
} from '../contracts/level-catalog.ts';
import {
  CocosBaseRunDriver,
  isRuntimeDiagnosticsShortcut,
  type CocosBaseRunPorts,
  type CocosResultRewardKind,
} from './CocosBaseRunDriver.ts';
import {
  createCocosBaseScenePorts,
  type CocosBaseSceneArt,
  type CocosBaseSceneAudio,
  type CocosBaseScenePortBundle,
  type CocosBaseRuntimeDiagnostics,
  type BaseResultOutcome,
} from './CocosBaseScenePorts.ts';

const { ccclass, property } = _decorator;
export const COCOS_BASE_RUNTIME_DIAGNOSTICS_MARKER =
  '[GIAI_DO_VIT_BASE_RUNTIME_DIAGNOSTICS]';

export type CocosBaseLayerComponentState =
  | 'unconfigured'
  | 'loading'
  | 'ready'
  | 'running'
  | 'destroyed';

export interface CocosBaseLayerStateSnapshot {
  readonly state: CocosBaseLayerComponentState;
  readonly lastCompletion: BaseRunCompletion | null;
}

export type CocosBaseLayerStateListener = (
  snapshot: Readonly<CocosBaseLayerStateSnapshot>,
) => void;

export type CocosBaseResultDismissedListener = (
  outcome: BaseResultOutcome,
) => void;

export interface CocosBaseLayerLabBridge {
  state(): Readonly<CocosBaseLayerStateSnapshot>;
  runLevel(levelIndex: number, randomSeed: number): Promise<BaseRunCompletion>;
  cancel(): boolean;
  diagnostics(): Readonly<CocosBaseRuntimeDiagnostics> | null;
}

interface LoadedRuntimeAssets {
  readonly bundle: Readonly<RuntimeConfigBundle>;
  readonly art: Readonly<CocosBaseSceneArt>;
  readonly audio: Readonly<CocosBaseSceneAudio>;
}

interface SerializedRuntimeConfigAssets {
  readonly catalog: JsonAsset;
  readonly activation: JsonAsset;
  readonly layouts: readonly [
    JsonAsset,
    JsonAsset,
    JsonAsset,
    JsonAsset,
    JsonAsset,
    JsonAsset,
    JsonAsset,
    JsonAsset,
  ];
}

interface FeedbackSpriteArt {
  readonly resultPanel: SpriteFrame;
  readonly resultFlatPanel: SpriteFrame;
  readonly rewardTile: SpriteFrame;
  readonly exitInset: SpriteFrame;
  readonly brokenHeart: SpriteFrame | null;
  readonly winBanner: SpriteFrame;
  readonly loseBanner: SpriteFrame;
  readonly resultButton: SpriteFrame;
  readonly exitContinueButton: SpriteFrame;
  readonly rewardIcon: SpriteFrame;
  readonly winConfetti: SpriteFrame;
  readonly winConfettiWide: SpriteFrame;
}

const RUNTIME_BUNDLE_NAME = 'base-runtime';

const SPRITE_RESOURCE_PATHS = Object.freeze({
  plates: Object.freeze({
    Plate_3H_1: 'source/textures/86e5c644-e664-49f0-b848-4719e589bff0.424a4/spriteFrame',
    Plate_3H_2: 'source/textures/b9c3ab8b-9f7f-4ce5-81e6-3eb9f792b7f0.11797/spriteFrame',
    Plate_4H_1: 'source/textures/7c5d9b65-83fb-4ecb-aa37-5fb49d697c50.0ea8d/spriteFrame',
    Plate_5H_1: 'source/textures/bea31e8f-6288-4036-ac1e-ace8bf407a74.6623a/spriteFrame',
  }),
  screws: Object.freeze({
    // Hashes are opaque; these names follow the factual pixel palettes in the
    // supplied reference package rather than hash ordering.
    pink: 'source/textures/ef61cafc-89b4-4330-a254-5b79a787aa73.99ebc/spriteFrame',
    yellow: 'source/textures/7693c3c2-3b42-499d-8ea7-52f1c60e50fe.c9f49/spriteFrame',
    orange: 'source/textures/40823b7c-eaf8-4f60-bf97-6db6e364efa2.4958c/spriteFrame',
    green: 'source/textures/02fc1749-e02a-489f-8a28-30368c117f12.f44fd/spriteFrame',
    brown: 'source/textures/809e3a37-1722-42ed-8bde-b6ce6518c1df.93b56/spriteFrame',
  }),
  boxes: Object.freeze({
    pink: 'source/textures/f1403a71-4bce-4328-855b-fa075d247f02.7cbd4/spriteFrame',
    yellow: 'source/textures/d3313a73-3b64-40ce-91a9-b1ad6d9af197.d8081/spriteFrame',
    orange: 'source/textures/1d202f3b-0fe0-4d9f-9ebc-17df3d35f803.716fa/spriteFrame',
    green: 'source/textures/82305dbb-0f1e-4986-b37f-48f773538518.77a12/spriteFrame',
    brown: 'source/textures/249b54c4-8807-4bb1-82f7-66e7bb07f751.d2997/spriteFrame',
  }),
  targetFallback: 'source/textures/75bedf56-ee26-4284-be1d-9cdb728058d9.4f131/spriteFrame',
  background: 'source/textures/2ecbb30f-b984-4916-b77c-8b4455e675bf.435ec/spriteFrame',
  tray: 'source/textures/fce6b8c7-d1a7-43c3-8946-6feff1e5dc64.f878c/spriteFrame',
  hole: 'source/textures/52007fe1-854e-4c07-be02-7157ea073156.3b15d/spriteFrame',
  close: 'source/textures/637d5151-8994-471b-971a-c66470ea4ab5.31fa5/spriteFrame',
  tutorialHand: 'source/textures/3b778370-f9d8-4564-9a0e-931a1d1de7c4.69869/spriteFrame',
  progressFrame: 'source/textures/9c050997-0f2c-4709-aa91-c34acfec7fb1.38a71/spriteFrame',
  // Retained only because the approved activation package includes this byte.
  // The reference-parity progress UI never receives or renders this frame.
  progressLegacyIntegrity: 'source/textures/59a5b89c-ab61-4142-8c07-6694c3c3e390.14238/spriteFrame',
});

const AUDIO_RESOURCE_PATHS = Object.freeze({
  background: 'source/audio/581676c9-6361-4d23-98ff-e20976b1b726.89523',
  ban: 'source/audio/24e426e0-018a-4f7a-b04b-e70a6f68c43e.6114b',
  boosterCollect: 'source/audio/d966e1bb-475f-42d8-a3b8-19abfe4b90e1.45055',
  flyBack: 'source/audio/4e5a02be-df5b-4850-9740-29586aaa266f.bf8e8',
  treasureClick: 'source/audio/da291843-4193-4715-a856-9283190d9161.6fc7e',
  win: 'source/audio/e97418de-18bd-4a21-8d87-936b34b63a8e.f2b4e',
  lose: 'source/audio/99ed1e66-1773-4552-b239-a8a154dbb091.2b999',
});

// Nine supplied 398x216 terminal confetti frames in source order. They remain
// runtime-loaded art rather than serialized scene references, so both BaseLab
// and GearboxLab reuse the exact same source sequence without scene JSON edits.
const WIN_CONFETTI_FRAME_RESOURCE_PATHS = Object.freeze({
  burst00: 'feedback/d15d8ea2-0f32-49be-a0c3-4e60e992397d.1dcba/spriteFrame',
  burst01: 'feedback/e5122ef1-777c-4b4b-a046-1dd62a678f9f.73202/spriteFrame',
  burst02: 'feedback/ec6de3dc-32ec-4024-a79c-32706ddd79d5.108f3/spriteFrame',
  burst03: 'feedback/bf494bb6-8022-4e1d-a17e-bbf4e0e09a9c.9f2ab/spriteFrame',
  burst04: 'feedback/b4831fc4-4969-4dd5-ad14-2bb6d18503cc.98f30/spriteFrame',
  burst05: 'feedback/a2e3e680-f788-47c9-b292-67400a86d919.a37c8/spriteFrame',
  burst06: 'feedback/660bd0fd-279b-430e-9503-a797591ad1c0.162cd/spriteFrame',
  burst07: 'feedback/64380bcf-8e03-494e-a603-f8decedeff15.67206/spriteFrame',
  burst08: 'feedback/911da401-d3e9-4820-a65d-c606e8bc2df4.54e1b/spriteFrame',
});

// Thirteen supplied 333x333 firework frames shared by all three delayed
// yanhua bursts in the packed one-shot result clip.
const WIN_FIREWORK_FRAME_RESOURCE_PATHS = Object.freeze({
  frame00: 'feedback/yanhua/646b05cc-6827-4a5e-86a3-dfc6261a54f2.7c5c0/spriteFrame',
  frame01: 'feedback/yanhua/c7a17ae7-cdd4-4913-a2c5-7a583ce4eb08.77a42/spriteFrame',
  frame02: 'feedback/yanhua/08fd83a9-0f23-4c83-a286-6f582ec3f6b5.aec02/spriteFrame',
  frame03: 'feedback/yanhua/1f323b8b-2be4-4546-b927-958deeeb55c4.9e29f/spriteFrame',
  frame04: 'feedback/yanhua/232e41de-c817-477c-a016-99e413e68f54.a792c/spriteFrame',
  frame05: 'feedback/yanhua/a7d3bc19-021d-44ef-a7df-5348aac7e597.ee0d0/spriteFrame',
  frame06: 'feedback/yanhua/3a89c133-f33d-45b6-9581-9b13abffc67d.2f683/spriteFrame',
  frame07: 'feedback/yanhua/68946127-18bf-4994-a78b-8c97b9442849.18bd1/spriteFrame',
  frame08: 'feedback/yanhua/f2bc2448-91cd-4253-8b8a-f7df425e55a0.69aea/spriteFrame',
  frame09: 'feedback/yanhua/2d062528-7434-4a75-b0c3-4644fbf5840b.ee5e8/spriteFrame',
  frame10: 'feedback/yanhua/f396fae6-719b-4a4a-8ebb-35b65e3026d4.6bd8c/spriteFrame',
  frame11: 'feedback/yanhua/b4381538-76e0-4e1f-82f6-4f33d7ea4edb.0ec6d/spriteFrame',
  frame12: 'feedback/yanhua/e1ca0f3e-47dc-48a1-a488-c62293cc38d6.eab58/spriteFrame',
});

const RESOURCE_JSON_PATHS = Object.freeze({
  serializedPack: 'source/serialized/0fbac74ab.25e1b',
  serializedConfig: 'source/serialized/config.5c69d',
});

const SERIALIZED_RUNTIME_PATHS = Object.freeze({
  pack: 'db://assets/app/gameplay/resources/source/serialized/0fbac74ab.25e1b.json',
  config: 'db://assets/app/gameplay/resources/source/serialized/config.5c69d.json',
});

/**
 * Production Cocos composition for the independently runnable Base Layer.
 * The project-owned Base Asset Bundle is a build dependency and every runtime
 * asset is loaded by a bundle-relative path; node dependencies remain explicit
 * serialized references.
 */
@ccclass('CocosBaseLayerComponent')
export class CocosBaseLayerComponent extends Component {
  @property({ type: Node, tooltip: 'Owned 720x1280 runtime projection root.' })
  runtimeRoot: Node | null = null;

  @property({ type: Node, tooltip: 'Owned config-driven board projection root.' })
  boardRoot: Node | null = null;

  @property({ type: Node, tooltip: 'Owned Base HUD/box/tray projection root.' })
  hudRoot: Node | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned production level-catalog.v2.json.' })
  levelCatalog: JsonAsset | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned production runtime-activation.v2.json.' })
  runtimeActivation: JsonAsset | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned source layout 01.' })
  sourceLayout01: JsonAsset | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned source layout 02.' })
  sourceLayout02: JsonAsset | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned source layout 03.' })
  sourceLayout03: JsonAsset | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned source layout 04.' })
  sourceLayout04: JsonAsset | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned source layout 05.' })
  sourceLayout05: JsonAsset | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned source layout 06.' })
  sourceLayout06: JsonAsset | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned source layout 07.' })
  sourceLayout07: JsonAsset | null = null;

  @property({ type: JsonAsset, tooltip: 'Pinned source layout 08.' })
  sourceLayout08: JsonAsset | null = null;

  @property({ tooltip: 'Start the inspector level after runtime activation passes.' })
  autoStart = false;

  @property({ type: SpriteFrame, tooltip: 'Supplied result panel frame.' })
  resultPanelArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied compact replay/fail result panel frame.' })
  resultFlatPanelArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied first-clear reward tile frame.' })
  rewardTileArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied pale-blue exit inset frame.' })
  exitInsetArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied broken-heart exit frame.' })
  brokenHeartArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied win banner frame.' })
  winBannerArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied lose banner frame.' })
  loseBannerArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied result action button frame.' })
  resultButtonArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied yellow exit-resume button frame.' })
  exitContinueButtonArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied first-reward icon frame.' })
  rewardIconArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied win confetti frame.' })
  winConfettiArt: SpriteFrame | null = null;

  @property({ type: SpriteFrame, tooltip: 'Supplied wide win confetti frame.' })
  winConfettiWideArt: SpriteFrame | null = null;

  @property({ min: 0, max: 9, step: 1 })
  autoStartLevelIndex = 0;

  @property({ min: 0, max: 0xffff_ffff, step: 1 })
  autoStartRandomSeed = 0;

  #state: CocosBaseLayerComponentState = 'unconfigured';
  #driver: CocosBaseRunDriver | null = null;
  #baseLayer: GameBaseLayer | null = null;
  #lastCompletion: BaseRunCompletion | null = null;
  #initialization: Promise<Readonly<BaseRunError> | null> | null = null;
  #scenePorts: Readonly<CocosBaseScenePortBundle> | null = null;
  #bridge: Readonly<CocosBaseLayerLabBridge> | null = null;
  // Presentation-only context. Gearbox Post may set replay before a run;
  // the default matches the supplied first-clear reference flow.
  #resultRewardKind: CocosResultRewardKind = 'first-clear';
  readonly #listeners = new Set<CocosBaseLayerStateListener>();
  readonly #resultDismissedListeners = new Set<CocosBaseResultDismissedListener>();

  protected override onLoad(): void {
    game.frameRate = 60;
    input.on(Input.EventType.KEY_DOWN, this.#onDiagnosticsKeyDown, this);
    // Match the packed source Canvas contract (fitWidth=true,
    // fitHeight=false): preserve the authored width and allow the design
    // height to expand naturally on portrait browser viewports.
    view.setDesignResolutionSize(720, 1280, ResolutionPolicy.FIXED_WIDTH);
    applyPortraitCameraBackground(this);
    this.#bridge = Object.freeze({
      state: () => this.snapshot(),
      runLevel: (levelIndex: number, randomSeed: number) =>
        this.runLevel(levelIndex, randomSeed),
      cancel: () => this.requestCancel(),
      diagnostics: () => this.runtimeDiagnostics(),
    });
    labBridgeHost().__GIAI_DO_VIT_BASE_LAB__ = this.#bridge;
    void this.initializeRuntime().then((error) => {
      if (error) {
        console.error(
          `[GIAI_DO_VIT_BASE_LAB_ERROR] ${serializeRuntimeError(error)}`,
        );
      } else {
        console.info('[GIAI_DO_VIT_BASE_LAB_READY]');
      }
      if (!error && this.autoStart) {
        void this.runLevel(this.autoStartLevelIndex, this.autoStartRandomSeed);
      }
    });
  }

  configure(
    repository: Readonly<ProductionRuntimeLevelSource>,
    ports: Readonly<CocosBaseRunPorts>,
  ): void {
    this.#assertConfigurable();
    this.#driver = new CocosBaseRunDriver(ports);
    this.#baseLayer = new GameBaseLayer(repository, this.#driver);
    this.#lastCompletion = null;
    this.#setState('ready');
  }

  configureFromBundle(
    bundle: Readonly<RuntimeConfigBundle>,
    ports: Readonly<CocosBaseRunPorts>,
  ): Result<Readonly<RuntimeLevelRepository>, BaseRunError> {
    this.#assertConfigurable();
    const repository = RuntimeLevelRepository.create(bundle);
    if (!repository.ok) return repository;
    this.configure(repository.value, ports);
    return repository;
  }

  initializeRuntime(): Promise<Readonly<BaseRunError> | null> {
    if (this.#state === 'destroyed') {
      return Promise.resolve(createBaseRuntimeError(
        'component-destroyed',
        'Cocos Base runtime cannot initialize after destruction.',
      ));
    }
    if (this.#baseLayer) return Promise.resolve(null);
    this.#initialization ??= this.#initializeConfiguredRuntime();
    return this.#initialization;
  }

  async run(
    input: Readonly<ScrewPuzzleRunInput>,
  ): Promise<BaseRunCompletion> {
    const initializationError = await this.initializeRuntime();
    if (initializationError) return { ok: false, error: initializationError };
    if (this.#state === 'destroyed') {
      return failedCompletion(
        'component-destroyed',
        'CocosBaseLayerComponent cannot start a run after destruction.',
      );
    }
    if (!this.#baseLayer || !this.#driver || this.#state === 'unconfigured') {
      return failedCompletion(
        'component-unconfigured',
        'CocosBaseLayerComponent requires a validated production repository and explicit ports.',
      );
    }
    if (this.#state === 'running') {
      return failedCompletion(
        'component-single-run',
        'CocosBaseLayerComponent accepts only one active run.',
      );
    }

    this.#lastCompletion = null;
    this.#setState('running');
    let completion: BaseRunCompletion;
    try {
      completion = await this.#baseLayer.run(input);
    } catch (cause) {
      completion = failedCompletion(
        'component-run-exception',
        cause instanceof Error ? cause.message : String(cause),
      );
    }
    this.#lastCompletion = completion;
    if (completion.ok && (completion.value.outcome.kind === 'passed'
      || completion.value.outcome.kind === 'failed')) {
      this.#scenePorts?.ports.presentation.showResult(
        completion.value.outcome.kind,
        this.#resultRewardKind,
      );
      void this.#scenePorts?.ports.audio.playCue(
        completion.value.outcome.kind === 'passed' ? 'audio.win' : 'audio.lose',
      );
    }
    if (this.snapshot().state !== 'destroyed') this.#setState('ready');
    return completion;
  }

  async runLevel(levelIndex: number, randomSeed: number): Promise<BaseRunCompletion> {
    const input = createScrewPuzzleRunInput(Object.freeze({
      levelIndex,
      randomSeed,
    }));
    if (!input.ok) return { ok: false, error: input.error };
    return this.run(input.value);
  }

  requestCancel(): boolean {
    return this.#driver?.requestCancel() ?? false;
  }

  /** Set terminal reward copy/art without changing Base gameplay or grants. */
  setResultRewardKind(kind: CocosResultRewardKind): void {
    this.#resultRewardKind = kind;
  }

  subscribe(listener: CocosBaseLayerStateListener): () => void {
    if (this.#state === 'destroyed') return () => undefined;
    this.#listeners.add(listener);
    listener(this.snapshot());
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      this.#listeners.delete(listener);
    };
  }

  /**
   * Observe the player dismissing the terminal result overlay.  The callback
   * is presentation-only: the factual Base completion has already returned,
   * and the listener may safely reveal Gearbox/Post UI after the tap.
   */
  subscribeResultDismissed(listener: CocosBaseResultDismissedListener): () => void {
    if (this.#state === 'destroyed') return () => undefined;
    this.#resultDismissedListeners.add(listener);
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      this.#resultDismissedListeners.delete(listener);
    };
  }

  snapshot(): Readonly<CocosBaseLayerStateSnapshot> {
    return Object.freeze({
      state: this.#state,
      lastCompletion: this.#lastCompletion,
    });
  }

  runtimeDiagnostics(): Readonly<CocosBaseRuntimeDiagnostics> | null {
    return this.#scenePorts?.diagnostics() ?? null;
  }

  #onDiagnosticsKeyDown(event: EventKeyboard): void {
    if (!isRuntimeDiagnosticsShortcut(event.keyCode, KeyCode.KEY_D)) return;
    console.info(
      `${COCOS_BASE_RUNTIME_DIAGNOSTICS_MARKER} ${JSON.stringify({
        runtimeDiagnostics: this.runtimeDiagnostics(),
      })}`,
    );
  }

  get state(): CocosBaseLayerComponentState {
    return this.#state;
  }

  protected override onDestroy(): void {
    input.off(Input.EventType.KEY_DOWN, this.#onDiagnosticsKeyDown, this);
    this.requestCancel();
    const host = labBridgeHost();
    if (host.__GIAI_DO_VIT_BASE_LAB__ === this.#bridge) {
      delete host.__GIAI_DO_VIT_BASE_LAB__;
    }
    this.#bridge = null;
    this.#scenePorts?.dispose();
    this.#scenePorts = null;
    this.#baseLayer = null;
    this.#driver = null;
    this.#lastCompletion = null;
    this.#setState('destroyed');
    this.#listeners.clear();
    this.#resultDismissedListeners.clear();
  }

  async #initializeConfiguredRuntime(): Promise<Readonly<BaseRunError> | null> {
    this.#setState('loading');
    if (!this.runtimeRoot || !this.boardRoot || !this.hudRoot) {
      const error = createBaseRuntimeError(
        'component-scene-bindings',
        'runtimeRoot, boardRoot and hudRoot must be explicitly wired.',
      );
      this.#setState('unconfigured');
      return error;
    }
    try {
      const loaded = await loadRuntimeAssets(
        this.#serializedRuntimeConfigAssets(),
        this.#feedbackSpriteArt(),
      );
      if (this.#state === 'destroyed') {
        return createBaseRuntimeError(
          'component-destroyed',
          'Cocos Base runtime was destroyed while loading.',
        );
      }
      this.#scenePorts = createCocosBaseScenePorts(this, {
        runtimeRoot: this.runtimeRoot,
        boardRoot: this.boardRoot,
        hudRoot: this.hudRoot,
      }, loaded.art, loaded.audio, {
        onResultDismissed: (outcome) => this.#emitResultDismissed(outcome),
      });
      const configured = this.configureFromBundle(loaded.bundle, this.#scenePorts.ports);
      if (!configured.ok) {
        this.#scenePorts.dispose();
        this.#scenePorts = null;
        this.#setState('unconfigured');
        return configured.error;
      }
      return null;
    } catch (cause) {
      this.#scenePorts?.dispose();
      this.#scenePorts = null;
      this.#setState('unconfigured');
      return createBaseRuntimeError(
        'component-resource-load',
        cause instanceof Error ? cause.message : String(cause),
      );
    }
  }

  #assertConfigurable(): void {
    if (this.#state === 'destroyed') {
      throw new Error('CocosBaseLayerComponent is destroyed.');
    }
    if (this.#state === 'running') {
      throw new Error('CocosBaseLayerComponent cannot be reconfigured during a run.');
    }
  }

  #serializedRuntimeConfigAssets(): Readonly<SerializedRuntimeConfigAssets> {
    const layouts: SerializedRuntimeConfigAssets['layouts'] = [
      requireJsonAsset('sourceLayout01', this.sourceLayout01),
      requireJsonAsset('sourceLayout02', this.sourceLayout02),
      requireJsonAsset('sourceLayout03', this.sourceLayout03),
      requireJsonAsset('sourceLayout04', this.sourceLayout04),
      requireJsonAsset('sourceLayout05', this.sourceLayout05),
      requireJsonAsset('sourceLayout06', this.sourceLayout06),
      requireJsonAsset('sourceLayout07', this.sourceLayout07),
      requireJsonAsset('sourceLayout08', this.sourceLayout08),
    ];
    return Object.freeze({
      catalog: requireJsonAsset('levelCatalog', this.levelCatalog),
      activation: requireJsonAsset('runtimeActivation', this.runtimeActivation),
      layouts: Object.freeze(layouts),
    });
  }

  #feedbackSpriteArt(): Readonly<FeedbackSpriteArt> {
    return Object.freeze({
      resultPanel: requireSpriteFrameAsset('resultPanelArt', this.resultPanelArt),
      resultFlatPanel: requireSpriteFrameAsset('resultFlatPanelArt', this.resultFlatPanelArt),
      rewardTile: requireSpriteFrameAsset('rewardTileArt', this.rewardTileArt),
      exitInset: requireSpriteFrameAsset('exitInsetArt', this.exitInsetArt),
      brokenHeart: requireSpriteFrameAsset('brokenHeartArt', this.brokenHeartArt),
      winBanner: requireSpriteFrameAsset('winBannerArt', this.winBannerArt),
      loseBanner: requireSpriteFrameAsset('loseBannerArt', this.loseBannerArt),
      resultButton: requireSpriteFrameAsset('resultButtonArt', this.resultButtonArt),
      exitContinueButton: requireSpriteFrameAsset('exitContinueButtonArt', this.exitContinueButtonArt),
      rewardIcon: requireSpriteFrameAsset('rewardIconArt', this.rewardIconArt),
      winConfetti: requireSpriteFrameAsset('winConfettiArt', this.winConfettiArt),
      winConfettiWide: requireSpriteFrameAsset('winConfettiWideArt', this.winConfettiWideArt),
    });
  }

  #setState(state: CocosBaseLayerComponentState): void {
    this.#state = state;
    const snapshot = this.snapshot();
    for (const listener of this.#listeners) {
      try {
        listener(snapshot);
      } catch {
        // Diagnostic observers cannot affect Base execution or cleanup.
      }
    }
  }

  #emitResultDismissed(outcome: BaseResultOutcome): void {
    // Base retains its final gameplay projection behind the result overlay so
    // the player sees the solved/failed board.  Once the terminal action is
    // tapped, release that projection before Gearbox/Post resumes.
    void this.#scenePorts?.ports.presentation.unmount();
    for (const listener of this.#resultDismissedListeners) {
      try {
        listener(outcome);
      } catch {
        // A presentation observer cannot affect Base cleanup or completion.
      }
    }
  }
}

function applyPortraitCameraBackground(owner: Component): void {
  // The supplied background art is a 6x6 sky-blue swatch stretched over the
  // authored canvas. FIXED_WIDTH may expose additional design height on a
  // narrow browser; use the same source sky colour so default grey never
  // leaks into the player-visible frame.
  const cameras = owner.node.scene?.getComponentsInChildren(Camera) ?? [];
  for (const camera of cameras) {
    if (camera.node.activeInHierarchy) {
      camera.clearColor = new Color(136, 214, 240, 255);
    }
  }
}

async function loadRuntimeAssets(
  configAssets: Readonly<SerializedRuntimeConfigAssets>,
  feedbackArt: Readonly<FeedbackSpriteArt>,
): Promise<Readonly<LoadedRuntimeAssets>> {
  const catalog = configAssets.catalog;
  const activation = configAssets.activation;
  const layoutAssets = configAssets.layouts;

  const runtimeBundle = await loadRuntimeBundle(RUNTIME_BUNDLE_NAME);
  const plateFrames = await loadRecord(runtimeBundle, SPRITE_RESOURCE_PATHS.plates, SpriteFrame);
  const screwFrames = await loadRecord(runtimeBundle, SPRITE_RESOURCE_PATHS.screws, SpriteFrame);
  const boxFrames = await loadRecord(runtimeBundle, SPRITE_RESOURCE_PATHS.boxes, SpriteFrame);
  const [targetFallback, background, tray, hole, close, tutorialHand,
    progressFrame, progressLegacyIntegrity] = await Promise.all([
      loadFromBundle(runtimeBundle, SPRITE_RESOURCE_PATHS.targetFallback, SpriteFrame),
      loadFromBundle(runtimeBundle, SPRITE_RESOURCE_PATHS.background, SpriteFrame),
      loadFromBundle(runtimeBundle, SPRITE_RESOURCE_PATHS.tray, SpriteFrame),
      loadFromBundle(runtimeBundle, SPRITE_RESOURCE_PATHS.hole, SpriteFrame),
      loadFromBundle(runtimeBundle, SPRITE_RESOURCE_PATHS.close, SpriteFrame),
      loadFromBundle(runtimeBundle, SPRITE_RESOURCE_PATHS.tutorialHand, SpriteFrame),
      loadFromBundle(runtimeBundle, SPRITE_RESOURCE_PATHS.progressFrame, SpriteFrame),
      loadFromBundle(runtimeBundle, SPRITE_RESOURCE_PATHS.progressLegacyIntegrity, SpriteFrame),
    ]);
  const audio = await loadRecord(runtimeBundle, AUDIO_RESOURCE_PATHS, AudioClip);
  const [
    serializedPack,
    serializedConfig,
    winConfettiFrameRecord,
    winFireworkFrameRecord,
  ] = await Promise.all([
    loadFromBundle(runtimeBundle, RESOURCE_JSON_PATHS.serializedPack, JsonAsset),
    loadFromBundle(runtimeBundle, RESOURCE_JSON_PATHS.serializedConfig, JsonAsset),
    loadRecord(runtimeBundle, WIN_CONFETTI_FRAME_RESOURCE_PATHS, SpriteFrame),
    loadRecord(runtimeBundle, WIN_FIREWORK_FRAME_RESOURCE_PATHS, SpriteFrame),
  ]);
  const activationValue = activation.json as RuntimeCatalogActivation;

  const frameByRuntimePath = new Map<string, SpriteFrame>([
    ['db://assets/app/gameplay/resources/source/textures/7c5d9b65-83fb-4ecb-aa37-5fb49d697c50.0ea8d.png', plateFrames.Plate_4H_1],
    ['db://assets/app/gameplay/resources/source/textures/bea31e8f-6288-4036-ac1e-ace8bf407a74.6623a.png', plateFrames.Plate_5H_1],
    ['db://assets/app/gameplay/resources/source/textures/86e5c644-e664-49f0-b848-4719e589bff0.424a4.png', plateFrames.Plate_3H_1],
    ['db://assets/app/gameplay/resources/source/textures/b9c3ab8b-9f7f-4ce5-81e6-3eb9f792b7f0.11797.png', plateFrames.Plate_3H_2],
    ['db://assets/app/gameplay/resources/source/textures/ef61cafc-89b4-4330-a254-5b79a787aa73.99ebc.png', screwFrames.pink],
    ['db://assets/app/gameplay/resources/source/textures/7693c3c2-3b42-499d-8ea7-52f1c60e50fe.c9f49.png', screwFrames.yellow],
    ['db://assets/app/gameplay/resources/source/textures/40823b7c-eaf8-4f60-bf97-6db6e364efa2.4958c.png', screwFrames.orange],
    ['db://assets/app/gameplay/resources/source/textures/02fc1749-e02a-489f-8a28-30368c117f12.f44fd.png', screwFrames.green],
    ['db://assets/app/gameplay/resources/source/textures/809e3a37-1722-42ed-8bde-b6ce6518c1df.93b56.png', screwFrames.brown],
    ['db://assets/app/gameplay/resources/source/textures/f1403a71-4bce-4328-855b-fa075d247f02.7cbd4.png', boxFrames.pink],
    ['db://assets/app/gameplay/resources/source/textures/d3313a73-3b64-40ce-91a9-b1ad6d9af197.d8081.png', boxFrames.yellow],
    ['db://assets/app/gameplay/resources/source/textures/1d202f3b-0fe0-4d9f-9ebc-17df3d35f803.716fa.png', boxFrames.orange],
    ['db://assets/app/gameplay/resources/source/textures/82305dbb-0f1e-4986-b37f-48f773538518.77a12.png', boxFrames.green],
    ['db://assets/app/gameplay/resources/source/textures/249b54c4-8807-4bb1-82f7-66e7bb07f751.d2997.png', boxFrames.brown],
    ['db://assets/app/gameplay/resources/source/textures/75bedf56-ee26-4284-be1d-9cdb728058d9.4f131.png', targetFallback],
    ['db://assets/app/gameplay/resources/source/textures/2ecbb30f-b984-4916-b77c-8b4455e675bf.435ec.png', background],
    ['db://assets/app/gameplay/resources/source/textures/fce6b8c7-d1a7-43c3-8946-6feff1e5dc64.f878c.png', tray],
    ['db://assets/app/gameplay/resources/source/textures/52007fe1-854e-4c07-be02-7157ea073156.3b15d.png', hole],
    ['db://assets/app/gameplay/resources/source/textures/637d5151-8994-471b-971a-c66470ea4ab5.31fa5.png', close],
    ['db://assets/app/gameplay/resources/source/textures/3b778370-f9d8-4564-9a0e-931a1d1de7c4.69869.png', tutorialHand],
    ['db://assets/app/gameplay/resources/source/textures/9c050997-0f2c-4709-aa91-c34acfec7fb1.38a71.png', progressFrame],
    ['db://assets/app/gameplay/resources/source/textures/59a5b89c-ab61-4142-8c07-6694c3c3e390.14238.png', progressLegacyIntegrity],
  ]);
  const audioByRuntimePath = new Map<string, AudioClip>([
    ['db://assets/app/gameplay/resources/source/audio/581676c9-6361-4d23-98ff-e20976b1b726.89523.mp3', audio.background],
    ['db://assets/app/gameplay/resources/source/audio/24e426e0-018a-4f7a-b04b-e70a6f68c43e.6114b.mp3', audio.ban],
    ['db://assets/app/gameplay/resources/source/audio/d966e1bb-475f-42d8-a3b8-19abfe4b90e1.45055.mp3', audio.boosterCollect],
    ['db://assets/app/gameplay/resources/source/audio/4e5a02be-df5b-4850-9740-29586aaa266f.bf8e8.mp3', audio.flyBack],
    ['db://assets/app/gameplay/resources/source/audio/da291843-4193-4715-a856-9283190d9161.6fc7e.mp3', audio.treasureClick],
    ['db://assets/app/gameplay/resources/source/audio/e97418de-18bd-4a21-8d87-936b34b63a8e.f2b4e.ogg', audio.win],
    ['db://assets/app/gameplay/resources/source/audio/99ed1e66-1773-4552-b239-a8a154dbb091.2b999.ogg', audio.lose],
  ]);

  const declaredPathSet = new Set<string>();
  for (const resource of activationValue.resources) {
    for (const artifact of resource.artifacts) {
      declaredPathSet.add(artifact.runtimePath);
    }
  }
  const declaredPaths = Array.from(declaredPathSet).sort();
  const resourceAssets: PackagedBinaryAsset[] = await Promise.all(
    declaredPaths.map(async (path) => {
      if (path === SERIALIZED_RUNTIME_PATHS.pack) {
        return Object.freeze({ path, bytes: encodeText(serializeJson(serializedPack)) });
      }
      if (path === SERIALIZED_RUNTIME_PATHS.config) {
        return Object.freeze({
          path,
          bytes: encodeText(
            serializeReferenceBundleConfigForIntegrity(serializedConfig.json),
          ),
        });
      }
      const asset = frameByRuntimePath.get(path) ?? audioByRuntimePath.get(path);
      if (!asset) throw new Error(`Missing runtime resource mapping ${path}.`);
      return Object.freeze({
        path,
        bytes: await fetchAssetBytes(asset),
      });
    }),
  );

  return Object.freeze({
    bundle: Object.freeze({
      catalog: Object.freeze({
        path: 'db://assets/app/gameplay/config/level-catalog.v2.json',
        text: serializeJson(catalog),
      }),
      sourceLayouts: Object.freeze(layoutAssets.map((asset, index) => Object.freeze({
        path: `db://assets/app/gameplay/config/source-layouts/level-${twoDigit(index + 1)}.json`,
        text: serializeSourceLayoutForIntegrity(asset.json),
      }))),
      activation: activationValue,
      resourceAssets: Object.freeze(resourceAssets),
    }),
    art: Object.freeze({
      background,
      tray,
      hole,
      close,
      tutorialHand,
      progressFrame,
      plates: plateFrames,
      screws: screwFrames as Readonly<Record<PaletteId, SpriteFrame>>,
      targetBoxes: boxFrames as Readonly<Record<PaletteId, SpriteFrame>>,
      resultPanel: feedbackArt.resultPanel,
      resultFlatPanel: feedbackArt.resultFlatPanel,
      rewardTile: feedbackArt.rewardTile,
      exitInset: feedbackArt.exitInset,
      brokenHeart: feedbackArt.brokenHeart,
      winBanner: feedbackArt.winBanner,
      loseBanner: feedbackArt.loseBanner,
      resultButton: feedbackArt.resultButton,
      exitContinueButton: feedbackArt.exitContinueButton,
      rewardIcon: feedbackArt.rewardIcon,
      winConfetti: feedbackArt.winConfetti,
      winConfettiWide: feedbackArt.winConfettiWide,
      winConfettiFrames: Object.freeze(Object.values(winConfettiFrameRecord)),
      winFireworkFrames: Object.freeze(Object.values(winFireworkFrameRecord)),
    }),
    audio: Object.freeze(audio),
  });
}

function loadRuntimeBundle(name: string): Promise<AssetManager.Bundle> {
  return new Promise((resolve, reject) => {
    const loaded = assetManager.getBundle(name);
    if (loaded) {
      resolve(loaded);
      return;
    }
    assetManager.loadBundle(name, (error, bundle) => {
      if (error || !bundle) reject(error ?? new Error(`Missing Asset Bundle ${name}.`));
      else resolve(bundle);
    });
  });
}

function loadFromBundle<T extends Asset>(
  bundle: AssetManager.Bundle,
  path: string,
  type: new (...args: any[]) => T,
): Promise<T> {
  return new Promise((resolve, reject) => {
    bundle.load(path, type, (error, asset: T) => {
      if (error || !asset) reject(error ?? new Error(`Missing ${bundle.name}/${path}.`));
      else resolve(asset);
    });
  });
}

async function loadRecord<
  Keys extends string,
  T extends Asset,
>(
  bundle: AssetManager.Bundle,
  paths: Readonly<Record<Keys, string>>,
  type: new (...args: any[]) => T,
): Promise<Readonly<Record<Keys, T>>> {
  const result = {} as Record<Keys, T>;
  const keys = Object.keys(paths) as Keys[];
  // Cocos asset callbacks may resolve in any order. Materialize the loaded
  // array first, then assign by the authored key order so Object.values()
  // remains deterministic for animation-frame records.
  const assets = await Promise.all(
    keys.map((key) => loadFromBundle(bundle, paths[key], type)),
  );
  for (let index = 0; index < keys.length; index += 1) {
    result[keys[index]] = assets[index];
  }
  return Object.freeze(result);
}

async function fetchAssetBytes(asset: Asset): Promise<Uint8Array> {
  let nativeAsset: Asset = asset;
  let fallbackNativeUrl: string | null = null;
  if (asset instanceof SpriteFrame) {
    const texture = asset.texture as Texture2D;
    const image = texture.image;
    // Web builds may keep the image payload in the native texture file while
    // leaving Texture2D.image unset. The native URL is still the authoritative
    // packaged resource for integrity verification in that case.
    nativeAsset = image ?? texture;
    if (!nativeAsset.nativeUrl) {
      // Creator 3.8 can expose a dependency texture without a native URL when
      // its ImageAsset was loaded through another bundle. The web build keeps
      // the source image at the standard UUID native path; use that path for
      // the integrity read while retaining the loaded SpriteFrame for render.
      const textureUuid = (texture.uuid || asset.uuid).split('@')[0];
      if (textureUuid.length > 1) {
        fallbackNativeUrl = `assets/main/native/${textureUuid.slice(0, 2)}/${textureUuid}.png`;
      }
    }
  }
  const nativeUrl = nativeAsset.nativeUrl || fallbackNativeUrl;
  if (!nativeUrl) {
    throw new Error(`Asset ${asset.name} has no native URL for integrity verification.`);
  }
  const response = await fetch(nativeUrl);
  if (!response.ok) {
    throw new Error(`Could not read ${nativeUrl}: HTTP ${response.status}.`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

function encodeText(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function serializeJson(asset: JsonAsset, pretty = false): string {
  const text = pretty
    ? JSON.stringify(asset.json, null, 2)
    : JSON.stringify(asset.json);
  if (typeof text !== 'string') {
    throw new Error(`JsonAsset ${asset.name} could not be serialized.`);
  }
  return text;
}

function serializeRuntimeError(error: Readonly<BaseRunError>): string {
  const source = error as unknown as Readonly<Record<string, unknown>>;
  const diagnostic: Record<string, unknown> = {
    code: source.code,
    message: source.message,
  };
  for (const key of [
    'invariant',
    'reference',
    'expectedDigest',
    'actualDigest',
  ] as const) {
    if (typeof source[key] === 'string') diagnostic[key] = source[key];
  }
  return JSON.stringify(diagnostic);
}

function requireJsonAsset(name: string, asset: JsonAsset | null): JsonAsset {
  if (!asset) {
    throw new Error(`Cocos Base scene is missing serialized JsonAsset reference ${name}.`);
  }
  return asset;
}

function requireSpriteFrameAsset(name: string, asset: SpriteFrame | null): SpriteFrame {
  if (!asset) {
    throw new Error(`Cocos Base scene is missing supplied feedback SpriteFrame reference ${name}.`);
  }
  return asset;
}

function twoDigit(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function failedCompletion(
  invariant: string,
  message: string,
): BaseRunCompletion {
  return {
    ok: false,
    error: createBaseRuntimeError(invariant, message),
  };
}

function labBridgeHost(): {
  __GIAI_DO_VIT_BASE_LAB__?: Readonly<CocosBaseLayerLabBridge>;
} {
  return globalThis as typeof globalThis & {
    __GIAI_DO_VIT_BASE_LAB__?: Readonly<CocosBaseLayerLabBridge>;
  };
}

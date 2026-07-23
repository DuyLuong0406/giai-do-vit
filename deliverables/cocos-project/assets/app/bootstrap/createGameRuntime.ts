import {
  ADS_SERVICE,
  AUDIO_SERVICE,
  CLOCK,
  ConsoleLogger,
  EventHub,
  FeatureRegistry,
  HAPTICS_SERVICE,
  ID_GENERATOR,
  LOGGER,
  MemoryStorageService,
  NullAdsService,
  NullAudioService,
  NullHapticsService,
  NullVfxService,
  SequentialIdGenerator,
  STORAGE_SERVICE,
  SystemClock,
  VFX_SERVICE,
} from '../../game-kit/src/index.ts';
import { SaveCoordinator } from '../../game-kit/src/core/SaveCoordinator.ts';
import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import type { StorageService } from '../../game-kit/src/contracts/services.ts';
import {
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  LEVEL_CATALOG,
  type LevelCatalogCapability,
  type LevelCatalogContractError,
  type LevelIndex,
} from '../contracts/level-catalog.ts';
import {
  LEVEL_PROGRESSION,
  type LevelProgressionCapability,
} from '../contracts/level-progression.ts';
import {
  createRunSeed,
  type BaseRunError,
  type RunSeedSource,
} from '../contracts/base-run.ts';
import { sha256Utf8 } from '../gameplay/crypto/sha256.ts';
import {
  BaseLayerRunAdapter,
  type CocosRunLevelPort,
} from '../gearbox/adapters/BaseLayerRunAdapter.ts';
import { SelectorModel } from '../gearbox/SelectorModel.ts';
import { ScrewPuzzleRunAuthority } from '../gearbox/output-context.ts';
import { ScrewPuzzlePreparationPhase } from '../gearbox/ScrewPuzzlePreparationPhase.ts';
import {
  ScrewPuzzlePostPhase,
  type ProgressionSavePort,
} from '../gearbox/ScrewPuzzlePostPhase.ts';
import { ScrewPuzzleGearbox } from '../gearbox/ScrewPuzzleGearbox.ts';
import {
  createFreshLevelProgressionState,
  createLevelProgressionFeature,
  createLevelProgressionSaveBinding,
  type LevelProgressionFeature,
} from '../retention/level-progression/LevelProgressionFeature.ts';

export type GameRuntimeOptions = {
  readonly catalog: LevelCatalogCapability;
  readonly basePort: CocosRunLevelPort;
  readonly baseReady?: () => Promise<Readonly<BaseRunError> | null>;
  readonly initialProgressionState?: unknown;
  readonly namespace?: string;
  readonly storage?: StorageService;
  readonly seedSource?: RunSeedSource;
  readonly navigation?: { readonly afterProgressionChange: () => void };
};

export type GameRuntimeConfigurationError = {
  readonly code: 'runtime-not-configured' | 'runtime-config-invalid';
  readonly message: string;
  readonly cause?: unknown;
};

export type GameRuntime = {
  readonly registry: FeatureRegistry;
  readonly events: EventHub;
  readonly save: SaveCoordinator;
  readonly catalog: LevelCatalogCapability | null;
  readonly progression: LevelProgressionFeature | null;
  readonly gearbox: ScrewPuzzleGearbox | null;
  readonly configurationError: Readonly<GameRuntimeConfigurationError> | null;
  start(): Promise<void>;
  dispose(): void;
};

/**
 * Composition root. Production callers pass the serialized Cocos catalog and
 * Base bridge; no feature reaches into another feature's private state.
 */
export function createGameRuntime(options?: Readonly<GameRuntimeOptions>): GameRuntime {
  const logger = new ConsoleLogger();
  const registry = new FeatureRegistry(logger);
  const events = new EventHub(logger);
  const clockService = new SystemClock();
  const idGenerator = new SequentialIdGenerator();
  const storage = options?.storage ?? new MemoryStorageService();
  const save = new SaveCoordinator(storage, options?.namespace ?? 'giai-do-vit', logger);

  registry.register(LOGGER, logger);
  registry.register(CLOCK, clockService);
  registry.register(ID_GENERATOR, idGenerator);
  registry.register(STORAGE_SERVICE, storage);
  registry.register(ADS_SERVICE, new NullAdsService());
  registry.register(AUDIO_SERVICE, new NullAudioService());
  registry.register(VFX_SERVICE, new NullVfxService());
  registry.register(HAPTICS_SERVICE, new NullHapticsService());

  let catalog: LevelCatalogCapability | null = null;
  let progression: LevelProgressionFeature | null = null;
  let gearbox: ScrewPuzzleGearbox | null = null;
  let configurationError: Readonly<GameRuntimeConfigurationError> | null = options
    ? null
    : Object.freeze({
      code: 'runtime-not-configured' as const,
      message: 'No canonical catalog and Cocos Base bridge were supplied.',
    });

  if (options) {
    catalog = options.catalog;
    const initial = options.initialProgressionState === undefined
      ? createFreshLevelProgressionState(catalog)
      : ok(options.initialProgressionState);
    if (!initial.ok) {
      configurationError = Object.freeze({
        code: 'runtime-config-invalid',
        message: initial.error.message,
        cause: initial.error,
      });
    } else {
      const feature = createLevelProgressionFeature({
        catalog,
        initialState: initial.value,
        events,
      });
      if (!feature.ok) {
        configurationError = Object.freeze({
          code: 'runtime-config-invalid',
          message: feature.error.message,
          cause: feature.error,
        });
      } else {
        progression = feature.value;
        save.register(
          progression.createSaveSlot(),
          createLevelProgressionSaveBinding(progression),
        );
        const selector = new SelectorModel(catalog, progression);
        const authority = new ScrewPuzzleRunAuthority();
        const base = new BaseLayerRunAdapter(options.basePort, catalog);
        const preparation = new ScrewPuzzlePreparationPhase(
          selector,
          catalog,
          base,
          { nextRunId: () => idGenerator.nextId('run') },
          options.seedSource ?? createDefaultSeedSource(),
          { nowMs: () => clockService.nowMs() },
          authority,
        );
        const savePort: ProgressionSavePort = {
          saveProgression: async () => {
            const report = await save.saveAll();
            return report.issues.length === 0
              ? ok(Object.freeze({ persisted: true as const }))
              : err(Object.freeze({
                code: 'save-failed' as const,
                message: 'Level progression could not be persisted.',
                cause: report.issues,
              }));
          },
        };
        const post = new ScrewPuzzlePostPhase(
          catalog,
          progression,
          savePort,
          events,
          { afterProgressionChange: () => options.navigation?.afterProgressionChange() },
          authority,
        );
        gearbox = new ScrewPuzzleGearbox(selector, preparation, post, events);
        registry.register(LEVEL_CATALOG, catalog);
        registry.register(LEVEL_PROGRESSION, progression);
      }
    }
  }

  registry.seal();
  return {
    registry,
    events,
    save,
    catalog,
    progression,
    gearbox,
    configurationError,
    async start() {
      if (configurationError) {
        logger.error('Giải Đố Vít runtime configuration failed.', configurationError);
        return;
      }
      if (options?.baseReady) {
        const error = await options.baseReady();
        if (error) logger.error('Base Layer runtime is unavailable.', error);
      }
      if (progression) {
        const report = await save.loadAll();
        if (report.issues.length) logger.warn('Progression save load had issues.', { issues: report.issues });
      }
      logger.info('Starting Giải Đố Vít runtime.');
    },
    dispose() {
      events.clear();
    },
  };
}

/** Validate the shipped JSON before exposing it to any feature. */
export function createCanonicalCatalogCapability(
  value: unknown,
): Result<LevelCatalogCapability, LevelCatalogContractError> {
  const summary = createLevelCatalogSummary(value, sha256Utf8);
  if (!summary.ok) return summary;
  const canonical = summary.value;
  return ok(Object.freeze({
    getSummary: () => canonical,
    getAvailability: (levelIndex: LevelIndex) =>
      getLevelCatalogAvailability(canonical, levelIndex),
  }));
}

function createDefaultSeedSource(): RunSeedSource {
  let next = 0x1357_9bdf;
  return Object.freeze({
    async nextSeed() {
      const result = createRunSeed(next >>> 0);
      next = (next + 0x9e37_79b9) >>> 0;
      return result.ok
        ? result
        : err({ code: 'runtime-error' as const, message: result.error.message });
    },
  });
}

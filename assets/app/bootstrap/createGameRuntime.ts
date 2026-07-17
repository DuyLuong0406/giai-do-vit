import {
  ADS_SERVICE,
  AUDIO_SERVICE,
  CLOCK,
  EventHub,
  FeatureRegistry,
  HAPTICS_SERVICE,
  ID_GENERATOR,
  LOGGER,
  NullAdsService,
  NullAudioService,
  NullHapticsService,
  NullVfxService,
  SequentialIdGenerator,
  STORAGE_SERVICE,
  SystemClock,
  VFX_SERVICE,
  ConsoleLogger,
  MemoryStorageService,
} from '../../game-kit/src/index.ts';

export interface GameRuntime {
  readonly registry: FeatureRegistry;
  readonly events: EventHub;
  start(): Promise<void>;
  dispose(): void;
}

export function createGameRuntime(): GameRuntime {
  const logger = new ConsoleLogger();
  const registry = new FeatureRegistry(logger);
  const events = new EventHub(logger);

  registry.register(LOGGER, logger);
  registry.register(CLOCK, new SystemClock());
  registry.register(ID_GENERATOR, new SequentialIdGenerator());
  registry.register(STORAGE_SERVICE, new MemoryStorageService());
  registry.register(ADS_SERVICE, new NullAdsService());
  registry.register(AUDIO_SERVICE, new NullAudioService());
  registry.register(VFX_SERVICE, new NullVfxService());
  registry.register(HAPTICS_SERVICE, new NullHapticsService());

  // Register game-owned feature capabilities here. Resolve them once in this
  // composition root and inject typed interfaces into consumers.
  registry.seal();

  return {
    registry,
    events,
    async start() {
      logger.info('Starting Giải Đố Vít.');
    },
    dispose() {
      events.clear();
    },
  };
}

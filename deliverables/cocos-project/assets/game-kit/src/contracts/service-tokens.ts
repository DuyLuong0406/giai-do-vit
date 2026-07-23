import { createCapabilityToken } from '../core/tokens.ts';
import type {
  AdsService,
  AudioService,
  Clock,
  HapticsService,
  IdGenerator,
  Logger,
  StorageService,
  VfxService,
} from './services.ts';

export const LOGGER = createCapabilityToken<Logger>('logger');
export const CLOCK = createCapabilityToken<Clock>('clock');
export const ID_GENERATOR = createCapabilityToken<IdGenerator>('id-generator');
export const STORAGE_SERVICE = createCapabilityToken<StorageService>('storage');
export const ADS_SERVICE = createCapabilityToken<AdsService>('ads');
export const AUDIO_SERVICE = createCapabilityToken<AudioService>('audio');
export const VFX_SERVICE = createCapabilityToken<VfxService>('vfx');
export const HAPTICS_SERVICE = createCapabilityToken<HapticsService>('haptics');


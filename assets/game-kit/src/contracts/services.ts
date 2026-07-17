import type { Result } from '../core/result.ts';

export interface Logger {
  debug(message: string, context?: Readonly<Record<string, unknown>>): void;
  info(message: string, context?: Readonly<Record<string, unknown>>): void;
  warn(message: string, context?: Readonly<Record<string, unknown>>): void;
  error(message: string, context?: Readonly<Record<string, unknown>>): void;
}

export interface Clock {
  nowMs(): number;
}

export interface IdGenerator {
  nextId(prefix: string): string;
}

export type AudioCue = string & { readonly __brand: 'AudioCue' };
export type VfxCue = string & { readonly __brand: 'VfxCue' };
export type AdPlacement = string & { readonly __brand: 'AdPlacement' };

export function audioCue(value: string): AudioCue {
  return requireNonEmpty(value, 'AudioCue') as AudioCue;
}

export function vfxCue(value: string): VfxCue {
  return requireNonEmpty(value, 'VfxCue') as VfxCue;
}

export function adPlacement(value: string): AdPlacement {
  return requireNonEmpty(value, 'AdPlacement') as AdPlacement;
}

function requireNonEmpty(value: string, name: string): string {
  const normalized = value.trim();
  if (!normalized) {
    throw new Error(`${name} must not be empty.`);
  }
  return normalized;
}

export interface AudioService {
  playMusic(cue: AudioCue, options?: Readonly<{ loop?: boolean; volume?: number }>): Promise<void>;
  stopMusic(fadeOutMs?: number): Promise<void>;
  playSfx(cue: AudioCue, volume?: number): void;
  setMuted(muted: boolean): void;
}

export interface VfxService {
  play(cue: VfxCue, context?: Readonly<Record<string, unknown>>): void;
}

export interface HapticsService {
  light(): void;
  medium(): void;
  heavy(): void;
}

export type RewardedAdOutcome = 'completed' | 'skipped' | 'unavailable';

export interface AdsError {
  readonly code: 'not-ready' | 'platform-error' | 'invalid-placement';
  readonly message: string;
  readonly cause?: unknown;
}

export interface AdsService {
  showRewarded(placement: AdPlacement): Promise<Result<RewardedAdOutcome, AdsError>>;
  showInterstitial(placement: AdPlacement): Promise<Result<void, AdsError>>;
}

export interface StorageService {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}


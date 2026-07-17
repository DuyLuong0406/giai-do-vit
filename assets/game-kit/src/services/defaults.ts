import type {
  AdsError,
  AdsService,
  AdPlacement,
  AudioCue,
  AudioService,
  Clock,
  HapticsService,
  IdGenerator,
  Logger,
  RewardedAdOutcome,
  VfxCue,
  VfxService,
} from '../contracts/services.ts';
import { ok, type Result } from '../core/result.ts';

export class ConsoleLogger implements Logger {
  debug(message: string, context?: Readonly<Record<string, unknown>>): void {
    console.debug(message, context ?? '');
  }
  info(message: string, context?: Readonly<Record<string, unknown>>): void {
    console.info(message, context ?? '');
  }
  warn(message: string, context?: Readonly<Record<string, unknown>>): void {
    console.warn(message, context ?? '');
  }
  error(message: string, context?: Readonly<Record<string, unknown>>): void {
    console.error(message, context ?? '');
  }
}

export class SystemClock implements Clock {
  nowMs(): number {
    return Date.now();
  }
}

export class SequentialIdGenerator implements IdGenerator {
  #value = 0;

  nextId(prefix: string): string {
    this.#value += 1;
    return `${prefix}-${this.#value}`;
  }
}

export class NullAudioService implements AudioService {
  async playMusic(_cue: AudioCue): Promise<void> {}
  async stopMusic(_fadeOutMs?: number): Promise<void> {}
  playSfx(_cue: AudioCue, _volume?: number): void {}
  setMuted(_muted: boolean): void {}
}

export class NullVfxService implements VfxService {
  play(_cue: VfxCue, _context?: Readonly<Record<string, unknown>>): void {}
}

export class NullHapticsService implements HapticsService {
  light(): void {}
  medium(): void {}
  heavy(): void {}
}

export class NullAdsService implements AdsService {
  async showRewarded(
    _placement: AdPlacement,
  ): Promise<Result<RewardedAdOutcome, AdsError>> {
    return ok('unavailable');
  }

  async showInterstitial(_placement: AdPlacement): Promise<Result<void, AdsError>> {
    return ok(undefined);
  }
}


import type {
  AdsError,
  AdsService,
  AdPlacement,
  RewardedAdOutcome,
} from '../contracts/services.ts';
import { err, ok, type Result } from '../core/result.ts';

export interface PlatformAdsBridge {
  showRewarded(placement: string): Promise<'completed' | 'skipped' | 'unavailable'>;
  showInterstitial(placement: string): Promise<void>;
}

export class BridgeAdsService implements AdsService {
  constructor(private readonly bridge: PlatformAdsBridge) {}

  async showRewarded(
    placement: AdPlacement,
  ): Promise<Result<RewardedAdOutcome, AdsError>> {
    try {
      return ok(await this.bridge.showRewarded(placement));
    } catch (cause) {
      return err({ code: 'platform-error', message: 'Rewarded ad failed.', cause });
    }
  }

  async showInterstitial(placement: AdPlacement): Promise<Result<void, AdsError>> {
    try {
      await this.bridge.showInterstitial(placement);
      return ok(undefined);
    } catch (cause) {
      return err({ code: 'platform-error', message: 'Interstitial ad failed.', cause });
    }
  }
}


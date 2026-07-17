import type { PlatformAdsBridge } from '../../game-kit/src/index.ts';

/**
 * Replace this bridge when the target platform package is available.
 * Placement timing remains a game-design decision outside this adapter.
 */
export class ProjectAdsBridge implements PlatformAdsBridge {
  async showRewarded(_placement: string): Promise<'unavailable'> {
    return 'unavailable';
  }

  async showInterstitial(_placement: string): Promise<void> {}
}

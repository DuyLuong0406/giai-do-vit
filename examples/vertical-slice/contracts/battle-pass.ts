import {
  createCapabilityToken,
  type Result,
} from '../../../assets/game-kit/src/index.ts';

export interface BattlePassView {
  readonly seasonId: string;
  readonly progress: number;
  readonly claimedTiers: readonly number[];
}

export interface BattlePassError {
  readonly code: 'not-eligible' | 'reward-failed' | 'state-error';
  readonly message: string;
}

export interface BattlePassCapability {
  view(): BattlePassView;
  addProgress(amount: number): Result<BattlePassView, BattlePassError>;
  claimTier(tier: number): Promise<Result<BattlePassView, BattlePassError>>;
}

export const BATTLE_PASS_CAPABILITY = createCapabilityToken<BattlePassCapability>('battle-pass');


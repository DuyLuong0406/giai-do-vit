import {
  EventHub,
  FeatureState,
  RewardGrantService,
  createEventToken,
  currencyId,
  err,
  ok,
  type Result,
  type RewardBundle,
} from '../../../../assets/game-kit/src/index.ts';
import type {
  BattlePassCapability,
  BattlePassError,
  BattlePassView,
} from '../../contracts/battle-pass.ts';

interface TierConfig {
  readonly tier: number;
  readonly requiredProgress: number;
  readonly reward: RewardBundle;
}

interface BattlePassState {
  seasonId: string;
  progress: number;
  premiumUnlocked: boolean;
  claimedTiers: number[];
}

export interface BattlePassTierClaimedEvent {
  readonly seasonId: string;
  readonly tier: number;
}

export const BATTLE_PASS_TIER_CLAIMED = createEventToken<BattlePassTierClaimedEvent>(
  'battle-pass.tier-claimed',
);

const DEFAULT_TIERS: readonly TierConfig[] = [
  {
    tier: 1,
    requiredProgress: 100,
    reward: { currencies: [{ id: currencyId('soft-coin'), amount: 250 }] },
  },
];

export class BattlePassFeature implements BattlePassCapability {
  readonly #state = new FeatureState<BattlePassState>({
    seasonId: 'season-001',
    progress: 0,
    premiumUnlocked: false,
    claimedTiers: [],
  });

  constructor(
    private readonly rewards: RewardGrantService,
    private readonly events: EventHub,
    private readonly tiers: readonly TierConfig[] = DEFAULT_TIERS,
  ) {}

  view(): BattlePassView {
    return this.#state.query((state) => ({
      seasonId: state.seasonId,
      progress: state.progress,
      claimedTiers: [...state.claimedTiers],
    }));
  }

  addProgress(amount: number): Result<BattlePassView, BattlePassError> {
    if (!Number.isFinite(amount) || amount <= 0) {
      return err({ code: 'state-error', message: 'Progress amount must be positive.' });
    }
    const updated = this.#state.updateAtomically('battle-pass.add-progress', (draft) => {
      draft.progress += amount;
    });
    return updated.ok
      ? ok(this.view())
      : err({ code: 'state-error', message: updated.error.message });
  }

  async claimTier(tier: number): Promise<Result<BattlePassView, BattlePassError>> {
    const config = this.tiers.find((candidate) => candidate.tier === tier);
    const state = this.#state.snapshot();
    if (!config || state.progress < config.requiredProgress || state.claimedTiers.includes(tier)) {
      return err({ code: 'not-eligible', message: `Tier ${tier} cannot be claimed.` });
    }

    const grant = await this.rewards.grant({
      bundle: config.reward,
      context: {
        idempotencyKey: `battle-pass:${state.seasonId}:tier:${tier}`,
        source: 'battle-pass',
      },
    });
    if (!grant.ok) {
      return err({ code: 'reward-failed', message: grant.error.message });
    }

    const claim = this.#state.updateAtomically('battle-pass.claim-tier', (draft) => {
      if (!draft.claimedTiers.includes(tier)) {
        draft.claimedTiers.push(tier);
      }
    });
    if (!claim.ok) {
      return err({ code: 'state-error', message: claim.error.message });
    }

    this.events.publish(BATTLE_PASS_TIER_CLAIMED, { seasonId: state.seasonId, tier });
    return ok(this.view());
  }
}


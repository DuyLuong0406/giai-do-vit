import {
  EventHub,
  FeatureRegistry,
  Gearbox,
  INVENTORY_CAPABILITY,
  RewardGrantService,
  SequentialIdGenerator,
  SystemClock,
} from '../../assets/game-kit/src/index.ts';
import {
  BATTLE_PASS_CAPABILITY,
  type BattlePassCapability,
} from './contracts/battle-pass.ts';
import { BattlePassFeature } from './features/battle-pass/BattlePassFeature.ts';
import { InventoryFeature } from './features/inventory/InventoryFeature.ts';
import { ScoreBaseLayer } from './gameplay/ScoreBaseLayer.ts';
import { ScorePostPhase } from './gearbox/ScorePostPhase.ts';
import { ScorePreparationPhase } from './gearbox/ScorePreparationPhase.ts';

export function createVerticalSlice() {
  const registry = new FeatureRegistry();
  const events = new EventHub();
  const ids = new SequentialIdGenerator();
  const inventory = new InventoryFeature(ids);
  registry.register(INVENTORY_CAPABILITY, inventory);

  const rewardService = new RewardGrantService(
    registry.resolveRequired(INVENTORY_CAPABILITY),
  );
  const battlePass: BattlePassCapability = new BattlePassFeature(rewardService, events);
  registry.register(BATTLE_PASS_CAPABILITY, battlePass);
  registry.seal();

  const baseLayer = new ScoreBaseLayer();
  const preparation = new ScorePreparationPhase(baseLayer, new SystemClock(), ids);
  const post = new ScorePostPhase(battlePass, async () => {});
  const gearbox = new Gearbox(preparation, post, events);

  return { registry, events, inventory, battlePass, baseLayer, gearbox };
}


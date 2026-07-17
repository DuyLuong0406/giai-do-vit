import { currencyId } from '../../assets/game-kit/src/index.ts';
import { createVerticalSlice } from './bootstrap.ts';

const game = createVerticalSlice();
const run = await game.gearbox.execute({ requestedAtMs: Date.now(), source: 'example' });
if (!run.ok) {
  throw new Error(JSON.stringify(run.error));
}

const claim = await game.battlePass.claimTier(1);
if (!claim.ok) {
  throw new Error(JSON.stringify(claim.error));
}

console.log(JSON.stringify({
  run: run.value.run.output,
  battlePass: claim.value,
  softCoins: game.inventory.getCurrency(currencyId('soft-coin')),
}, null, 2));


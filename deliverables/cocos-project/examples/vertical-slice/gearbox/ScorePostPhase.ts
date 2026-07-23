import {
  err,
  ok,
  type CompletedRun,
  type PhaseError,
  type PostPhase,
  type Result,
} from '../../../assets/game-kit/src/index.ts';
import type { BattlePassCapability } from '../contracts/battle-pass.ts';
import type { ScoreRunInput, ScoreRunOutput } from '../gameplay/ScoreBaseLayer.ts';

export interface PostUi {
  showResult(result: Readonly<ScoreRunOutput>): Promise<void>;
}

export class ScorePostPhase implements PostPhase<ScoreRunInput, ScoreRunOutput, void> {
  constructor(
    private readonly battlePass: BattlePassCapability,
    private readonly save: () => Promise<void>,
    private readonly ui?: PostUi,
  ) {}

  async execute(
    run: CompletedRun<ScoreRunInput, ScoreRunOutput>,
  ): Promise<Result<void, PhaseError>> {
    const progress = this.battlePass.addProgress(run.output.score);
    if (!progress.ok) {
      return err({
        phase: 'post',
        code: progress.error.code,
        message: progress.error.message,
      });
    }
    await this.save();
    await this.ui?.showResult(run.output);
    return ok(undefined);
  }
}


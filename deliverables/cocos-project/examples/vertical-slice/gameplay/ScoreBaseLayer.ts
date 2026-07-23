import {
  err,
  ok,
  type BaseLayer,
  type BaseRunError,
  type Result,
} from '../../../assets/game-kit/src/index.ts';

export interface ScoreRunInput {
  readonly targetScore: number;
  readonly chosenBoost: number;
}

export interface ScoreRunOutput {
  readonly score: number;
  readonly targetReached: boolean;
  readonly actions: number;
}

export class ScoreBaseLayer implements BaseLayer<ScoreRunInput, ScoreRunOutput> {
  async run(
    input: Readonly<ScoreRunInput>,
  ): Promise<Result<ScoreRunOutput, BaseRunError>> {
    if (input.targetScore <= 0 || input.chosenBoost < 0) {
      return err({ code: 'invalid-input', message: 'Run input is invalid.' });
    }
    const score = 90 + input.chosenBoost;
    return ok({ score, targetReached: score >= input.targetScore, actions: 3 });
  }
}


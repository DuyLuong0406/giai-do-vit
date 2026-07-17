import {
  err,
  type BaseLayer,
  type BaseRunError,
  type Result,
} from '../../game-kit/src/index.ts';

export interface GameRunInput {
  // Define immutable input required to start one gameplay run.
}

export interface GameRunOutput {
  // Return gameplay facts only. Retention interpretation belongs in PostPhase.
}

export class GameBaseLayer implements BaseLayer<GameRunInput, GameRunOutput> {
  async run(
    _input: Readonly<GameRunInput>,
  ): Promise<Result<GameRunOutput, BaseRunError>> {
    return err({
      code: 'runtime-error',
      message: 'Implement the project gameplay described in docs/GD.md.',
    });
  }
}

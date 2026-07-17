import {
  err,
  ok,
  type BaseLayer,
  type Clock,
  type CompletedRun,
  type IdGenerator,
  type PhaseError,
  type PreparationPhase,
  type Result,
  type RunContext,
} from '../../../assets/game-kit/src/index.ts';
import type { ScoreRunInput, ScoreRunOutput } from '../gameplay/ScoreBaseLayer.ts';

export interface PreparationUi {
  chooseBoost(): Promise<number>;
}

export class ScorePreparationPhase implements PreparationPhase<ScoreRunInput, ScoreRunOutput> {
  constructor(
    private readonly baseLayer: BaseLayer<ScoreRunInput, ScoreRunOutput>,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
    private readonly ui?: PreparationUi,
  ) {}

  async execute(
    _context: RunContext,
  ): Promise<Result<CompletedRun<ScoreRunInput, ScoreRunOutput>, PhaseError>> {
    const input: ScoreRunInput = {
      targetScore: 100,
      chosenBoost: this.ui ? await this.ui.chooseBoost() : 10,
    };
    const startedAtMs = this.clock.nowMs();
    const output = await this.baseLayer.run(input);
    if (!output.ok) {
      return err({
        phase: 'preparation',
        code: output.error.code,
        message: output.error.message,
        cause: output.error.cause,
      });
    }
    return ok({
      runId: this.ids.nextId('run'),
      input,
      output: output.value,
      startedAtMs,
      endedAtMs: this.clock.nowMs(),
    });
  }
}


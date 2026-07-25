import {
  _decorator,
  CCInteger,
  Component,
  EventKeyboard,
  input,
  Input,
  KeyCode,
  Label,
} from 'cc';
import type { BaseRunCompletion } from '../contracts/level-catalog.ts';
import {
  CocosBaseLayerComponent,
  type CocosBaseLayerComponentState,
} from '../presentation/CocosBaseLayerComponent.ts';

const { ccclass, property } = _decorator;

const MIN_CONFIGURED_LEVEL_INDEX = 0;
const MAX_CONFIGURED_LEVEL_INDEX = 9;
const SEED_ZERO = 0;
const SEED_12345678 = 0x1234_5678;
const SEED_DEADBEEF = 0xdead_beef;

/**
 * Dockable development surface over the exact production Base component.
 * It never reads scene state into config and never mutates a live domain.
 */
@ccclass('BaseLayerLabComponent')
export class BaseLayerLabComponent extends Component {
  @property({ type: CocosBaseLayerComponent })
  baseLayer: CocosBaseLayerComponent | null = null;

  @property({
    type: CCInteger,
    min: MIN_CONFIGURED_LEVEL_INDEX,
    max: MAX_CONFIGURED_LEVEL_INDEX,
    step: 1,
    tooltip: 'Exact configured Base level index (0..9).',
  })
  levelIndex = MIN_CONFIGURED_LEVEL_INDEX;

  @property({
    type: CCInteger,
    min: 0,
    max: 0xffff_ffff,
    step: 1,
    tooltip: 'Unsigned 32-bit random seed injected before the Base run.',
  })
  randomSeed = SEED_ZERO;

  @property({
    tooltip: 'Allows deliberate missing/out-of-range loader checks.',
  })
  allowUnsafeLevelIndex = false;

  @property({ tooltip: 'Starts the selected immutable request on load.' })
  runOnLoad = false;

  @property({ type: Label })
  stateLabel: Label | null = null;

  @property({ type: Label })
  outputLabel: Label | null = null;

  @property({ type: Label })
  errorLabel: Label | null = null;

  #unsubscribe: (() => void) | null = null;
  #activeRun: Promise<BaseRunCompletion> | null = null;
  #lastInput: Readonly<{ levelIndex: number; randomSeed: number }> | null = null;

  protected override onLoad(): void {
    if (!this.baseLayer) {
      this.#showError('BaseLayerLab requires an explicit CocosBaseLayerComponent reference.');
      return;
    }
    this.#unsubscribe = this.baseLayer.subscribe((snapshot) => {
      this.#showState(snapshot.state);
    });
    input.on(Input.EventType.KEY_DOWN, this.#onKeyDown, this);
    this.#log('KEYBOARD_READY', {
      bindings: 'Digit1..Digit0=level, ArrowLeft/ArrowRight=select, Enter=run, Escape=cancel, D=diagnostics',
      levelIndex: this.levelIndex,
      randomSeed: this.randomSeed,
    });
    if (this.runOnLoad) this.runSelected();
  }

  protected override onDestroy(): void {
    input.off(Input.EventType.KEY_DOWN, this.#onKeyDown, this);
    this.#unsubscribe?.();
    this.#unsubscribe = null;
    if (this.#activeRun) this.baseLayer?.requestCancel();
    this.#activeRun = null;
  }

  /** Button/event entry point: run the exact inspector request once. */
  runSelected(): void {
    void this.#start(this.levelIndex, this.randomSeed);
  }

  /** Button/event entry point: cancel through production cleanup. */
  stopRun(): void {
    if (!this.baseLayer?.requestCancel()) return;
    this.#log('CANCEL_REQUEST', {
      levelIndex: this.levelIndex,
      randomSeed: this.randomSeed,
      trackedByLab: this.#activeRun !== null,
    });
    this.#showState('cancelling');
  }

  /** Button/event entry point: cancel, settle cleanup, then reuse the input. */
  restartSameSeed(): void {
    const input = this.#lastInput ?? Object.freeze({
      levelIndex: this.levelIndex,
      randomSeed: this.randomSeed,
    });
    void this.#restart(input.levelIndex, input.randomSeed);
  }

  /** Button/event entry point: cancel, generate outside Base, then restart. */
  restartNewSeed(): void {
    const nextSeed = this.#generateProductionSeed();
    if (nextSeed === null) return;
    this.randomSeed = nextSeed;
    void this.#restart(this.levelIndex, nextSeed);
  }

  previousLevel(): void {
    this.levelIndex = Math.max(
      MIN_CONFIGURED_LEVEL_INDEX,
      Math.trunc(this.levelIndex) - 1,
    );
    this.#logSelection();
  }

  nextLevel(): void {
    this.levelIndex = Math.min(
      MAX_CONFIGURED_LEVEL_INDEX,
      Math.trunc(this.levelIndex) + 1,
    );
    this.#logSelection();
  }

  useSeedZero(): void {
    this.randomSeed = SEED_ZERO;
  }

  useSeed12345678(): void {
    this.randomSeed = SEED_12345678;
  }

  useSeedDeadBeef(): void {
    this.randomSeed = SEED_DEADBEEF;
  }

  generateProductionSeed(): void {
    const seed = this.#generateProductionSeed();
    if (seed !== null) this.randomSeed = seed;
  }

  async #restart(levelIndex: number, randomSeed: number): Promise<void> {
    const active = this.#activeRun;
    if (active) {
      this.baseLayer?.requestCancel();
      await active;
    }
    await this.#start(levelIndex, randomSeed);
  }

  async #start(levelIndex: number, randomSeed: number): Promise<void> {
    if (!this.baseLayer) {
      this.#showError('BaseLayerLab has no Base component reference.');
      return;
    }
    if (this.#activeRun) {
      this.#showError('A Base run is already active; use Stop or Restart.');
      return;
    }
    if (!this.allowUnsafeLevelIndex
      && (!Number.isInteger(levelIndex)
        || levelIndex < MIN_CONFIGURED_LEVEL_INDEX
        || levelIndex > MAX_CONFIGURED_LEVEL_INDEX)) {
      this.#showError('levelIndex must be one of the ten configured entries 0..9.');
      return;
    }

    const input = Object.freeze({ levelIndex, randomSeed });
    this.#lastInput = input;
    this.#clearResult();
    this.#log('RUN', input);
    this.#showState('running');
    const active = this.baseLayer.runLevel(input.levelIndex, input.randomSeed);
    this.#activeRun = active;
    const completion = await active;
    if (this.#activeRun !== active) return;
    this.#activeRun = null;
    this.#renderCompletion(completion);
  }

  #renderCompletion(completion: BaseRunCompletion): void {
    const runInput = this.#lastInput ?? Object.freeze({
      levelIndex: this.levelIndex,
      randomSeed: this.randomSeed,
    });
    if (completion.ok) {
      this.#log('COMPLETION', {
        ...runInput,
        ok: true,
        outcome: completion.value.outcome.kind,
        remainingScrewCount: completion.value.board.remainingScrewCount,
        completedTargetBoxCount: completion.value.destination.completedTargetBoxCount,
      });
      this.#showState('settled');
      if (this.outputLabel) {
        this.outputLabel.string = JSON.stringify(completion.value, null, 2);
      }
      if (this.errorLabel) this.errorLabel.string = '';
      return;
    }
    this.#log('COMPLETION', {
      ...runInput,
      ok: false,
      errorCode: completion.error.code,
    });
    this.#showState(completion.error.code === 'cancelled' ? 'cancelled' : 'error');
    if (this.outputLabel) this.outputLabel.string = '';
    if (this.errorLabel) {
      this.errorLabel.string = JSON.stringify(completion.error, null, 2);
    }
  }

  #generateProductionSeed(): number | null {
    const cryptography = globalThis.crypto;
    if (!cryptography) {
      this.#showError('Secure random generation is unavailable in this runtime.');
      return null;
    }
    const values = new Uint32Array(1);
    cryptography.getRandomValues(values);
    return values[0];
  }

  #clearResult(): void {
    if (this.outputLabel) this.outputLabel.string = '';
    if (this.errorLabel) this.errorLabel.string = '';
  }

  #showState(
    state: CocosBaseLayerComponentState
      | 'cancelling'
      | 'settled'
      | 'cancelled'
      | 'error',
  ): void {
    if (this.stateLabel) this.stateLabel.string = `Base Layer: ${state}`;
    this.#log('STATE', {
      levelIndex: this.levelIndex,
      randomSeed: this.randomSeed,
      state,
    });
  }

  #showError(message: string): void {
    this.#showState('error');
    if (this.errorLabel) this.errorLabel.string = message;
    this.#log('ERROR', { message });
  }

  #onKeyDown(event: EventKeyboard): void {
    if (event.keyCode >= KeyCode.DIGIT_1 && event.keyCode <= KeyCode.DIGIT_9) {
      this.levelIndex = event.keyCode - KeyCode.DIGIT_1;
      this.#logSelection();
      return;
    }
    if (event.keyCode === KeyCode.DIGIT_0) {
      this.levelIndex = MAX_CONFIGURED_LEVEL_INDEX;
      this.#logSelection();
      return;
    }
    if (event.keyCode === KeyCode.ARROW_LEFT) {
      this.previousLevel();
      return;
    }
    if (event.keyCode === KeyCode.ARROW_RIGHT) {
      this.nextLevel();
      return;
    }
    if (event.keyCode === KeyCode.ENTER) {
      this.runSelected();
      return;
    }
    if (event.keyCode === KeyCode.KEY_D) {
      this.#log('DIAGNOSTICS', {
        diagnostics: this.baseLayer?.runtimeDiagnostics() ?? null,
      });
      return;
    }
    if (event.keyCode === KeyCode.ESCAPE) this.stopRun();
  }

  #logSelection(): void {
    this.#log('SELECTION', {
      levelIndex: this.levelIndex,
      randomSeed: this.randomSeed,
    });
  }

  #log(marker: string, payload: Readonly<Record<string, unknown>>): void {
    console.info(`[GIAI_DO_VIT_BASE_LAB_${marker}]`, JSON.stringify(payload));
  }
}

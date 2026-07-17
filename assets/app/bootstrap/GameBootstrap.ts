import { _decorator, Component } from 'cc';
import { createGameRuntime, type GameRuntime } from './createGameRuntime.ts';

const { ccclass } = _decorator;

@ccclass('GameBootstrap')
export class GameBootstrap extends Component {
  #runtime?: GameRuntime;

  protected onLoad(): void {
    this.#runtime = createGameRuntime();
    void this.#runtime.start();
  }

  protected onDestroy(): void {
    this.#runtime?.dispose();
    this.#runtime = undefined;
  }
}

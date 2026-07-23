import { _decorator, Component } from 'cc';
import {
  createCanonicalCatalogCapability,
  createGameRuntime,
  type GameRuntime,
} from './createGameRuntime.ts';
import { CocosBaseLayerComponent } from '../gameplay/presentation/CocosBaseLayerComponent.ts';

const { ccclass } = _decorator;
const { property } = _decorator;

@ccclass('GameBootstrap')
export class GameBootstrap extends Component {
  @property({ type: CocosBaseLayerComponent })
  baseLayer: CocosBaseLayerComponent | null = null;

  #runtime?: GameRuntime;

  protected onLoad(): void {
    const catalogJson = this.baseLayer?.levelCatalog?.json;
    const catalog = createCanonicalCatalogCapability(catalogJson);
    if (!catalog.ok || !this.baseLayer) {
      console.error('[GIAI_DO_VIT_RUNTIME_CONFIG_ERROR]', {
        reason: !this.baseLayer ? 'missing-base-layer' : catalog.error,
      });
      this.#runtime = createGameRuntime();
    } else {
      this.#runtime = createGameRuntime({
        catalog: catalog.value,
        basePort: this.baseLayer,
        baseReady: () => this.baseLayer!.initializeRuntime(),
      });
    }
    void this.#runtime.start();
  }

  protected onDestroy(): void {
    this.#runtime?.dispose();
    this.#runtime = undefined;
  }
}

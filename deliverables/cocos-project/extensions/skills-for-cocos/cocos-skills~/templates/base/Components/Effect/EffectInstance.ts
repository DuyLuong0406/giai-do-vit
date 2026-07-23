import { _decorator, Component, Enum, Node, tween, Tween, UIOpacity, Vec3 } from 'cc';
import { EffectTypeKey } from './EffectDefinition';
const { ccclass, property } = _decorator;

@ccclass('EffectInstance')
export default class EffectInstance extends Component 
{
      @property(Node)
      panel: Node | null = null;

      @property({
            type: Enum(EffectTypeKey)
      })
      effectType: EffectTypeKey = EffectTypeKey.DEFAULT;

      private effectName: string = "";
      get EffectName() { return this.effectName; }

      private complete: Function = null;
      private closing: boolean = false;

      constructor(effectName: string)
      {
            super();
            this.effectName = effectName;
      }
      protected onLoad(): void {}
      
      protected onDisable() {
            Tween.stopAllByTarget(this.panel);
            this.unscheduleAllCallbacks();
      }
      
      protected onShow(data: any) { }
      protected beforeClose() { }

      public openEffect(data?:any, complete?: Function) 
      {
            this.onShow(data);
            this.closing = false;
            this.complete = complete;
            this.showEffect();
      }

      public closeEffect() 
      {
            if (this.closing) return;
            this.closing = true;
            this.hideEffect();
      }

      protected showEffect(delay:number = 3)
      {
            this.node.active = true;
            if (this.panel != null) 
            {
                  this.panel.scale = Vec3.ONE;
                  this.panel.getComponent(UIOpacity).opacity = 0;
                  Tween.stopAllByTarget(this.panel);
                  tween(this.panel.getComponent(UIOpacity)).to(0.2, 
                  { 
                        opacity: 255 
                  }).delay(delay).call(() => 
                  {
                        this.closeEffect();
                  }).start();
            } 
            else
            {
                  this.closeEffect();
            }
      }

      protected hideEffect()
      {
            if (this.panel != null) 
            {
                  Tween.stopAllByTarget(this.panel);
                  tween(this.panel.getComponent(UIOpacity))
                  .to(0.2, { opacity: 0 })
                  .call(() => 
                  {
                        this.onComplete();
                  }).start();
            } 
            else 
            {
                  this.onComplete();
            }
      }

      protected onComplete() {
            this.beforeClose();
            this.node.active = false;
            if (this.complete) this.complete();
      }
}

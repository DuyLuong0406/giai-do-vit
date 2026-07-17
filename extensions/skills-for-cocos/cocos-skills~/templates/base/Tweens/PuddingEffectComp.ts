import { _decorator, Component, Enum, Node, Tween, tween, Vec3 } from 'cc';
const { ccclass, property } = _decorator;
export enum PuddingEffectType {
    eggPudding = 0,
    scale = 1,
    flip = 2,
}
@ccclass('PuddingEffectComp')
export class PuddingEffectComp extends Component {
    @property
    duration: number = 1;
    @property
    scaleUpTo: Vec3 = new Vec3(1.2, 1.2, 1.2);
    @property
    scaleDownTo: Vec3 = new Vec3(0.8, 0.8, 0.8);
    private scaleTween: any = null;
    private _puddingTween: Tween<Node> | null = null;
    private raiseTween: Tween<Node> | null = null;

    @property({ type: Enum(PuddingEffectType) })
    puddingEffectType: PuddingEffectType = PuddingEffectType.scale;

    @property
    hatchDuration: number = 1;
    @property
    shakeIntensity: number = 5;
    @property
    isFlipX: boolean = false;
    protected onEnable(): void {
        switch (this.puddingEffectType) {
            case PuddingEffectType.scale:
                this.startScaleTween();
                break;
            case PuddingEffectType.eggPudding:
                this.startHatchingEffect();
                break;
            case PuddingEffectType.flip:
                this.startFlipEffect();
                break;
        }
    }
    protected onDisable(): void {
        if (this.scaleTween) {
            this.scaleTween.stop();
            this.scaleTween = null;
        }
        if (this._puddingTween) {
            this._puddingTween.stop();
            this._puddingTween = null;
        }
        if (this.raiseTween) {
            this.raiseTween.stop();
            this.raiseTween = null;
        }
    }
    startScaleTween() {
        if (this.node) {
            const scaleUpTween = tween(this.node)
                .to(this.duration, { scale: this.scaleUpTo }, { easing: 'sineInOut' });

            const scaleDownTween = tween(this.node)
                .to(this.duration, { scale: this.scaleDownTo }, { easing: 'sineInOut' });

            const scaleTween = tween(this.node)
                .sequence(scaleUpTween, scaleDownTween)
                .repeatForever();
            scaleTween.start();
        }
    }



    ///// egg effect
    startHatchingEffect() {
        const wiggleOffset = this.shakeIntensity;
        this._puddingTween = tween(this.node)
            .repeatForever(
                tween()
                    .to(0.1, { position: new Vec3(wiggleOffset, wiggleOffset, 0) }, { easing: 'quadOut' })
                    .to(0.1, { position: new Vec3(-wiggleOffset, -wiggleOffset, 0) }, { easing: 'quadIn' })
                    .to(0.1, { position: new Vec3(wiggleOffset, -wiggleOffset, 0) }, { easing: 'quadOut' })
                    .to(0.1, { position: new Vec3(-wiggleOffset, wiggleOffset, 0) }, { easing: 'quadIn' })
                    .to(0.1, { position: Vec3.ZERO }, { easing: 'sineInOut' })
                    .to(0.2, { scale: this.scaleUpTo }, { easing: 'quadOut' })
                    .to(0.2, { scale: this.scaleDownTo }, { easing: 'quadIn' })
                    .delay(this.duration)
            )
            .start();
    }

    startFlipEffect() {
        let scaleUp = new Vec3(this.node.scale.x, this.scaleUpTo.y, this.node.scale.z);
        let scaleDown = new Vec3(this.node.scale.x, this.scaleDownTo.y, this.node.scale.z);
        let scaleZero = new Vec3(this.node.scale.x, 0, this.node.scale.z);
        if (this.isFlipX) {
            scaleUp = new Vec3(this.scaleUpTo.x, this.node.scale.y, this.node.scale.z);
            scaleDown = new Vec3(this.scaleDownTo.x, this.node.scale.y, this.node.scale.z);
            scaleZero = new Vec3(0, this.node.scale.x, this.node.scale.z);
        }


        this.raiseTween = tween(this.node)
            .repeatForever(
                tween()
                    .to(0.1, { scale: scaleUp }, { easing: 'sineOut' })
                    .to(0.1, { scale: scaleDown }, { easing: 'sineIn' })
                    .to(0.1, { scale: scaleZero }, { easing: 'sineOut' })
                    .to(0.1, { scale: scaleDown }, { easing: 'sineIn' })
                    .to(0.1, { scale: scaleUp }, { easing: 'sineOut' })
                    .to(0.1, { scale: this.node.scale }, { easing: 'sineIn' })
                    .delay(this.duration)
            )

        this.raiseTween.start();
    }
}


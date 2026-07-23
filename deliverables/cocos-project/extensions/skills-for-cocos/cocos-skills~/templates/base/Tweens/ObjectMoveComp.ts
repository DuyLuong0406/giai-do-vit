import { _decorator, CCBoolean, CCFloat, Component, Enum, Node, tween, Tween, TweenEasing, Vec3 } from 'cc';
import { EasingType } from './EasingDefinition';
const { ccclass, property } = _decorator;

@ccclass('ObjectMoveComp')
export class ObjectMoveComp extends Component {
    @property(Node)
    target: Node = null;

    @property(Vec3)
    startPos: Vec3 = null;

    @property(CCFloat)
    duration: number = 0.5;

    @property(CCFloat)
    delay: number = 0;

    @property(CCBoolean)
    playOnStart: boolean = true;

    public enable: boolean = true;
    onLoad(): void {
        if (this.target == null) {
            this.target = this.node;
        }

        if (this.target) {
            this.target.setPosition(this.startPos);
        }
    }

    protected onDestroy(): void {
        Tween.stopAllByTarget(this.target);
    }

    start(): void {
        if (this.target == null) return;
        if (!this.playOnStart) return;

        this.effectMoveWithDelay(this.target, Vec3.ZERO, this.duration, null, this.delay);
    }

    replay() {
        if (this.target) {
            this.target.setPosition(this.startPos);
        }
        this.effectMoveWithDelay(this.target, Vec3.ZERO, 0.5, null, this.delay);
    }

    show() {
        if (this.target == null || !this.enable) return;
        this.node.parent.active = true;
        this.effectMoveWithDelay(this.target, Vec3.ZERO, 0.25);
    }

    hide() {
        if (this.target == null || !this.enable) return;
        this.effectMoveWithDelay(this.target, this.startPos, 1, () => 
        {
            this.node.parent.active = false;
        });
    }

    private effectMoveWithDelay(node: Node, pos: Vec3, duration: number = 0.2, onComplete?: Function, delay: number = 0, easing: TweenEasing = EasingType.circOut) 
    {
        Tween.stopAllByTarget(node);
        tween(node)
        .delay(delay)
        .to(duration, { position: pos }, { easing: easing })
        .call(() => {
            onComplete && onComplete();
        })
        .start();
    }
}


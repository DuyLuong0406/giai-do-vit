import { _decorator, CCBoolean, CCFloat, Component, Node, Sprite, Vec3 } from 'cc';
const { ccclass, property, requireComponent } = _decorator;

@ccclass('LoadingComp')
@requireComponent(Sprite)
export class LoadingComp extends Component 
{
    @property({
        type: CCFloat,
        min: 0,
        max: 360
    })
    anglePerSecond: number = 300;

    @property(CCBoolean)
    counterClockwise: boolean = false;
    
    private play: boolean = false;
    
    protected onEnable(): void {
        this.play = true;
    }

    protected onDisable(): void {
        this.play = false;
    }

    update(deltaTime: number) 
    {
        if(this.play)
        {
            const speed = (this.counterClockwise? this.anglePerSecond : -this.anglePerSecond) * deltaTime;
            this.node.eulerAngles = new Vec3(this.node.eulerAngles.x, this.node.eulerAngles.y , this.node.eulerAngles.z + speed);
        }
    }
}


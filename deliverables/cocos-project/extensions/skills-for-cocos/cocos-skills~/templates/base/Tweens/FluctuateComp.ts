import { _decorator, CCBoolean, CCFloat, Component, Enum, Node, tween, Tween, v3, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

enum FluctuateType {
    VERTICAL = 0,
    HORIZONTAL = 1,
    ALL = 2
}

@ccclass('FluctuateComp')
export class FluctuateComp extends Component 
{
    @property(Node)
    target: Node = null;
    
    @property({ type: Enum(FluctuateType) })
    fluctuateType = FluctuateType.VERTICAL;

    @property({
        type: CCFloat,
        visible: function(this: FluctuateComp) { return this.fluctuateType == FluctuateType.VERTICAL || this.fluctuateType == FluctuateType.ALL; }
    })
    fluctuateY = 0;

    @property({
        type: CCFloat,
        visible: function(this: FluctuateComp) { return this.fluctuateType == FluctuateType.VERTICAL || this.fluctuateType == FluctuateType.ALL; }
    })
    durationY = 0;

    @property({
        type: CCFloat,
        visible: function(this: FluctuateComp) { return this.fluctuateType == FluctuateType.HORIZONTAL || this.fluctuateType == FluctuateType.ALL; }
    })
    fluctuateX = 0;

    @property({
        type: CCFloat,
        visible: function(this: FluctuateComp) { return this.fluctuateType == FluctuateType.HORIZONTAL || this.fluctuateType == FluctuateType.ALL; }
    })
    durationX = 0;

    @property({
        type: CCBoolean
    })
    initStartPos: boolean = false;

    @property({
        type: Vec3,
        visible: function(this: FluctuateComp) { return this.initStartPos; }
    })
    startPos: Vec3 = new Vec3(0, 0, 0);

    private allowMotion: boolean = false;
    private directionX: number = 0;
    private directionY: number = 0;

    protected onLoad(): void 
    {
        if(!this.target)
            this.target = this.node;
        
        if(this.initStartPos) 
        {
            this.target.setPosition(this.startPos);
        }
        else
        {
            this.startPos = v3(this.node.position);
        }
        
        if(this.fluctuateType == FluctuateType.VERTICAL)
        {
            this.durationX = 0;
            this.fluctuateX = 0;
        }
        else if(this.fluctuateType == FluctuateType.HORIZONTAL)
        {
            this.durationY = 0;
            this.fluctuateY = 0;
        }
        window[this.target.name] = this;
    }

    protected onEnable()
    {
        this.allowMotion = true;
    }

    protected onDisable() 
    {
        this.allowMotion = false;
    }

    protected onDestroy(): void 
    {
        this.allowMotion = false;
        this.unscheduleAllCallbacks();
    }

    update(dt: number): void
    {
        if(!this.allowMotion)
            return;
        const pos = this.target.position;
        const offsetX = this.durationX>0? (dt/this.durationX * this.fluctuateX) : 0;
        const offsetY = this.durationY>0? (dt/this.durationY * this.fluctuateY) : 0;
        
        if(this.directionX < 0)
        {
            if(pos.x <= this.startPos.x - this.fluctuateX)
            {
                this.directionX = offsetX;
            } 
        }     
        else if(this.directionX > 0)
        {
            if(pos.x >= this.startPos.x + this.fluctuateX)
            {
                this.directionX = -offsetX;
            }
        }
        else
        {
            this.directionX = offsetX;
            // console.log("INIT MOVE X", this.directionX);  
        }

        if(this.directionY < 0)
        {
            if(pos.y <= this.startPos.y - this.fluctuateY)
            {
                this.directionY = offsetY;
            } 
        }    
        else if(this.directionY > 0)
        {
            if(pos.y >= this.startPos.y + this.fluctuateY)
            {
                this.directionY = -offsetY;
            }
        }
        else
        {
            this.directionY = offsetY;  
            // console.log("INIT MOVE Y", this.directionX);
        }

        this.target.setPosition(v3(pos.x+this.directionX, pos.y+this.directionY, 0));
    }
}


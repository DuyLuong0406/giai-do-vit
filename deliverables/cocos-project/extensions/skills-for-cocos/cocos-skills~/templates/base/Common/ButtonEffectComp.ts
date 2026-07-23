import { Button, CCFloat, CCInteger, Color, Component, Enum, EventHandler, Material, Node, NodeEventType, Sprite, SpriteFrame, Tween, UIOpacity, Vec3, _decorator, sys, tween, v3 } from "cc";
const { ccclass, property, requireComponent } = _decorator;

enum ButtonEffectDisableType
{
    NONE = 0,
    GRAY = 1,
    OPACITY = 2,
    BLUR = 3,
    SPRITE = 4
}

@ccclass('ButtonEffectComp')
@requireComponent(Button)
export default class ButtonEffectComp extends Component
{
    @property(Button)
    private button: Button = null;

    @property({ type: Enum(ButtonEffectDisableType) })
    private disableType: ButtonEffectDisableType = ButtonEffectDisableType.NONE;

    @property({
        type: SpriteFrame,
        visible: function (this: ButtonEffectComp) { return this.disableType == ButtonEffectDisableType.SPRITE; }
    })
    enableSprite: SpriteFrame = null;

    @property({
        type: SpriteFrame,
        visible: function (this: ButtonEffectComp) { return this.disableType == ButtonEffectDisableType.SPRITE; }
    })
    disableSprite: SpriteFrame = null;

    @property({
        type: CCInteger,
        visible: function (this: ButtonEffectComp) { return this.disableType == ButtonEffectDisableType.OPACITY; }
    })
    enabledOpacity: number = 255;

    @property({
        type: CCInteger,
        visible: function (this: ButtonEffectComp) { return this.disableType == ButtonEffectDisableType.OPACITY; }
    })
    disableOpacity: number = 0;

    @property({
        type: Material,
        visible: function (this: ButtonEffectComp) { return this.disableType == ButtonEffectDisableType.BLUR; }
    })
    enabledMaterial: Material = null;

    @property({
        type: Material,
        visible: function (this: ButtonEffectComp) { return this.disableType == ButtonEffectDisableType.BLUR; }
    })
    disableMaterial: Material = null;

    @property({
        type: CCFloat,
        group: {
            name: "Button Effect",
            id: "0",
        }
    })
    private normalEffectTime: number = 0.1;

    @property({
        type: CCFloat,
        group: {
            name: "Button Effect",
            id: "0",
        }
    })
    private scaleSizeOnNormal: number = 1;

    @property({
        type: CCFloat,
        group: {
            name: "Button Effect",
            id: "0",
        }
    })
    private hoverEffectTime: number = 0.1;

    @property({
        type: CCFloat,
        group: {
            name: "Button Effect",
            id: "0",
        }
    })
    private scaleSizeOnHover: number = 1.05;

    @property({
        type: CCFloat,
        group: {
            name: "Button Effect",
            id: "0",
        }
    })
    private pressedEffectTime: number = 0.1;

    @property({
        type: CCFloat,
        group: {
            name: "Button Effect",
            id: "0",
        }
    })
    private scaleSizeOnPressed: number = 0.95;

    @property({
        type: [Component.EventHandler],
        group: {
            name: "Button Handlers",
            id: "1",
        }
    })
    onClickEvent: EventHandler[] = [];

    private isMouseOnButton: boolean = false;
    private isMouseClickDown: boolean = false;

    private target: Node = null;
    private oldInteractableState: boolean = false;
    onLoad() 
    {
        if(!this.button)
            this.button = this.node.getComponent(Button);
        
        if(this.onClickEvent?.length > 0)
            this.button.clickEvents?.push(...this.onClickEvent);

        this.target = this.getTarget();
        this.isMouseOnButton = false;
        if (!sys.isNative) 
        {
            this.node.on(NodeEventType.MOUSE_ENTER,
                (event) => {
                    // log("MOUSE_ENTER");
                    this.isMouseOnButton = true;
                    // On Press No Here
                    if (!this.isMouseClickDown) 
                    {
                        if (this.button.interactable) 
                        {
                            this.showHover();
                        } 
                        else 
                        {
                            this.showNormal();
                        }
                    }
                },
                this
            );

            this.node.on(NodeEventType.MOUSE_LEAVE,
                (event) => 
                {
                    // log("MOUSE_LEAVE");
                    this.isMouseOnButton = false;
                    this.showNormal();
                },
                this
            );
        }

        this.node.on(NodeEventType.TOUCH_START,
            (event) => 
            {
                // log("event TOUCH_START");
                this.isMouseClickDown = true;
                if (this.button.interactable) 
                {
                    this.showPressed();
                } 
                else 
                {
                    this.showNormal();
                }
            },
            this
        );
        
        this.node.on(NodeEventType.TOUCH_MOVE,
            (event) => 
            {
                if (this.isMouseClickDown && this.button.interactable) 
                {
                    this.showPressed();
                } 
                else 
                {
                    this.showNormal();
                }
            },
            this
        );

        this.node.on(NodeEventType.TOUCH_END,
            (event) => 
            {
                // log("event TOUCH_END");
                this.isMouseClickDown = false;
                if (this.isMouseOnButton && this.button.interactable) 
                {
                    this.showHover();
                } 
                else 
                {
                    this.showNormal();
                }
            },
            this
        );

        this.node.on(NodeEventType.TOUCH_CANCEL,
            (event) => 
            {
                // log("event TOUCH_CANCEL");
                this.isMouseClickDown = false;
                this.showNormal();
            },
            this
        );
    }

    private showHover() 
    {
        const nodeEff = this.getTarget();
        Tween.stopAllByTarget(nodeEff);
        tween(nodeEff)
            .to(this.hoverEffectTime, { scale: v3(this.scaleSizeOnHover, this.scaleSizeOnHover, 1)})
            .start();
    }

    private showPressed() 
    {
        const nodeEff = this.getTarget();
        Tween.stopAllByTarget(nodeEff);
        tween(nodeEff)
            .to(this.pressedEffectTime, { scale: v3(this.scaleSizeOnPressed, this.scaleSizeOnPressed, 1) })
            .start();
    }

    private showNormal() 
    {
        const nodeEff = this.getTarget();
        Tween.stopAllByTarget(nodeEff);
        tween(nodeEff)
            .to(this.normalEffectTime, { scale: v3(this.scaleSizeOnNormal, this.scaleSizeOnNormal, 1) })
            .start();
    }

    public setInteractable(interactable: boolean) 
    {
        this.oldInteractableState = this.button.interactable;
        this.button.interactable = interactable;
        if (this.button.interactable && this.isMouseOnButton) 
        {
            this.showHover();
        } 
        else 
        {
            this.showNormal();
        }
    }

    protected getTarget(): Node
    {
        if(this.button.target) 
        {
            return this.button.target;
        }
        return this.button.node;
    }

    protected update(dt: number): void 
    {
        if(this.oldInteractableState == this.button.interactable)
        {
            return;
        }

        this.oldInteractableState = this.button.interactable;
        if(!this.button.interactable)
        {
            switch(this.disableType)
            {
                case ButtonEffectDisableType.GRAY:
                    if(this.getSpriteComp())
                    {
                        this.getSpriteComp().grayscale = true;
                    }
                    break;

                case ButtonEffectDisableType.OPACITY:
                    if(this.getUIOpacityComp())
                    {
                        this.getUIOpacityComp().opacity = this.disableOpacity;
                    }
                    break;

                case ButtonEffectDisableType.BLUR:
                    if(this.getSpriteComp())
                    {
                        this.getSpriteComp().material = this.disableMaterial;
                    }
                    break;

                case ButtonEffectDisableType.SPRITE:
                    if(this.getSpriteComp())
                    {
                        this.getSpriteComp().spriteFrame = this.disableSprite;
                    }
                    break;
            }
        }
        else
        {
            switch(this.disableType)
            {
                case ButtonEffectDisableType.GRAY:
                    if(this.getSpriteComp())
                    {
                        this.getSpriteComp().grayscale = false;
                    }
                    break;

                case ButtonEffectDisableType.OPACITY:
                    if(this.getUIOpacityComp())
                    {
                        this.getUIOpacityComp().opacity = this.enabledOpacity;
                    }
                    break;

                case ButtonEffectDisableType.BLUR:
                    if(this.getSpriteComp())
                    {
                        this.getSpriteComp().material = this.enabledMaterial;
                    }
                    break;

                case ButtonEffectDisableType.SPRITE:
                    if(this.getSpriteComp())
                    {
                        this.getSpriteComp().spriteFrame = this.enableSprite;
                    }
                    break;
            }
        }
    }

    private getSpriteComp()
    {
        const target = this.getTarget();
        if(target.getComponent(Sprite))
        {
            return target.getComponent(Sprite);
        }
        return target.getComponentInChildren(Sprite);
    }

    private getUIOpacityComp()
    {
        if(this.target.getComponent(UIOpacity))
        {
            return this.target.getComponent(UIOpacity);
        }
        return this.target.getComponentInChildren(UIOpacity);
    }
}

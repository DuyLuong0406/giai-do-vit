import { _decorator, CCBoolean, Component, Enum, Input, Node, Sprite, UIOpacity } from 'cc';
import { NotificationDotKey, NotificationDotType } from './NotificationDotKey';
import { ClientEventManager } from '../../ClientEventManager/ClientEventManager';
const { ccclass, property, requireComponent } = _decorator;

@ccclass('NotificationDotComp')
@requireComponent(UIOpacity)
export class NotificationDotComp extends Component 
{
    @property({ type: Enum(NotificationDotType) })
    keys: NotificationDotType[] = [];

    @property(UIOpacity)
    dotComp: UIOpacity = null;

    @property(CCBoolean)
    hideOnLoad: boolean = false;

    private mapKeys: Map<NotificationDotType, boolean> = new Map<NotificationDotType, boolean>();
    private override: boolean = false;

    protected onLoad(): void 
    {
        if(this.dotComp == null)
            this.setDot();

        if(this.hideOnLoad)
            this.dotComp.opacity = 0;

        this.keys.forEach((key) => {
            this.mapKeys.set(key, false);
        });
    }

    private setDot()
    {
        this.dotComp = this.node.getComponent(UIOpacity);
    }

    protected onEnable(): void 
    {
        ClientEventManager.on(NotificationDotKey.ON_CHANGE_ACTIVE_DOT, this.onChangeActiveDot.bind(this), this);
    }

    protected onDisable(): void {
        ClientEventManager.off(NotificationDotKey.ON_CHANGE_ACTIVE_DOT, this.onChangeActiveDot.bind(this), this);
    }

    private onChangeActiveDot(key: NotificationDotType, active: boolean): void
    {        
        if(key == NotificationDotType.NONE)
            return;

        if(this.mapKeys.has(key))
        {
            this.mapKeys.set(key, active);
            this.updateDot();
        }
    }

    updateDot()
    {        
        let active = false;
        this.mapKeys.forEach((value, key) => {
            if (value) {
                active = true;
            }
        });

        if(this.override)
            return;
        else  
            if(active)
                this.showDot();
            else
                this.hideDot();
    }

    showDot()
    {
        if(this.dotComp == null)
            this.setDot();

        if(this.override)
            return
        
        this.dotComp.opacity = 255;
    }

    hideDot()
    {
        if(this.dotComp == null)
            this.setDot();

        if(this.override)
            return

        this.dotComp.opacity = 0
    }

    forceDotAction(override: boolean, update: boolean = true)
    {
        this.override = override;
        if(update)
            this.updateDot();
        else
            this.dotComp.opacity = 0;
    } 

    forceShowDot()
    {
        if(this.dotComp == null)
            this.setDot();

        this.dotComp.opacity = 255;
    }
    
    forceHideDot()
    {
        if(this.dotComp == null)
            this.setDot();

        this.dotComp.opacity = 0;
    }
}


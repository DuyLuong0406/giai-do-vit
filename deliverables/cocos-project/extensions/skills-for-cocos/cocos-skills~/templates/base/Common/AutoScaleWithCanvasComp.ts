import { _decorator, Component, Node, screen, UITransform } from 'cc';
import { ClientEventManager } from '../ClientEventManager/ClientEventManager';
import EventKey from '../ClientEventManager/EventKey';
const { ccclass, property } = _decorator;

@ccclass('AutoScaleWithCanvasComp')
export class AutoScaleWithCanvasComp extends Component 
{
    private width: number = 1920;
    private height: number = 1080;

    onLoad() 
    {
        this.width = this.node.getComponent(UITransform).width;
        this.height = this.node.getComponent(UITransform).height;
        this.scheduleOnce(this.changeSizeBg.bind(this));
    }

    protected onEnable(): void {
		ClientEventManager.on(EventKey.ON_SCREEN_CHANGE_SIZE_EVENT, this.changeSizeBg.bind(this), this);

	}
	protected onDisable(): void {
		ClientEventManager.off(EventKey.ON_SCREEN_CHANGE_SIZE_EVENT, this.changeSizeBg.bind(this), this);
	}

    private changeSizeBg() 
    {
        let height = 1080;
        let size = screen.windowSize;
        let w = size.width;
        let h = size.height;
        if (w / h > this.width / this.height) 
        {
            let newW = w * height / h;
            let scale = newW / this.width
            this.node.setScale(scale, scale);
        } 
        else 
        {
            this.node.setScale(1, 1);
        }
    }
}


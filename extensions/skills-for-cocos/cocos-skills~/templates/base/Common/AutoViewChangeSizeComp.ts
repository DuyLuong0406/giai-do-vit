import { _decorator, Component, Node, screen, view } from 'cc';
import { ClientEventManager } from '../ClientEventManager/ClientEventManager';
import EventKey from '../ClientEventManager/EventKey';
const { ccclass, property } = _decorator;

@ccclass('AutoViewChangeSizeComp')
export class AutoViewChangeSizeComp extends Component 
{
    onLoad() 
    {
        view.resizeWithBrowserSize(true);
        screen.on("window-resize", this.setFlexibleWebScreen, this);
        screen.on("fullscreen-change", this.setFlexibleWebScreen, this);
        screen.on("orientation-change", this.setFlexibleWebScreen, this);
       
    }

    protected onDestroy() 
    {
        screen.off("window-resize", this.setFlexibleWebScreen, this);
        screen.off("fullscreen-change", this.setFlexibleWebScreen, this);
        screen.off("orientation-change", this.setFlexibleWebScreen, this);
    }
    
    private setFlexibleWebScreen() 
    {
        let size = screen.windowSize;
        let w = size.width;
        let h = size.height;
        ClientEventManager.fire(EventKey.ON_SCREEN_CHANGE_SIZE_EVENT, w, h);
    }
}


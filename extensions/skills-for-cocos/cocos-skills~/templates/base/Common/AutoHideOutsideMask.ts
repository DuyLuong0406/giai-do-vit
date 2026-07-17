import { _decorator, CCBoolean, Component, Layout, Mask, Node, ScrollView, UIOpacity, UITransform } from 'cc';
import CocosUtil from '../Utils/CocosUtil';
const { ccclass, property, requireComponent,  } = _decorator;

@ccclass('AutoHideOutsideMask')
export class AutoHideOutsideMask extends Component 
{
    @property(CCBoolean)
    isSrollView: boolean = false;

    @property({
        type: ScrollView,
        visible: function(this: AutoHideOutsideMask) { return this.isSrollView; }
    })
    scrollView: ScrollView = null;

    @property({
        type: Mask,
        visible: function(this: AutoHideOutsideMask) { return !this.isSrollView; }
    })
    mask: Mask = null;

    private view: UITransform = null; 
    private content: Node = null;

    protected onLoad(): void 
    {
        if(this.isSrollView)
        {
            console.log("AutoHideOutsideMask onLoad", this.isSrollView);
            this.view = this.scrollView.view;
            this.content = this.scrollView.content;
            this.init();
            this.checkAndSetInfiniteItem();
        }
        else
        {
            this.view = this.mask.node.getComponent(UITransform);
            this.content = this.mask.node;
        }
    }
  
    init() 
    {
        this.scrollView.node.on(ScrollView.EventType.SCROLLING, this.checkAndSetInfiniteItem.bind(this), this);
        // this.scrollView.node.on(ScrollView.EventType.SCROLL_ENDED, this.checkAndSetInfiniteItem.bind(this), this);
        this.scrollView.node.on(ScrollView.EventType.SCROLL_TO_BOTTOM, this.checkAndSetInfiniteItem.bind(this), this);
        this.scrollView.node.on(ScrollView.EventType.SCROLL_TO_TOP, this.checkAndSetInfiniteItem.bind(this), this);
    }

    protected onEnable(): void {
        // console.log("AutoHideOutsideMask onEnable");
        // this.checkAndSetInfiniteItem();
    }

    protected onDisable(): void {
        this.unscheduleAllCallbacks();
    }

    protected onDestroy(): void 
    {
        this.scrollView.node.off(ScrollView.EventType.SCROLLING, this.checkAndSetInfiniteItem.bind(this), this);
        // this.scrollView.node.off(ScrollView.EventType.SCROLL_ENDED, this.checkAndSetInfiniteItem.bind(this), this);
        this.scrollView.node.off(ScrollView.EventType.SCROLL_TO_BOTTOM, this.checkAndSetInfiniteItem.bind(this), this);
        this.scrollView.node.off(ScrollView.EventType.SCROLL_TO_TOP, this.checkAndSetInfiniteItem.bind(this), this);
    }
  
    callback(scrollView: ScrollView, eventType: any, customEventData: string) 
    {
      switch (eventType) {
        case ScrollView.EventType.SCROLLING:
          this.checkAndSetInfiniteItem();
          break;
  
        case ScrollView.EventType.SCROLL_TO_BOTTOM:
        case ScrollView.EventType.SCROLL_TO_TOP:
          this.checkAndSetInfiniteItem();
          break;
      }
    }

    checkAndSetInfiniteItem(scrollView?: ScrollView, eventType?: any, customEventData?: string) 
    {
        let maxY = this.view.height / 2;
        let minY = -this.view.height / 2;
        let spaceY = this.content.getComponent(Layout).spacingY;
        this.content.children.forEach((child, index) => 
        {
            let pos = CocosUtil.getRelativePositionBetweenNodes(child, this.view.node);
            let opacity = 255;
            const uITransform = child.getComponent(UITransform);
            if(pos.y > (maxY + uITransform.height + spaceY)*1.5 ||pos.y < (minY - uITransform.height - spaceY)*1.5)
            {
                opacity = 0;
            }
            if(child.getComponent(UIOpacity) == null) 
                child.addComponent(UIOpacity);
            child.getComponent(UIOpacity).opacity = opacity;
        });
    }
}


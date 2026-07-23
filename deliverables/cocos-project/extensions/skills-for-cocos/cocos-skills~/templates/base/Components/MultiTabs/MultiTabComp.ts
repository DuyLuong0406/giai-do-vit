import { _decorator, CCBoolean, CCString, Component, Enum, EventHandheld, EventHandler, Node, serializeTag, Toggle, ToggleContainer } from 'cc';
import { TabComp } from './TabComp';
const { ccclass, property, type } = _decorator;

export const MULTI_TAB_SHOW_EVENT = "MULTI_TAB_SHOW_EVENT";

enum MyltiTabType
{
    HORIZONTAL = 0,
    VERTICAL = 1,
    GRID = 2
}

enum MultiTabOrder
{
    HOR_TO_VER = 0,
    VER_TO_HOR = 1
}

@ccclass('MultiTabComp')
export class MultiTabComp extends Component 
{
    @property(Node)
    root: Node = null;

    @property(Node)
    tabParentNode: Node = null;
    
    @property({type: Enum(MyltiTabType)})
    type: MyltiTabType = MyltiTabType.VERTICAL;

    @property({type: Enum(MultiTabOrder), visible: function(this: MultiTabComp) { return this.type == MyltiTabType.GRID; }})
    order: MultiTabOrder = MultiTabOrder.HOR_TO_VER;

    @property({
        type: ToggleContainer, 
        visible: function(this: MultiTabComp) 
        { 
            return (this.type == MyltiTabType.VERTICAL) || (this.type == MyltiTabType.GRID && this.order == MultiTabOrder.VER_TO_HOR); 
        }
    })
    verticalToggleGroup: ToggleContainer = null;

    @property({
        type: ToggleContainer, 
        visible: function(this: MultiTabComp) 
        { 
            return (this.type == MyltiTabType.HORIZONTAL) || (this.type == MyltiTabType.GRID && this.order == MultiTabOrder.HOR_TO_VER); 
        }
    })
    horizontalToggleGroup: ToggleContainer = null;

    @property({
        type: [ToggleContainer],
        visible: function(this: MultiTabComp) 
        { 
            return (this.type == MyltiTabType.GRID && this.order == MultiTabOrder.VER_TO_HOR); 
        }
    })
    horizontalToggleGroupList: ToggleContainer[] = [];

    @property({
        type: [ToggleContainer],
        visible: function(this: MultiTabComp) 
        { 
            return (this.type == MyltiTabType.GRID && this.order == MultiTabOrder.HOR_TO_VER); 
        }
    })
    verticalToggleGroupList: ToggleContainer[] = [];

    @property({
        type: [TabComp],
        tooltip: `
                    Add TabComp In Order Of Grid Base On Order, ID OF TabComp Will Be {x, y}
                        - x: ID of HOR
                        - y: ID of VER
                        - HOR_TO_VER: {0,0}, {0,1}, {0,2}, ..., {1,0}
                        - VER_TO_HOR: {0,0}, {1,0}, {2,0}, ..., {0,1}
                `
    })
    tabs: TabComp[] = [];

    private tabMapping: Map<string, TabComp> = new Map<string, TabComp>();
    private currentTabID: string = '';
    private currentTabX: number = 0;
    private currentTabY: number = 0;

    protected onLoad(): void 
    {
        if(this.tabs.length <= 0)
        {
            this.tabs = this.tabParentNode.getComponentsInChildren(TabComp);
        }
    }

    protected start(): void 
    {
        switch(this.type)
        {
            case MyltiTabType.HORIZONTAL:
                this.setupHorizontalTab();
                break;

            case MyltiTabType.VERTICAL:
                this.setupVerticalTab();
                break;

            case MyltiTabType.GRID:
                this.setupGridTab();
                break;
        }

        this.currentTabX = 0;
        this.currentTabY = 0;
        this.currentTabID = this.getTabID(0, 0);
        this.onShowTab(this.currentTabID);
    }

    private setupHorizontalTab()
    {
        const toggleList = this.horizontalToggleGroup.toggleItems;
        toggleList.forEach((toggle, idx) =>
        {
            if(idx >= 0 && idx < this.tabs.length)
            {
                if(idx == 0)
                    toggle.isChecked = true;
                
                this.tabMapping.set(this.getTabID(idx, 0), this.tabs[idx]);
                toggle.node.name = `${idx}`;
            }
        });

        const event = new EventHandler();
        event.target = this.node;
        event.component = "MultiTabComp";
        event.handler = "onClickHorizontalToggle";
        event.customEventData = "";

        this.horizontalToggleGroup.checkEvents.push(event);
    }

    private setupVerticalTab()
    {
        const toggleList = this.verticalToggleGroup.toggleItems;
        toggleList.forEach((toggle, idx) =>
        {
            if(idx >= 0 && idx < this.tabs.length)
            {
                if(idx == 0)
                    toggle.isChecked = true;

                this.tabMapping.set(this.getTabID(0, idx), this.tabs[idx]);
                toggle.node.name = `${idx}`;
            }
        });

        const event = new EventHandler();
        event.target = this.node;
        event.component = "MultiTabComp";
        event.handler = "onClickVerticalToggle";
        event.customEventData = "";

        this.horizontalToggleGroup.checkEvents.push(event);
    }

    private setupGridTab()
    {
        if(this.order == MultiTabOrder.HOR_TO_VER)
        {
            let order = 0;
            const horGroupList = this.horizontalToggleGroup.toggleItems;
            horGroupList.forEach((horToggle, i) =>
            {
                if(i == 0)
                    horToggle.isChecked = true;
                if(i >= 0 && i < this.verticalToggleGroupList.length)
                {
                    horToggle.node.name = `${i}`;
                    const verToggleGroup = this.verticalToggleGroupList[i];
                    verToggleGroup.toggleItems.forEach((verToggle, j) =>
                    {
                        if(order < this.tabs.length)
                        {
                            if(j == 0)
                                verToggle.isChecked = true;
                            
                            const tab = this.tabs[order];
                            this.tabMapping.set(this.getTabID(i, j), tab);
                            verToggle.node.name = `${j}`;

                            order++;
                        }
                    });

                    const event = new EventHandler();
                    event.target = this.node;
                    event.component = "MultiTabComp";
                    event.handler = "onClickVerticalToggle";
                    event.customEventData = "";

                    verToggleGroup.checkEvents.push(event);
                }
            });

            const event = new EventHandler();
            event.target = this.node;
            event.component = "MultiTabComp";
            event.handler = "onClickHorizontalToggle";
            event.customEventData = "";

            this.horizontalToggleGroup.checkEvents.push(event);
        }
        else
        {
            let order = 0;
            const verGroupList = this.verticalToggleGroup.toggleItems;
            verGroupList.forEach((verToggle, i) =>
            {
                if(i == 0)
                    verToggle.isChecked = true;
                if(i >= 0 && i < this.horizontalToggleGroupList.length)
                {
                    verToggle.node.name = `${i}`;
                    const horToggleGroup = this.horizontalToggleGroupList[i];
                    horToggleGroup.toggleItems.forEach((horToggle, j) =>
                    {
                        if(order < this.tabs.length)
                        {
                            if(j == 0)
                                verToggle.isChecked = true;

                            const tab = this.tabs[order];
                            this.tabMapping.set(this.getTabID(j, i), tab);
                            horToggle.node.name = `${j}`;

                            order++;
                        }
                    });

                    const event = new EventHandler();
                    event.target = this.node;
                    event.component = "MultiTabComp";
                    event.handler = "onClickVerticalToggle";
                    event.customEventData = "";

                    horToggleGroup.checkEvents.push(event);
                }
            });

            const event = new EventHandler();
            event.target = this.node;
            event.component = "MultiTabComp";
            event.handler = "onClickHorizontalToggle";
            event.customEventData = "";

            this.verticalToggleGroup.checkEvents.push(event);
        }
    }

    onClickHorizontalToggle(toggle: Toggle, idx: string = '')
    {
        // console.log("onClickHorizontalToggle", toggle, idx);
        const index = parseInt(toggle.node.name);
        if(index == null || isNaN(index))
            return;

        switch(this.type)
        {
            case MyltiTabType.HORIZONTAL:
                this.currentTabX = index;
                this.currentTabY = 0;
                this.currentTabID = this.getTabID(index, 0);
                this.onShowTab(this.currentTabID);
                break;

            case MyltiTabType.GRID:
                if(index != this.currentTabX)
                {
                    if(this.order == MultiTabOrder.HOR_TO_VER)
                    {
                        this.currentTabX = index;
                        this.currentTabY = 0;
                        this.currentTabID = this.getTabID(index, 0);

                        this.verticalToggleGroupList.forEach((toggleGroup, i) =>
                        {
                            if(index == i)
                                toggleGroup.node.active = true;
                            else
                                toggleGroup.node.active = false;
                        });
                        this.onShowTab(this.currentTabID);
                    }
                    else
                    {
                        this.currentTabX = index;
                        this.currentTabID = this.getTabID(index, this.currentTabY);
                        this.onShowTab(this.currentTabID);
                    }
                }
                break;
        }
    }

    onClickVerticalToggle(toggle: Toggle, idx: string = '')
    {
        // console.log("onClickVerticalToggle", toggle, idx);
        const index = parseInt(toggle.node.name);
        if(index == null || isNaN(index))
            return;

        switch(this.type)
        {
            case MyltiTabType.HORIZONTAL:
                break;
            
            case MyltiTabType.VERTICAL:
                this.currentTabX = 0;
                this.currentTabY = index;
                this.currentTabID = this.getTabID(0, index);
                this.onShowTab(this.currentTabID);
                break;

            case MyltiTabType.GRID:
                if(index != this.currentTabY)
                {
                    if(this.order == MultiTabOrder.VER_TO_HOR)
                    {
                        this.currentTabY = index;
                        this.currentTabID = this.getTabID(this.currentTabX, index);
                        this.onShowTab(this.currentTabID);
                    }
                    else
                    {
                        this.currentTabX = 0;
                        this.currentTabY = index;
                        this.currentTabID = this.getTabID(0, index);

                        this.horizontalToggleGroupList.forEach((toggleGroup, i) =>
                        {
                            if(index == i)
                                toggleGroup.node.active = true;
                            else
                                toggleGroup.node.active = false;
                        });
                        this.onShowTab(this.currentTabID);
                    }
                }
                break;
        }
    }

    private onShowTab(id: string)
    {
        if(id == null || id == '' || !this.tabMapping.has(id))
            return;

        this.tabMapping.forEach((tab, key) =>
        {
            if(key == id)
                tab.node.active = true;
            else
                tab.node.active = false;
        });

        this.node.emit(MULTI_TAB_SHOW_EVENT, id, this.tabMapping.get(id));
    }

    private getTabID(x: number, y: number): string
    {
        return `${x}_${y}`;
    }
}


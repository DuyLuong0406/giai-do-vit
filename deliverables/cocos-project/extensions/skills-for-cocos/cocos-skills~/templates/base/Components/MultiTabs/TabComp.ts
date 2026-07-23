import { _decorator, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('TabComp')
export class TabComp extends Component 
{
    @property(Node)
    tabRoot: Node = null;

    private tabName: string = '';
    public get Name() : string {
        return this.tabName
    }
    
    protected start(): void 
    {
        this.tabName = this.node.name;
    }
}


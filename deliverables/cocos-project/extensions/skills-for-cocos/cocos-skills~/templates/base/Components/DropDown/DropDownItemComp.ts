import { _decorator, Component, Button, Node, Label, CCBoolean, Canvas, find, director, game, view, UITransform, EventHandler } from 'cc';
const {ccclass, property} = _decorator;

@ccclass('DropDownItemComp')
export default class DropDownItemComp extends Component {

    @property(Label)
    content: Label = null;

    @property(Button)
    actionBtn: Button = null;

    private data: any = null;

    onInit(_content: string, _callback: EventHandler, _data: any = null)
    {
        this.content.string = _content;
        this.data = _data;
        this.actionBtn.clickEvents.push(_callback);
    }

    Content(): string
    {
        return this.content.string;
    }

    protected Data(): any
    {
        return this.data;
    }

    protected onClick(data: any) {}
}

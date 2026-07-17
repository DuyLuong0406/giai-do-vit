import { _decorator, Component, Button, Node, Label, CCBoolean, Canvas, find, director, game, view, UITransform, EventHandler, ScrollView, instantiate, Tween, tween, v3, Vec3, Prefab } from 'cc';
const {ccclass, property} = _decorator;
import DropDownItemComp from "./DropDownItemComp";

@ccclass('DropDownComp')
export default class DropDownComp extends Component {

    @property(Label)
    dropDownName: Label = null;

    @property(Button)
    mainButton: Button = null;

    @property(Label)
    mainLabel: Label = null;

    @property(ScrollView)
    dropComp: ScrollView = null;

    @property(Node)
    dropView: Node = null;

    @property(Node)
    dropContentComp: Node = null;

    @property(Prefab)
    customDropItemComp: Prefab = null;

    private offSet: number = 0;

    private isDropDownActive: boolean = false;
    private isDropDownRunning: boolean = false;
    private currentDropDownValue: string = "";
    private callBack: (value: string)=>void = null;

    onInit(_name: string, contentList: string[], _callBack: (value: string)=>void = null, firstVal: string = "")
    {
        this.currentDropDownValue = firstVal;
        this.dropDownName.string = _name;
        this.mainLabel.string = this.currentDropDownValue;
        this.callBack = _callBack;

        this.offSet = this.dropComp.node.getComponent(UITransform).contentSize.height;
        
        this.dropContentComp.destroyAllChildren();
        contentList.forEach(content=>
        {
            if(this.customDropItemComp)
            {
                const dropItem = instantiate(this.customDropItemComp);
                const dropItemComp = dropItem.getComponent(DropDownItemComp);
                dropItem.active = false;

                const onClick = new EventHandler();
                onClick.target = this.node;
                onClick.component = "DropDownComp";
                onClick.handler = "onDropDownItemClick";
                onClick.customEventData = content;
                dropItemComp.onInit(content, onClick);
                
                this.dropContentComp.addChild(dropItem);
                dropItem.active = true;
            }
        });

        const onClick = new EventHandler();
        onClick.target = this.node;
        onClick.component = "DropDownComp";
        onClick.handler = "onDropDownClick";
        this.mainButton.clickEvents.push(onClick);

        this.hideDropDown();
        this.callBack && this.callBack(this.currentDropDownValue);
    }

    onDropDownClick()
    {
        if(this.isDropDownActive)
        {
            this.hideDropDown();
        }
        else
        {
            this.showDropDown();
        }
    }

    private showDropDown()
    {
        if(this.isDropDownRunning)
            return;

        this.isDropDownActive = true;

        this.isDropDownRunning = true;
        Tween.stopAllByTarget(this.dropView);
        tween(this.dropView).to(0.15,
        {
            position: Vec3.ZERO
        }).call(()=>
        {
            this.isDropDownRunning = false;
        }).start();

        this.dropComp.scrollToTop();
    }

    private hideDropDown()
    {
        if(this.isDropDownRunning)
            return;

        this.isDropDownActive = false;

        this.isDropDownRunning = true;
        Tween.stopAllByTarget(this.dropView);
        tween(this.dropView).to(0.15,
        {
            position: v3(0, this.offSet, 0)
        }).call(()=>
        {
            this.isDropDownRunning = false;
        }).start();
    }

    private onDropDownItemClick(ev: Event, data: string = "")
    {
        if(!this.isDropDownActive)
            return;

        if(this.currentDropDownValue == data)
            return;

        this.onDropDownClick();

        this.currentDropDownValue = data;
        this.mainLabel.string = this.currentDropDownValue;
        this.callBack && this.callBack(this.currentDropDownValue);
    }
}

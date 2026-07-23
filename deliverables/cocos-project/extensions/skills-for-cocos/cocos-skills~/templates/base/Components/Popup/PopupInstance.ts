import { _decorator, Component, Node, Animation, Tween, Vec3, UIOpacity, tween, CCFloat, Enum } from 'cc';
import { PopupGenType, PopupTypeKey } from './PopupDefinition';
const { ccclass, property, requireComponent } = _decorator;

@ccclass('PopupInstance')
@requireComponent(UIOpacity)
export default class PopupInstance extends Component {
	@property(Node)
    darkBG: Node = null;

	@property(Node)
	panel: Node | null = null;

	@property(Node)
    blockInput: Node = null;

	@property(CCFloat)
	normalPanelSize: number = 1;

	@property(CCFloat)
	scaleWhenOpenAndClosePanelSize: number = 1.05;

	@property
	useScaleAnim: boolean = false;

	@property({
		type: Enum(PopupTypeKey)
	})
	popupType: PopupTypeKey = PopupTypeKey.DEFAULT;

	@property({
		type: Enum(PopupGenType)
	})
	popupGenType: PopupGenType = PopupGenType.DEFAULT;

	_animation: Animation;
	private _panelOpacity: UIOpacity;
	_open = false;
	_data;
	_onYes: () => void;
	_onNo: () => void;
	_close: () => void;
	_closeDone: () => void;

	private popupName: string = "";
	get PopupName() { return this.popupName; }

	onDisable() 
	{
		this.unscheduleAllCallbacks();
		Tween.stopAllByTarget(this.panel);
	}

	protected onLoad()
	{
		this.popupName = this.node.name;
		if (this.panel) this._panelOpacity = this.panel.getComponent(UIOpacity);
	}
	protected start(): void {}

	public showDarkBG()
	{
		if(this.darkBG)
			this.darkBG.active = true;
	}

	public hideDarkBG()
	{
		if(this.darkBG)
			this.darkBG.active = false;
	}

	public showBlockInput()
	{
		if(this.blockInput)
			this.blockInput.active = true;
	}

	public hideBlockInput()
	{
		if(this.blockInput)
			this.blockInput.active = false;
	}

	protected showPopup()
	{
		if (this.panel != null) {
			Tween.stopAllByTarget(this.panel);
			this.node.active = true;
			if (this.useScaleAnim) this.playShowScale();
			else this.playShowFade();
		}
		else
		{
			this.node.active = true;
			if (this._animation != null)
			{
				this._animation.stop();
				this._animation.play("Show");
			}
			else
			{
				this.showDone();
			}
		}
	}

	private playShowFade()
	{
		this.panel.scale = Vec3.ONE;
		this._panelOpacity.opacity = 0;
		tween(this._panelOpacity)
		.to(0.25, { opacity: 255 })
		.call(() => this.showDone())
		.start();
	}

	private playShowScale()
	{
		const peak = this.scaleWhenOpenAndClosePanelSize;
		const rest = this.normalPanelSize;
		this._panelOpacity.opacity = 255;
		this.panel.scale = Vec3.ZERO;
		tween(this.panel)
		.to(0.18, { scale: new Vec3(peak, peak, 1) }, { easing: "quadOut" })
		.to(0.08, { scale: new Vec3(rest, rest, 1) })
		.call(() => this.showDone())
		.start();
	}

	protected hidePopup() {
		if (this.panel != null)
		{
			Tween.stopAllByTarget(this.panel);
			if (this.useScaleAnim) this.playHideScale();
			else this.playHideFade();
		}
		else
		{
			if (this._animation != null)
			{
				this._animation.stop();
				this._animation.play("Hide");
			}
			else
			{
				this.closeDone();
			}
		}
	}

	private playHideFade()
	{
		tween(this._panelOpacity)
		.to(0.15, { opacity: 0 })
		.call(() => {
			this.node.active = false;
			this.closeDone();
		})
		.start();
	}

	private playHideScale()
	{
		tween(this.panel)
		.to(0.14, { scale: Vec3.ZERO }, { easing: "backIn" })
		.call(() => {
			this.node.active = false;
			this.closeDone();
		})
		.start();
	}
	
	public open(data, onYes: () => void = null, onNo: () => void = null) {
		this.beforeShow();
		this._open = true;
		this.showPopup();
		this._data = data;
		this._onYes = onYes;
		this._onNo = onNo;
		// console.log("open popup: " + this.node.parent.name, this.node.active, this.node.getComponent(UIOpacity).opacity);
		this.onShow(data);
	}
	public closeInstance() {
		if (!this._open) return;
		this._open = false;
		if (this._close) this._close();
		this.beforeClose();
		this.hidePopup();
	}
	protected close() {
		if (!this._open) return;
		this._open = false;
		if (this._close) this._close();
		this.beforeClose();
		this.hidePopup();
	}
	public onYes() {
		if (this._onYes) {
			this._onYes();
		}
		this.close();
	}
	public onNo() {
		if (this._onNo) {
			this._onNo();
		}
		this.close();
	}
	//  //#region Call From Animation Event
	public showDone() {
		this.afterShow();
	}
	public closeDone() 
	{
		if(this._open == false) 
		{
			this.node.active = false;
			this.afterClose();
			if(this._closeDone) this._closeDone();
		}
	}
	
	//#endregion
	protected onShow(data: any) {}
	protected afterShow() {}
	protected beforeShow() {}
	protected beforeClose() {}
	protected afterClose() {}
}
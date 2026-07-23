import { _decorator, Size, Component, Canvas, view, screen, game, director, sys, ResolutionPolicy, UITransform, log, Node } from 'cc';
import { ClientEventManager } from '../ClientEventManager/ClientEventManager';
import EventKey from '../ClientEventManager/EventKey';
const { ccclass } = _decorator;

const AutoCanvasSizeCompChange = "AutoCanvasSizeCompChange";

@ccclass('AutoCanvasSizeComp')
export default class AutoCanvasSizeComp extends Component 
{
	private readonly defaultVRatio: number = 720 / 1280;
	private readonly defaultVRatioMax: number = 960 / 1280;
	private readonly defaultVRatioMin: number = 720 / 1560;
	private startVSize: Size = new Size(720, 1280);
	private vertical: boolean = true;

	onLoad() 
	{
		let canvas = this.getComponent(Canvas);
		let canvasSize = new Size(canvas.getComponent(UITransform).contentSize);
		this.setFlexibleWebScreen();
	}

	protected onEnable(): void {
		ClientEventManager.on(EventKey.ON_SCREEN_CHANGE_SIZE_EVENT, this.setFlexibleWebScreen.bind(this), this);

	}
	protected onDisable(): void {
		ClientEventManager.off(EventKey.ON_SCREEN_CHANGE_SIZE_EVENT, this.setFlexibleWebScreen.bind(this), this);
	}

	// protected onEnable(): void 
	// {
	// 	screen.on("window-resize", this.setFlexibleWebScreen.bind(this), this);
	// }
	// protected onDisable(): void 
	// {
	// 	screen.off("window-resize", this.setFlexibleWebScreen.bind(this), this);
	// }

	private setFlexibleWebScreen() 
	{
		let size = screen.windowSize;
		let w = size.width;
		let h = size.height;
		let ratio = w / h;

		let dRatio = this.defaultVRatio;
		let dRatioMax = this.defaultVRatioMax;
		let dRatioMin = this.defaultVRatioMin;
		let startSize = this.startVSize;

		let fitHeight = ratio > dRatio;

		let max = false;
		if (ratio > dRatioMax) 
		{
			ratio = dRatioMax;
			max = true;
		}

		let min = false;
		if (ratio < dRatioMin) 
		{
			ratio = dRatioMin;
			min = true;
		}

		if (fitHeight) 
		{
			if (max) 
			{
				view.setDesignResolutionSize(startSize.height * dRatioMax, startSize.height, ResolutionPolicy.SHOW_ALL);
			} 
			else 
			{
				view.setDesignResolutionSize(startSize.width, startSize.height, ResolutionPolicy.FIXED_HEIGHT);
			}
		} 
		else
		{
			if (min) 
			{
				view.setDesignResolutionSize(startSize.width, startSize.width / dRatioMin, ResolutionPolicy.SHOW_ALL);
			} 
			else 
			{
				view.setDesignResolutionSize(startSize.width, startSize.height, ResolutionPolicy.FIXED_WIDTH);
			}
		}
		this.changeSizeBg();

		ClientEventManager.fire(AutoCanvasSizeCompChange);
	}

	private changeSizeBg() 
	{
		let canvas = this.getComponent(Canvas);
		canvas.alignCanvasWithScreen = true;
	}
}

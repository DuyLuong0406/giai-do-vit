import { _decorator, log, Component, CCFloat, EventHandler, game, Game, sys, director, CCInteger } from 'cc';
import SoundManager from '../Components/Sound/SoundManager';
const {ccclass, property} = _decorator;
 
const customLog = (logString: string) => 
{
    log(`ChangeTabComponent - ${logString}`);
};

@ccclass('ChangeTabComp')
export default class ChangeTabComp extends Component
{
    @property(CCInteger)
    targetFrameRate: number = 60;
    
    @property(CCFloat)
    timeMinute: number = 0;
    
    @property({
        type: [Component.EventHandler]
    })
    closeGameEvent: EventHandler[] = [];


    private timeEnterBg: number = 0;
    private timeInterval: number | undefined;

	private deltaTime: number = 1/60;
  
    onDestroy() {
        // return;
        game.off(Game.EVENT_HIDE, this.onChangeTabHide.bind(this), this);
        game.off(Game.EVENT_SHOW, this.onChangeTabShow.bind(this), this);
    }
  
    onLoad() 
    {
        this.timeEnterBg = 0;

        game.frameRate = this.targetFrameRate;
        this.deltaTime = 1 / this.targetFrameRate;

        // return;

        game.on(Game.EVENT_HIDE, this.onChangeTabHide.bind(this), this);
        game.on(Game.EVENT_SHOW, this.onChangeTabShow.bind(this), this);
    }
  
    private onChangeTabHide() 
    {
        this.deltaTime = game.deltaTime;
        
        customLog(`EVENT_HIDE ${sys.isNative}`);
        let onmessage = function (g: any) 
        {
            let a: any,
            b: any,
            c: any,
            d = Date.now(),
            e = g.data[0],
            f = function () {
				clearTimeout(a);
				b = Date.now();
				c = b - d;
				d = b;
				postMessage(c);
				a = setTimeout(f, e);
			};
			a = setTimeout(f, e);
        };

        let onmessageFunction = `onmessage = ${onmessage
			.toString()
			.replace(/\n/g, "")}`;

		//@ts-ignore
        if (!sys.isNative && !window.webWorker)
        {
			this.checkTimerEnterBg();
			// game.pause();
			this.onPauseMusic();

			//@ts-ignore
			window.webWorker = new Worker(
				URL.createObjectURL(
					new Blob([onmessageFunction], { type: "text/javascript" })
			));

			//@ts-ignore
			window.webWorker.onmessage = (event) =>
			{
				// customLog(`tick ${this.deltaTime} | ${game.frameRate}`);
                //@ts-ignore
				director.tick(this.deltaTime);
				// TweenMax.ticker.tick()
			};

			//@ts-ignore
			window.webWorker.postMessage([Math.floor(Number(game.frameRate))]);
        }
    }

    private onChangeTabShow()
    {
        customLog(`EVENT_SHOW ${sys.isNative}`);
        
        //@ts-ignore
        if(!sys.isNative && window.webWorker)
        {
            // game.resume();
			this.onResumeMusic();
			this.timeEnterBg = 0;
			clearInterval(this.timeInterval);

			//@ts-ignore
			window.webWorker.terminate();
			//@ts-ignore
			delete window.webWorker;
        }
    }

    private onPauseMusic(): void
    {
        if(SoundManager.getInstance())
        {
        	SoundManager.getInstance()?.pauseAllEffects();
            SoundManager.getInstance()?.setMusicVolume(0, false);
            SoundManager.getInstance()?.setSfxVolume(0, false);
        }
    }

    private onResumeMusic(): void 
	{
        if(SoundManager.getInstance())
        {
        	SoundManager.getInstance()?.resumeAllEffects();
            SoundManager.getInstance()?.loadConfigFromFromStorage();
        }
    }

    private checkTimerEnterBg(): void
    {
        if (this.timeMinute <= 0)
        return;

        console.log("checkTimerEnterBg", this.timeMinute);

       	//@ts-ignore
        this.timeInterval = setInterval(() =>
        {
			this.timeEnterBg++;
			if (this.timeEnterBg >= this.timeMinute * 60)
			{
				this.closeGameEvent.forEach((element) =>
				{
					element.emit([]);
				});
				this.timeEnterBg = 0;
				clearInterval(this.timeInterval);
            }
        }, 1000);
    }
  
    start() {}
}

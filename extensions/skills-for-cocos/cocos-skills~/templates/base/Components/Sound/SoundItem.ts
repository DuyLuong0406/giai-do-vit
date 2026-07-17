import SoundManager from './SoundManager';
import { _decorator, Component, Enum, AudioSource, Tween, Node, tween, CCFloat } from 'cc';
import { ON_SOUND_BG_EVENT, ON_SOUND_EFF_EVENT, SoundManagerEvent } from './SoundName';

const { ccclass, property } = _decorator;

export enum SoundType{
	Background,
	Effect_Single,
	Effect_Multiple,
    Effect_Loop_AutoStop
}

@ccclass
export default class SoundItem extends Component {
    @property(AudioSource)
    audioSource: AudioSource = null;

    @property({ type: Enum(SoundType) })
    soundType: SoundType = SoundType.Background;

    @property(CCFloat)
    autoStopDelay: number = -1;

    private isMusicTrigger: boolean = false;
    private isMusicTriggerWithEffect: boolean = false;

    protected onEnable(): void 
    {
        SoundManagerEvent.on(ON_SOUND_BG_EVENT, this.onMusicEvent, this);
        SoundManagerEvent.on(ON_SOUND_EFF_EVENT, this.onEffectEvent, this);
    }

    protected onDisable(): void 
    {
        SoundManagerEvent.off(ON_SOUND_BG_EVENT, this.onMusicEvent, this);
        SoundManagerEvent.off(ON_SOUND_EFF_EVENT, this.onEffectEvent, this);
    }

    private onMusicEvent(isOn: boolean)
    {
        if(isOn && this.isMusicTrigger)
        {
            this.resumeMusic();
        }
        else
        {
            this.pauseMusic();
        }
    }

    private onEffectEvent(isOn: boolean)
    {
        if(isOn)
        {
            this.resumeEffects();
        }
        else
        {
            this.pauseEffects();
        }
    }

    play(from: number = 0, autoStopDelay: number = -1){
        this.autoStopDelay = autoStopDelay;
        let durationES = this.audioSource.duration;
        switch(this.soundType){
            case SoundType.Background:
                // console.warn("CHECK SOUND BG", this.audioSource.state, SoundManager.getInstance()?.MusicVolume);
                if(this.audioSource.state == AudioSource.AudioState.PLAYING) 
                {
                    this.audioSource.volume = SoundManager.getInstance()?.MusicVolume;
                    return;
                }
                this.audioSource.loop = true;
                this.audioSource.volume = SoundManager.getInstance()?.MusicVolume;
                this.audioSource.play();
                this.isMusicTrigger = true;
                break;

            case SoundType.Effect_Single:
                // console.warn("CHECK SOUND Single", this.audioSource.state);
                if( this.audioSource.state == AudioSource.AudioState.PLAYING) return;
                this.audioSource.loop = false;
                this.audioSource.volume = SoundManager.getInstance()?.SfxVolume;
                this.audioSource.currentTime = Math.min(from, durationES);
                this.audioSource.play();
                break;

            case SoundType.Effect_Loop_AutoStop:
                if(this.audioSource.state == AudioSource.AudioState.PLAYING) return;
                this.audioSource.loop = true;
                this.audioSource.volume = SoundManager.getInstance()?.SfxVolume;
                this.audioSource.currentTime = Math.min(from, durationES);

                let self = this;
                if(self.autoStopDelay > 0){
                    tween(self.node)
                        .delay(self.autoStopDelay)
                        .call(()=>{
                            self.stop();
                        }).start();
                }
                break;

            case SoundType.Effect_Multiple:
                const newSfx = new Node("Effect_Multiple"+ this.node.name);
                newSfx.setParent(this.node);
                const audioSource = newSfx.addComponent(AudioSource);
                audioSource.clip = this.audioSource.clip;
                audioSource.loop = false;
                audioSource.volume = SoundManager.getInstance().SfxVolume * this.audioSource.volume;
                audioSource.currentTime = Math.min(from, durationES);
                audioSource.play();
                break;
        }
    }

    playMusicFadingIn(targetVol: number = 1, durationToFullVolume: number = 3): boolean
    {
        if(this.soundType != SoundType.Background) return false;
        if(this.audioSource.state == AudioSource.AudioState.PLAYING) 
        {
            return false;
        }

        this.audioSource.loop = true;
        this.audioSource.volume = 0;
        this.audioSource.play();
        this.isMusicTrigger = true;
        this.isMusicTriggerWithEffect = true;

        Tween.stopAllByTarget(this.audioSource);
        tween(this.audioSource)
        .to(durationToFullVolume, {volume: targetVol}, {easing: "circIn"})
        .call(() => {
            this.audioSource.volume = targetVol;
        })
        .start();
        return true;
    }

    playOneShot()
    {
        this.audioSource.playOneShot(this.audioSource.clip);
    }

    stopMusicFadingOut(startVol: number = 1, duration: number = 3): boolean
    {
        if(this.soundType != SoundType.Background) return false;
        if(this.audioSource.state != AudioSource.AudioState.PLAYING) 
        {
            return false;
        }

        this.audioSource.volume = startVol;
        Tween.stopAllByTarget(this.audioSource);
        tween(this.audioSource)
        .to(duration, {volume: 0}, {easing: "circOut"})
        .call(() => {
            this.audioSource.volume = 0;
            this.stop();
        })
        .start();
        return true;
    }

    stop()
    {
        this.isMusicTrigger = false;
        this.isMusicTriggerWithEffect = false;
        this.audioSource.stop();
        this.node.removeAllChildren();
        Tween.stopAllByTarget(this.node);
    }


    /* MORE SPECIFIC FUNCTIONS */

    stopMusic()
    {
        if(this.soundType != SoundType.Background)
            return;

        this.stop();
    }

    pauseMusic()
    {
        if(this.soundType != SoundType.Background)
            return;

        this.audioSource.pause();
        Tween.stopAllByTarget(this.node);
        Tween.stopAllByTarget(this.audioSource);
    }

    resumeMusic()
    {
        if(this.soundType != SoundType.Background)
            return;

        if(this.isMusicTriggerWithEffect) this.playMusicFadingIn(SoundManager.getInstance()?.MusicVolume);
        else this.play();
    }

    stopEffects() 
    {
        if(this.soundType == SoundType.Background)
            return;

        this.stop();
    }
    
    pauseEffects() 
    {
        if(this.soundType == SoundType.Background)
            return;

        this.stop();
    }
    
    resumeEffects() 
    {
        // if(this.soundType == SoundType.Background)
        //     return;

        // this.play();
    }

    onDestroy()
    {
        Tween.stopAllByTarget(this.node);
        Tween.stopAllByTarget(this.audioSource);
    }
}



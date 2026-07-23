import { _decorator, EventTarget } from 'cc';
export const SoundManagerEvent = new EventTarget();

export const ON_SOUND_BG_EVENT = "ON_SOUND_BG_EVENT";
export const ON_SOUND_EFF_EVENT = "ON_SOUND_EFF_EVENT";

export enum SoundName {
	BGM,
	BGM_IDLE,
	BGM_BATTLE,

	CLICK,
	SFX_TOUCH,
	SWIPE,

	COMPLETE,
	REWARD,
	OPEN,
	CLOSE,

	//Custom
	HIT1,
	HIT2,
	HIT3,
	COIN,
}

export function getSoundName(sound: SoundName) : string
{
	switch(sound)
	{
		case SoundName.BGM: return "";
		case SoundName.BGM_IDLE: return "bgm_idle";
		case SoundName.BGM_BATTLE: return "bgm_battle";

		case SoundName.CLICK: return "buttonclick";
		case SoundName.SFX_TOUCH: return "buttonclick";
		case SoundName.SWIPE: return "swipe";

		case SoundName.COMPLETE: return "complete";
		case SoundName.REWARD: return "reward";
		case SoundName.OPEN: return "open";
		case SoundName.CLOSE: return "close";

		case SoundName.HIT1: return "hit1";
		case SoundName.HIT2: return "hit2";
		case SoundName.HIT3: return "hit3";
		case SoundName.COIN: return "coin";
	}
}

export function getBGMusic(sound: SoundName, game: string = "") : string
{
	switch(sound)
	{
		case SoundName.BGM: return game != "" ? game : "bgm";
		case SoundName.BGM_IDLE: return `${game}_idle`;
		case SoundName.BGM_BATTLE: return `${game}_battle`;
	}
}

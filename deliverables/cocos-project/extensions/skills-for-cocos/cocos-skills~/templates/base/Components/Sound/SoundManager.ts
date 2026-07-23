import LocalStorageManager from "../../Common/LocalStorageManager";
import SoundItem, { SoundType } from "./SoundItem";

import { _decorator, Component, warn, EventTarget, director, error, CCString } from 'cc';
import { ON_SOUND_BG_EVENT, ON_SOUND_EFF_EVENT, SoundManagerEvent } from "./SoundName";

const { ccclass, property } = _decorator;
@ccclass('SoundManager')
export default class SoundManager extends Component 
{
	private static instance: SoundManager = null;
	soundMap: Map<string, SoundItem> = new Map<string, SoundItem>();
	
	@property(CCString)
	key: string = "";

	private currentBackgroundMusic: SoundItem = null;
	private currentBackgroundMusicName: string = "";

	private static KEY_EFFECT_VOLUME: string = "VOLUME_EFFECT";
	private static KEY_EFFECT: string = "TOGGLE_EFFECT";
	private static KEY_MUSIC_VOLUME: string = "VOLUME_MUSIC";
	private static KEY_MUSIC: string = "TOGGLE_MUSIC";

	get KEY_EFFECT_VOLUME(): string {
		return `${this.key}_${SoundManager.KEY_EFFECT_VOLUME}`;
	}
	get KEY_EFFECT(): string {
		return `${this.key}_${SoundManager.KEY_EFFECT}`;
	}
	get KEY_MUSIC_VOLUME(): string {
		return `${this.key}_${SoundManager.KEY_MUSIC_VOLUME}`;
	}
	get KEY_MUSIC(): string {
		return `${this.key}_${SoundManager.KEY_MUSIC}`;
	}

	private isEnableMusic: boolean = true;
	private isEnableSfx: boolean = true;
	private musicVolume: number = 1;
	private sfxVolume: number = 1;

	static getInstance(): SoundManager {
		return SoundManager.instance;
	}

	onLoad() {
		this.init();
		this.loadConfigFromFromStorage();
	}

	init() {
		SoundManager.instance = this;
		let sounds = this.node.getComponentsInChildren(SoundItem);
		for (let i = 0; i < sounds.length; i++) {
			this.soundMap.set(sounds[i].node.name, sounds[i]);
		}
	}

	play(soundName: string, from: number = 0, autoStopDelay: number = -1) {
		if (this.soundMap.has(soundName)) {
			this.soundMap.get(soundName).play(from, autoStopDelay);
		}
		else {
			error("can not find sound", soundName)
		}
	}

	changeMusic(toSound: string, transitionDuration: number = 5, delay: number = 1)
	{
		if(this.currentBackgroundMusic && this.currentBackgroundMusicName != "")
		{
			if(toSound == this.currentBackgroundMusicName) return;
			this.stopMusic(transitionDuration + delay);
			this.scheduleOnce(()=>
			{
				this.playMusic(toSound, transitionDuration);
			}, delay);
		}
		else
		{
			this.playMusic(toSound, transitionDuration);
		}
	}

	playMusic(soundName: string, inDuration: number = 5)
	{
		if (this.soundMap.has(soundName)) {
			const available = this.soundMap.get(soundName).playMusicFadingIn(this.MusicVolume, inDuration);
			if(available)
			{
				this.currentBackgroundMusicName = soundName;
				this.currentBackgroundMusic = this.soundMap.get(soundName);
			}
		}
		else {
			error("can not find sound", soundName)
		}
	}

	stop(soundName: string) {
		if (this.soundMap.has(soundName)) {
			this.soundMap.get(soundName).stop();
		}
	}

	stopMusic(outDuration: number = 5) {
		if(this.currentBackgroundMusic && this.currentBackgroundMusicName != "")
		{
			this.currentBackgroundMusic.stopMusicFadingOut(this.MusicVolume, outDuration);
			this.currentBackgroundMusicName = "";
			this.currentBackgroundMusic = null;
		}
	}

	public loadConfigFromFromStorage() {
		this.isEnableMusic = this.getMusicStatusFromStorage();
		this.isEnableSfx = this.getSfxStatusFromStorage();
		this.musicVolume = this.getMusicVolumeFromStorage();
		this.sfxVolume = this.getSfxVolumeFromStorage();

		this.setMusicVolume(this.musicVolume, false);
		this.setSfxVolume(this.sfxVolume, false);
	}

	setMusicStatus(isOn: boolean) {
		this.isEnableMusic = isOn;
		this.saveMusicStatusToStorage(isOn);
		SoundManagerEvent.emit(ON_SOUND_BG_EVENT, isOn);
	}

	setMusicVolume(volume: number, isSave: boolean = true) {
		this.musicVolume = volume;
		//this.isEnableMusic = volume > 0;
		SoundManagerEvent.emit(ON_SOUND_BG_EVENT, this.isEnableMusic);

		if (!isSave) return;
		this.saveMusicVolumeToStorage(volume);
		this.saveMusicStatusToStorage(this.isEnableMusic);
	}

	get MusicVolume() {
		// console.warn("CHECK MUSIC VOLUME", this.isEnableMusic, this.musicVolume);
		return this.isEnableMusic ? this.musicVolume : 0;
	}

	setSfxVolume(volume: number, isSave: boolean = true) {
		this.sfxVolume = volume;
	//	this.isEnableSfx = volume > 0;
		SoundManagerEvent.emit(ON_SOUND_EFF_EVENT, this.isEnableSfx);

		if (!isSave) return;
		this.saveSfxVolumeToStorage(volume);
		this.saveSfxStatusToStorage(this.isEnableSfx);

	}

	setSfxStatus(isOn: boolean) {
		this.isEnableSfx = isOn;
		this.saveSfxStatusToStorage(isOn);
		SoundManagerEvent.emit(ON_SOUND_EFF_EVENT, isOn);
	}

	get SfxVolume() {
		return this.isEnableSfx ? this.sfxVolume : 0;
	}

	//SECTION Storage
	getMusicStatusFromStorage(): boolean {
		return LocalStorageManager.internalGetBoolean(this.KEY_MUSIC, true);
	}

	saveMusicStatusToStorage(isOn: boolean) {
		LocalStorageManager.internalSaveBoolean(this.KEY_MUSIC, isOn);
	}

	getMusicVolumeFromStorage(): number {
		return Number.parseFloat(LocalStorageManager.internalGetString(this.KEY_MUSIC_VOLUME, "1"));
	}

	saveMusicVolumeToStorage(volume: number): void {
		LocalStorageManager.internalSaveString(this.KEY_MUSIC_VOLUME, volume.toString());
	}

	getSfxStatusFromStorage(): boolean {
		return LocalStorageManager.internalGetBoolean(this.KEY_EFFECT, true);
	}

	saveSfxStatusToStorage(isOn: boolean) {
		LocalStorageManager.internalSaveBoolean(this.KEY_EFFECT, isOn);
	}

	getSfxVolumeFromStorage(): number {
		return Number.parseFloat(LocalStorageManager.internalGetString(this.KEY_EFFECT_VOLUME, "1"));
	}

	saveSfxVolumeToStorage(volume: number): void {
		LocalStorageManager.internalSaveString(this.KEY_EFFECT_VOLUME, volume.toString());
	}
	//!SECTION

	public stopAllMusic(): void {
		this.soundMap.forEach((sound, soundName) => {
			sound.stopMusic();
		});
	}

	public pauseAllMusic() {
		this.soundMap.forEach((sound, soundName) => {
			sound.pauseMusic();
		});
	}

	public resumeAllMusic() {
		this.soundMap.forEach((sound, soundName) => {
			sound.resumeMusic();
		});
	}

	public stopAllEffects() {
		this.soundMap.forEach((sound, soundName) => {
			sound.stopEffects();
		});
	}

	public pauseAllEffects() {
		this.soundMap.forEach((sound, soundName) => {
			sound.pauseEffects();
		});
	}

	public resumeAllEffects() {
		this.soundMap.forEach((sound, soundName) => {
			sound.resumeEffects();
		});
	}

	getSoundItem(soundName: string): SoundItem {
		if (this.soundMap.has(soundName)) {
			return this.soundMap.get(soundName)
		}
	}

	onDestroy() {
		this.unscheduleAllCallbacks();
		delete SoundManager.instance;
		SoundManager.instance = null;
	}
}

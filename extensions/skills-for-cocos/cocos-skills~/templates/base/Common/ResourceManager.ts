import { _decorator, Sprite, Asset, resources, SpriteFrame, AudioClip, Prefab } from 'cc';
const { ccclass, property } = _decorator;

import GameUltils from "../Utils/GameUtils";

@ccclass('ResourceManager')
export default class ResourceManager {
	public static loadIconRandom(): number {
		const num = GameUltils?.getRandomInt(5, 1);
		return num;
	}
	public static loadIcon(sprite: Sprite, index: number) {
		if (sprite == null) return;

		const file = "UI_avatar0" + index;
		const path = "icons/" + file;
		resources.load(path, SpriteFrame, (err, spr: SpriteFrame) => {
				if (err) {
				return;
				}
				sprite.spriteFrame = spr;
		});
	}
	public static loadPrefab(path: string, onComplete: (prefab: Prefab) => void = null) {
		resources.load<Prefab>(path, function (err, prefab) {
			if (err) {
				console.error(err);
				return;
			}
			if (onComplete) onComplete(prefab);
		});
	}
	public static loadAssets(path: string, onComplete: (ps: Asset[]) => void = null) {
		resources.loadDir(path, (err, assets) => {
			if (err) {
				return;
			}
			if (onComplete) onComplete(assets);
		});
	}
	public static loadPrefabWithErrorHandler(path: string): Promise<Asset | Asset[]> {
		return new Promise<Asset | Asset[]>((resolve, reject) => {
			resources.load(path, function (err, prefab) {
				if (err) 
				{
					console.log(err);
					reject(err);
					return;
				}

				resolve(prefab);
			});
		});
	}
	public static loadAudio(path: string, onComplete: (audioClip) => void = null) {
		resources.load(path, AudioClip, function (err, audioClip) {
			if (err) {
				return;
			}
			if (onComplete) onComplete(audioClip);
		});
	}
}
import { assetManager, AssetManager, Asset } from 'cc';

type AssetCtor<T extends Asset> = new (...args: any[]) => T;

/**
 * Two-tier asset access over named bundles: getRes() returns a cached asset
 * synchronously (null on miss), loadAny() loads + caches async, getOrLoad()
 * tries cache first then falls back to a load. For the built-in `resources`
 * bundle use ResourceManager instead.
 */
export default class AssetCache {
	private static bundles: Map<string, AssetManager.Bundle> = new Map<string, AssetManager.Bundle>();

	static loadBundle(nameOrUrl: string): Promise<AssetManager.Bundle> {
		const cached = AssetCache.bundles.get(nameOrUrl);
		if (cached) return Promise.resolve(cached);
		return new Promise((resolve, reject) => {
			assetManager.loadBundle(nameOrUrl, (err, bundle) => {
				if (err) { reject(err); return; }
				AssetCache.bundles.set(nameOrUrl, bundle);
				resolve(bundle);
			});
		});
	}

	static getRes<T extends Asset>(bundleName: string, path: string, type: AssetCtor<T>): T | null {
		const bundle = AssetCache.bundles.get(bundleName);
		return bundle ? bundle.get(path, type) : null;
	}

	static loadAny<T extends Asset>(bundleName: string, path: string, type: AssetCtor<T>): Promise<T> {
		const bundle = AssetCache.bundles.get(bundleName);
		if (!bundle) return Promise.reject(new Error(`Bundle not loaded: ${bundleName}`));
		return new Promise((resolve, reject) => {
			bundle.load(path, type, (err, asset: T) => {
				if (err) { reject(err); return; }
				resolve(asset);
			});
		});
	}

	static async getOrLoad<T extends Asset>(bundleName: string, path: string, type: AssetCtor<T>): Promise<T> {
		return AssetCache.getRes(bundleName, path, type) ?? await AssetCache.loadAny(bundleName, path, type);
	}

	static getBundle(name: string): AssetManager.Bundle | null {
		return AssetCache.bundles.get(name) ?? null;
	}
}

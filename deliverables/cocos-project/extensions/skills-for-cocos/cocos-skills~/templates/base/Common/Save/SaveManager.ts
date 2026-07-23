import { ISaveBackend } from './ISaveBackend';
import LocalSaveBackend from './LocalSaveBackend';

const SaveTimeKey = "SAVE_TIME";

/**
 * Dual-write save: every write hits BOTH local and (optional) cloud; reads come
 * from whichever holds the newer SAVE_TIME stamp. Cloud is injected by the game
 * (server/platform-specific) — Base ships local only.
 */
export default class SaveManager {
	private static local: ISaveBackend;
	private static cloud: ISaveBackend | null;
	private static reader: ISaveBackend;

	static init(cloud: ISaveBackend = null): void {
		SaveManager.local = new LocalSaveBackend();
		SaveManager.cloud = cloud;
		SaveManager.reader = SaveManager.pickNewer();
	}

	private static pickNewer(): ISaveBackend {
		if (!SaveManager.cloud) return SaveManager.local;
		const cloudTime = parseInt(SaveManager.cloud.readData(SaveTimeKey, "0"));
		const localTime = parseInt(SaveManager.local.readData(SaveTimeKey, "0"));
		return cloudTime > localTime ? SaveManager.cloud : SaveManager.local;
	}

	static read(key: string, defaultValue: string = ""): string {
		return SaveManager.reader.readData(key, defaultValue);
	}

	static readObject<T>(key: string, defaultValue: T = null): T {
		const raw = SaveManager.read(key, "");
		return raw ? (JSON.parse(raw) as T) : defaultValue;
	}

	static write(key: string, value: string): void {
		SaveManager.local.writeData(key, value);
		SaveManager.cloud?.writeData(key, value);
	}

	static writeObject<T>(key: string, value: T): void {
		SaveManager.write(key, JSON.stringify(value));
	}

	/** Stamp the save time and push the cloud buffer. Call after a batch of writes. */
	static commit(): void {
		SaveManager.write(SaveTimeKey, `${Date.now()}`);
		SaveManager.cloud?.flush();
	}
}

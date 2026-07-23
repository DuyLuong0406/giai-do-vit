import { ISaveBackend } from './ISaveBackend';
import LocalStorageManager from '../LocalStorageManager';

/** Local save backend over sys.localStorage (delegates to LocalStorageManager). */
export default class LocalSaveBackend implements ISaveBackend {
	readData(key: string, defaultValue: string = ""): string {
		return LocalStorageManager.internalGetString(key, defaultValue);
	}
	writeData(key: string, value: string): void {
		LocalStorageManager.internalSaveString(key, value);
	}
	writeDatas(entries: Record<string, string>): void {
		for (const key in entries) this.writeData(key, entries[key]);
	}
	flush(): void {}
}

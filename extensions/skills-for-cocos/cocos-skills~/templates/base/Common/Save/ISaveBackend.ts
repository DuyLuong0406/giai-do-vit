/**
 * A save target. Local reads/writes hit localStorage synchronously; a cloud
 * backend buffers an in-memory copy loaded at init and pushes it on flush().
 */
export interface ISaveBackend {
	readData(key: string, defaultValue?: string): string;
	writeData(key: string, value: string): void;
	writeDatas(entries: Record<string, string>): void;
	flush(): void;
}

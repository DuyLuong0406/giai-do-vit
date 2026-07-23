// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
// Generic batch execution framework — mirrors Unity's BatchExecutor.cs.
// Handles array coercion, per-item try/catch, and result aggregation so
// *_batch skills stay free of boilerplate.
Object.defineProperty(exports, "__esModule", { value: true });
exports.BatchExecutor = void 0;
function hasError(result) {
    return result != null && typeof result === 'object' && 'error' in result && result.error != null;
}
class BatchExecutor {
    /**
     * @param items   JSON array string OR an already-parsed array.
     * @param processor   async fn per item; return an object, or an object with
     *                    an `error` field (or throw) to mark the item failed.
     * @param identifier  optional fn to label an item in failure reports.
     */
    static async execute(items, processor, identifier, setup, teardown) {
        let list;
        try {
            list = typeof items === 'string' ? JSON.parse(items) : items;
        }
        catch (e) {
            return { error: `Failed to parse items JSON: ${e.message}` };
        }
        if (!Array.isArray(list) || list.length === 0) {
            return { error: 'items parameter is empty or invalid JSON' };
        }
        const results = [];
        let successCount = 0;
        let failCount = 0;
        if (setup)
            await setup();
        try {
            for (const item of list) {
                try {
                    const result = await processor(item);
                    results.push(result);
                    if (hasError(result))
                        failCount++;
                    else
                        successCount++;
                }
                catch (e) {
                    const id = identifier ? identifier(item) : String(item);
                    results.push({ target: id, success: false, error: e.message });
                    failCount++;
                }
            }
        }
        finally {
            if (teardown)
                await teardown();
        }
        return { success: failCount === 0, totalItems: list.length, successCount, failCount, results };
    }
}
exports.BatchExecutor = BatchExecutor;

// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AsyncMode = void 0;
const Config_1 = require("./Config");
/**
 * When enabled, POST /skill/{name} queues the call as a job and returns a jobId
 * immediately (HTTP 202) instead of blocking until the skill finishes. The
 * Python client transparently polls /jobs/{id} until terminal.
 */
class AsyncMode {
    static get isEnabled() {
        return Config_1.Config.get('asyncEnabled');
    }
    static set isEnabled(value) {
        Config_1.Config.set('asyncEnabled', value);
    }
}
exports.AsyncMode = AsyncMode;

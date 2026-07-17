// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isTerminal = isTerminal;
function isTerminal(status) {
    return status === 'completed' || status === 'failed' || status === 'cancelled';
}

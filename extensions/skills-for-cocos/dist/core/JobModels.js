"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isTerminal = isTerminal;
function isTerminal(status) {
    return status === 'completed' || status === 'failed' || status === 'cancelled';
}
//# sourceMappingURL=JobModels.js.map
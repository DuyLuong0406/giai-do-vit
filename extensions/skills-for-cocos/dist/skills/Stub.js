"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notSupported = notSupported;
/**
 * Standard result for a Unity concept that has no Cocos Creator equivalent.
 * The skill exists to keep the surface parallel with UnitySkills, but returns a
 * clear, machine-readable error instead of pretending to work.
 */
function notSupported(feature, suggestion) {
    return { error: 'not_supported_in_cocos', feature, suggestion };
}
//# sourceMappingURL=Stub.js.map
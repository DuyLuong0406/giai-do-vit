// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logger = void 0;
const Paths_1 = require("./Paths");
/** Thin logging facade — routes to the editor console and keeps a ring buffer. */
class Logger {
    static get version() {
        return Paths_1.Paths.version;
    }
    /** Recent log entries, newest last. */
    static entries(limit = 100, level) {
        const filtered = level ? Logger.buffer.filter((e) => e.level === level) : Logger.buffer;
        return filtered.slice(-limit);
    }
    static clearBuffer() {
        Logger.buffer.length = 0;
    }
    static log(msg) {
        Logger.emit('log', msg);
    }
    static success(msg) {
        Logger.emit('log', `✓ ${msg}`);
    }
    static warn(msg) {
        Logger.emit('warn', msg);
    }
    static error(msg) {
        Logger.emit('error', msg);
    }
    static agent(agentId, skill) {
        Logger.log(`${agentId} → ${skill}`);
    }
    static emit(level, msg) {
        Logger.buffer.push({ timestamp: Date.now(), level, message: msg });
        if (Logger.buffer.length > Logger.MaxBuffer)
            Logger.buffer.shift();
        const line = `${Logger.Prefix} ${msg}`;
        try {
            Editor.Logger[level](line);
        }
        catch {
            // eslint-disable-next-line no-console
            console[level](line);
        }
    }
}
exports.Logger = Logger;
Logger.Prefix = '[CocosSkills]';
Logger.buffer = [];
Logger.MaxBuffer = 500;

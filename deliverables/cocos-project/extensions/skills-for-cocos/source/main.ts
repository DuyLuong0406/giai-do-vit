// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.methods = void 0;
exports.load = load;
exports.unload = unload;
// Extension entry point. The editor calls load()/unload() on enable/disable and
// routes the contributed menu messages to `methods`.
require("./skills"); // side-effect import: registers every @CocosSkill at load time
const SkillsHttpServer_1 = require("./core/SkillsHttpServer");
const SkillInstaller_1 = require("./core/SkillInstaller");
const Logger_1 = require("./core/Logger");
exports.methods = {
    async startServer() {
        await SkillsHttpServer_1.SkillsHttpServer.start();
    },
    stopServer() {
        SkillsHttpServer_1.SkillsHttpServer.stop();
    },
    reinstallDocs() {
        SkillInstaller_1.SkillInstaller.install(true);
    },
};
async function load() {
    SkillInstaller_1.SkillInstaller.install(false);
    await SkillsHttpServer_1.SkillsHttpServer.start();
}
function unload() {
    SkillsHttpServer_1.SkillsHttpServer.stop();
    Logger_1.Logger.log('Extension unloaded');
}

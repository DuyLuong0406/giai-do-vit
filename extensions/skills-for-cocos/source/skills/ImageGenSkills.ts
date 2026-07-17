// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageGenSkills = void 0;
const https = __importStar(require("https"));
const http = __importStar(require("http"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const url_1 = require("url");
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const NodeFinder_1 = require("../core/NodeFinder");
const Config_1 = require("../core/Config");
const Paths_1 = require("../core/Paths");
const SecretStore_1 = require("../core/SecretStore");
/** The stable Cocos 3.8 sub-asset id for a PNG/JPG's generated SpriteFrame. */
const SPRITE_FRAME_SUB = '@f9941';
/**
 * ImageGen skills â€” generate textures from a text prompt via an OpenAI-compatible
 * (LiteLLM) image endpoint, import the result into the project asset DB, and
 * optionally bind it onto a node's cc.Sprite so it is usable immediately.
 */
class ImageGenSkills {
    static async imagegenConfig(args) {
        if (args.endpoint !== undefined)
            Config_1.Config.set('imageGenEndpoint', String(args.endpoint).trim());
        if (args.model !== undefined)
            Config_1.Config.set('imageGenModel', String(args.model).trim());
        if (args.clearApiKey === true)
            SecretStore_1.SecretStore.clearImageGenApiKey();
        if (args.apiKey !== undefined)
            SecretStore_1.SecretStore.setImageGenApiKey(String(args.apiKey));
        const secret = SecretStore_1.SecretStore.getImageGenApiKey();
        const key = secret.value;
        const masked = key ? `${key.slice(0, 4)}â€¦${key.slice(-2)}` : '(not set)';
        return {
            success: true,
            endpoint: Config_1.Config.get('imageGenEndpoint'),
            model: Config_1.Config.get('imageGenModel'),
            apiKeySet: !!key,
            apiKey: masked,
            apiKeySource: secret.source,
            configFile: path.join(Paths_1.Paths.tempDir, 'config.json'),
            secretFile: SecretStore_1.SecretStore.imageGenApiKeyPath,
        };
    }
    static async imagegenCreate(args) {
        const prompt = args.prompt;
        if (!prompt)
            return { error: 'prompt is required' };
        if (args.apiKey !== undefined) {
            return { error: 'Do not pass apiKey to imagegen_create. Configure it once with imagegen_config.' };
        }
        const endpoint = String(args.endpoint || Config_1.Config.get('imageGenEndpoint') || '').trim();
        const apiKey = SecretStore_1.SecretStore.getImageGenApiKey().value;
        const model = String(args.model || Config_1.Config.get('imageGenModel') || 'gpt-image-2').trim();
        if (!endpoint)
            return { error: 'No endpoint configured. Run imagegen_config with an endpoint.' };
        if (!apiKey)
            return { error: 'No API key configured. Run imagegen_config with apiKey="â€¦" first.' };
        const size = String(args.size || '1024x1024');
        const transparent = args.transparent === undefined ? false : !!args.transparent;
        // 1. Generate.
        let gen;
        try {
            gen = await ImageGenSkills.generate(endpoint, apiKey, model, String(prompt), size, transparent);
        }
        catch (e) {
            return { error: `Image generation request failed: ${e?.message || e}` };
        }
        if (gen.error)
            return { error: gen.error };
        // 2. Bytes.
        let buf;
        try {
            if (gen.b64)
                buf = Buffer.from(gen.b64, 'base64');
            else if (gen.url)
                buf = await ImageGenSkills.download(gen.url);
            else
                return { error: 'Image API returned neither b64_json nor url.' };
        }
        catch (e) {
            return { error: `Failed to fetch generated image bytes: ${e?.message || e}` };
        }
        // 3. Temp file.
        const slug = ImageGenSkills.slug(args.name || prompt);
        const tmp = path.join(Paths_1.Paths.tempDir, `imagegen_${slug}.png`);
        try {
            fs.writeFileSync(tmp, buf);
        }
        catch (e) {
            return { error: `Failed to write temp image: ${e?.message || e}` };
        }
        // 4. Import into the asset DB (ensure folder exists first).
        const folder = String(args.savePath || 'db://assets/generated').replace(/\/+$/, '');
        // Only create the folder if missing â€” calling create-asset on an existing folder pops a
        // blocking "overwrite?" modal in the editor that wedges the job.
        const folderInfo = await SceneBridge_1.SceneBridge.assetDb('query-asset-info', folder).catch(() => null);
        if (!folderInfo) {
            try {
                await SceneBridge_1.SceneBridge.assetDb('create-asset', folder, null, { overwrite: false });
            }
            catch {
                /* race / already created â€” ignore */
            }
        }
        const targetUrl = `${folder}/${slug}.png`;
        let info;
        try {
            info = await SceneBridge_1.SceneBridge.assetDb('import-asset', tmp, targetUrl, { overwrite: true });
        }
        catch (e) {
            return { error: `import-asset failed (${targetUrl}): ${e?.message || e}` };
        }
        const imageUuid = info?.uuid;
        if (!imageUuid)
            return { error: `Asset imported but no uuid returned for ${targetUrl}.` };
        // 5. Ensure the importer emits a SpriteFrame sub-asset (best-effort).
        await ImageGenSkills.ensureSpriteFrameType(imageUuid);
        const spriteFrame = `${imageUuid}${SPRITE_FRAME_SUB}`;
        // 6. Optionally bind onto a node's cc.Sprite.
        let assignedTo = null;
        if (args.assignTo) {
            const bound = await ImageGenSkills.bindSprite(String(args.assignTo), spriteFrame);
            if (bound.error)
                return { ...bound, success: true, url: targetUrl, uuid: imageUuid, spriteFrame };
            assignedTo = bound.uuid || null;
        }
        return { success: true, url: targetUrl, uuid: imageUuid, spriteFrame, assignedTo };
    }
    // ---- internals --------------------------------------------------------
    /** POST to the OpenAI-compatible images endpoint; returns {b64|url} or {error}. */
    static async generate(endpoint, apiKey, model, prompt, size, transparent) {
        const base = endpoint.replace(/\/+$/, '');
        const url = /\/images\/generations$/.test(base)
            ? base
            : /\/v1$/.test(base)
                ? `${base}/images/generations`
                : `${base}/v1/images/generations`;
        const body = { model, prompt, n: 1, size };
        if (transparent)
            body.background = 'transparent'; // gpt-image: emits an alpha PNG
        const res = await ImageGenSkills.postJson(url, { Authorization: `Bearer ${apiKey}` }, body);
        if (res.status < 200 || res.status >= 300) {
            return { error: `Image API HTTP ${res.status}: ${(res.text || '').slice(0, 400)}` };
        }
        const d = res.json?.data?.[0];
        if (d?.b64_json)
            return { b64: d.b64_json };
        if (d?.url)
            return { url: d.url };
        return { error: `Unexpected image API response: ${(res.text || '').slice(0, 400)}` };
    }
    static postJson(urlStr, headers, body) {
        return new Promise((resolve, reject) => {
            const u = new url_1.URL(urlStr);
            const lib = u.protocol === 'http:' ? http : https;
            const data = Buffer.from(JSON.stringify(body));
            const req = lib.request({
                method: 'POST',
                hostname: u.hostname,
                port: u.port || undefined,
                path: u.pathname + u.search,
                headers: { 'Content-Type': 'application/json', 'Content-Length': data.length, ...headers },
            }, (res) => {
                const chunks = [];
                res.on('data', (c) => chunks.push(c));
                res.on('end', () => {
                    clearTimeout(killer);
                    const text = Buffer.concat(chunks).toString('utf8');
                    let json = null;
                    try {
                        json = JSON.parse(text);
                    }
                    catch {
                        /* non-JSON body */
                    }
                    resolve({ status: res.statusCode || 0, json, text });
                });
            });
            // Hard wall-clock cap so a stuck upstream can never wedge the skill server.
            const killer = setTimeout(() => req.destroy(new Error('image request timed out (300s)')), 300000);
            req.on('error', (e) => { clearTimeout(killer); reject(e); });
            req.write(data);
            req.end();
        });
    }
    static download(urlStr, redirects = 0) {
        return new Promise((resolve, reject) => {
            const u = new url_1.URL(urlStr);
            const lib = u.protocol === 'http:' ? http : https;
            const req = lib.get({ hostname: u.hostname, port: u.port || undefined, path: u.pathname + u.search, timeout: 300000 }, (res) => {
                const code = res.statusCode || 0;
                if (code >= 300 && code < 400 && res.headers.location && redirects < 3) {
                    res.resume();
                    resolve(ImageGenSkills.download(new url_1.URL(res.headers.location, u).toString(), redirects + 1));
                    return;
                }
                if (code !== 200) {
                    res.resume();
                    reject(new Error(`download HTTP ${code}`));
                    return;
                }
                const chunks = [];
                res.on('data', (c) => chunks.push(c));
                res.on('end', () => resolve(Buffer.concat(chunks)));
            });
            req.on('error', reject);
            req.on('timeout', () => req.destroy(new Error('download timeout')));
        });
    }
    /** Force the image importer's type to 'sprite-frame' so the @f9941 sub-asset exists. */
    static async ensureSpriteFrameType(uuid) {
        try {
            const raw = await SceneBridge_1.SceneBridge.assetDb('query-asset-meta', uuid);
            const meta = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (meta?.userData && meta.userData.type !== 'sprite-frame') {
                meta.userData.type = 'sprite-frame';
                await SceneBridge_1.SceneBridge.assetDb('save-asset-meta', uuid, JSON.stringify(meta));
            }
        }
        catch {
            /* default import is usually already sprite-frame â€” ignore */
        }
    }
    /** Bind a SpriteFrame onto a node's cc.Sprite (adds the component if missing). */
    static async bindSprite(target, spriteFrame) {
        let found = await NodeFinder_1.NodeFinder.findOrError(target);
        if (found.error)
            found = await NodeFinder_1.NodeFinder.findOrError(undefined, undefined, target);
        if (found.error)
            found = await NodeFinder_1.NodeFinder.findOrError(undefined, target);
        if (found.error || !found.uuid)
            return { error: `assignTo node not found: '${target}'` };
        const uuid = found.uuid;
        let idx = await ImageGenSkills.compIndex(uuid, 'cc.Sprite');
        if (idx < 0) {
            await SceneBridge_1.SceneBridge.createComponent(uuid, 'cc.Sprite');
            idx = await ImageGenSkills.compIndex(uuid, 'cc.Sprite');
        }
        if (idx < 0)
            return { error: 'Failed to add cc.Sprite to target node' };
        await SceneBridge_1.SceneBridge.setProperty({ uuid, path: `__comps__.${idx}._spriteFrame`, dump: { type: 'cc.SpriteFrame', value: { uuid: spriteFrame } } });
        return { uuid };
    }
    static async compIndex(uuid, type) {
        const dump = await SceneBridge_1.SceneBridge.queryNode(uuid);
        const comps = dump?.__comps__ || [];
        return comps.findIndex((c) => (c.type || c.__type__) === type);
    }
    static slug(s) {
        return (String(s)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 40) || 'image');
    }
}
exports.ImageGenSkills = ImageGenSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'imagegen_config',
        description: 'Set or read the AI image-generation endpoint, API key, and default model. Call with apiKey to store your key.',
        category: CocosSkillAttribute_1.SkillCategory.ImageGen,
        operation: CocosSkillAttribute_1.SkillOperation.Modify,
        tags: ['imagegen', 'ai', 'config', 'apikey', 'endpoint'],
        outputs: ['success', 'endpoint', 'model', 'apiKeySet', 'apiKey', 'apiKeySource', 'configFile', 'secretFile'],
        params: [
            { name: 'endpoint', type: 'string', description: 'Base url, e.g. https://aawp-litellm-testing.vnggames.net' },
            { name: 'apiKey', type: 'string', description: 'Bearer API key for the endpoint.' },
            { name: 'clearApiKey', type: 'boolean', description: 'Remove the project-file API key. Does not clear an environment variable.' },
            { name: 'model', type: 'string', description: 'Default model name (e.g. gpt-image-2).' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageGenSkills, "imagegenConfig", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'imagegen_create',
        description: 'Generate an image from a text prompt, import it into the asset DB, and optionally bind it onto a nodeâ€™s cc.Sprite. Returns the imported SpriteFrame uuid.',
        category: CocosSkillAttribute_1.SkillCategory.ImageGen,
        operation: CocosSkillAttribute_1.SkillOperation.Create | CocosSkillAttribute_1.SkillOperation.Execute,
        tags: ['imagegen', 'ai', 'generate', 'texture', 'sprite'],
        outputs: ['success', 'url', 'uuid', 'spriteFrame', 'assignedTo'],
        tracksWorkflow: true,
        params: [
            { name: 'prompt', type: 'string', required: true, description: 'Text description of the image to generate.' },
            { name: 'name', type: 'string', description: 'File name (no extension). Defaults to a slug of the prompt.' },
            { name: 'savePath', type: 'string', default: 'db://assets/generated', description: 'Destination folder url.' },
            { name: 'size', type: 'string', default: '1024x1024', description: 'Image size, e.g. 1024x1024 / 1024x1536 / 1536x1024.' },
            { name: 'transparent', type: 'boolean', default: false, description: 'Ask the API for a transparent background. NOTE: slow/unreliable on some proxies (may time out) â€” prefer keying a plain-background image instead.' },
            { name: 'model', type: 'string', description: 'Override the configured model for this call.' },
            { name: 'assignTo', type: 'string', description: 'Node (name/path/uuid) to bind the generated sprite onto.' },
            { name: 'endpoint', type: 'string', description: 'Override the configured endpoint for this call.' },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageGenSkills, "imagegenCreate", null);

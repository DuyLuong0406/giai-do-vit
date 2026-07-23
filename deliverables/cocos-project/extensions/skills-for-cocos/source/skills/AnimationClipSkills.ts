// @ts-nocheck
// Recovered from the verified extension 1.1.1 distribution; replace incrementally with typed source.
"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnimationClipSkills = void 0;
const CocosSkillAttribute_1 = require("../core/CocosSkillAttribute");
const SceneBridge_1 = require("../core/SceneBridge");
const AnimatorSkills_1 = require("./AnimatorSkills");
/** AnimationClip skills — create and list cc.AnimationClip (.anim) assets. */
class AnimationClipSkills {
    static async animationClipCreate(args) {
        const content = JSON.stringify({
            __type__: 'cc.AnimationClip',
            _name: '',
            _objFlags: 0,
            __editorExtras__: {},
            _native: '',
            sample: args.sample ?? 60,
            speed: 1,
            wrapMode: 1,
            enableTrsBlending: false,
            _duration: args.duration ?? 1,
            _hash: 0,
            _tracks: [],
            _exoticAnimation: null,
            _events: [],
            _embeddedPlayers: [],
            _additiveSettings: {
                __type__: 'cc.AnimationClipAdditiveSettings',
                enabled: false,
                refClip: null,
            },
            _auxiliaryCurveEntries: [],
        });
        const info = await SceneBridge_1.SceneBridge.assetDb('create-asset', args.url, content, { overwrite: false });
        return { success: true, url: args.url, uuid: info?.uuid };
    }
    static async animationClipList(_args) {
        const assets = (await SceneBridge_1.SceneBridge.assetDb('query-assets', { pattern: 'db://assets/**/*.anim' })) || [];
        return { clips: assets.map((a) => ({ name: a.name, uuid: a.uuid, url: a.url })) };
    }
    static async animationSpriteClipCreate(args) {
        const sample = Math.max(1, Math.floor(args.sample ?? 12));
        const frames = Array.isArray(args.frames) ? args.frames : [];
        if (frames.length < 2)
            throw new Error('animation_sprite_clip_create requires at least two frames.');
        let elapsedFrames = 0;
        const keyframeTimes = [];
        const keyframeValues = [];
        const events = [];
        for (const [index, frame] of frames.entries()) {
            if (!frame?.spriteFrameUuid)
                throw new Error(`Frame ${index} is missing spriteFrameUuid.`);
            const durationFrames = Math.max(1, Math.floor(frame.durationFrames ?? 1));
            const time = elapsedFrames / sample;
            keyframeTimes.push(time);
            keyframeValues.push({ __uuid__: frame.spriteFrameUuid, __expectedType__: 'cc.SpriteFrame' });
            if (frame.event)
                events.push({ frame: time, func: frame.event, params: Array.isArray(frame.eventParams) ? frame.eventParams : [] });
            elapsedFrames += durationFrames;
        }
        const duration = elapsedFrames / sample;
        const content = JSON.stringify({
            __type__: 'cc.AnimationClip',
            _name: args.name || '',
            _objFlags: 0,
            __editorExtras__: {},
            _native: '',
            sample,
            speed: 1,
            wrapMode: args.loop === false ? 1 : 2,
            enableTrsBlending: false,
            _duration: duration,
            _hash: 0,
            _tracks: [{
                __type__: 'cc.animation.ObjectTrack',
                _binding: {
                    __type__: 'cc.animation.TrackBinding',
                    path: {
                        __type__: 'cc.animation.TrackPath',
                        _paths: [{ __type__: 'cc.animation.ComponentPath', component: 'cc.Sprite' }, 'spriteFrame'],
                    },
                },
                _channel: {
                    __type__: 'cc.animation.Channel',
                    _curve: {
                        __type__: 'cc.ObjectCurve',
                        _times: keyframeTimes,
                        _values: keyframeValues,
                    },
                },
            }],
            _exoticAnimation: null,
            _events: events,
            _embeddedPlayers: [],
            _additiveSettings: {
                __type__: 'cc.AnimationClipAdditiveSettings',
                enabled: false,
                refClip: null,
            },
            _auxiliaryCurveEntries: [],
        });
        const info = await SceneBridge_1.SceneBridge.assetDb('create-asset', args.url, content, { overwrite: !!args.overwrite });
        if (args.assignTo && info?.uuid)
            await AnimatorSkills_1.AnimatorSkills.animationAdd({ name: args.assignTo, clipUuids: [info.uuid], playOnLoad: args.playOnLoad !== false });
        return { success: true, url: args.url, uuid: info?.uuid, sample, duration, frameCount: frames.length, loop: args.loop !== false, assignedTo: args.assignTo };
    }
}
exports.AnimationClipSkills = AnimationClipSkills;
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'animation_clip_create',
        description: 'Create an empty cc.AnimationClip (.anim) asset with a given sample rate and duration.',
        category: CocosSkillAttribute_1.SkillCategory.AnimationClip,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['animation', 'clip', 'create', 'anim'],
        outputs: ['success', 'url', 'uuid'],
        tracksWorkflow: true,
        params: [
            { name: 'url', type: 'string', required: true, description: 'Target url, e.g. db://assets/anims/Idle.anim.' },
            { name: 'sample', type: 'number', default: 60 },
            { name: 'duration', type: 'number', default: 1 },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AnimationClipSkills, "animationClipCreate", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'animation_sprite_clip_create',
        description: 'Create a sprite AnimationClip with real SpriteFrame keyframes, timing, loop mode, events, and optional node binding.',
        category: CocosSkillAttribute_1.SkillCategory.AnimationClip,
        operation: CocosSkillAttribute_1.SkillOperation.Create,
        tags: ['animation', 'sprite', 'frames', 'keyframes', 'clip'],
        outputs: ['success', 'url', 'uuid', 'sample', 'duration', 'frameCount', 'loop', 'assignedTo'],
        tracksWorkflow: true,
        params: [
            { name: 'url', type: 'string', required: true },
            { name: 'name', type: 'string' },
            { name: 'sample', type: 'number', default: 12 },
            { name: 'loop', type: 'boolean', default: true },
            { name: 'frames', type: 'array', required: true, description: 'Ordered {spriteFrameUuid,durationFrames,event?,eventParams?} entries.' },
            { name: 'overwrite', type: 'boolean', default: false },
            { name: 'assignTo', type: 'string', description: 'Optional target node name.' },
            { name: 'playOnLoad', type: 'boolean', default: true },
        ],
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AnimationClipSkills, "animationSpriteClipCreate", null);
__decorate([
    (0, CocosSkillAttribute_1.CocosSkill)({
        name: 'animation_clip_list',
        description: 'List all animation clip (.anim) assets.',
        category: CocosSkillAttribute_1.SkillCategory.AnimationClip,
        operation: CocosSkillAttribute_1.SkillOperation.Query,
        tags: ['animation', 'clip', 'list'],
        outputs: ['clips'],
        readOnly: true,
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AnimationClipSkills, "animationClipList", null);

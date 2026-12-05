import { renderSong } from "./music.js";
import { isPresetName, sfx as preset } from "./presets.js";
import { renderSfx } from "./synth.js";
/**
 * The browser side: one audio context, a master volume, and a mute switch.
 * Where there is no Web Audio, every call does nothing, so game code needs no guard.
 */
export function createSound(options = {}) {
    const scope = globalThis;
    const Context = scope.AudioContext ?? scope.webkitAudioContext;
    let context = null;
    let master = null;
    let muted = false;
    const level = options.volume ?? 0.6;
    const buffers = new Map();
    const loops = new Set();
    const open = () => {
        if (!Context)
            return null;
        if (!context) {
            context = new Context();
            master = context.createGain();
            master.gain.value = muted ? 0 : level;
            master.connect(context.destination);
        }
        if (context.state === 'suspended')
            void context.resume();
        return context;
    };
    const toBuffer = (key, render) => {
        const ctx = context;
        let buffer = buffers.get(key);
        if (!buffer) {
            const samples = render(ctx.sampleRate);
            buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
            buffer.getChannelData(0).set(samples);
            buffers.set(key, buffer);
        }
        return buffer;
    };
    const start = (buffer, volume, detune, loop) => {
        const ctx = context;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = loop;
        source.playbackRate.value = 2 ** (detune / 12);
        const gain = ctx.createGain();
        gain.gain.value = volume;
        source.connect(gain).connect(master);
        source.start();
        return source;
    };
    if (typeof scope.addEventListener === 'function') {
        const unlock = () => {
            open();
            scope.removeEventListener?.('pointerdown', unlock);
            scope.removeEventListener?.('keydown', unlock);
        };
        scope.addEventListener('pointerdown', unlock);
        scope.addEventListener('keydown', unlock);
        // A hidden tab should not keep playing.
        scope.document?.addEventListener('visibilitychange', () => {
            const hidden = scope.document?.hidden === true;
            for (const loop of loops)
                hidden ? loop.pause() : loop.resume();
        });
    }
    return {
        unlock() {
            open();
        },
        play(sound, playOptions = {}) {
            if (muted || !open())
                return;
            const def = typeof sound === 'string' ? (isPresetName(sound) ? preset(sound) : null) : sound;
            if (!def)
                return;
            const buffer = toBuffer(JSON.stringify(def), (rate) => renderSfx(def, rate));
            start(buffer, playOptions.volume ?? 1, playOptions.detune ?? 0, false);
        },
        music(song, musicOptions = {}) {
            let source = null;
            let wanted = false;
            const begin = () => {
                if (source || !wanted || !open())
                    return;
                const buffer = toBuffer(JSON.stringify(song), (rate) => renderSong(song, rate));
                source = start(buffer, musicOptions.volume ?? 0.5, 0, true);
            };
            const end = () => {
                source?.stop();
                source = null;
            };
            loops.add({ resume: begin, pause: end });
            return {
                play() {
                    wanted = true;
                    begin();
                },
                stop() {
                    wanted = false;
                    end();
                },
                get playing() {
                    return source !== null;
                },
            };
        },
        get muted() {
            return muted;
        },
        set muted(value) {
            muted = value;
            if (master)
                master.gain.value = value ? 0 : level;
        },
    };
}

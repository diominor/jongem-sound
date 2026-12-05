import { renderSong, type Song } from './music.ts';
import { isPresetName, type PresetName, sfx as preset } from './presets.ts';
import { renderSfx, type Sfx } from './synth.ts';

export interface PlayOptions {
  /** Pitch shift in semitones for this one play. Small values keep repeats from sounding stamped. */
  detune?: number;
  /** 0 to 1, on top of the sound's own volume. */
  volume?: number;
}

export interface MusicHandle {
  /** Starts the loop, or does nothing if it is already playing. */
  play(): void;
  stop(): void;
  readonly playing: boolean;
}

export interface Sound {
  /**
   * Browsers keep audio silent until the player touches the page. The first pointer or key
   * press unlocks it by itself. Call this inside your own handler only if you need it sooner.
   */
  unlock(): void;
  /** Play a preset by name, or your own sound data. Safe to call before audio is unlocked. */
  play(sound: PresetName | Sfx, options?: PlayOptions): void;
  /** Prepare a loop. It renders on the first play. */
  music(song: Song, options?: { volume?: number }): MusicHandle;
  muted: boolean;
}

interface AudioWindow {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

/**
 * The browser side: one audio context, a master volume, and a mute switch.
 * Where there is no Web Audio, every call does nothing, so game code needs no guard.
 */
export function createSound(options: { volume?: number } = {}): Sound {
  const scope = globalThis as unknown as AudioWindow & Partial<Window>;
  const Context = scope.AudioContext ?? scope.webkitAudioContext;
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let muted = false;
  const level = options.volume ?? 0.6;
  const buffers = new Map<string, AudioBuffer>();
  const loops = new Set<{ resume(): void; pause(): void }>();

  const open = (): AudioContext | null => {
    if (!Context) return null;
    if (!context) {
      context = new Context();
      master = context.createGain();
      master.gain.value = muted ? 0 : level;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  };

  const toBuffer = (key: string, render: (sampleRate: number) => Float32Array): AudioBuffer => {
    const ctx = context as AudioContext;
    let buffer = buffers.get(key);
    if (!buffer) {
      const samples = render(ctx.sampleRate);
      buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
      buffer.getChannelData(0).set(samples);
      buffers.set(key, buffer);
    }
    return buffer;
  };

  const start = (buffer: AudioBuffer, volume: number, detune: number, loop: boolean) => {
    const ctx = context as AudioContext;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.playbackRate.value = 2 ** (detune / 12);
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(master as GainNode);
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
      for (const loop of loops) hidden ? loop.pause() : loop.resume();
    });
  }

  return {
    unlock() {
      open();
    },
    play(sound, playOptions = {}) {
      if (muted || !open()) return;
      const def = typeof sound === 'string' ? (isPresetName(sound) ? preset(sound) : null) : sound;
      if (!def) return;
      const buffer = toBuffer(JSON.stringify(def), (rate) => renderSfx(def, rate));
      start(buffer, playOptions.volume ?? 1, playOptions.detune ?? 0, false);
    },
    music(song, musicOptions = {}) {
      let source: AudioBufferSourceNode | null = null;
      let wanted = false;
      const begin = () => {
        if (source || !wanted || !open()) return;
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
      if (master) master.gain.value = value ? 0 : level;
    },
  };
}

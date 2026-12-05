/** Pure synthesis. Everything here renders to samples, so it runs the same in a browser and in Node. */
export type Wave = 'sine' | 'triangle' | 'square' | 'saw' | 'noise';
export interface PitchJump {
    /** Where in the sound the pitch steps, from 0 (start) to 1 (end). */
    at: number;
    /** How far it steps, in semitones. Jumps add up. */
    semitones: number;
}
/** One sound, as data. Times are seconds. Every field but `wave`, `freq`, and `release` is optional. */
export interface Sfx {
    wave: Wave;
    /** Pitch at the start, in Hz. For `noise` this is how often the noise value changes. */
    freq: number;
    /** Semitones the pitch glides over the whole sound. Negative falls. */
    slide?: number;
    /** Sudden pitch steps: one for a coin, several for a fanfare. */
    jump?: PitchJump | PitchJump[];
    attack?: number;
    /** Time at full level between attack and release. */
    hold?: number;
    release: number;
    /** 0 to 1. Default 0.5. */
    volume?: number;
    /** Square wave duty cycle, 0.05 to 0.95. Default 0.5. Lower is thinner. */
    duty?: number;
    vibrato?: {
        rate: number; /** semitones */
        depth: number;
    };
    /** One-pole low-pass cutoff in Hz. Takes the edge off saw and noise. */
    lowpass?: number;
    /** 0 to 1. White noise mixed into the tone. */
    noise?: number;
}
export declare const DEFAULT_SAMPLE_RATE = 44100;
/** Mulberry32. The only random source in this library. Seeded, so the same seed is the same sound. */
export declare function mulberry32(seed: number): () => number;
export declare function sfxDuration(def: Sfx): number;
/** Render one sound to mono samples in -1..1. `seed` only matters when the sound has noise in it. */
export declare function renderSfx(def: Sfx, sampleRate?: number, seed?: number): Float32Array;
export declare function clamp(value: number, min: number, max: number): number;

import { type Song } from './music.ts';
import { type PresetName } from './presets.ts';
import { type Sfx } from './synth.ts';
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
    music(song: Song, options?: {
        volume?: number;
    }): MusicHandle;
    muted: boolean;
}
/**
 * The browser side: one audio context, a master volume, and a mute switch.
 * Where there is no Web Audio, every call does nothing, so game code needs no guard.
 */
export declare function createSound(options?: {
    volume?: number;
}): Sound;

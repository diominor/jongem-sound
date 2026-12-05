import { type Sfx } from './synth.ts';
/** An instrument: a sound without a pitch. `sustain` keeps the note at full level for its length. */
export type Voice = Omit<Sfx, 'freq' | 'hold'> & {
    sustain?: boolean;
};
declare const VOICES: {
    readonly lead: {
        readonly wave: "square";
        readonly duty: 0.25;
        readonly release: 0.1;
        readonly volume: 0.3;
        readonly sustain: true;
        readonly vibrato: {
            readonly rate: 6;
            readonly depth: 0.12;
        };
    };
    readonly pluck: {
        readonly wave: "saw";
        readonly lowpass: 2400;
        readonly release: 0.2;
        readonly volume: 0.26;
    };
    readonly pad: {
        readonly wave: "triangle";
        readonly attack: 0.04;
        readonly release: 0.3;
        readonly volume: 0.3;
        readonly sustain: true;
    };
    readonly bass: {
        readonly wave: "triangle";
        readonly release: 0.09;
        readonly volume: 0.55;
        readonly sustain: true;
    };
};
export type VoiceName = keyof typeof VOICES;
export declare const VOICE_NAMES: VoiceName[];
export interface Track {
    /** A built-in instrument, `drums`, or your own voice. */
    voice: VoiceName | 'drums' | Voice;
    /**
     * One token per step, separated by spaces. `|` is ignored, so use it to mark bars.
     * Pitched tracks: a note such as `C4`, `F#3`, or `Bb2`, `-` to hold the note, `.` to rest.
     * Drum tracks: `k`, `s`, `h`, `o`, and `.` to rest.
     */
    pattern: string;
    /** Multiplies the voice's own volume. Default 1. */
    volume?: number;
}
export interface Song {
    /** Beats per minute. */
    bpm: number;
    /** Steps in one beat. Default 4, so a step is a sixteenth note and a 4/4 bar is 16 tokens. */
    stepsPerBeat?: number;
    /** The song is as long as its longest track. Shorter tracks repeat. */
    tracks: Track[];
}
/** `A4` is 69. Returns null when the text is not a note. */
export declare function noteToMidi(note: string): number | null;
export declare function midiToNote(midi: number): string;
export declare function midiToFreq(midi: number): number;
/** What is wrong with a song, as readable lines. Empty means it will render. */
export declare function songProblems(song: Song): string[];
/** Steps in the loop: the longest pattern. */
export declare function songSteps(song: Song): number;
/** Length of the loop in seconds, as rendered. */
export declare function songDuration(song: Song, sampleRate?: number): number;
/**
 * Render the whole loop to mono samples. A note that rings past the end wraps to the start,
 * so the buffer repeats without a gap or a click.
 */
export declare function renderSong(song: Song, sampleRate?: number): Float32Array;
export {};

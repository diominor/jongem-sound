import { type Song } from './music.ts';
declare const MOODS: {
    readonly bright: {
        readonly bpm: 132;
        readonly root: 72;
        readonly scale: number[];
        readonly progressions: [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 4, 3]];
        readonly space: 0.25;
        readonly bass: "R . . R . . F . R . . R . O . .";
        readonly arp: "0 . 1 . 2 . 1 . 0 . 1 . 2 . 3 .";
        readonly drums: "k . h . s . h . k . h k s . h .";
        readonly fill: "k . h . s . h . k . s . s s s s";
    };
    readonly heroic: {
        readonly bpm: 118;
        readonly root: 74;
        readonly scale: number[];
        readonly progressions: [[0, 5, 3, 4], [0, 3, 4, 0], [5, 3, 0, 4]];
        readonly space: 0.3;
        readonly bass: "R . R R . R . . R . R R . F . .";
        readonly arp: "0 - 2 - 1 - 2 - 0 - 2 - 3 - 2 -";
        readonly drums: "k . . h s . . h k k . h s . h .";
        readonly fill: "k . . h s . . h k k . s s . s s";
    };
    readonly tense: {
        readonly bpm: 150;
        readonly root: 69;
        readonly scale: number[];
        readonly progressions: [[0, 5, 6, 4], [0, 0, 5, 6], [0, 3, 5, 4]];
        readonly space: 0.2;
        readonly bass: "R . R . R . R . R . R . R . O .";
        readonly arp: "0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 3";
        readonly drums: "k . h h s . h k k . h h s . h h";
        readonly fill: "k . h h s . h k s . s . s s s s";
    };
    readonly calm: {
        readonly bpm: 84;
        readonly root: 67;
        readonly scale: number[];
        readonly progressions: [[0, 2, 3, 4], [0, 5, 3, 4], [3, 0, 4, 0]];
        readonly space: 0.5;
        readonly bass: "R - - - - - - - F - - - - - - -";
        readonly arp: "0 . . . 1 . . . 2 . . . 1 . . .";
        readonly drums: "k . . . . . h . . . k . . . h .";
        readonly fill: "k . . . . . h . . . k . h . h .";
    };
    readonly spooky: {
        readonly bpm: 96;
        readonly root: 64;
        readonly scale: number[];
        readonly progressions: [[0, 1, 0, 6], [0, 0, 1, 0], [0, 5, 1, 0]];
        readonly space: 0.45;
        readonly bass: "R - - - . . . . . . R - - - . .";
        readonly arp: "0 . . 2 . . 1 . . 2 . . 0 . . .";
        readonly drums: "k . . . . . . . . . s . . . . .";
        readonly fill: "k . . . . . . . . . s . . s . s";
    };
};
export type MoodName = keyof typeof MOODS;
export declare const MOOD_NAMES: MoodName[];
export declare function isMoodName(value: string): value is MoodName;
export interface ComposeOptions {
    mood?: MoodName;
    /** Same mood and seed give the same song. Change the seed for another tune. */
    seed?: number;
    /** Whole bars in the loop, 1 to 32. Default 8. */
    bars?: number;
    /** Overrides the mood's tempo. */
    bpm?: number;
}
/**
 * Write a short loop: melody, arpeggio, bass, and drums. The result is plain `Song` data with
 * readable patterns, so a note that sounds wrong can be changed by hand.
 */
export declare function composeSong(options?: ComposeOptions): Song;
export {};

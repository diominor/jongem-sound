import { type Sfx } from './synth.ts';
/** Starting points for the sounds most small games need. Edit the numbers, they are just data. */
declare const PRESETS: {
    readonly coin: {
        readonly wave: "square";
        readonly freq: 988;
        readonly jump: {
            readonly at: 0.28;
            readonly semitones: 5;
        };
        readonly hold: 0.05;
        readonly release: 0.3;
        readonly volume: 0.35;
    };
    readonly jump: {
        readonly wave: "square";
        readonly duty: 0.3;
        readonly freq: 300;
        readonly slide: 12;
        readonly release: 0.22;
        readonly volume: 0.35;
    };
    readonly bounce: {
        readonly wave: "sine";
        readonly freq: 320;
        readonly slide: -10;
        readonly release: 0.14;
        readonly volume: 0.5;
    };
    readonly hit: {
        readonly wave: "noise";
        readonly freq: 3200;
        readonly slide: -24;
        readonly release: 0.12;
        readonly volume: 0.5;
    };
    readonly explosion: {
        readonly wave: "noise";
        readonly freq: 1400;
        readonly slide: -36;
        readonly release: 0.7;
        readonly lowpass: 2600;
        readonly volume: 0.6;
    };
    readonly laser: {
        readonly wave: "saw";
        readonly freq: 1200;
        readonly slide: -30;
        readonly release: 0.2;
        readonly lowpass: 6000;
        readonly volume: 0.3;
    };
    readonly powerup: {
        readonly wave: "square";
        readonly duty: 0.4;
        readonly freq: 440;
        readonly slide: 14;
        readonly vibrato: {
            readonly rate: 18;
            readonly depth: 1.5;
        };
        readonly hold: 0.22;
        readonly release: 0.25;
        readonly volume: 0.3;
    };
    readonly click: {
        readonly wave: "sine";
        readonly freq: 660;
        readonly release: 0.06;
        readonly volume: 0.4;
    };
    readonly tick: {
        readonly wave: "noise";
        readonly freq: 9000;
        readonly release: 0.03;
        readonly volume: 0.25;
    };
    readonly win: {
        readonly wave: "square";
        readonly duty: 0.4;
        readonly freq: 523;
        readonly jump: [{
            readonly at: 0.2;
            readonly semitones: 4;
        }, {
            readonly at: 0.4;
            readonly semitones: 3;
        }, {
            readonly at: 0.6;
            readonly semitones: 5;
        }];
        readonly hold: 0.36;
        readonly release: 0.4;
        readonly volume: 0.32;
    };
    readonly lose: {
        readonly wave: "triangle";
        readonly freq: 392;
        readonly slide: -14;
        readonly vibrato: {
            readonly rate: 7;
            readonly depth: 0.6;
        };
        readonly hold: 0.2;
        readonly release: 0.45;
        readonly volume: 0.5;
    };
};
export type PresetName = keyof typeof PRESETS;
export declare const PRESET_NAMES: PresetName[];
export declare function isPresetName(value: string): value is PresetName;
/**
 * A preset as editable data. Seed 0 is the plain preset. Any other seed is a variation of it:
 * the pitch moves up to three semitones and the length and glide change a little.
 */
export declare function sfx(name: PresetName, seed?: number): Sfx;
export {};

import { mulberry32, type Sfx } from './synth.ts';

/** Starting points for the sounds most small games need. Edit the numbers, they are just data. */
const PRESETS = {
  coin: { wave: 'square', freq: 988, jump: { at: 0.28, semitones: 5 }, hold: 0.05, release: 0.3, volume: 0.35 },
  jump: { wave: 'square', duty: 0.3, freq: 300, slide: 12, release: 0.22, volume: 0.35 },
  bounce: { wave: 'sine', freq: 320, slide: -10, release: 0.14, volume: 0.5 },
  hit: { wave: 'noise', freq: 3200, slide: -24, release: 0.12, volume: 0.5 },
  explosion: { wave: 'noise', freq: 1400, slide: -36, release: 0.7, lowpass: 2600, volume: 0.6 },
  laser: { wave: 'saw', freq: 1200, slide: -30, release: 0.2, lowpass: 6000, volume: 0.3 },
  powerup: {
    wave: 'square',
    duty: 0.4,
    freq: 440,
    slide: 14,
    vibrato: { rate: 18, depth: 1.5 },
    hold: 0.22,
    release: 0.25,
    volume: 0.3,
  },
  click: { wave: 'sine', freq: 660, release: 0.06, volume: 0.4 },
  tick: { wave: 'noise', freq: 9000, release: 0.03, volume: 0.25 },
  win: {
    wave: 'square',
    duty: 0.4,
    freq: 523,
    jump: [
      { at: 0.2, semitones: 4 },
      { at: 0.4, semitones: 3 },
      { at: 0.6, semitones: 5 },
    ],
    hold: 0.36,
    release: 0.4,
    volume: 0.32,
  },
  lose: {
    wave: 'triangle',
    freq: 392,
    slide: -14,
    vibrato: { rate: 7, depth: 0.6 },
    hold: 0.2,
    release: 0.45,
    volume: 0.5,
  },
} as const satisfies Record<string, Sfx>;

export type PresetName = keyof typeof PRESETS;

export const PRESET_NAMES = Object.keys(PRESETS) as PresetName[];

export function isPresetName(value: string): value is PresetName {
  return Object.hasOwn(PRESETS, value);
}

/**
 * A preset as editable data. Seed 0 is the plain preset. Any other seed is a variation of it:
 * the pitch moves up to three semitones and the length and glide change a little.
 */
export function sfx(name: PresetName, seed = 0): Sfx {
  const base = structuredClone(PRESETS[name]) as Sfx;
  if (seed === 0) return base;
  const random = mulberry32(seed);
  const around = (spread: number) => 1 + (random() * 2 - 1) * spread;
  base.freq = round(base.freq * 2 ** ((random() * 6 - 3) / 12), 1);
  base.release = round(base.release * around(0.25), 3);
  if (base.hold !== undefined) base.hold = round(base.hold * around(0.25), 3);
  if (base.slide !== undefined) base.slide = round(base.slide * around(0.2), 1);
  if (base.wave === 'square') base.duty = round(0.2 + random() * 0.35, 2);
  return base;
}

function round(value: number, digits: number): number {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale;
}

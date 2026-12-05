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
  vibrato?: { /** Hz */ rate: number; /** semitones */ depth: number };
  /** One-pole low-pass cutoff in Hz. Takes the edge off saw and noise. */
  lowpass?: number;
  /** 0 to 1. White noise mixed into the tone. */
  noise?: number;
}

export const DEFAULT_SAMPLE_RATE = 44100;

/** Mulberry32. The only random source in this library. Seeded, so the same seed is the same sound. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sfxDuration(def: Sfx): number {
  return Math.max(0, def.attack ?? 0.002) + Math.max(0, def.hold ?? 0) + Math.max(0.005, def.release);
}

/** Render one sound to mono samples in -1..1. `seed` only matters when the sound has noise in it. */
export function renderSfx(def: Sfx, sampleRate = DEFAULT_SAMPLE_RATE, seed = 1): Float32Array {
  const attack = Math.max(0, def.attack ?? 0.002);
  const hold = Math.max(0, def.hold ?? 0);
  const release = Math.max(0.005, def.release);
  const length = Math.max(1, Math.round((attack + hold + release) * sampleRate));
  const out = new Float32Array(length);
  const random = mulberry32(seed);
  const volume = clamp(def.volume ?? 0.5, 0, 1);
  const duty = clamp(def.duty ?? 0.5, 0.05, 0.95);
  const noiseMix = clamp(def.noise ?? 0, 0, 1);
  const jumps = def.jump === undefined ? [] : Array.isArray(def.jump) ? def.jump : [def.jump];
  const smoothing =
    def.lowpass === undefined ? 1 : 1 - Math.exp((-2 * Math.PI * def.lowpass) / sampleRate);
  const nyquist = sampleRate / 2;

  let phase = 0;
  let held = random() * 2 - 1;
  let low = 0;
  for (let i = 0; i < length; i += 1) {
    const t = i / sampleRate;
    const u = i / length;
    let semitones = (def.slide ?? 0) * u;
    for (const jump of jumps) if (u >= jump.at) semitones += jump.semitones;
    if (def.vibrato) semitones += Math.sin(2 * Math.PI * def.vibrato.rate * t) * def.vibrato.depth;
    const freq = Math.min(nyquist, Math.max(1, def.freq * 2 ** (semitones / 12)));

    phase += freq / sampleRate;
    if (phase >= 1) {
      phase -= Math.floor(phase);
      held = random() * 2 - 1;
    }

    let sample: number;
    if (def.wave === 'sine') sample = Math.sin(2 * Math.PI * phase);
    else if (def.wave === 'triangle') sample = 1 - 4 * Math.abs(phase - 0.5);
    else if (def.wave === 'square') sample = phase < duty ? 1 : -1;
    else if (def.wave === 'saw') sample = 2 * phase - 1;
    else sample = held;
    if (noiseMix > 0) sample = sample * (1 - noiseMix) + (random() * 2 - 1) * noiseMix;

    low += smoothing * (sample - low);

    let level: number;
    if (t < attack) level = t / attack;
    else if (t < attack + hold) level = 1;
    else level = (1 - (t - attack - hold) / release) ** 2;
    out[i] = low * level * volume;
  }
  return out;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

import { DEFAULT_SAMPLE_RATE, renderSfx, type Sfx } from './synth.ts';

/** An instrument: a sound without a pitch. `sustain` keeps the note at full level for its length. */
export type Voice = Omit<Sfx, 'freq' | 'hold'> & { sustain?: boolean };

const VOICES = {
  lead: { wave: 'square', duty: 0.25, release: 0.1, volume: 0.3, sustain: true, vibrato: { rate: 6, depth: 0.12 } },
  pluck: { wave: 'saw', lowpass: 2400, release: 0.2, volume: 0.26 },
  pad: { wave: 'triangle', attack: 0.04, release: 0.3, volume: 0.3, sustain: true },
  bass: { wave: 'triangle', release: 0.09, volume: 0.55, sustain: true },
} as const satisfies Record<string, Voice>;

/** Drum hits for a `drums` track: k kick, s snare, h closed hat, o open hat. */
const DRUMS: Record<string, Sfx> = {
  k: { wave: 'sine', freq: 160, slide: -32, release: 0.15, volume: 0.8 },
  s: { wave: 'noise', freq: 5200, slide: -10, release: 0.13, volume: 0.36 },
  h: { wave: 'noise', freq: 12000, release: 0.035, volume: 0.16 },
  o: { wave: 'noise', freq: 12000, release: 0.17, volume: 0.14 },
};

export type VoiceName = keyof typeof VOICES;

export const VOICE_NAMES = Object.keys(VOICES) as VoiceName[];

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

interface NoteEvent {
  step: number;
  length: number;
  token: string;
}

const NOTE = /^([A-G])([#b]?)(-?\d)$/;
const SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** `A4` is 69. Returns null when the text is not a note. */
export function noteToMidi(note: string): number | null {
  const match = NOTE.exec(note);
  if (!match) return null;
  const [, letter, accidental, octave] = match as unknown as [string, string, string, string];
  const shift = accidental === '#' ? 1 : accidental === 'b' ? -1 : 0;
  return 12 * (Number(octave) + 1) + (SEMITONE[letter] ?? 0) + shift;
}

export function midiToNote(midi: number): string {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  return `${names[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

export function midiToFreq(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

function tokens(pattern: string): string[] {
  return pattern.split(/\s+/).filter((token) => token !== '' && token !== '|');
}

/** What is wrong with a song, as readable lines. Empty means it will render. */
export function songProblems(song: Song): string[] {
  const problems: string[] = [];
  if (!(song.bpm >= 30 && song.bpm <= 300)) problems.push('bpm must be from 30 to 300');
  const perBeat = song.stepsPerBeat ?? 4;
  if (!Number.isInteger(perBeat) || perBeat < 1 || perBeat > 12) {
    problems.push('stepsPerBeat must be a whole number from 1 to 12');
  }
  if (!Array.isArray(song.tracks) || song.tracks.length === 0) {
    problems.push('a song needs at least one track');
    return problems;
  }
  song.tracks.forEach((track, index) => {
    const name = `track ${index + 1}`;
    const drums = track.voice === 'drums';
    if (typeof track.voice === 'string' && !drums && !Object.hasOwn(VOICES, track.voice)) {
      problems.push(`${name}: unknown voice "${track.voice}"`);
    }
    const list = tokens(track.pattern ?? '');
    if (list.length === 0) problems.push(`${name}: empty pattern`);
    list.forEach((token, step) => {
      if (token === '.') return;
      const ok = drums ? Object.hasOwn(DRUMS, token) : token === '-' || noteToMidi(token) !== null;
      if (!ok) problems.push(`${name}, step ${step + 1}: "${token}" is not a valid token`);
    });
  });
  return problems;
}

function events(track: Track, totalSteps: number): NoteEvent[] {
  const list = tokens(track.pattern);
  const found: NoteEvent[] = [];
  let open: NoteEvent | null = null;
  for (let step = 0; step < totalSteps; step += 1) {
    const token = list[step % list.length] ?? '.';
    if (token === '-' && open) {
      open.length += 1;
    } else if (token === '.' || token === '-') {
      open = null;
    } else {
      open = { step, length: 1, token };
      found.push(open);
    }
  }
  return found;
}

/** Steps in the loop: the longest pattern. */
export function songSteps(song: Song): number {
  return Math.max(1, ...song.tracks.map((track) => tokens(track.pattern).length));
}

/** Length of the loop in seconds, as rendered. */
export function songDuration(song: Song, sampleRate = DEFAULT_SAMPLE_RATE): number {
  return (songSteps(song) * stepSamples(song, sampleRate)) / sampleRate;
}

function stepSamples(song: Song, sampleRate: number): number {
  return Math.max(1, Math.round((sampleRate * 60) / song.bpm / (song.stepsPerBeat ?? 4)));
}

/**
 * Render the whole loop to mono samples. A note that rings past the end wraps to the start,
 * so the buffer repeats without a gap or a click.
 */
export function renderSong(song: Song, sampleRate = DEFAULT_SAMPLE_RATE): Float32Array {
  const problems = songProblems(song);
  if (problems.length > 0) throw new Error(`bad song:\n${problems.join('\n')}`);
  const perStep = stepSamples(song, sampleRate);
  const totalSteps = songSteps(song);
  const out = new Float32Array(totalSteps * perStep);
  const stepSeconds = perStep / sampleRate;

  for (const track of song.tracks) {
    const gain = track.volume ?? 1;
    const cache = new Map<string, Float32Array>();
    for (const event of events(track, totalSteps)) {
      const key = `${event.token}:${event.length}`;
      let samples = cache.get(key);
      if (!samples) {
        samples = renderSfx(noteSound(track, event, stepSeconds), sampleRate, 1 + cache.size);
        cache.set(key, samples);
      }
      const start = event.step * perStep;
      for (let i = 0; i < samples.length; i += 1) {
        const at = (start + i) % out.length;
        out[at] = (out[at] ?? 0) + (samples[i] ?? 0) * gain;
      }
    }
  }

  let peak = 0;
  for (const sample of out) peak = Math.max(peak, Math.abs(sample));
  if (peak > 0.85) {
    const scale = 0.85 / peak;
    for (let i = 0; i < out.length; i += 1) out[i] = (out[i] ?? 0) * scale;
  }
  return out;
}

function noteSound(track: Track, event: NoteEvent, stepSeconds: number): Sfx {
  if (track.voice === 'drums') return DRUMS[event.token] as Sfx;
  const voice: Voice = typeof track.voice === 'string' ? VOICES[track.voice] : track.voice;
  const { sustain, ...sound } = voice;
  const length = event.length * stepSeconds;
  return {
    ...sound,
    freq: midiToFreq(noteToMidi(event.token) ?? 69),
    // A sustained note leaves a small gap so repeated notes stay separate.
    hold: sustain ? Math.max(0, length * 0.9 - (voice.attack ?? 0)) : 0,
  };
}

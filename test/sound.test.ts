import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  composeSong,
  encodeWav,
  MOOD_NAMES,
  noteToMidi,
  PRESET_NAMES,
  renderSfx,
  renderSong,
  sfx,
  sfxDuration,
  songProblems,
  songSteps,
  soundStats,
} from '../src/index.ts';

const RATE = 44100;

function clean(samples: Float32Array): boolean {
  return samples.every((sample) => Number.isFinite(sample) && Math.abs(sample) <= 1);
}

test('every preset renders an audible, unclipped sound of its stated length', () => {
  for (const name of PRESET_NAMES) {
    const sound = sfx(name);
    const samples = renderSfx(sound, RATE);
    const stats = soundStats(samples, RATE);
    assert.ok(clean(samples), `${name} has a bad sample`);
    assert.ok(stats.rms > 0.01, `${name} is nearly silent`);
    assert.ok(Math.abs(stats.seconds - sfxDuration(sound)) < 0.001, `${name} length`);
    assert.ok(Math.abs(samples[samples.length - 1] ?? 1) < 0.001, `${name} ends with a click`);
  }
});

test('the same data and seed render the same samples', () => {
  const sound = sfx('explosion');
  assert.deepEqual(renderSfx(sound, RATE, 7), renderSfx(sound, RATE, 7));
  assert.notDeepEqual(renderSfx(sound, RATE, 7), renderSfx(sound, RATE, 8));
});

test('seed 0 is the plain preset and other seeds vary it repeatably', () => {
  assert.deepEqual(sfx('coin'), sfx('coin', 0));
  assert.deepEqual(sfx('coin', 5), sfx('coin', 5));
  assert.notDeepEqual(sfx('coin', 5), sfx('coin'));
  sfx('coin', 5).freq = 1;
  assert.notEqual(sfx('coin', 5).freq, 1, 'a preset is a fresh copy each time');
});

test('note names map to MIDI numbers', () => {
  assert.equal(noteToMidi('A4'), 69);
  assert.equal(noteToMidi('C4'), 60);
  assert.equal(noteToMidi('F#3'), 54);
  assert.equal(noteToMidi('Bb2'), 46);
  assert.equal(noteToMidi('H4'), null);
});

test('every mood composes a valid song of the asked length', () => {
  for (const mood of MOOD_NAMES) {
    for (const seed of [1, 2, 3]) {
      const song = composeSong({ mood, seed, bars: 4 });
      assert.deepEqual(songProblems(song), [], `${mood} seed ${seed}`);
      assert.equal(songSteps(song), 64);
      for (const track of song.tracks) {
        assert.equal(track.pattern.split(' ').filter((token) => token !== '|').length, 64);
      }
      const samples = renderSong(song, RATE);
      assert.ok(clean(samples));
      assert.ok(soundStats(samples, RATE).rms > 0.03, `${mood} seed ${seed} is too quiet`);
    }
  }
});

test('a song is repeatable per seed and differs between seeds', () => {
  assert.deepEqual(composeSong({ mood: 'tense', seed: 4 }), composeSong({ mood: 'tense', seed: 4 }));
  assert.notDeepEqual(
    composeSong({ mood: 'tense', seed: 4 }).tracks[0],
    composeSong({ mood: 'tense', seed: 5 }).tracks[0],
  );
});

test('the loop is a whole number of steps, and a held note is one long note', () => {
  const song = { bpm: 120, tracks: [{ voice: 'lead' as const, pattern: 'C4 - - - . . . .' }] };
  const samples = renderSong(song, RATE);
  assert.equal(samples.length, 8 * Math.round((RATE * 60) / 120 / 4));
  const quarter = samples.length / 4;
  const level = (from: number) => soundStats(samples.subarray(from, from + quarter), RATE).rms;
  assert.ok(level(quarter) > 0.1, 'the held note is still sounding in the second beat');
  assert.ok(level(3 * quarter) < 0.001, 'the rest is silent');
});

test('a tail that passes the end wraps to the start', () => {
  const song = { bpm: 240, tracks: [{ voice: 'drums' as const, pattern: '. . . o' }] };
  const samples = renderSong(song, RATE);
  assert.ok(Math.abs(samples[10] ?? 0) > 0, 'the hat is still ringing at the top of the loop');
});

test('problems name the track and the step', () => {
  const problems = songProblems({
    bpm: 120,
    tracks: [
      { voice: 'lead', pattern: 'C4 X9 .' },
      { voice: 'drums', pattern: 'k C4' },
    ],
  });
  assert.deepEqual(problems, [
    'track 1, step 2: "X9" is not a valid token',
    'track 2, step 2: "C4" is not a valid token',
  ]);
  assert.throws(() => renderSong({ bpm: 120, tracks: [{ voice: 'lead', pattern: 'nope' }] }), /bad song/);
});

test('a WAV has the right header and size', () => {
  const wav = encodeWav(new Float32Array([0, 1, -1]), RATE);
  assert.equal(wav.length, 44 + 6);
  assert.equal(new TextDecoder().decode(wav.subarray(0, 4)), 'RIFF');
  const view = new DataView(wav.buffer);
  assert.equal(view.getUint32(24, true), RATE);
  assert.equal(view.getInt16(46, true), 32767);
  assert.equal(view.getInt16(48, true), -32767);
});

#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { composeSong, isMoodName, MOOD_NAMES } from "./compose.js";
import { renderSong } from "./music.js";
import { isPresetName, PRESET_NAMES, sfx } from "./presets.js";
import { DEFAULT_SAMPLE_RATE, renderSfx } from "./synth.js";
import { encodeWav, soundStats } from "./wav.js";
const usage = `jongem-sound: game sound effects and chiptune loops as data

  jongem-sound list
  jongem-sound sfx <preset> [--seed n] [--json] [--out file.wav]
  jongem-sound music [--mood name] [--seed n] [--bars n] [--bpm n] [--json] [--out file.wav]
  jongem-sound render <file.json> [--out file.wav]

  --json prints the sound as data to paste into code.
  --out writes a WAV to listen to.
  Without either, it prints the length and level of the sound.
  render takes a JSON file holding one sound or one song.`;
const args = process.argv.slice(2);
const command = args[0];
const flag = (name) => {
    const index = args.indexOf(name);
    return index === -1 ? undefined : args[index + 1];
};
const number = (name) => {
    const value = flag(name);
    if (value === undefined)
        return undefined;
    const parsed = Number(value);
    if (!Number.isFinite(parsed))
        fail(`${name} needs a number`);
    return parsed;
};
function fail(message) {
    console.error(message);
    process.exit(1);
}
function finish(data, samples) {
    const out = flag('--out');
    if (args.includes('--json'))
        console.log(JSON.stringify(data, null, 2));
    if (out)
        writeFileSync(out, encodeWav(samples, DEFAULT_SAMPLE_RATE));
    if (!args.includes('--json')) {
        const stats = soundStats(samples, DEFAULT_SAMPLE_RATE);
        console.log(`${stats.seconds} s, peak ${stats.peak}, rms ${stats.rms}${out ? `, wrote ${out}` : ''}`);
    }
}
if (command === 'list') {
    console.log(`presets: ${PRESET_NAMES.join(', ')}`);
    console.log(`moods:   ${MOOD_NAMES.join(', ')}`);
}
else if (command === 'sfx') {
    const name = args[1] ?? '';
    if (!isPresetName(name))
        fail(`unknown preset "${name}". Try: ${PRESET_NAMES.join(', ')}`);
    const sound = sfx(name, number('--seed') ?? 0);
    finish(sound, renderSfx(sound));
}
else if (command === 'music') {
    const mood = flag('--mood') ?? 'bright';
    if (!isMoodName(mood))
        fail(`unknown mood "${mood}". Try: ${MOOD_NAMES.join(', ')}`);
    const song = composeSong({ mood, seed: number('--seed'), bars: number('--bars'), bpm: number('--bpm') });
    finish(song, renderSong(song));
}
else if (command === 'render') {
    const file = args[1];
    if (!file || file.startsWith('--'))
        fail(usage);
    let data;
    try {
        data = JSON.parse(readFileSync(file, 'utf8'));
    }
    catch (error) {
        fail(`cannot read ${file}: ${error instanceof Error ? error.message : error}`);
    }
    try {
        finish(data, 'tracks' in data ? renderSong(data) : renderSfx(data));
    }
    catch (error) {
        fail(error instanceof Error ? error.message : String(error));
    }
}
else {
    console.log(usage);
    process.exit(command === undefined || command === '--help' || command === 'help' ? 0 : 1);
}

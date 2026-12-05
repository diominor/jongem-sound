import {
  composeSong,
  createSound,
  DEFAULT_SAMPLE_RATE,
  encodeWav,
  MOOD_NAMES,
  type MoodName,
  type MusicHandle,
  PRESET_NAMES,
  type PresetName,
  renderSfx,
  renderSong,
  type Sfx,
  type Song,
  sfx,
  soundStats,
} from '../src/index.ts';

const sound = createSound();
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const sfxSeed = $<HTMLInputElement>('sfx-seed');
const songSeed = $<HTMLInputElement>('song-seed');
const bars = $<HTMLInputElement>('bars');
const mood = $<HTMLSelectElement>('mood');
const canvas = $<HTMLCanvasElement>('wave');

let lastPreset: PresetName | null = null;
let loop: MusicHandle | null = null;

function show(title: string, data: Sfx | Song, samples: Float32Array): void {
  $('data-title').textContent = title;
  $('data').textContent = JSON.stringify(data, null, 2);
  const stats = soundStats(samples, DEFAULT_SAMPLE_RATE);
  $('stats').textContent = `${stats.seconds} s, peak ${stats.peak}, average level ${stats.rms}`;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#e8a317';
  const middle = canvas.height / 2;
  const perColumn = Math.max(1, Math.floor(samples.length / canvas.width));
  for (let x = 0; x < canvas.width; x += 1) {
    let peak = 0;
    for (let i = x * perColumn; i < (x + 1) * perColumn; i += 1) {
      peak = Math.max(peak, Math.abs(samples[i] ?? 0));
    }
    ctx.fillRect(x, middle - peak * middle, 1, Math.max(1, peak * canvas.height));
  }
}

function playPreset(name: PresetName): void {
  lastPreset = name;
  const def = sfx(name, Number(sfxSeed.value) || 0);
  sound.play(def);
  show(`Data: ${name}`, def, renderSfx(def));
}

function currentSong(): Song {
  return composeSong({
    mood: mood.value as MoodName,
    seed: Number(songSeed.value) || 1,
    bars: Number(bars.value) || 8,
  });
}

function stopSong(): void {
  loop?.stop();
  loop = null;
}

for (const name of PRESET_NAMES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.addEventListener('click', () => playPreset(name));
  $('presets').append(button);
}
sfxSeed.addEventListener('change', () => {
  if (lastPreset) playPreset(lastPreset);
});

for (const name of MOOD_NAMES) mood.append(new Option(name, name));

$('song-play').addEventListener('click', () => {
  stopSong();
  const song = currentSong();
  loop = sound.music(song);
  loop.play();
  show(`Data: ${mood.value} loop`, song, renderSong(song));
});
$('song-stop').addEventListener('click', stopSong);
$('song-wav').addEventListener('click', () => {
  const wav = encodeWav(renderSong(currentSong()), DEFAULT_SAMPLE_RATE);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([wav.buffer as ArrayBuffer], { type: 'audio/wav' }));
  link.download = `${mood.value}-${songSeed.value}.wav`;
  link.click();
  URL.revokeObjectURL(link.href);
});
$('copy').addEventListener('click', () => {
  void navigator.clipboard.writeText($('data').textContent ?? '');
});

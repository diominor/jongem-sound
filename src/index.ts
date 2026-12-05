export type { ComposeOptions, MoodName } from './compose.ts';
export { composeSong, isMoodName, MOOD_NAMES } from './compose.ts';
export type { Song, Track, Voice, VoiceName } from './music.ts';
export {
  midiToFreq,
  midiToNote,
  noteToMidi,
  renderSong,
  songDuration,
  songProblems,
  songSteps,
  VOICE_NAMES,
} from './music.ts';
export type { MusicHandle, PlayOptions, Sound } from './player.ts';
export { createSound } from './player.ts';
export type { PresetName } from './presets.ts';
export { isPresetName, PRESET_NAMES, sfx } from './presets.ts';
export type { PitchJump, Sfx, Wave } from './synth.ts';
export { DEFAULT_SAMPLE_RATE, mulberry32, renderSfx, sfxDuration } from './synth.ts';
export type { SoundStats } from './wav.ts';
export { encodeWav, soundStats } from './wav.ts';

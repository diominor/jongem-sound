---
name: jongem-sound
description: Add sound effects and a looping chiptune track to a web game from a plain description, using the jongem-sound library (sounds are data synthesized with Web Audio, with no audio files). Use when the user asks for game sounds, SFX, a jingle, background music, or BGM, says a game feels silent or flat, says /jongem-sound, or when a JonGem game's spec lists a sound in its juice section.
argument-hint: "<what should make sound, and the mood of the music>"
---

# Game sound

Sounds here are data: a few numbers for an effect, a few lines of notes for a loop. The library turns the data into audio in the browser. There is no audio file to license, host, or load.

You cannot hear. Say so when you hand the work over, and give the person the way to listen (step 6). Do not describe how a sound "sounds" as if you had heard it.

The data formats and the meaning of each number are in [reference/data.md](reference/data.md). Read it before changing a sound by hand.

## 1. List what needs a sound

From the game's spec or code, write the events that should be heard, and nothing else. A small game needs few: the accepted input, the scoring moment, the end of the play, and maybe one loop. A sound on every frame or every tick is noise.

## 2. Install

```bash
npm install github:diominor/jongem-sound
```

Any package manager works. The package ships built JavaScript and types, and has no dependencies. If the project cannot add a dependency, copy the files in the library's `src/` folder (all but `cli.ts`) into the game, for example `src/sound/`, and import from there.

## 3. Pick the sounds

Start from a preset and change it only if the description asks for something else.

```bash
npx jongem-sound list                          # presets and moods
npx jongem-sound sfx coin --json               # the preset as data
npx jongem-sound sfx coin --seed 3 --json      # a variation of it
npx jongem-sound music --mood bright --seed 2 --bars 8 --json
```

Presets: `coin`, `jump`, `bounce`, `hit`, `explosion`, `laser`, `powerup`, `click`, `tick`, `win`, `lose`. Moods: `bright`, `heroic`, `tense`, `calm`, `spooky`.

Match the words to the data with the table in [reference/data.md](reference/data.md): "lower" is `freq`, "shorter" is `release`, "softer" is `volume` and `wave`. For a tune that is not one of the moods, write the `Song` by hand in the pattern notation.

## 4. Wire it in

One module owns the audio. Game code calls it by event name.

```ts
// src/sound.ts
import { composeSong, createSound, sfx, type Sfx } from 'jongem-sound';

const sound = createSound({ volume: 0.6 });

const effects = {
  tap: sfx('click'),
  score: sfx('coin'),
  over: { ...sfx('lose'), release: 0.3 },
} satisfies Record<string, Sfx>;

const loop = sound.music(composeSong({ mood: 'bright', seed: 2 }), { volume: 0.4 });

export function play(name: keyof typeof effects, detune = 0): void {
  sound.play(effects[name], { detune });
}
export const music = loop;
export const audio = sound;
```

- Call `play` on the same step that accepts the input or scores the point.
- Start the loop when the play starts (`music.play()`), and stop it when the play ends.
- The browser keeps audio silent until the player touches the page. `createSound` unlocks itself on the first pointer or key press, so a sound from the Play button already works.
- Keep the rules silent: sound calls go in the shell adapter or the draw layer, never in pure logic that a headless test or sim runs.

## 5. Keep it restrained

- Vary a repeated sound's pitch a little, at most ±0.8 semitones (about 5%). Draw that number from your own counter or seeded generator. Never from the game's score random stream, and never `Math.random` in a JonGem game.
- One loop, quieter than the effects. Music `volume` around 0.3–0.5.
- Give the player a mute control when the game has music: `audio.muted = true`.
- No sample files and no remote URLs. Everything is synthesized.
- A sound must not change the rules or the score.

## 6. Check, and hand over

```bash
npx jongem-sound render sound.json     # length, peak, and level of a hand-written sound or song
```

A level (`rms`) near 0 means silence, and a peak of 1 means clipping. `songProblems(song)` lists bad tokens by track and step. Then run the project's typecheck, tests, and playtest: the game must still pass with no console errors.

Tell the person how to listen, because you could not:

```bash
git clone https://github.com/diominor/jongem-sound && cd jongem-sound
npm install && npm run preview     # every preset, variation, and mood, with the data to copy
```

or `npx jongem-sound music --mood bright --out loop.wav` for a file to play. Report which event got which sound, and that the choices are unheard.

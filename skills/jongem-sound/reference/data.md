# Sound data

## An effect: `Sfx`

```ts
{ wave: 'square', freq: 988, jump: { at: 0.28, semitones: 5 }, hold: 0.05, release: 0.3, volume: 0.35 }
```

| Field | Meaning | Typical |
| --- | --- | --- |
| `wave` | `sine` soft and round, `triangle` soft with a little edge, `square` hollow and retro, `saw` bright and buzzy, `noise` hiss and crunch | |
| `freq` | Pitch at the start, in Hz. For `noise`, how coarse the noise is: low is rumble, high is hiss | 100–2000 |
| `slide` | Semitones the pitch glides over the sound. Positive rises, negative falls | −36 to 24 |
| `jump` | Sudden pitch steps: `{ at, semitones }` or a list. `at` is 0–1 through the sound | one for a coin, three for a fanfare |
| `attack` | Seconds to reach full level. Longer is softer | 0.002–0.05 |
| `hold` | Seconds at full level | 0–0.4 |
| `release` | Seconds to fade out. This is most of the length | 0.03–0.8 |
| `volume` | 0–1 | 0.25–0.6 |
| `duty` | Square only, 0.05–0.95. Away from 0.5 is thinner and more nasal | 0.25–0.5 |
| `vibrato` | `{ rate, depth }`: wobbles per second, and how far in semitones | rate 5–20, depth 0.1–2 |
| `lowpass` | Cutoff in Hz. Dulls saw and noise | 1500–6000 |
| `noise` | 0–1 white noise mixed into a tone. Adds grit | 0.1–0.4 |

Only `wave`, `freq`, and `release` are required. The length is `attack + hold + release`.

### Words to numbers

| The description says | Change |
| --- | --- |
| higher, lighter, smaller | raise `freq` |
| lower, heavier, bigger | lower `freq`, lengthen `release` |
| shorter, snappier | shorten `release`, drop `hold` |
| softer, gentler | `sine` or `triangle`, lower `volume`, a little `attack` |
| harsher, more retro | `square` with `duty` 0.25, or `saw` |
| rising, positive | positive `slide`, or a `jump` up |
| falling, negative | negative `slide` |
| crunchy, an impact | `noise`, or mix `noise` into a tone |
| muffled, far away | add `lowpass` |
| wobbly, magical | add `vibrato` |

## A loop: `Song`

```ts
{
  bpm: 132,
  tracks: [
    { voice: 'lead',  pattern: 'E5 . G5 . C6 - - . | D5 . F5 . B5 - - .' },
    { voice: 'bass',  pattern: 'C3 . . C3 . . G3 . | G2 . . G2 . . D3 .' },
    { voice: 'drums', pattern: 'k . h . s . h . | k . h k s . h .' },
  ],
}
```

- A pattern is one token per step, separated by spaces. `|` is ignored. Use it to mark bars.
- A step is a sixteenth note by default (`stepsPerBeat: 4`), so a 4/4 bar is 16 tokens. The example above uses 8 tokens per bar, which makes each bar half as long. Keep every bar the same number of tokens.
- Pitched tracks: a note (`C4`, `F#3`, `Bb2`; `A4` is 440 Hz), `-` to hold the note another step, `.` to rest.
- Drum tracks: `k` kick, `s` snare, `h` closed hat, `o` open hat, `.` rest.
- Voices: `lead` (square, holds), `pluck` (saw, decays), `pad` (soft triangle, holds), `bass` (triangle, holds), `drums`. Or pass your own voice: an `Sfx` without `freq` and `hold`, plus `sustain: true` if it should hold.
- Each track is one note at a time. For a chord, use an arpeggio or add a track.
- The song is as long as its longest track. Shorter tracks repeat, so a one-bar drum pattern under an eight-bar melody is fine.
- `volume` on a track multiplies the voice's own volume. The loop repeats without a gap: a note that rings past the end carries over into the start.

### Writing a tune by hand

- Pick a scale and stay in it. C major is `C D E F G A B`. A minor is `A B C D E F G`.
- Change the chord once per bar. Put chord notes on the strong steps (1, 5, 9, 13 of 16), and scale steps between them.
- Bass plays the chord's root, two octaves under the melody.
- Leave rests. A melody with a gap every bar is easier to hear than a full one.
- End the last bar on a held note, so the loop lands before it repeats.

## Composing by mood

`composeSong({ mood, seed, bars, bpm })` writes a `Song`: melody, arpeggio, bass, and drums.

| Mood | Tempo | Scale | For |
| --- | --- | --- | --- |
| `bright` | 132 | major | cheerful arcade play |
| `heroic` | 118 | major | adventure, a climb |
| `tense` | 150 | minor | a chase, a timer running out |
| `calm` | 84 | major, sparse | puzzles, menus |
| `spooky` | 96 | phrygian, sparse | dark, uneasy |

The same mood and seed give the same song. Try a few seeds, or take one result and edit its patterns: the output is the same plain data as above.

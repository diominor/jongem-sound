import { midiToNote } from "./music.js";
import { mulberry32 } from "./synth.js";
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
const MOODS = {
    bright: {
        bpm: 132,
        root: 72,
        scale: MAJOR,
        progressions: [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 4, 3]],
        space: 0.25,
        bass: 'R . . R . . F . R . . R . O . .',
        arp: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 3 .',
        drums: 'k . h . s . h . k . h k s . h .',
        fill: 'k . h . s . h . k . s . s s s s',
    },
    heroic: {
        bpm: 118,
        root: 74,
        scale: MAJOR,
        progressions: [[0, 5, 3, 4], [0, 3, 4, 0], [5, 3, 0, 4]],
        space: 0.3,
        bass: 'R . R R . R . . R . R R . F . .',
        arp: '0 - 2 - 1 - 2 - 0 - 2 - 3 - 2 -',
        drums: 'k . . h s . . h k k . h s . h .',
        fill: 'k . . h s . . h k k . s s . s s',
    },
    tense: {
        bpm: 150,
        root: 69,
        scale: MINOR,
        progressions: [[0, 5, 6, 4], [0, 0, 5, 6], [0, 3, 5, 4]],
        space: 0.2,
        bass: 'R . R . R . R . R . R . R . O .',
        arp: '0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 3',
        drums: 'k . h h s . h k k . h h s . h h',
        fill: 'k . h h s . h k s . s . s s s s',
    },
    calm: {
        bpm: 84,
        root: 67,
        scale: MAJOR,
        progressions: [[0, 2, 3, 4], [0, 5, 3, 4], [3, 0, 4, 0]],
        space: 0.5,
        bass: 'R - - - - - - - F - - - - - - -',
        arp: '0 . . . 1 . . . 2 . . . 1 . . .',
        drums: 'k . . . . . h . . . k . . . h .',
        fill: 'k . . . . . h . . . k . h . h .',
    },
    spooky: {
        bpm: 96,
        root: 64,
        scale: PHRYGIAN,
        progressions: [[0, 1, 0, 6], [0, 0, 1, 0], [0, 5, 1, 0]],
        space: 0.45,
        bass: 'R - - - . . . . . . R - - - . .',
        arp: '0 . . 2 . . 1 . . 2 . . 0 . . .',
        drums: 'k . . . . . . . . . s . . . . .',
        fill: 'k . . . . . . . . . s . . s . s',
    },
};
export const MOOD_NAMES = Object.keys(MOODS);
export function isMoodName(value) {
    return Object.hasOwn(MOODS, value);
}
/**
 * Write a short loop: melody, arpeggio, bass, and drums. The result is plain `Song` data with
 * readable patterns, so a note that sounds wrong can be changed by hand.
 */
export function composeSong(options = {}) {
    const mood = MOODS[options.mood ?? 'bright'];
    const bars = Math.min(32, Math.max(1, Math.round(options.bars ?? 8)));
    const random = mulberry32((options.seed ?? 1) * 2654435761);
    const pick = (list) => list[Math.floor(random() * list.length)];
    const progression = pick(mood.progressions);
    // Motifs are stored relative to the chord, so repeating one over a new chord moves it with
    // the harmony. A B A C keeps the tune familiar and still gives it somewhere to go.
    const motifs = [motif(mood, random), motif(mood, random), motif(mood, random)];
    const ending = closingMotif(random);
    const order = [0, 1, 0, 2];
    const lead = [];
    const arp = [];
    const bass = [];
    const drums = [];
    for (let bar = 0; bar < bars; bar += 1) {
        const chord = progression[bar % progression.length] ?? 0;
        const last = bar === bars - 1;
        const slots = last && bars > 1 ? ending : motifs[order[bar % order.length] ?? 0];
        lead.push(leadBar(mood, chord, slots));
        arp.push(mapBar(mood.arp, (token) => degreeNote(mood, chord + Number(token) * 2 + (token === '3' ? 1 : 0), -12)));
        bass.push(mapBar(mood.bass, (token) => degreeNote(mood, chord + (token === 'F' ? 4 : 0), token === 'O' ? -12 : -24)));
        drums.push(last && bars > 1 ? mood.fill : mood.drums);
    }
    return {
        bpm: options.bpm ?? mood.bpm,
        tracks: [
            { voice: 'lead', pattern: lead.join(' | ') },
            { voice: 'pluck', pattern: arp.join(' | '), volume: 0.7 },
            { voice: 'bass', pattern: bass.join(' | ') },
            { voice: 'drums', pattern: drums.join(' | ') },
        ],
    };
}
function motif(mood, random) {
    const chordTones = [0, 2, 4, 7];
    const slots = [];
    let previous = chordTones[Math.floor(random() * 3)] ?? 0;
    for (let index = 0; index < 8; index += 1) {
        const strong = index % 2 === 0;
        // The first note always sounds, so every bar has a downbeat.
        if (index > 0 && random() < mood.space * (strong ? 0.6 : 1.3)) {
            slots.push(random() < 0.6 ? 'hold' : 'rest');
            continue;
        }
        if (strong) {
            const near = chordTones.filter((tone) => Math.abs(tone - previous) <= 4);
            previous = (near.length > 0 ? near : chordTones)[Math.floor(random() * (near.length || chordTones.length))];
        }
        else {
            previous = Math.min(9, Math.max(-2, previous + (random() < 0.5 ? 1 : -1)));
        }
        slots.push(previous);
    }
    return slots;
}
/** The last bar walks down to the chord root and holds it, so the loop lands before it repeats. */
function closingMotif(random) {
    return random() < 0.5
        ? [4, 2, 1, 'hold', 0, 'hold', 'hold', 'rest']
        : [2, 4, 2, 1, 0, 'hold', 'hold', 'rest'];
}
function leadBar(mood, chord, slots) {
    const steps = [];
    let sounding = false;
    for (const slot of slots) {
        if (slot === 'rest') {
            steps.push('.', '.');
            sounding = false;
        }
        else if (slot === 'hold') {
            // A hold with nothing before it in the bar is a rest.
            steps.push(sounding ? '-' : '.', sounding ? '-' : '.');
        }
        else {
            // Fold a note that climbs past the ninth back down, so the lead stays in a singable range.
            const degree = chord + slot;
            steps.push(degreeNote(mood, degree > 8 ? degree - 7 : degree, 0), '-');
            sounding = true;
        }
    }
    // The second half of an eighth is a hold only when the note carries on. Otherwise it is a gap.
    for (let index = 1; index < steps.length; index += 2) {
        const next = steps[index + 1];
        if (steps[index] === '-' && next !== '-')
            steps[index] = '.';
    }
    return steps.join(' ');
}
function mapBar(pattern, note) {
    return pattern
        .split(' ')
        .map((token) => (token === '.' || token === '-' ? token : note(token)))
        .join(' ');
}
/** A scale degree (any whole number, 7 per octave) as a note name. */
function degreeNote(mood, degree, shift) {
    const octave = Math.floor(degree / 7);
    const step = mood.scale[((degree % 7) + 7) % 7] ?? 0;
    return midiToNote(mood.root + shift + 12 * octave + step);
}

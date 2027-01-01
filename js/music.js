// Music for the lands. Small original pieces, played live with simple instruments, so nothing has to be downloaded.
// full: at home and on the Path. quiet: only a few soft notes while somebody thinks. tense: the clock runs out.
import { state, save } from './store.js';

const F = m => 440 * 2 ** ((m - 69) / 12), N = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 }, nt = s => { const m = s.match(/^([A-G][#b]?)(\d)$/); return N[m[1]] + 12 * (+m[2] + 1); };
/** "E5 0 3, G5 4 3 | ..." : note, when, how long (sixteenths), one part per bar */
const tune = s => s.split('|').map(b => b.split(',').map(x => x.trim()).filter(Boolean).map(x => { const [n, a, l] = x.split(/\s+/); return [+a, nt(n), +l]; }));
const chords = s => s.split('|').map(b => b.trim().split(/\s+/).map(nt)); // the first note is the bass

export const SONGS = {
  meadow: { bpm: 96, ch: chords('C3 E4 G4 C5|B2 D4 G4 B4|A2 E4 A4 C5|F2 F4 A4 C5|C3 E4 G4 C5|B2 D4 G4 B4|F2 F4 A4 C5|G2 D4 G4 B4'), arp: ['pluck', [0, 3, 6, 8, 11, 14], [0, 1, 2, 1, 2, 0], .2], pad: .045, bass: ['round', [0, 8], .2], drums: { kick: [0, 8], shake: [2, 6, 10, 14], tick: [4, 12] },
    lead: ['whistle', .105, tune('E5 0 3,G5 4 3,A5 8 2,G5 10 4|D5 0 6,G5 8 5|C5 0 3,E5 4 3,G5 8 2,E5 10 4|F5 0 4,E5 4 2,D5 6 2,C5 8 6|E5 0 3,G5 4 3,C6 8 4,A5 12 3|G5 0 6,D5 8 3,E5 12 3|F5 0 3,A5 4 3,G5 8 3,F5 12 3|G5 0 10')] },
  city: { bpm: 82, swing: .16, ch: chords('D2 F4 A4 C5 E5|D2 F4 A4 C5 E5|G2 F4 A4 B4 E5|G2 F4 A4 B4 E5|C2 E4 G4 B4 D5|C2 E4 G4 B4 D5|A2 C#4 G4 Bb4 E5|A2 C#4 G4 Bb4 E5'), comp: ['keys', [0, 7], .062], arp: ['keys', [4, 10, 12], [2, 1, 3], .06], pad: .024, bass: ['round', [0, 10], .24], drums: { kick: [0, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    lead: ['soft', .085, tune('A4 4 3,C5 8 2,E5 11 5|D5 4 8|B4 2 3,D5 6 2,F5 8 7|E5 4 4,D5 8 5|G4 4 3,B4 8 2,D5 11 5|E5 2 10|C#5 4 3,E5 8 2,G5 11 5|F5 2 4,E5 8 7')] },
  storm: { bpm: 114, ch: chords('A2 E4 A4 C5|A2 E4 A4 C5|F2 F4 A4 C5|G2 D4 G4 B4|A2 E4 A4 C5|C3 E4 G4 C5|F2 F4 A4 C5|E2 E4 G#4 B4'), arp: ['saw', [0, 2, 4, 6, 8, 10, 12, 14], [0, 2, 1, 2, 0, 2, 1, 2], .05], pad: .05, bass: ['deep', [0, 3, 6, 8, 11, 14], .15], drums: { tom: [0, 3, 6, 10, 12], hat: [4, 12] },
    lead: ['strings', .062, tune('A4 0 12,C5 12 4|E5 0 15|F5 0 8,E5 8 8|D5 0 15|C5 0 12,B4 12 4|G4 0 15|A4 0 8,C5 8 8|B4 0 8,G#4 8 8')] },
  concert: { bpm: 136, ch: chords('F2 F4 A4 C5|G2 G4 B4 D5|E2 E4 G4 B4|A2 E4 A4 C5|F2 F4 A4 C5|G2 G4 B4 D5|C3 E4 G4 C5|C3 E4 G4 C5'), comp: ['stab', [0, 3, 6, 8, 11, 14], .026], arp: ['pluck', [2, 6, 10, 14], [2, 1, 2, 1], .07], pad: .02, bass: ['deep', [2, 3, 6, 7, 10, 11, 14, 15], .14], drums: { kick: [0, 4, 8, 12], clap: [4, 12], hat: [2, 6, 10, 14] },
    lead: ['pulse', .05, tune('A5 0 2,C6 3 2,A5 6 2,G5 8 2,A5 11 3|B5 0 2,D6 3 2,B5 6 2,A5 8 2,G5 11 3|G5 0 2,B5 3 2,G5 6 2,E5 8 2,G5 11 3|A5 0 4,E5 6 2,A5 8 4,C6 12 4|C6 0 2,A5 3 2,C6 6 2,D6 8 2,C6 11 3|D6 0 2,B5 3 2,D6 6 2,E6 8 2,D6 11 3|E6 0 3,D6 4 3,C6 8 3,G5 12 3|C6 0 10')] },
  snow: { bpm: 74, ch: chords('Eb3 G4 Bb4 D5|D3 F4 Bb4 D5|C3 Eb4 G4 Bb4|Ab2 Eb4 G4 C5|Eb3 G4 Bb4 D5|D3 F4 Bb4 D5|Ab2 Eb4 G4 C5|Bb2 Eb4 F4 Bb4'), arp: ['box', [0, 2, 4, 6, 8, 10, 12, 14], [0, 1, 2, 3, 2, 1, 2, 1], .088], pad: .066, bass: ['round', [0], .22], drums: { bell: [0, 4, 8, 12] },
    lead: ['box', .16, tune('G5 0 6,Bb5 8 6|F5 0 8,D5 8 6|Eb5 0 6,G5 8 6|C6 0 12|Bb5 0 6,G5 8 6|F5 0 6,Bb4 8 6|Ab5 0 6,G5 8 6|F5 0 14')] },
  castle: { bpm: 102, ch: chords('D3 F#4 A4 D5|C#3 E4 A4 C#5|B2 F#4 B4 D5|F#2 F#4 A4 C#5|G2 G4 B4 D5|F#2 F#4 A4 D5|E2 E4 G4 B4|A2 E4 A4 C#5'), arp: ['pluck', [0, 2, 4, 6, 8, 10, 12, 14], [0, 1, 2, 1, 2, 1, 0, 1], .095], pad: .04, bass: ['round', [0, 8], .2], drums: { tom: [0, 8], snare: [4, 12] },
    lead: ['brass', .058, tune('D5 0 6,F#5 6 2,A5 8 8|E5 0 7,A5 8 7|D5 0 6,F#5 6 2,B5 8 8|A5 0 7,F#5 8 7|G5 0 6,A5 6 2,B5 8 8|A5 0 7,F#5 8 7|E5 0 6,F#5 6 2,G5 8 8|E5 0 14')] },
  lull: { bpm: 62, ch: chords('A2 C4 E4 A4|F2 C4 F4 A4|C3 G3 E4 G4|G2 B3 D4 G4|A2 C4 E4 B4|F2 A3 D4 F4|D3 A3 D4 F4|E2 B3 E4 G#4'), arp: ['box', [0, 3, 6, 8, 11, 14], [2, 1, 0, 2, 1, 0], .085], pad: .040, bass: ['round', [0], .13], drums: { shake: [] },
    lead: ['box', .13, tune('E5 0 5,A5 6 4,G5 10 5|F5 0 6,C5 8 6|E5 0 5,G5 6 4,E5 10 5|D5 0 12|C5 0 5,E5 6 4,B5 10 5|A5 0 6,F5 8 6|F5 0 5,E5 6 4,D5 10 5|E5 0 14')] },
  lullw: { bpm: 84, ch: chords('A2 C4 E4 A4|F2 C4 F4 A4|C3 G3 E4 G4|G2 B3 D4 G4|A2 C4 E4 B4|F2 A3 D4 F4|D3 A3 D4 F4|E2 B3 E4 G#4'), arp: ['box', [0, 2, 4, 6, 8, 10, 12, 14], [0, 1, 2, 1, 0, 1, 2, 1], .075], pad: .050, bass: ['round', [0, 6, 8, 14], .2], drums: { kick: [0, 8], tick: [4, 12], shake: [2, 6, 10, 14] },
    lead: ['box', .10, tune('E5 0 2,A5 3 3,G5 8 2,E5 11 3|F5 0 2,A5 3 3,C6 8 5|E5 0 2,G5 3 3,C6 8 2,B5 11 3|D5 0 2,G5 3 3,B5 8 5|C5 0 2,E5 3 3,B5 8 2,A5 11 3|A5 0 2,F5 3 3,D5 8 5|F5 0 2,A5 3 3,D6 8 2,C6 11 3|B5 0 6,G#5 8 6')] },
  cellar: { bpm: 70, ch: chords('E2 G3 B3 F#4|E2 G3 B3 F#4|C3 G3 B3 E4|B2 F#3 A3 D#4|E2 G3 B3 F#4|A2 G3 C4 E4|F2 A3 C4 E4|B2 F#3 A3 D#4'), arp: ['box', [0, 3, 7, 10], [2, 1, 0, 1], .075], pad: .05, bass: ['round', [0, 11], .2], drums: { tick: [6, 14], tom: [0], shake: [3, 11] },
    lead: ['keys', .07, tune('B4 0 5,F#5 6 4,E5 12 4|D#5 2 10|E5 0 5,G5 6 4,F#5 12 4|D#5 4 8|B4 0 5,C5 6 3,B4 10 6|G4 2 9|A4 0 5,C5 6 4,E5 12 4|F#5 0 3,D#5 6 9')] },
  cellarboss: { bpm: 156, ch: chords('E2 B3 E4 G4|E2 B3 E4 G4|F2 C4 F4 A4|D#2 A3 C4 F#4|E2 B3 E4 G4|G2 B3 D4 G4|C3 G3 C4 E4|B2 F#3 A3 D#4'), comp: ['stab', [0, 3, 6, 10, 12, 13], .036], arp: ['saw', [1, 2, 5, 7, 9, 11, 14, 15], [0, 2, 1, 2, 0, 1, 2, 0], .04], pad: .018, bass: ['deep', [0, 2, 3, 5, 6, 8, 10, 11, 13, 14], .17], drums: { kick: [0, 3, 6, 8, 11, 14], snare: [4, 12, 15], hat: [2, 5, 7, 10, 13], tick: [1, 9] },
    lead: ['pulse', .045, tune('E5 0 2,G5 3 2,F#5 6 2,E5 8 3,B4 12 3|E5 0 2,B5 3 3,A5 7 2,G5 10 5|F5 0 2,A5 3 2,G5 6 2,F5 8 3,C5 12 3|D#5 0 3,F#5 4 3,A5 8 3,C6 12 4|B5 0 2,G5 3 2,E5 6 2,G5 8 3,E5 12 3|D5 0 3,G5 4 3,B5 8 6|C6 0 2,B5 3 2,G5 6 2,E5 8 3,C5 12 3|D#5 0 2,F#5 3 2,A5 6 2,B5 8 8')] },
  ride: { bpm: 104, ch: chords('F#2 A4 C#5 E5|F#2 A4 C#5 E5|D2 A4 D5 F#5|E2 G#4 B4 E5|F#2 A4 C#5 E5|A2 A4 C#5 E5|D2 A4 D5 F#5|C#2 G#4 B4 F5'), comp: ['stab', [2, 6, 10, 14], .034], arp: ['pluck', [0, 3, 6, 8, 11, 14], [0, 1, 2, 1, 2, 0], .085], pad: .03, bass: ['deep', [0, 3, 6, 8, 10, 13], .17], drums: { kick: [0, 4, 8, 12], clap: [4, 12], hat: [2, 6, 10, 14], shake: [1, 3, 5, 7, 9, 11, 13, 15] },
    lead: ['pulse', .042, tune('C#6 0 3,B5 3 3,A5 6 2,C#6 8 6|E6 0 3,C#6 3 3,B5 6 2,A5 8 6|F#5 0 3,A5 3 3,D6 6 2,C#6 8 6|B5 0 3,G#5 3 3,B5 6 2,E6 8 7|C#6 0 3,B5 3 3,A5 6 2,C#6 8 6|E6 0 3,F#6 3 3,E6 6 2,C#6 8 6|D6 0 3,C#6 3 3,A5 6 2,F#5 8 6|G#5 0 3,B5 3 3,C#6 6 2,F6 8 7')] },
};
/** the Basement: every world has its own song, and all of them grow with the fight. [nobody there, a fight, a chain, a long one] */
const HOT = [null, { bass: ['deep', [0, 3, 8, 11], .10], drums: { tom: [0], tick: [6, 14], shake: [3, 7, 11, 15] } }, { bass: ['deep', [0, 3, 6, 8, 11, 14], .12], drums: { kick: [0, 8], tick: [2, 6, 10, 14], shake: [3, 7, 11, 15] }, comp: ['stab', [6, 14], .018] }, { bass: ['deep', [0, 2, 4, 6, 8, 10, 12, 14], .13], drums: { kick: [0, 4, 8, 12], clap: [4, 12], hat: [2, 6, 10, 14], shake: [1, 3, 5, 7, 9, 11, 13, 15] }, comp: ['stab', [3, 6, 11, 14], .024] }];
const down = (bpm, c, arp, o = {}) => ({ bpm, ch: chords(c), arp, pad: .05, bass: ['round', [0, 11], .2], drums: { tick: [6, 14] }, hot: HOT, ...o });
Object.assign(SONGS, {
  cellar_laundry: down(84, 'D2 A3 C4 F4|D2 A3 C4 F4|A#1 A#3 D4 F4|A1 G3 C#4 E4|D2 A3 C4 F4|G2 A#3 D4 F4|E2 G3 A#3 D4|A1 G3 C#4 E4', ['pluck', [0, 2, 4, 6, 8, 10, 12, 14], [0, 1, 2, 1, 0, 2, 1, 2], .045], { drums: { shake: [2, 6, 10, 14], tom: [0] } }), cellar_hall: down(66, 'B1 F#3 A3 D4|G2 F#3 B3 D4|E2 G3 B3 D4|F#2 E3 A#3 C#4|B1 F#3 A3 D4|C2 G3 B3 E4|E2 G3 B3 D4|F#2 E3 A#3 C#4', ['keys', [0, 6, 10], [2, 0, 1], .07], { drums: { tick: [0, 8] } }), cellar_pool: down(60, 'F#2 C#4 E4 G#4|D2 C#4 E4 A4|F#2 C#4 E4 G#4|B1 A3 D4 F#4|D2 C#4 F#4 A4|E2 B3 D4 G#4|C#2 G#3 B3 E4|C#2 G#3 B3 F4', ['box', [0, 5, 8, 13], [0, 2, 1, 2], .07], { pad: .062, drums: { tick: [11] } }),
  cellar_deep: down(76, 'C2 G3 D#4 G4|C2 G3 D#4 G4|G#1 G#3 C4 D#4|G1 F3 B3 D4|C2 G3 D#4 G4|C#2 G#3 C#4 F4|F1 G#3 C4 D#4|G1 F3 B3 D4', ['soft', [0, 3, 6, 11], [0, 1, 2, 1], .05], { drums: { tom: [0, 10] } }), cellar_stage: down(92, 'A1 E3 A3 C4|E2 E3 G#3 D4|A1 E3 A3 C4|G2 F3 B3 D4|C2 E3 G3 C4|F1 F3 A3 C4|D2 F3 A3 D4|E2 E3 G#3 B3', ['box', [0, 4, 8, 12], [0, 1, 2, 1], .06], { drums: { tick: [4, 8, 12] } }), cellar_last: down(54, 'E2 G#3 B3 D#4|E2 G#3 B3 D#4|C#2 G#3 B3 E4|A1 G#3 C#4 E4|E2 G#3 B3 D#4|F#2 A3 C#4 E4|G#1 F#3 B3 D#4|A1 G#3 C#4 E4', ['keys', [0, 8], [1, 2], .05], { drums: {} }),
});
SONGS.cellar.hot = HOT;
// the seven lands that came later
Object.assign(SONGS, {
  village: { bpm: 108, ch: chords('D3 A3 D4 F4|C3 G3 C4 E4|D3 A3 D4 F4|A2 A3 C4 E4|F2 A3 C4 F4|C3 G3 C4 E4|A#2 F3 A#3 D4|A2 G3 C#4 E4'), arp: ['pluck', [0, 3, 4, 6, 8, 11, 12, 14], [0, 2, 1, 2, 0, 2, 1, 2], .13], pad: .03, bass: ['round', [0, 8], .19], drums: { tom: [0, 8], shake: [4, 6, 12, 14] },
    lead: ['whistle', .085, tune('D5 0 3,E5 3 1,F5 4 4,A5 8 6|G5 0 3,E5 4 3,C5 8 6|D5 0 3,F5 4 2,E5 6 2,D5 8 6|E5 0 8,A4 10 5|A5 0 3,G5 3 1,F5 4 4,C5 8 6|E5 0 3,G5 4 3,E5 8 6|F5 0 3,D5 4 3,A#4 8 6|C#5 0 4,E5 4 4,A4 8 7')] },
  maretu: { bpm: 126, ch: chords('E2 G4 B4 D5|E2 G4 B4 D5|C3 G4 B4 E5|D3 F#4 A4 C5|E2 G4 B4 D5|A2 G4 C5 E5|F#2 E4 A4 C5|B2 D#4 A4 C5'), arp: ['keys', [0, 3, 5, 8, 11, 13], [2, 0, 1, 2, 1, 0], .062], pad: .02, bass: ['deep', [0, 3, 8, 10], .15], drums: { kick: [0, 8, 11], snare: [4, 12], hat: [2, 3, 6, 10, 14, 15], tick: [7] },
    lead: ['keys', .07, tune('B4 0 2,D5 3 2,B4 6 2,G5 10 5|F#5 0 2,E5 3 2,B4 6 6|E5 0 2,G5 3 2,E5 6 2,B5 10 5|A5 0 3,F#5 4 3,D5 8 6|B4 0 2,D5 3 2,E5 6 2,G5 10 5|E5 0 3,C5 4 3,A4 8 6|C5 0 2,E5 3 2,A5 6 4,G5 11 4|F#5 0 4,D#5 5 9')] },
  hollow: { bpm: 56, ch: chords('C2 G3 C4 D#4|C2 G3 C4 D#4|G#1 G#3 C4 D#4|G1 F3 B3 D4|C2 G3 C4 D#4|F1 G#3 C4 D#4|C#2 F3 G#3 C4|G1 F3 B3 D4'), arp: ['keys', [0, 10], [2, 1], .05], pad: .05, bass: ['round', [0], .22], drums: { tick: [8] }, lead: ['box', .07, tune('D#5 2 8|D5 0 4,C5 8 7|C5 2 8|B4 0 12|G5 2 6,F5 10 5|D#5 0 6,C5 10 5|C#5 2 8|D5 0 14')] },
  sea: { bpm: 72, ch: chords('F2 C4 E4 A4|G2 B3 E4 G4|A2 C4 E4 G4|F2 C4 E4 A4|D2 C4 F4 A4|F2 C4 E4 G4|A#1 A#3 D4 A4|C2 A#3 E4 G4'), arp: ['soft', [0, 2, 4, 6, 8, 10, 12, 14], [0, 1, 2, 1, 2, 1, 0, 1], .05], pad: .07, bass: ['round', [0, 11], .2], drums: { bell: [6, 14] }, lead: ['box', .11, tune('A5 0 6,C6 8 6|B5 0 8,G5 10 5|E5 0 6,G5 8 6|A5 0 12|F5 0 6,A5 8 6|G5 0 6,E5 8 6|D5 0 6,F5 8 6|G5 0 14')] },
  attic: { bpm: 90, ch: chords('G2 B3 D4 G4|D3 A3 D4 F#4|E2 B3 E4 G4|C3 G3 C4 E4|G2 B3 D4 G4|B2 F#3 B3 D4|A2 G3 C4 E4|D3 A3 C4 F#4'), arp: ['box', [0, 4, 8, 12], [0, 2, 1, 2], .1], pad: .03, bass: ['round', [0, 8], .16], drums: { tick: [4, 12] }, lead: ['box', .15, tune('D5 0 4,G5 4 4,B5 8 7|A5 0 6,F#5 8 6|G5 0 4,E5 4 4,B4 8 7|C5 0 4,E5 4 4,G5 8 7|B5 0 4,A5 4 4,G5 8 7|F#5 0 6,D5 8 6|E5 0 4,C5 4 4,A4 8 7|D5 0 14')] },
  desert: { bpm: 112, ch: chords('E2 B3 E4 G#4|F2 C4 F4 A4|E2 B3 E4 G#4|D2 A3 D4 F4|A2 C4 E4 A4|G2 B3 D4 G4|F2 C4 F4 A4|E2 B3 E4 G#4'), arp: ['pluck', [0, 3, 6, 8, 11, 14], [0, 1, 2, 1, 0, 2], .11], pad: .035, bass: ['deep', [0, 6, 8, 14], .13], drums: { tick: [0, 4, 8, 12], tom: [0, 7, 10], shake: [2, 6, 10, 14] }, lead: ['whistle', .07, tune('G#5 0 4,A5 4 2,B5 6 8|C6 0 3,B5 3 3,A5 6 8|G#5 0 3,F5 3 3,E5 6 8|F5 0 3,E5 3 3,D5 6 8|E5 0 3,A5 3 3,C6 6 8|B5 0 3,G5 3 3,D5 6 8|A5 0 3,G5 3 3,F5 6 8|G#5 0 2,F5 2 2,E5 4 10')] },
  cemetery: { bpm: 88, ch: chords('F#2 C#4 F#4 A4|D2 D4 F#4 A4|A2 C#4 E4 A4|E2 B3 E4 G#4|F#2 C#4 F#4 A4|D2 D4 F#4 C#5|B1 D4 F#4 B4|C#2 C#4 F4 G#4'), arp: ['pluck', [0, 2, 3, 5, 6, 8, 10, 11, 13, 14], [0, 1, 2, 1, 0, 2, 1, 0, 1, 2], .1], pad: .05, bass: ['round', [0, 6, 8], .2], drums: { kick: [0, 7], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    lead: ['keys', .1, tune('A4 0 3,C#5 4 2,F#5 6 8|E5 0 4,D5 4 2,C#5 6 8|E5 0 3,C#5 4 2,A4 6 8|B4 0 5,G#4 6 8|A4 0 3,C#5 4 2,F#5 6 4,G#5 10 5|A5 0 6,F#5 6 8|D5 0 3,F#5 4 3,B5 8 7|G#5 0 4,F5 4 10')] },
  parade: { bpm: 152, ch: chords('G2 G3 D4 Bb4|Eb2 G3 Bb3 G4|Bb2 F3 Bb3 D4|F2 F3 A3 C4|G2 G3 D4 Bb4|C3 G3 C4 Eb4|Eb2 G3 Bb3 G4|D2 F#3 A3 D4'), comp: ['stab', [0, 2, 4, 6, 8, 10, 12, 14], .03], arp: ['pluck', [0, 3, 6, 8, 11, 14], [2, 1, 0, 2, 1, 0], .05], pad: .03, bass: ['deep', [0, 2, 4, 6, 8, 10, 12, 14], .13], drums: { kick: [0, 6, 8], snare: [2, 3, 4, 7, 10, 11, 12, 14, 15], hat: [0, 4, 8, 12] },
    lead: ['pulse', .05, tune('D5 0 4,G5 4 2,Bb5 6 6,A5 12 4|G5 0 6,Eb5 6 4,F5 10 6|D5 0 4,F5 4 2,Bb5 6 8|C6 0 4,A5 4 4,F5 8 7|D5 0 4,G5 4 2,Bb5 6 4,C6 10 6|Eb6 0 6,D6 6 4,C6 10 5|Bb5 0 4,G5 4 4,Eb5 8 7|F#5 0 4,A5 4 4,D6 8 8')] },
  clouds: { bpm: 84, ch: chords('Bb2 D4 F4 C5|F2 C4 F4 A4|G2 Bb3 D4 A4|Eb2 Bb3 Eb4 G4|Bb2 D4 F4 C5|D3 F4 A4 C5|Eb2 Bb3 G4 D5|F2 C4 Eb4 A4'), arp: ['pluck', [0, 2, 5, 8, 10, 13], [0, 1, 2, 2, 1, 0], .075], pad: .075, bass: ['round', [0, 8], .18], drums: { bell: [0, 8], shake: [4, 12] }, lead: ['soft', .1, tune('F5 0 6,D5 6 2,C6 8 7|A5 0 12|Bb5 0 4,A5 4 4,D5 8 7|G5 0 12|F5 0 6,Bb5 6 2,D6 8 7|C6 0 6,A5 8 6|Bb5 0 4,G5 4 4,Eb5 8 7|F5 0 14')] },
});
const LEVEL = { full: 1, menu: .6, quiet: .3, tense: .62 };

let heatN = 0;
/** how much is going on (0 to 3): more and more of the band plays. only for songs that can */
export const heat = n => { heatN = Math.max(0, Math.min(3, n)); };
/** plays a song on any audio context: the real one, or one that only counts (tests) */
export class Band {
  constructor(ctx, dest) { this.c = ctx; const g = this.out = ctx.createGain(); g.gain.value = 0; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; g.connect(lp); lp.connect(dest); this.lp = lp; const d = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(), f2 = ctx.createBiquadFilter(); d.delayTime.value = .31; fb.gain.value = .34; wet.gain.value = .3; f2.type = 'lowpass'; f2.frequency.value = 2600; this.send = ctx.createGain(); this.send.connect(d); d.connect(f2); f2.connect(fb); fb.connect(d); f2.connect(wet); wet.connect(g); this.step = 0; this.next = 0; const n = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), x = n.getChannelData(0); let r = 7; for (let i = 0; i < x.length; i++) { r = (r * 16807) % 2147483647; x[i] = r / 1073741824 - 1; } this.nz = n; }
  env(t, a, l, r, v) { const g = this.c.createGain(), p = g.gain; p.setValueAtTime(.0001, t); p.linearRampToValueAtTime(v, t + a); p.setValueAtTime(v, t + Math.max(a, l)); p.exponentialRampToValueAtTime(.0001, t + Math.max(a, l) + r); g.connect(this.out); return g; }
  osc(type, f, t, end, g, det = 0) { const o = this.c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(g); o.start(t); o.stop(end); return o; }
  filt(g, type, f, q = .7) { const b = this.c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(g); return b; }
  note(ins, m, t, l, v) {
    const f = F(m); if (ins === 'pluck') { const g = this.env(t, .004, .01, .42, v); g.connect(this.send); this.osc('triangle', f, t, t + .5, g); const h = this.env(t, .002, .004, .1, v * .3); this.osc('sine', f * 3, t, t + .14, h); }
    else if (ins === 'keys') { const g = this.env(t, .008, l * .5, .75, v); g.connect(this.send); this.osc('sine', f, t, t + l * .5 + .8, g); const h = this.env(t, .003, .01, .3, v * .35); this.osc('sine', f * 4, t, t + .35, h); this.osc('triangle', f, t, t + .35, h, 5); }
    else if (ins === 'box') { const g = this.env(t, .002, .01, 1.05, v); g.connect(this.send); this.osc('sine', f, t, t + 1.15, g); const h = this.env(t, .001, .004, .22, v * .34); this.osc('sine', f * 3.01, t, t + .27, h); }
    else if (ins === 'whistle') { const g = this.env(t, .035, l * .82, .14, v); g.connect(this.send); const o = this.osc('sine', f, t, t + l + .2, g), w = this.c.createOscillator(), d = this.c.createGain(); w.frequency.value = 5.4; d.gain.value = f * .009; w.connect(d); d.connect(o.frequency); w.start(t + .12); w.stop(t + l + .2); }
    else if (ins === 'soft') { const g = this.env(t, .02, l * .7, .28, v); g.connect(this.send); this.osc('triangle', f, t, t + l + .35, this.filt(g, 'lowpass', 1700)); }
    else if (ins === 'strings') { const g = this.env(t, .16, l * .9, .4, v), b = this.filt(g, 'lowpass', 1900); g.connect(this.send); for (const d of [-7, 0, 8]) this.osc('sawtooth', f, t, t + l + .5, b, d); }
    else if (ins === 'brass') { const g = this.env(t, .045, l * .78, .2, v), b = this.filt(g, 'lowpass', 700); b.frequency.setValueAtTime(700, t); b.frequency.linearRampToValueAtTime(2600, t + .12); b.frequency.linearRampToValueAtTime(1500, t + l); g.connect(this.send); for (const d of [-5, 6]) this.osc('sawtooth', f, t, t + l + .3, b, d); }
    else if (ins === 'pulse') { const g = this.env(t, .006, l * .72, .1, v), b = this.filt(g, 'lowpass', 3800); g.connect(this.send); this.osc('square', f, t, t + l + .15, b); this.osc('square', f, t, t + l + .15, b, 11); }
    else if (ins === 'saw') { const g = this.env(t, .004, l * .5, .09, v), b = this.filt(g, 'lowpass', 900 + 700 * (1 + Math.sin(t * .7)), 3); this.osc('sawtooth', f, t, t + l + .12, b); }
    else if (ins === 'stab') { const g = this.env(t, .004, .07, .12, v), b = this.filt(g, 'lowpass', 2800); for (const d of [-9, 9]) this.osc('sawtooth', f, t, t + .24, b, d); }
    else if (ins === 'round') { const g = this.env(t, .012, l * .75, .16, v); this.osc('sine', f, t, t + l + .2, g); const h = this.env(t, .006, .03, .14, v * .22); this.osc('triangle', f * 2, t, t + .2, h); }
    else if (ins === 'deep') { const g = this.env(t, .006, l * .6, .08, v), b = this.filt(g, 'lowpass', 520, 2); this.osc('sawtooth', f, t, t + l + .1, b); this.osc('sine', f, t, t + l + .1, g); }
    else if (ins === 'pad') { const g = this.env(t, l * .3, l * .78, l * .35, v), b = this.filt(g, 'lowpass', 1100); for (const d of [-6, 6]) this.osc('triangle', f, t, t + l * 1.2, b, d); }
  }
  hit(k, t, v = 1) {
    const nz = (f, q, l, g, type = 'bandpass') => { const s = this.c.createBufferSource(), e = this.env(t, .001, .004, l, g * v); s.buffer = this.nz; s.connect(this.filt(e, type, f, q)); s.start(t, (t * 7.13) % .6); s.stop(t + l + .05); };
    if (k === 'kick') { const g = this.env(t, .002, .03, .16, .3 * v), o = this.osc('sine', 130, t, t + .24, g); o.frequency.exponentialRampToValueAtTime(44, t + .11); } else if (k === 'tom') { const g = this.env(t, .002, .05, .24, .2 * v), o = this.osc('sine', 118, t, t + .34, g); o.frequency.exponentialRampToValueAtTime(62, t + .2); }
    else if (k === 'snare') { nz(1900, .6, .13, .1); const g = this.env(t, .001, .02, .07, .06 * v); this.osc('triangle', 190, t, t + .12, g); } else if (k === 'clap') { nz(1500, .9, .12, .13); } else if (k === 'hat') nz(8200, .8, .035, .035, 'highpass'); else if (k === 'shake') nz(6200, 1.2, .05, .03); else if (k === 'tick') nz(2400, 6, .03, .07); else if (k === 'bell') nz(9400, 3, .09, .02);
  }
  /** one sixteenth of a song. mode decides who plays */
  play16(S0, n, t, mode) {
    const S = S0.hot && S0.hot[heatN] ? { ...S0, ...S0.hot[heatN], drums: { ...S0.drums, ...S0.hot[heatN].drums } } : S0, bar = Math.floor(n / 16), k = n % 16, c = S.ch[bar % S.ch.length], s16 = 60 / S.bpm / 4, q = mode === 'quiet', full = mode === 'full' || mode === 'menu', tense = mode === 'tense', round = Math.floor(bar / S.ch.length), len = x => x * s16;
    if (!k && S.pad) for (const m of c.slice(1)) this.note('pad', m, t, len(16), S.pad * (q ? Math.min(1.25, .05 / S.pad) : 1)); const a = S.arp, i = a[1].indexOf(k); if (i >= 0 && !(q && i % 2)) this.note(a[0], c[1 + a[2][i % a[2].length] % (c.length - 1)] + (a[0] === 'box' && round % 2 ? 12 : 0), t, len(2), a[3] * (q ? Math.min(.8, .055 / a[3]) : 1));
    if (q) { if (!k) this.note('round', c[0], t, len(10), .12); return; } if (S.comp && S.comp[1].includes(k)) for (const m of c.slice(1)) this.note(S.comp[0], m, t, len(4), S.comp[2]);
    const b = S.bass; if (tense ? k % 2 === 0 : b[1].includes(k)) this.note(tense ? 'deep' : b[0], c[0], t, len(tense ? 1.4 : b[0] === 'round' ? 5 : 1.6), tense ? .12 : b[2]); if (tense) { if (k === 0 || k === 3 || k === 8 || k === 11) this.hit('kick', t, .9); if (k % 4 === 2) this.hit('tick', t, 1.1); return; }
    for (const [d, L] of Object.entries(S.drums)) if (L.includes(k)) this.hit(d, t); if (full && round % 3 !== 0 && S.lead) for (const [w, m, l] of S.lead[2][bar % S.lead[2].length]) if (w === k) this.note(S.lead[0], m, t, len(l), S.lead[1]);
  }
  /** plan everything that starts before `until` */
  fill(S, until, mode) { const s16 = 60 / (S.bpm * (mode === 'tense' ? 1.2 : 1)) / 4; while (this.next < until) { const sw = S.swing && this.step % 2 ? S.swing * s16 : 0; this.play16(S, this.step, this.next + sw, mode); this.step++; this.next += s16; } }
}

// ---------- in the app
let ctx = null, band = null, song = '', mode = 'full', timer = 0, talk = false, want = ['', 'full'], touched = false; // never a sound before the first tap
export const musicOn = () => state.set.music !== 0;
let loud = state.set.vmus ?? 1;
export function musicVol(v) { loud = v; if (band && ctx) glide(band, level(), .1); }
const level = () => (musicOn() ? .42 * loud * (LEVEL[mode] || 0) * (talk ? .38 : 1) : 0);
const glide = (b, v, s = .5) => { const p = b.out.gain, t = ctx.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(Math.max(.0001, p.value), t); p.linearRampToValueAtTime(Math.max(.0001, v), t + s); };
function tick() { if (!band || !ctx || ctx.state !== 'running') return; if (band.next < ctx.currentTime - .2) band.next = ctx.currentTime + .06; band.fill(SONGS[song], ctx.currentTime + .22, mode); }
function start() {
  if (!touched || !musicOn() || !want[0] || document.hidden) return; try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } if (ctx.state !== 'running') { ctx.resume().catch(() => {}); }
  const [l, m] = want; if (song === l && band) { const same = mode === m; mode = m; if (!same) glide(band, level(), .8); } else { if (band) { const b = band; glide(b, 0, .9); setTimeout(() => { try { b.out.disconnect(); b.lp.disconnect(); } catch (e) { /* gone */ } }, 1600); } song = l; mode = m; band = new Band(ctx, ctx.destination); band.next = ctx.currentTime + .35; glide(band, level(), 1.4); } if (!timer) timer = setInterval(tick, 60); tick();
}
/** names for the settings */
export const SONG_N = { meadow: ['Meadow', 'sprout'], city: ['City', 'building-2'], storm: ['Storm', 'zap'], concert: ['Concert', 'mic'], snow: ['Snow', 'snowflake'], castle: ['Castle', 'castle'], village: ['Village', 'house'], cemetery: ['Cemetery', 'moon'], parade: ['Parade', 'music'], maretu: ['Grey place', 'square'], hollow: ['Black water', 'moon'], sea: ['Under the sea', 'waves'], attic: ['Attic', 'box'], desert: ['Clocks', 'clock'], clouds: ['Clouds', 'cloud'], cellar: ['Basement', 'door-open'], lull: ['Lullaby', 'moon'], cellarboss: ['Something is coming', 'skull'], ride: ['Night Ride', 'music-4'] };
let place = ['', 'full'];
/** which land, and how much of the music. somebody can always want the same song */
export function music(land, m = 'full') { place = [land, m]; const s = state.set.song; want = [land && s && SONGS[s] && !/^cellar/.test(land) ? s : land, m]; start(); }
export const resong = () => music(...place);
/** only how much of it: the clock runs out, or there is time again */
export function mood(m) { place[1] = m; if (want[1] !== m) { want[1] = m; start(); } }
/** she talks: the music steps back */
export function duck(t) { talk = t; if (band && ctx) glide(band, level(), t ? .15 : .6); }
export function musicSwitch(on) { state.set.music = on ? 1 : 0; save(); if (on) start(); else if (band) { glide(band, 0, .3); const b = band; band = null; song = ''; clearInterval(timer); timer = 0; setTimeout(() => { try { b.out.disconnect(); b.lp.disconnect(); } catch (e) { /* gone */ } }, 600); } }
if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else { ctx.resume().catch(() => {}); start(); } }); for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(e, () => { touched = true; if (!band || (ctx && ctx.state !== 'running')) start(); }, { capture: true, passive: true }); }

/** a game that plays its own music: everything else goes quiet, and it gets the sound. null: no sound here */
export function stagePlot() { want = ['', 'full']; if (band && ctx) { const b = band; glide(b, 0, .4); setTimeout(() => { try { b.out.disconnect(); b.lp.disconnect(); } catch (e) { /* gone */ } }, 700); } band = null; song = ''; clearInterval(timer); timer = 0; if (!musicOn()) return null; try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume().catch(() => {}); return { ctx, vol: .5 * loud }; } catch (e) { return null; } }

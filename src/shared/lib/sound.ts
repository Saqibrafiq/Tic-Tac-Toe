/**
 * Short synthesised sound effects (Web Audio), so there are no audio files to download.
 * Every call is best effort: browsers without Web Audio, or that block it, stay silent.
 */

export type SoundEffect = 'move-x' | 'move-o' | 'win' | 'loss' | 'draw' | 'invalid';

interface Note {
  /** Hz. */
  readonly frequency: number;
  /** Seconds after the effect starts. */
  readonly at: number;
  /** Seconds. */
  readonly duration: number;
}

const NOTE_A4 = 440;
const SEMITONE = 2 ** (1 / 12);
/** A note's frequency, counted in semitones from A4. */
const note = (semitones: number) => NOTE_A4 * SEMITONE ** semitones;

const SHORT = 0.09;
const LONG = 0.22;
const STEP = 0.1;

const EFFECTS: Record<SoundEffect, readonly Note[]> = {
  'move-x': [{ frequency: note(3), at: 0, duration: SHORT }],
  'move-o': [{ frequency: note(-2), at: 0, duration: SHORT }],
  // A rising major arpeggio.
  win: [0, 4, 7, 12].map((semitones, index) => ({
    frequency: note(semitones),
    at: index * STEP,
    duration: LONG,
  })),
  // A falling minor third.
  loss: [3, 0].map((semitones, index) => ({
    frequency: note(semitones - 5),
    at: index * STEP * 2,
    duration: LONG,
  })),
  draw: [0, 0].map((semitones, index) => ({
    frequency: note(semitones),
    at: index * STEP * 2,
    duration: SHORT,
  })),
  invalid: [{ frequency: note(-14), at: 0, duration: SHORT }],
};

/** Quiet: these are UI sounds, not music. */
const PEAK_GAIN = 0.08;
const SILENT_GAIN = 0.0001;
const ATTACK = 0.01;

let context: AudioContext | undefined;

/** Plays a sound effect. Must follow a user gesture at least once (browser autoplay rules). */
export function playSound(effect: SoundEffect) {
  try {
    context ??= new AudioContext();
    const audio = context;
    if (audio.state === 'suspended') void audio.resume();
    const start = audio.currentTime;
    for (const { frequency, at, duration } of EFFECTS[effect]) {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(SILENT_GAIN, start + at);
      gain.gain.exponentialRampToValueAtTime(PEAK_GAIN, start + at + ATTACK);
      gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, start + at + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start + at);
      oscillator.stop(start + at + duration);
    }
  } catch {
    // No Web Audio: sound is an enhancement, so stay silent.
  }
}

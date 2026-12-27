/**
 * @file The sound of the visitor's own steps, made from noise. It depends on what the ground is made of.
 */
import { surfaceAt } from './ground-surface.js';
import { makeSound, soundOutput } from './sound-engine.js';

/** Number of different steps on each surface, so that they do not sound like a machine. */
const VARIANTS = 5;

/** The prepared sounds, by surface. */
let sounds = null;

/** White noise. */
const noise = () => Math.random() * 2 - 1;

/** A sound that starts quickly and dies out. */
const decay = (time, start, length) =>
  time < start ? 0 : Math.min(1, (time - start) / 0.002) * Math.exp((start - time) / length);

/**
 * Makes one low-pass filter, which softens noise.
 *
 * @param {number} strength - 0 lets everything through, and near 1 only the deepest sounds
 * @returns {function(number): number} takes a sample and gives the filtered one
 */
function softener(strength) {
  let value = 0;
  return (sample) => (value = value * strength + sample * (1 - strength));
}

/** One step on each surface: heel first, and then the sole. */
const RECIPES = {
  asphalt: () => {
    const deep = softener(0.94);
    const sole = softener(0.5);
    return (t) => deep(noise()) * decay(t, 0, 0.022) * 2.6 + sole(noise()) * decay(t, 0.055, 0.02) * 0.22;
  },
  stone: () => {
    const deep = softener(0.9);
    const pitch = 1500 + Math.random() * 500;
    return (t) =>
      deep(noise()) * decay(t, 0, 0.018) * 2.2 +
      Math.sin(t * pitch * 6.28) * decay(t, 0, 0.008) * 0.22 +
      noise() * decay(t, 0.06, 0.012) * 0.12;
  },
  gravel: () => {
    // many small stones that rub against each other
    const stones = Array.from({ length: 26 }, () => [
      Math.random() ** 1.4 * 0.17,
      0.15 + Math.random() * 0.85,
    ]);
    const body = softener(0.72);
    return (t) => {
      let loud = 0;
      for (const [start, strength] of stones) loud += decay(t, start, 0.0045) * strength;
      return noise() * loud * 0.32 + body(noise()) * decay(t, 0, 0.05) * 0.5;
    };
  },
  grass: () => {
    const soft = softener(0.86);
    const straw = softener(0.35);
    return (t) =>
      soft(noise()) * Math.sin(Math.min(1, t / 0.16) * Math.PI) * 0.6 +
      straw(noise()) * decay(t, 0.03, 0.03) * 0.07;
  },
};

/**
 * Plays one step.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} speed - metres per second
 */
export function playFootstep(x, y, speed) {
  const sound = soundOutput();
  if (!sound) return;
  const { context, output } = sound;
  sounds ??= Object.fromEntries(
    Object.entries(RECIPES).map(([surface, recipe]) => [
      surface,
      Array.from({ length: VARIANTS }, () => makeSound(context, 0.24, recipe())),
    ]),
  );
  const source = context.createBufferSource();
  source.buffer = sounds[surfaceAt(x, y)][Math.floor(Math.random() * VARIANTS)];
  source.playbackRate.value = 0.9 + Math.random() * 0.2;
  const volume = context.createGain();
  volume.gain.value = Math.min(0.75, 0.24 + speed * 0.055) * (0.85 + Math.random() * 0.3);
  source.connect(volume).connect(output);
  source.start();
}

/**
 * @file Seeded random numbers. The world is built in a fixed order, so the same seed always gives the same
 * village.
 */
import { state } from './state.js';

/**
 * Next number in 0..1 from the seeded generator (Lehmer).
 */
export function random() {
  state.randomSeed = (state.randomSeed * 16807) % 2147483647;
  return state.randomSeed / 2147483647;
}

/**
 * A generator of its own, for things that must not disturb the rest of the village.
 *
 * @param {number} seed - whole number above 0
 * @returns {function(): number} gives numbers in 0..1
 */
export function createRandom(seed) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/**
 * Random number between a and b.
 *
 * @param {number} a - start value
 * @param {number} b - end value
 */
export function randomBetween(a, b) {
  return a + (b - a) * random();
}

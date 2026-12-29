/**
 * @file The kinds of weather, and the blend between them that applies right now.
 */

/**
 * The kinds of weather.
 *
 * - `cover`: how much more cloud there is than on a day with scattered clouds
 * - `grey`: how grey the sky and the haze are, 0..1
 * - `sun` and `sky`: share of the sunlight and of the light from the sky
 * - `sight`: how far one can see in metres
 * - `mist`: how much the fog hides the sky, 0..1
 * - `rain`: how hard it rains, 0..1
 * - `wind`: how fast the clouds drift in metres per second
 */
export const CONDITIONS = {
  clear: { cover: -0.2, grey: 0, sun: 1.05, sky: 1, sight: 9000, mist: 0, rain: 0, wind: 6 },
  scattered: { cover: 0, grey: 0, sun: 1, sky: 1, sight: 9000, mist: 0, rain: 0, wind: 9 },
  overcast: { cover: 0.52, grey: 0.85, sun: 0.24, sky: 1.3, sight: 3200, mist: 0, rain: 0, wind: 12 },
  rain: { cover: 0.6, grey: 1, sun: 0.1, sky: 1.18, sight: 900, mist: 0.25, rain: 1, wind: 16 },
  fog: { cover: 0.52, grey: 0.9, sun: 0.16, sky: 1.35, sight: 105, mist: 1, rain: 0, wind: 3 },
};

/** The order when the weather changes by itself, with minutes in each. */
export const CHANGING = [
  ['scattered', 1.5],
  ['overcast', 1],
  ['rain', 1.5],
  ['overcast', 0.7],
  ['scattered', 1.5],
  ['clear', 1.5],
];

/** The weather right now. `wet` follows the rain, but dries slowly. */
export const weather = { ...CONDITIONS.scattered, wet: 0 };

/**
 * Moves the weather towards a kind of weather.
 *
 * @param {Object} current - the weather, which is changed
 * @param {Object} target - from CONDITIONS
 * @param {number} share - how much of the way to go, 0..1
 * @returns {boolean} true when it is there
 */
export function approach(current, target, share) {
  let arrived = true;
  for (const key of Object.keys(target)) {
    // distances are blended as 1/x, so that fog comes and goes evenly
    const [from, to] = key == 'sight' ? [1 / current[key], 1 / target[key]] : [current[key], target[key]];
    const close = Math.abs(to - from) < (key == 'sight' ? 1e-5 : 0.004);
    const value = close ? to : from + (to - from) * share;
    current[key] = close ? target[key] : key == 'sight' ? 1 / value : value;
    arrived &&= close;
  }
  return arrived;
}

/**
 * Makes the ground wet while it rains, and dries it afterwards.
 *
 * @param {Object} current - the weather, which is changed
 * @param {number} dt - time step in seconds
 */
export function soak(current, dt) {
  const seconds = current.rain > current.wet ? 8 : 60;
  const change = current.rain - current.wet;
  current.wet += Math.sign(change) * Math.min(Math.abs(change), dt / seconds);
}

/**
 * Which weather it is when it changes by itself.
 *
 * @param {number} minutes - since it started
 * @returns {string} a key in CONDITIONS
 */
export function changingWeather(minutes) {
  const round = CHANGING.reduce((sum, [, length]) => sum + length, 0);
  let left = minutes % round;
  for (const [name, length] of CHANGING) {
    if (left < length) return name;
    left -= length;
  }
  return CHANGING[0][0];
}

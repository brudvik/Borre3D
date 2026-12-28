/**
 * @file How the cloth of a flag moves in the wind.
 */

/** Points along the flag and down it, counted from zero. */
export const FLAG_GRID = [22, 6];

/** Wind in metres per second where a flag hangs along its pole, and where it flies straight out. */
const [CALM, STRONG] = [1, 19];

/**
 * How much of the flag the wind lifts: 0 hangs down, and 1 flies straight out. It comes and goes in slow gusts.
 *
 * @param {number} wind - metres per second
 * @param {number} time - seconds
 * @param {number} phase - different for each flag
 */
export function flagLift(wind, time, phase) {
  const mean = Math.max(0, Math.min(1, (wind - CALM) / (STRONG - CALM)));
  const gust = 0.6 * Math.sin(time * 0.31 + phase) + 0.4 * Math.sin(time * 0.73 + 1.3 + phase * 1.7);
  return Math.max(0.04, Math.min(0.97, mean + 0.13 * gust));
}

/**
 * How far the waves in the cloth have come after a step in time. A stronger wind drives them faster, so the way is
 * added up: a speed that changes, times the whole time, would make the flag shake more and more.
 *
 * @param {number} way - before the step
 * @param {number} lift - from flagLift
 * @param {number} dt - seconds
 */
export function advanceWaves(way, lift, dt) {
  return way + dt * (1.5 + 2.6 * lift);
}

/**
 * Places every point of the cloth.
 *
 * @param {number} length - length of the flag in metres
 * @param {number} lift - from flagLift
 * @param {number} way - from advanceWaves
 * @param {function(number, number, number, number): void} place - gets the number of the point, and metres out from the
 *   pole, up from the top of the flag, and to the side
 */
export function shapeFlag(length, lift, way, place) {
  const [along, down] = FLAG_GRID;
  const height = (length * 16) / 22;
  // how steeply the cloth falls from the pole; the free end hangs more than the part that is tied
  const slack = 1.55 * Math.pow(1 - lift, 1.3);
  const depth = length * (0.025 + 0.055 * lift);
  for (let j = 0; j <= down; j++) {
    const w = j / down;
    let [out, drop] = [0, 0];
    for (let i = 0; i <= along; i++) {
      const q = i / along;
      if (i) {
        const pitch = slack * (0.55 + 0.6 * q) + 0.05 * q * Math.sin(q * 5 - way * 0.8);
        out += (length / along) * Math.cos(pitch) * 0.98;
        drop += (length / along) * Math.sin(pitch);
      }
      const free = Math.pow(q, 0.8);
      const wave = Math.sin(q * 6.6 - way + w * 0.8) + 0.3 * Math.sin(q * 11 - way * 1.55 - w * 1.4);
      place(i * (down + 1) + j, out, -w * height - drop, depth * free * wave);
    }
  }
}

/**
 * @file Where the ferry lies in Horten and in Moss, and how high the quays are.
 *
 * Horten was measured in the aerial photo of 14 June 1954, and Moss in the one of 1960. A ferry lies in both.
 */

/** Height of the sea in the model, in metres. */
export const SEA_LEVEL = 0.35;

/** Height of the quays, in metres. */
export const QUAY_HEIGHT = 1.95;

/**
 * The berths. `tip` is where the ship meets the ramp, and `out` the direction from the ramp out over the water in
 * radians. The end with the bridge is at the ramp in Horten, as in a photo from 1964, and the other end in Moss, as in
 * a postcard from the 1950s. So the ferry did not turn on the way. A film from Moss seems to show her the other way
 * round, so now and then she may have.
 */
export const BERTHS = [
  { name: 'Horten', tip: [1893, 3300.6], out: -0.454 },
  { name: 'Moss', tip: [11425.4, 4706.2], out: -1.553 },
];

/**
 * A point near a berth.
 *
 * @param {Object} berth - from BERTHS
 * @param {number} out - metres from the ramp out over the water; negative is on land
 * @param {number} side - metres towards the quay beside the ship
 * @returns {number[]} metres east and north
 */
export function besideBerth({ tip, out: angle, name }, out, side) {
  // the quay is on the right in Horten and on the left in Moss, seen from land
  const right = name == 'Horten' ? side : -side;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [tip[0] + cos * out + sin * right, tip[1] + sin * out - cos * right];
}

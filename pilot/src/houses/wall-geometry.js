/**
 * @file Places boxes and points on the walls of ordinary houses.
 */

/**
 * Height of the gable wall at a distance from its middle.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number} across - distance from the middle of the house in metres; towards `l1` is positive
 */
export function heightAt(house, across) {
  const { eaves, isHipped, profile } = house;
  const q = house.isUneven ? across : Math.abs(across);
  if (isHipped) return eaves;
  if (house.isLean) return eaves + house.slope * (across + house.halfWidth);
  for (let i = 0; i < profile.length - 1; i++) {
    const [a, c] = [profile[i], profile[i + 1]];
    if (q <= a[0] && q >= c[0]) return a[1] + ((c[1] - a[1]) * (a[0] - q)) / (a[0] - c[0]);
  }
  return eaves;
}

/**
 * How far in from the wall the roof has reached a height.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number} height - above the ground floor
 */
export function roofInset({ halfWidth, eaves, slope, knee }, height) {
  const up = Math.max(0, height - eaves);
  if (!knee) return Math.min(halfWidth, up / slope);
  const [inset, top] = knee;
  if (height <= top) return (up * inset) / (top - eaves);
  return Math.min(halfWidth, inset + (height - top) / slope);
}

/**
 * Puts a box on a wall of the house.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} face - 'l' for the long wall, 'g' for the gable
 * @param {number} side - side of the house, -1 or 1
 * @param {number} along - position along the wall, 0..1
 * @param {number} w - width in metres
 * @param {number} h - height in metres
 * @param {number} depth - depth
 * @param {THREE.Material} material - material
 * @param {number} Y - height above the foundation
 * @param {number} out - distance out from the wall in metres
 */
export function place(house, face, side, along, w, h, depth, material, Y, out) {
  const { length, width, build, halfWidth, outset = 0 } = house;
  out += outset;
  return face == 'l'
    ? build.box(w, h, depth, material, side * (along - 0.5) * length, Y, side * (halfWidth + out))
    : build.box(depth, h, w, material, side * (length / 2 + out), Y, -side * (along - 0.5) * width);
}

/** Width and height in metres of each feature code. */
export const WINDOW_SIZES = {
  Y: [0.62, 1.1],
  T: [1, 1.5],
  t: [0.7, 1],
  S: [1.1, 1.5],
  F: [1.25, 1.2],
  G: [1.9, 1.25],
  K: [0.75, 0.4],
  k: [0.5, 0.5],
};

/**
 * Point on or in front of a wall, in the coordinates of the house.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} face - 'l' for the long wall, 'g' for the gable
 * @param {number} side - side of the house, -1 or 1
 * @param {number} along - position along the wall, 0..1
 * @param {number} out - distance out from the wall in metres
 */
export function wallPoint(house, face, side, along, out) {
  const { length, width, halfWidth, outset = 0 } = house;
  out += outset;
  return face == 'l'
    ? [side * (along - 0.5) * length, side * (halfWidth + out)]
    : [side * (length / 2 + out), -side * (along - 0.5) * width];
}

/**
 * @file What the ground is made of at a point, read from the road masks.
 */
import {
  NEAR_DEPTH,
  NEAR_WIDTH,
  NEAR_X,
  NEAR_Y,
  PARK_DEPTH,
  PARK_WIDTH,
  PARK_X,
  PARK_Y,
} from '../core/terrain.js';

/** The masks as pixels, finest first. */
const masks = [];

/**
 * Reads the masks: red is gravel, green is asphalt, and blue is setts at the crossroads.
 *
 * @param {HTMLImageElement} near - mask of the village
 * @param {HTMLImageElement} park - mask of Borreparken
 */
export function readRoadMasks(near, park) {
  for (const [image, x, y, width, depth] of [
    [near, NEAR_X, NEAR_Y, NEAR_WIDTH, NEAR_DEPTH],
    [park, PARK_X, PARK_Y, PARK_WIDTH, PARK_DEPTH],
  ]) {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const draw = canvas.getContext('2d', { willReadFrequently: true });
    draw.drawImage(image, 0, 0);
    masks.push({ x, y, width, depth, image: draw.getImageData(0, 0, image.width, image.height) });
  }
}

/**
 * Is the point on one of the flagstone paths, or on the pier? The masks do not tell them from gravel.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function hasFlagstones(x, y) {
  const churchyard = x > 43 && x < 175 && y > -30 && y < 12;
  const memorial = Math.hypot(x - 36, y + 75) < 20;
  return churchyard || memorial;
}

/**
 * What the visitor walks on.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @returns {string} `asphalt`, `stone`, `gravel` or `grass`
 */
export function surfaceAt(x, y) {
  if (x > 517 && x < 760 && y < -512) return 'stone';
  for (const mask of masks) {
    const column = Math.floor(((x - mask.x) / mask.width) * mask.image.width);
    const row = Math.floor(((mask.y - y) / mask.depth) * mask.image.height);
    if (column < 0 || row < 0 || column >= mask.image.width || row >= mask.image.height) continue;
    const [red, green, blue] = mask.image.data.subarray((row * mask.image.width + column) * 4);
    if (green > 127) return 'asphalt';
    const crossroads = x > -36 && x < 25 && y > -42 && y < -3;
    if (crossroads && blue > 127) return 'stone';
    if (red > 127) return hasFlagstones(x, y) ? 'stone' : 'gravel';
    return 'grass';
  }
  return 'grass';
}

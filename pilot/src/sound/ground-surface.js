/**
 * @file What the ground is made of at a point, read from the road masks.
 */
import { isOnChurchWalk } from '../church/flagstones.js';
import { insideChurch } from '../church/rooms/church-plan.js';

/** The masks in the order they are looked up. Each has one number for a point, which is a sum of what COVER tells. */
const masks = [];

/** What there may be at a point. */
const COVER = { gravel: 1, asphalt: 2, setts: 4, settRoad: 8 };

/**
 * Keeps only what is asked for: one byte for each point, instead of four. Asphalt without blue has setts.
 *
 * @param {Uint8ClampedArray} pixels - red, green, blue and one more for each point
 */
function readCover(pixels) {
  const cover = new Uint8Array(pixels.length / 4);
  for (let i = 0, from = 0; i < cover.length; i++, from += 4)
    cover[i] =
      (pixels[from] > 127 ? COVER.gravel : 0) +
      (pixels[from + 1] > 127 ? COVER.asphalt : 0) +
      (pixels[from + 2] > 127 ? COVER.setts : 0) +
      (pixels[from + 1] > 127 && pixels[from + 2] < 38 ? COVER.settRoad : 0);
  return cover;
}

/**
 * Reads the masks: red is gravel, green is asphalt, and blue is setts in Horten.
 *
 * @param {Array} pictures - for each mask its `image`, the `area` it covers from gridArea, `hasSetts` where its blue
 *   is setts, and `hasSettRoad` where asphalt without blue is
 */
export function readRoadMasks(pictures) {
  for (const { image, area, hasSetts, hasSettRoad } of pictures) {
    const { x, y, z: width, w: depth } = area;
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const draw = canvas.getContext('2d', { willReadFrequently: true });
    draw.drawImage(image, 0, 0);
    const cover = readCover(draw.getImageData(0, 0, image.width, image.height).data);
    masks.push({
      x,
      y,
      width,
      depth,
      hasSetts,
      hasSettRoad,
      cover,
      columns: image.width,
      rows: image.height,
    });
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
  if (insideChurch(x, y) || isOnChurchWalk(x, y)) return 'stone';
  if (x > 517 && x < 760 && y < -512) return 'stone';
  for (const mask of masks) {
    const column = Math.floor(((x - mask.x) / mask.width) * mask.columns);
    const row = Math.floor(((mask.y - y) / mask.depth) * mask.rows);
    if (column < 0 || row < 0 || column >= mask.columns || row >= mask.rows) continue;
    const cover = mask.cover[row * mask.columns + column];
    if (mask.hasSettRoad && cover & COVER.settRoad) return 'stone';
    if (cover & COVER.asphalt) return 'asphalt';
    if (mask.hasSetts && cover & COVER.setts) return 'stone';
    if (cover & COVER.gravel) return hasFlagstones(x, y) ? 'stone' : 'gravel';
    return 'grass';
  }
  return 'grass';
}

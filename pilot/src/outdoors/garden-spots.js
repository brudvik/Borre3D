/**
 * @file Finds free places around the houses for the small things in the gardens.
 */
import { SCENE } from '../core/helpers.js';
import { surfaceAt } from '../sound/ground-surface.js';
import { isFree } from '../visitor/collision.js';

/** Trees and bushes in a grid of 10 m, so that only the nearest are looked at. */
let plants = null;

/** Name of the cell a point is in. */
const cellOf = (x, y) => `${Math.floor(x / 10)},${Math.floor(y / 10)}`;

/**
 * Is there a tree or a bush nearer than a distance?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} distance - up to 10 metres
 */
function hasPlant(x, y, distance) {
  if (!plants) {
    plants = new Map();
    for (const [, px, py] of [...SCENE.trees, ...SCENE.bushes]) {
      const cell = cellOf(px, py);
      if (!plants.has(cell)) plants.set(cell, []);
      plants.get(cell).push([px, py]);
    }
  }
  for (const i of [-10, 0, 10])
    for (const j of [-10, 0, 10])
      for (const [px, py] of plants.get(cellOf(x + i, y + j)) ?? [])
        if (Math.hypot(px - x, py - y) < distance) return true;
  return false;
}

/**
 * Is the point among the graves, or on the grass between them and the nearest house?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
const isChurchyard = (x, y) => x > 43 && x < 175 && y > -30 && y < 21;

/**
 * Is there room for something on the grass?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction in radians
 * @param {number} length - half the length in metres
 * @param {number} width - half the width in metres
 */
export function hasRoom(x, y, angle, length, width) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  for (let a = -1; a <= 1; a += 0.25)
    for (const b of [-1, 0, 1]) {
      const px = x + cos * a * length - sin * b * width;
      const py = y + sin * a * length + cos * b * width;
      if (isChurchyard(px, py) || !isFree(px, py) || surfaceAt(px, py) != 'grass') return false;
    }
  return !hasPlant(x, y, Math.max(1.2, length));
}

/**
 * A point beside a house, given along and out from a wall.
 *
 * @param {number[]} box - x, y, angle, length and width of the house
 * @param {number} along - metres along the wall from the middle
 * @param {number} out - metres out from the wall; the sign picks the side
 * @returns {number[]} metres east and north
 */
export function besideHouse([x, y, angle, , width], along, out) {
  const across = Math.sign(out) * (width / 2) + out;
  return [
    x + Math.cos(angle) * along - Math.sin(angle) * across,
    y + Math.sin(angle) * along + Math.cos(angle) * across,
  ];
}

/**
 * The nearest road from a point, where something can stand beside it.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @returns {?{x: number, y: number, angle: number}} a point on the grass, and the direction towards the road
 */
export function besideRoad(x, y) {
  for (let distance = 6; distance < 32; distance += 0.5)
    for (let k = 0; k < 36; k++) {
      const angle = (k * Math.PI) / 18;
      const [px, py] = [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance];
      if (surfaceAt(px, py) == 'grass') continue;
      const [sx, sy] = [px - Math.cos(angle) * 1.1, py - Math.sin(angle) * 1.1];
      if (hasRoom(sx, sy, angle, 0.35, 0.35)) return { x: sx, y: sy, angle };
    }
  return null;
}

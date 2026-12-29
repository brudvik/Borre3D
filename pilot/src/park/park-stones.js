/**
 * @file The gate pillars in Borreparken: squared blocks with a boulder on top.
 */
import { createBuilder } from '../core/builder.js';
import { mortar } from '../outdoors/dry-wall.js';
import { layStones, stoneBetween } from '../outdoors/stones.js';

/**
 * A pillar of squared blocks with a boulder on top.
 *
 * @param {Object} pillar - place and measurements
 * @param {number} pillar.x - metres east of the origin
 * @param {number} pillar.y - metres north of the origin
 * @param {number} pillar.z - height of the ground
 * @param {number} pillar.angle - direction of the wall in radians
 * @param {number} pillar.length - metres along the wall
 * @param {number} pillar.thickness - metres across the wall
 * @param {number} pillar.height - metres up to the boulder
 * @param {number[]} boulder - length, height and thickness of the boulder
 */
export function buildPillar({ x, y, z, angle, length, thickness, height }, boulder) {
  const blocks = [],
    // the largest blocks lie at the bottom
    courses = [0.34, 0.31, 0.25, 0.18].map((share) => share * height),
    [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    build = createBuilder(x, y, z, angle);
  build.box(length - 0.16, height + 0.3, thickness - 0.16, mortar, 0, -0.35, 0);
  build.finish();
  let bottom = -0.05;
  for (const tall of courses) {
    for (const side of [-1, 1])
      for (let at = 0; at < length - 0.05;) {
        let long = stoneBetween(0.3, 0.78);
        if (length - at - long < 0.3) long = length - at;
        const along = at + long / 2 - length / 2,
          across = (side * thickness) / 4;
        blocks.push([
          x + cos * along + sin * across,
          y + sin * along - cos * across,
          z + bottom + tall / 2 + stoneBetween(-0.02, 0.02),
          long * 1.03,
          tall * stoneBetween(1, 1.14),
          thickness / 2 + stoneBetween(-0.02, 0.05),
          angle,
          0.05,
        ]);
        at += long;
      }
    bottom += tall;
  }
  layStones(blocks, 'block');
  const [long, tallest, thick] = boulder;
  layStones([[x, y, z + height + tallest * 0.36, long, tallest, thick, angle + 0.3, 0.1]], 'boulder');
}

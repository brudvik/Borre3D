/**
 * @file Walls of field stones without mortar: around the churchyard, along Borreparken and in the gardens.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { layStones, stoneBetween } from './stones.js';

/** The dark gaps and small stones between the large ones. */
export const mortar = paint('#5d5a53', { kind: STONE.rubble });

/**
 * Makes a function that gives the place and the direction at a distance along a line.
 *
 * @param {number[][]} line - points in metres
 */
function followLine(line) {
  const lengths = line.slice(1).map(([x, y], i) => Math.hypot(x - line[i][0], y - line[i][1])),
    total = lengths.reduce((sum, length) => sum + length, 0);
  const at = (distance) => {
    let i = 0;
    while (i < lengths.length - 1 && distance > lengths[i]) distance -= lengths[i++];
    const [[ax, ay], [bx, by]] = [line[i], line[i + 1]],
      share = distance / lengths[i];
    return [ax + (bx - ax) * share, ay + (by - ay) * share, Math.atan2(by - ay, bx - ax)];
  };
  return { total, at };
}

/**
 * How high each course of a wall is, from the ground up. The largest stones lie at the bottom.
 *
 * @param {number} high - of the wall in metres
 */
function wallCourses(high) {
  const courses = [];
  for (let sum = 0, next = Math.min(0.4, high * 0.6); sum < high - 0.1; next *= 0.84) {
    courses.push(next);
    sum += next;
  }
  const share = high / courses.reduce((a, b) => a + b, 0);
  return courses.map((course) => course * share);
}

/**
 * Lays a wall of field stones without mortar, and stops the visitor there.
 *
 * @param {number[][]} line - points in metres
 * @param {Object} [options]
 * @param {number} [options.high] - metres
 * @param {number} [options.thick] - metres
 * @param {function(number, number): boolean} [options.isOpen] - whether there is a gap in the wall at a place
 * @param {number} [options.foot] - metres above the sea, for a wall that is level and holds back a slope
 */
export function layDryWall(line, { high = 1, thick = 0.62, isOpen = () => false, foot } = {}) {
  const footing = (x, y) => foot ?? groundHeight(x, y);
  const [stones, pins, core] = [[], [], createBuilder(0, 0, 0, 0)];
  const { total, at } = followLine(line);
  const pieces = Math.max(1, Math.round(total));
  for (let i = 0; i < pieces; i++) {
    const [x, y, direction] = at(((i + 0.5) * total) / pieces);
    if (isOpen(x, y)) continue;
    const ground = footing(x, y) - 0.3;
    core.box(total / pieces + 0.04, high + 0.22, thick - 0.26, mortar, x, ground, -y, 0, direction);
    obstacles.push([x, y, direction, total / pieces / 2 + 0.15, thick / 2 + 0.17]);
  }
  /** Adds a stone at a distance along the wall, a distance to the side, and a height. */
  const add = (list, along, across, up, [long, tall, deep], turn, lean) => {
    const [x, y, direction] = at(Math.max(0, Math.min(total, along)));
    if (isOpen(x, y)) return;
    const [a, b] = [x - Math.sin(direction) * across, y + Math.cos(direction) * across];
    list.push([a, b, footing(x, y) + up, long, tall, deep, direction + turn, lean]);
  };
  for (const side of [-1, 1]) {
    let bottom = -0.06;
    for (const course of wallCourses(high)) {
      for (let along = stoneBetween(0, 0.25); along < total - 0.12;) {
        const long = course * stoneBetween(0.95, 1.9);
        // the wall leans a little inwards on both sides
        const across = side * (thick / 2 - 0.12 - bottom * 0.07 + stoneBetween(-0.02, 0.03));
        const size = [long * 1.18, course * stoneBetween(1.1, 1.42), stoneBetween(0.4, 0.55)];
        const up = bottom + course / 2 + stoneBetween(-0.05, 0.05);
        add(stones, along + long / 2, across, up, size, stoneBetween(-0.14, 0.14), 0.24);
        // small stones keep the large ones in place
        if (stoneBetween(0, 1) < 0.55) {
          const small = stoneBetween(0.09, 0.17);
          const face = side * (thick / 2 + 0.04 - bottom * 0.07);
          add(
            pins,
            along + long,
            face,
            bottom + course * 0.95,
            [small * 1.5, small, small],
            stoneBetween(-1, 1),
            0.5,
          );
        }
        along += long;
      }
      bottom += course * 0.97;
    }
  }
  // the top is uneven, and here and there a stone lies askew
  for (let along = 0.2; along < total; along += stoneBetween(0.3, 0.7)) {
    const size = [stoneBetween(0.3, 0.6), stoneBetween(0.16, 0.3), stoneBetween(0.3, 0.48)];
    const isAskew = stoneBetween(0, 1) < 0.1;
    add(
      stones,
      along,
      stoneBetween(-0.16, 0.16),
      high - 0.03,
      size,
      stoneBetween(-0.7, 0.7),
      isAskew ? 0.6 : 0.12,
    );
  }
  core.finish();
  layStones(stones, 'field');
  layStones(pins, 'pebble');
}

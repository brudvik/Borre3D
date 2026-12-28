/**
 * @file The stone wall along Borreparken, laid in courses of field stones.
 *
 * The line follows the wall that still stands, seen in Kartverket's laser heights. The way it is built follows
 * Dagbladet's photos from the early 1960s and photos from 2021.
 */
import { createBuilder } from '../core/builder.js';
import { SCENE } from '../core/helpers.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { layStones, mortar, stoneBetween } from './park-stones.js';

/** Height of every course from the ground up, in metres. */
const COURSES = [0.4, 0.34, 0.28];

/** Metres between the points where the inside of the wall is joined. */
const CORE_PIECE = 1;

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
 * Builds the wall on both sides of the gate and down to the shore.
 */
export function buildParkWalls() {
  const stones = [],
    core = createBuilder(0, 0, 0, 0);
  for (const line of SCENE.parkWalls) {
    const { total, at } = followLine(line),
      pieces = Math.max(1, Math.round(total / CORE_PIECE));
    for (let i = 0; i < pieces; i++) {
      const [x, y, direction] = at(((i + 0.5) * total) / pieces);
      core.box(total / pieces, 1.02, 0.36, mortar, x, groundHeight(x, y) - 0.25, -y, 0, direction);
      obstacles.push([x, y, direction, total / pieces / 2 + 0.15, 0.55]);
    }
    for (const side of [-1, 1]) {
      let bottom = -0.06;
      for (const course of COURSES) {
        for (let along = stoneBetween(0, 0.25); along < total - 0.15;) {
          const long = stoneBetween(0.32, 0.66),
            [x, y, direction] = at(Math.min(total, along + long / 2)),
            // the wall leans a little inwards on both sides
            across = side * (0.25 - bottom * 0.06);
          stones.push([
            x - Math.sin(direction) * across,
            y + Math.cos(direction) * across,
            groundHeight(x, y) + bottom + course / 2 + stoneBetween(-0.05, 0.05),
            long * 1.16,
            course * stoneBetween(1.08, 1.42),
            stoneBetween(0.46, 0.62),
            direction + stoneBetween(-0.12, 0.12),
            0.26,
          ]);
          along += long;
        }
        bottom += course * 0.96;
      }
    }
    // loose stones on top
    for (let along = 0.3; along < total; along += stoneBetween(0.35, 0.8)) {
      const [x, y, direction] = at(along),
        across = stoneBetween(-0.2, 0.2);
      stones.push([
        x - Math.sin(direction) * across,
        y + Math.cos(direction) * across,
        groundHeight(x, y) + 0.96,
        stoneBetween(0.34, 0.6),
        stoneBetween(0.18, 0.3),
        stoneBetween(0.3, 0.48),
        direction + stoneBetween(-0.7, 0.7),
      ]);
    }
  }
  core.finish();
  layStones(stones, 'field');
}

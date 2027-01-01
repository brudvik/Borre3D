/**
 * @file What stands in the market gardens, long rows of hotbeds under glass and greenhouses, and basins for water.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { buildGlasshouse } from '../outdoors/nursery.js';
import { sharedTile } from './house-types.js';

/** Tarred boards around the hotbeds. */
const FRAME_BOARDS = paint('#6d6459', { kind: 1 });

/** The panes over the hotbeds, with plants below. */
const FRAME_PANES = paint('#8fa39b', { side: 2 });

/** Panes painted with chalk against the sun. */
const CHALKED_PANES = paint('#e4e4dd', { side: 2 });

/** The edge of a basin, and the still water in it. */
const [BASIN_EDGE, BASIN_WATER] = [
  paint('#b7b3a8', { roughness: 0.9 }),
  paint('#2b3a38', { roughness: 0.06 }),
];

/** Width of a row of hotbeds and of one pane, in metres. */
const [BED_WIDTH, PANE_LENGTH] = [1.5, 1];

/**
 * Builds rows of hotbeds side by side. The panes fall to the south, where the sun is.
 *
 * @param {Array} beds - x and y of the middle, the angle and length of the rows, and metres from one row to the next
 *   for each row, measured from the middle to the left, and `white` when the panes are whitewashed
 */
export function buildHotbeds([x, y, angle, length, rows, cover]) {
  for (const row of rows) {
    const [east, north] = [x - Math.sin(angle) * row, y + Math.cos(angle) * row];
    // in short lengths that follow the ground
    const count = Math.max(1, Math.round(length / 6));
    for (let i = 0; i < count; i++) {
      const along = ((i + 0.5) / count - 0.5) * length;
      const [a, b] = [east + Math.cos(angle) * along, north + Math.sin(angle) * along];
      const build = createBuilder(a, b, groundHeight(a, b), angle, sharedTile(a, b));
      const long = length / count - 0.25;
      for (const [Z, high] of [
        [-BED_WIDTH / 2, 0.42],
        [BED_WIDTH / 2, 0.26],
      ])
        build.box(long, high + 0.4, 0.06, FRAME_BOARDS, 0, -0.4, Z);
      for (const X of [-long / 2, long / 2]) build.box(0.06, 0.66, BED_WIDTH, FRAME_BOARDS, X, -0.4, 0);
      const corners = [-1, 1].flatMap((e) =>
        [-1, 1].map((f) => [(e * long) / 2, 0.35 - f * 0.085, f * 0.75]),
      );
      build.face(
        cover == 'white' ? CHALKED_PANES : FRAME_PANES,
        corners[0],
        corners[1],
        corners[3],
        corners[2],
      );
      const panes = Math.round(long / PANE_LENGTH);
      const tilt = Math.atan2(0.17, BED_WIDTH);
      for (let k = 0; k <= panes; k++)
        build.box(0.06, 0.05, BED_WIDTH + 0.04, whitePaint, (k / panes - 0.5) * long, 0.34, 0, tilt);
      obstacles.push([a, b, angle, long / 2 + 0.2, BED_WIDTH / 2 + 0.15]);
    }
  }
}

/**
 * Builds a greenhouse from the file of a house.
 *
 * @param {Array} glasshouse - the middle of both ends, the width, and the share of the roof that is whitewashed
 */
export const buildTownGlasshouse = ([a, b, width, whitewashed]) => buildGlasshouse(a, b, width, whitewashed);

/**
 * Builds a basin in a garden: a low edge of masonry, with water inside.
 *
 * @param {Array} basin - x and y of the middle, angle, length, width, and how high the edge is above the ground
 */
export function buildBasin([x, y, angle, length, width, height]) {
  const wall = 0.3;
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  for (const e of [-1, 1]) {
    build.box(length, height + 0.6, wall, BASIN_EDGE, 0, -0.6, (e * (width - wall)) / 2);
    build.box(wall, height + 0.6, width - 2 * wall, BASIN_EDGE, (e * (length - wall)) / 2, -0.6, 0);
  }
  build.box(length - 2 * wall, 0.6, width - 2 * wall, BASIN_WATER, 0, height - 0.72, 0);
  obstacles.push([x, y, angle, length / 2 + 0.2, width / 2 + 0.2]);
}

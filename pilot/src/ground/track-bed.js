/**
 * @file Digs a bed for the railway, so that the ground never lies above the ballast.
 *
 * The points of the terrain are 2 metres apart or more. In a cutting, the ground between a point on the slope and a
 * point beside the track would cover the ballast.
 */
import { smoothstep } from '../core/helpers.js';
import { trackAt } from '../railway/alignment.js';
import { ASPHALT_TOP, besideCrossingRoad, sunkInStreet } from '../railway/crossings.js';

/** Metres from the middle of the track to the edge of the bed. The top of the ballast ends at 1.65 metres. */
const BED_HALF_WIDTH = 1.8;

/** Lines along the bed where the ground is measured. */
const LINES = 9;

/** How far the ground may reach above the level of the track. The ballast is 0.13 metres high. */
const HIGHEST = 0.02;

/** How far the road reaches above the level of the track at a crossing. The top of the planks is at 0.28 metres. */
const ROAD_AT_PLANKS = 0.23;

/** Metres from the middle of the track where the road is level with the planks, and where it has come down again. */
const [ROAD_LEVEL, ROAD_DOWN] = [3.2, 8];

/** Metres along the track from the edge of the road to where the ballast is bare. */
const ROAD_EDGE = 2.5;

/** The same where the road has asphalt between the rails. */
const PAVED_EDGE = 1;

/** Metres from the middle of the track where paved road is level with the rails, and where it is as it was. */
const [PAVED_LEVEL, PAVED_DOWN] = [2.1, 11];

/** Metres from the middle of the track where the ground beside a paved road falls towards it, and how steeply. */
const [VERGE, VERGE_SLOPE] = [7, 0.12];

/** Metres beside paved road where the ground goes over into how it was. */
const PAVED_SIDE = 3;

/** Digging in one place lowers the ground beside it too, so a few rounds are enough. */
const ROUNDS = 12;

/**
 * The corners of the terrain triangle below a point, and how much each of them counts there.
 *
 * @param {Object} grid - terrain grid
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @returns {number[][]} column, row and weight of each corner, or nothing outside the grid
 */
function triangleAt(grid, x, y) {
  const [column, row] = [(x - grid.x0) / grid.d, (grid.y0 - y) / grid.d];
  if (column < 0 || row < 0 || column >= grid.nx - 1 || row >= grid.ny - 1) return [];
  const [i, j] = [Math.floor(column), Math.floor(row)];
  const [u, v] = [column - i, row - j];
  const shared = [
    [i + 1, j],
    [i, j + 1],
  ];
  if (u + v <= 1)
    return [
      [i, j, 1 - u - v],
      [...shared[0], u],
      [...shared[1], v],
    ];
  return [
    [i + 1, j + 1, u + v - 1],
    [...shared[0], 1 - v],
    [...shared[1], 1 - u],
  ];
}

/**
 * Height in metres of one terrain mesh as it is drawn, or minus infinity outside it.
 *
 * @param {Object} layer - from GROUND_LAYERS
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function drawnHeight({ grid, lowerBy }, x, y) {
  const corners = triangleAt(grid, x, y);
  if (!corners.length) return -Infinity;
  return corners.reduce(
    (sum, [i, j, weight]) =>
      sum + weight * (grid.H[j * grid.nx + i] / 100 - lowerBy(grid.x0 + i * grid.d, grid.y0 - j * grid.d)),
    0,
  );
}

/**
 * How far the ground may reach above the level of the track at a point in its bed.
 *
 * @param {Object[]} crossings - LEVEL_CROSSINGS
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function highestAt(crossings, x, y) {
  return crossings.reduce((highest, crossing) => {
    const isPaved = crossing.heading !== undefined;
    const [road, edge] = isPaved ? [ASPHALT_TOP + 0.01, PAVED_EDGE] : [ROAD_AT_PLANKS, ROAD_EDGE];
    const outside = smoothstep(0, edge, besideCrossingRoad(crossing, x, y));
    return Math.max(highest, road + (HIGHEST - road) * outside);
  }, HIGHEST);
}

/**
 * Points across and along the bed of a track: metres east and north, and how high the ground may reach there.
 *
 * @param {Object} track - from createTrack
 * @param {Object[]} crossings - LEVEL_CROSSINGS
 */
export function bedPoints(track, crossings) {
  const points = [];
  for (let s = 0; s <= track.length; s += 0.5) {
    const [x, y, level, angle] = track.at(s);
    for (let line = 0; line < LINES; line++) {
      const across = BED_HALF_WIDTH * ((2 * line) / (LINES - 1) - 1);
      const place = [x - Math.sin(angle) * across, y + Math.cos(angle) * across];
      const highest = highestAt(crossings, ...place);
      const sunk = sunkInStreet(x, y);
      points.push([...place, level + highest + (ASPHALT_TOP + 0.01 - highest) * sunk]);
    }
  }
  return points;
}

/**
 * Lets the road rise to the planks on both sides of a crossing.
 *
 * @param {Object} layer - from GROUND_LAYERS
 * @param {number[]} place - from track.at: metres east and north, level and direction of the track
 * @param {number} width - width of the road in metres
 */
function raiseRoad({ grid, lowerBy }, [x, y, level, angle], width) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  for (let j = 0; j < grid.ny; j++)
    for (let i = 0; i < grid.nx; i++) {
      const [dx, dy] = [grid.x0 + i * grid.d - x, grid.y0 - j * grid.d - y];
      if (Math.abs(dx) + Math.abs(dy) > 20 || lowerBy(x + dx, y + dy)) continue;
      const [along, across] = [Math.abs(dx * cos + dy * sin), Math.abs(dy * cos - dx * sin)];
      const share = 1 - smoothstep(ROAD_LEVEL, ROAD_DOWN, across);
      if (along > width / 2 + ROAD_EDGE / 2 || !share) continue;
      const height = grid.H[j * grid.nx + i] / 100;
      const rise = Math.max(0, level + ROAD_AT_PLANKS - height) * share;
      grid.H[j * grid.nx + i] += Math.round(rise * 100);
    }
}

/**
 * Lets a paved road run smoothly up to the rails and over them, all the way across, however sharp the angle is.
 *
 * @param {Object} layer - from GROUND_LAYERS
 * @param {Object} track - from createTrack
 * @param {Object} crossing - from LEVEL_CROSSINGS, with a heading
 */
function paveRoad({ grid }, track, crossing) {
  const middle = track.distanceAt(...crossing.at);
  const rails = Array.from({ length: 121 }, (_, i) => track.at(middle - 30 + i / 2));
  for (let j = 0; j < grid.ny; j++)
    for (let i = 0; i < grid.nx; i++) {
      const [x, y] = [grid.x0 + i * grid.d, grid.y0 - j * grid.d];
      const beside = besideCrossingRoad(crossing, x, y);
      if (Math.hypot(x - crossing.at[0], y - crossing.at[1]) > 34) continue;
      const nearest = rails.reduce((best, rail) =>
        Math.hypot(rail[0] - x, rail[1] - y) < Math.hypot(best[0] - x, best[1] - y) ? rail : best,
      );
      const away = Math.hypot(nearest[0] - x, nearest[1] - y);
      const share = (1 - smoothstep(PAVED_LEVEL, PAVED_DOWN, away)) * (1 - smoothstep(0, PAVED_SIDE, beside));
      const before = grid.H[j * grid.nx + i];
      const road = before + ((nearest[2] + ASPHALT_TOP) * 100 - before) * share;
      // beside the road the ground falls gently towards the ballast, so that no pit shows at the edge of the asphalt
      const verge = nearest[2] + HIGHEST + Math.max(0, away - BED_HALF_WIDTH) * VERGE_SLOPE;
      const highest = nearest[2] + ASPHALT_TOP;
      const limit = verge + Math.max(0, highest - verge) * (1 - smoothstep(0, PAVED_SIDE / 2, beside));
      grid.H[j * grid.nx + i] = Math.round(away < VERGE && beside > 0 ? Math.min(road, limit * 100) : road);
    }
}

/**
 * Lowers one terrain mesh until it is below all the points, and no more than it takes.
 *
 * @param {Object} layer - from GROUND_LAYERS
 * @param {number[][]} points - metres east and north, and how high the ground may reach there
 */
function digBelow(layer, points) {
  const { grid } = layer;
  let tooHigh = points;
  for (let round = 0; round < ROUNDS && tooHigh.length; round++)
    tooHigh = tooHigh.filter(([x, y, highest]) => {
      const excess = drawnHeight(layer, x, y) - highest;
      if (excess <= 0) return false;
      const corners = triangleAt(grid, x, y);
      const share = excess / corners.reduce((sum, [, , weight]) => sum + weight * weight, 0);
      for (const [i, j, weight] of corners) grid.H[j * grid.nx + i] -= Math.ceil(share * weight * 100);
      return true;
    });
}

/**
 * Keeps the coarse terrain in the distance below the roads. Near the edge of the detailed terrain it would show above.
 *
 * @param {Object[]} layers - GROUND_LAYERS
 * @param {number[][][]} roads - lines of points, metres east and north
 */
export function digBelowRoads(layers, roads) {
  const detailed = layers.filter(({ grid }) => grid.d < 20);
  const points = [];
  for (const road of roads)
    for (let i = 1; i < road.length; i++) {
      const [[x0, y0], [x1, y1]] = [road[i - 1], road[i]];
      const length = Math.hypot(x1 - x0, y1 - y0);
      const [east, north] = [(x1 - x0) / length, (y1 - y0) / length];
      for (let along = 0; along < length; along += 3)
        for (const across of [-6, -3, 0, 3, 6]) {
          const place = [x0 + east * along - north * across, y0 + north * along + east * across];
          const ground = Math.max(...detailed.map((layer) => drawnHeight(layer, ...place)));
          if (ground > -Infinity) points.push([...place, ground - 0.15]);
        }
    }
  for (const layer of layers) if (!detailed.includes(layer)) digBelow(layer, points);
}

/**
 * Lets the border of a small, fine tile meet the tile around it again. The digging lowers the two by different amounts,
 * and then a crack shows between them.
 *
 * @param {Object} fine - grid of the small tile
 * @param {Object} whole - grid of the tile around it, whose points lie on the same lines
 */
function closeSeam(fine, whole) {
  const step = Math.round(whole.d / fine.d);
  const pointOfWhole = (i, j) => {
    const column = Math.round((fine.x0 + i * fine.d - whole.x0) / whole.d);
    return Math.round((whole.y0 - fine.y0 + j * fine.d) / whole.d) * whole.nx + column;
  };
  const join = (count, place) => {
    for (let k = 0; k + step < count; k += step) {
      const ends = [place(k), place(k + step)].map(([i, j]) => [j * fine.nx + i, pointOfWhole(i, j)]);
      for (const [inner, outer] of ends)
        fine.H[inner] = whole.H[outer] = Math.min(fine.H[inner], whole.H[outer]);
      const [from, to] = ends.map(([inner]) => fine.H[inner]);
      for (let part = 1; part < step; part++) {
        const [i, j] = place(k + part);
        fine.H[j * fine.nx + i] = from + ((to - from) * part) / step;
      }
    }
  };
  for (const j of [0, fine.ny - 1]) join(fine.nx, (i) => [i, j]);
  for (const i of [0, fine.nx - 1]) join(fine.ny, (j) => [i, j]);
}

/**
 * Lowers the ground below the tracks, and no more than it takes. At the crossings the road reaches the planks.
 *
 * @param {Object[]} layers - GROUND_LAYERS
 * @param {Object[]} tracks - from createTrack; the first one is the Horten line, which Raveien crosses
 * @param {Object[]} crossings - LEVEL_CROSSINGS
 */
export function digTrackBeds(layers, tracks, crossings) {
  // every track is laid before the first spade goes in, because it follows the ground
  const points = tracks.map((track) => bedPoints(track, crossings)).flat();
  const open = crossings.filter(({ heading }) => heading === undefined);
  const paved = crossings.filter((crossing) => !open.includes(crossing));
  const places = open.map(({ at }) => {
    const [track, s] = trackAt(tracks, at);
    return track.at(s);
  });
  for (const layer of layers) {
    if (layer.grid.d < 20) {
      open.forEach(({ width }, i) => raiseRoad(layer, places[i], width));
      for (const crossing of paved) paveRoad(layer, tracks[0], crossing);
    }
    digBelow(layer, points);
  }
  const grids = layers.map(({ grid }) => grid);
  for (const fine of grids.filter((grid) => grid.fine)) {
    const whole = grids.find((grid) => !grid.fine && grid.picture == fine.picture);
    if (whole) closeSeam(fine, whole);
  }
}

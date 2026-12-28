/**
 * @file Digs a bed for the railway, so that the ground never lies above the ballast.
 *
 * The points of the terrain are 2 metres apart or more. In a cutting, the ground between a point on the slope and a
 * point beside the track would cover the ballast.
 */
import { smoothstep } from '../core/helpers.js';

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
 * Points across and along the bed of a track: metres east and north, and how high the ground may reach there.
 *
 * @param {Object} track - from createTrack
 * @param {Object[]} crossings - LEVEL_CROSSINGS
 */
export function bedPoints(track, crossings) {
  const points = [];
  for (let s = 0; s <= track.length; s += 0.5) {
    const [x, y, level, angle] = track.at(s);
    const outside = Math.min(
      ...crossings.map(({ at, width }) => Math.hypot(at[0] - x, at[1] - y) - width / 2),
    );
    const highest = level + ROAD_AT_PLANKS + (HIGHEST - ROAD_AT_PLANKS) * smoothstep(0, ROAD_EDGE, outside);
    for (let line = 0; line < LINES; line++) {
      const across = BED_HALF_WIDTH * ((2 * line) / (LINES - 1) - 1);
      points.push([x - Math.sin(angle) * across, y + Math.cos(angle) * across, highest]);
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
 * Lowers the ground below the tracks, and no more than it takes. At the crossings the road reaches the planks.
 *
 * @param {Object[]} layers - GROUND_LAYERS
 * @param {Object[]} tracks - from createTrack; the first one is the Horten line, which the roads cross
 * @param {Object[]} crossings - LEVEL_CROSSINGS
 */
export function digTrackBeds(layers, tracks, crossings) {
  // every track is laid before the first spade goes in, because it follows the ground
  const points = tracks.map((track) => bedPoints(track, crossings)).flat();
  const places = crossings.map(({ at }) => tracks[0].at(tracks[0].distanceAt(...at)));
  for (const layer of layers) {
    if (layer.grid.d < 20) crossings.forEach(({ width }, i) => raiseRoad(layer, places[i], width));
    digBelow(layer, points);
  }
}

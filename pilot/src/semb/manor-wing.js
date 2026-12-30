/**
 * @file The side wing at Semb, and the low, slanting house between it and the main house. Both are closed. The
 * wing has a steep lower roof with dormers and a flatter one above it.
 */
import { paint } from '../core/materials.js';
import { growClimber } from './manor-climbers.js';
import {
  MANOR_PLASTER,
  SEMB_TILES,
  MANOR_WHITE,
  MANOR_ZINC,
  capManorHip,
  hipManorRoof,
} from './manor-roof.js';
import { MANOR_FRAME } from './manor-windows.js';

/** The wing in the coordinates of the main house. */
const SEMB_WING = { x0: 19.35, x1: 30.25, z0: 7.65, z1: 22.35, eaves: 2.75, foot: -1.4 };

/** The low house between them: where its front starts, how it runs, and its measures. */
const LOW_HOUSE = {
  start: [10.9, 7.85],
  turn: 0.459,
  long: 9.7,
  wide: 3.9,
  eaves: 2.5,
  ridge: 4,
  foot: -1.4,
};

/** The green door in the low house, and the dark panes. */
const [LINK_DOOR, WING_GLASS] = [paint('#34423a', { roughness: 0.6 }), paint('#46525a', { roughness: 0.1 })];

/**
 * A window, given by a function that places boxes along a wall.
 *
 * @param {function(number, number, number, THREE.Material, number, number, number): void} box - width, height, depth,
 *   material, metres along the wall, height of the lower edge, and metres out from the wall
 * @param {number} at - its middle along the wall
 * @param {number[]} size - width, and lower and upper edge
 * @param {number} columns - panes across
 */
function setWingWindow(box, at, [width, y0, y1], columns) {
  const high = y1 - y0;
  box(width + 0.16, high + 0.16, 0.05, MANOR_FRAME, at, y0 - 0.08, 0.02);
  box(width, high, 0.05, WING_GLASS, at, y0, 0.035);
  for (let i = 1; i < columns; i++)
    box(
      i * 2 == columns ? 0.07 : 0.025,
      high,
      0.05,
      MANOR_FRAME,
      at - width / 2 + (width * i) / columns,
      y0,
      0.045,
    );
  for (const t of [1, 2, 3]) box(width, 0.025, 0.05, MANOR_FRAME, at, y0 + (high * t) / 4, 0.045);
  box(width + 0.26, 0.05, 0.14, MANOR_WHITE, at, y0 - 0.12, 0.06);
}

/**
 * Boxes along a wall of the wing.
 *
 * @param {Object} build - builder
 * @param {'x0'|'x1'|'z1'} wall - which wall
 */
function alongWing(build, wall) {
  const out = wall == 'x0' ? -1 : 1;
  return (w, h, d, material, u, y, v) =>
    wall == 'z1'
      ? build.box(w, h, d, material, u, y, SEMB_WING.z1 + v)
      : build.box(d, h, w, material, SEMB_WING[wall] + out * v, y, u);
}

/**
 * A dormer with a double window and a small flat roof.
 *
 * @param {Function} box - from alongWing
 * @param {number} at - its middle along the wall
 */
function raiseWingDormer(box, at) {
  const [foot, high] = [3.3, 1.3];
  box(1.65, high, 1.6, MANOR_WHITE, at, foot, -0.72);
  box(1.95, 0.1, 1.9, SEMB_TILES, at, foot + high, -0.75);
  const shifted = (w, h, d, material, u, y, v) => box(w, h, d, material, u, y, v + 0.08);
  setWingWindow(shifted, at, [1.3, foot + 0.2, foot + 1.15], 4);
}

/**
 * The wing, with a chimney in the middle of its roof.
 *
 * @param {Object} build - builder
 */
function raiseWing(build) {
  const { x0, x1, z0, z1, eaves, foot } = SEMB_WING;
  const [X, Z, long, wide] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0];
  build.box(long, eaves - foot, wide, MANOR_PLASTER, X, foot, Z);
  build.box(long + 0.3, 0.16, wide + 0.3, MANOR_WHITE, X, eaves - 0.14, Z);
  build.obstruct(X, Z, long / 2 + 0.3, wide / 2 + 0.3);
  const ring = (out, y) => ({ x0: x0 - out, x1: x1 + out, z0: z0 - out, z1: z1 + out, y });
  const [edge, bend] = [ring(0.45, eaves), ring(-0.75, 4.95)];
  const ridge = [
    [X, 7.6, z0 + 5.6],
    [X, 7.6, z1 - 5.6],
  ];
  hipManorRoof(build, SEMB_TILES, edge, bend, ridge);
  capManorHip(build, SEMB_TILES, ridge);
  for (const sx of ['x0', 'x1'])
    for (const [i, sz] of ['z0', 'z1'].entries())
      capManorHip(build, SEMB_TILES, [[edge[sx], edge.y, edge[sz]], [bend[sx], bend.y, bend[sz]], ridge[i]]);
  build.box(1.25, 1.6, 0.75, MANOR_PLASTER, X, 6.8, Z);
  build.box(1.35, 0.08, 0.85, MANOR_ZINC, X, 8.4, Z);
  // those towards the yard are seen between the trees on the photos, and the others are assumed
  const [south, east, north] = ['x0', 'z1', 'x1'].map((wall) => alongWing(build, wall));
  for (const [at, width] of [
    [14.2, 1.3],
    [17.4, 1.6],
    [20.4, 1.3],
  ])
    setWingWindow(south, at, [width, 0.85, 2.15], 4);
  for (const at of [X - 2.6, X + 2.6]) setWingWindow(east, at, [1.3, 0.85, 2.15], 4);
  for (const at of [Z - 4.6, Z, Z + 4.6]) setWingWindow(north, at, [1.1, 0.85, 2.15], 2);
  for (const at of [13.4, 18.6]) raiseWingDormer(south, at);
  raiseWingDormer(east, X);
  raiseWingDormer(north, Z);
}

/**
 * The low house with a door in the middle.
 *
 * @param {Object} build - builder
 */
function raiseLowHouse(build) {
  const { start, turn, long, wide, eaves, ridge, foot } = LOW_HOUSE;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  // u runs along the front, and v out of it
  const at = (u, v) => [start[0] + cos * u - sin * v, start[1] + sin * u + cos * v];
  const box = (w, h, d, material, u, y, v) => {
    const [X, Z] = at(u, v);
    build.box(w, h, d, material, X, y, Z, 0, -turn);
  };
  box(long, eaves - foot, 0.3, MANOR_PLASTER, long / 2, foot, -0.15);
  // the back wall starts where it meets the gable of the main house
  box(long + 1.5, eaves - foot, 0.3, MANOR_PLASTER, long / 2 + 1.3, foot, -wide + 0.15);
  box(long, 0.12, 0.24, MANOR_WHITE, long / 2 + 0.05, eaves - 0.12, 0.08);
  const [slope, over] = [(ridge - eaves) / (wide / 2), 0.42];
  for (const s of [-1, 1]) {
    const edge = -wide / 2 + s * (wide / 2 + over);
    // the roof begins at the wall of the main house, which it meets at a slant
    const from = (v) => (sin * v) / cos + 0.02;
    const point = (u, y, v) => {
      const [X, Z] = at(u, v);
      return [X, y, Z];
    };
    const low = eaves - over * slope + 0.12;
    build.face(
      SEMB_TILES,
      point(from(edge), low, edge),
      point(long + 0.6, low, edge),
      point(long + 1.4, ridge + 0.12, -wide / 2),
      point(from(-wide / 2), ridge + 0.12, -wide / 2),
    );
    if (s > 0) box(long - 0.4, 0.1, 0.12, MANOR_WHITE, long / 2 + 0.2, low - 0.08, edge + 0.04);
  }
  setWingWindow(box, 2.5, [1.05, 0.95, 2.1], 4);
  setWingWindow(box, 8, [1.05, 0.95, 2.1], 4);
  box(1.16, 2.3, 0.08, MANOR_WHITE, 5.4, -0.3, 0.02);
  box(0.94, 2.16, 0.06, LINK_DOOR, 5.4, -0.28, 0.05);
  for (const y of [0, 1.05]) box(0.66, 0.8, 0.05, LINK_DOOR, 5.4, y, 0.075);
  box(1.4, 0.7, 0.5, MANOR_WHITE, 5.4, -0.95, 0.3);
  for (const u of [3.7, 6.7, 9]) {
    const [X, Z] = at(u, 0);
    growClimber(build, 'l', [X, -0.6, Z + 0.35], [0.8, 2.1], 1);
  }
  for (const u of [1.2, 3.2, 5.2, 7.2, 9]) build.obstruct(...at(u, -wide / 2), 1.6, wide / 2 + 0.3);
}

/**
 * Builds the wing and the low house.
 *
 * @param {Object} build - builder of the main house
 */
export function buildManorWing(build) {
  raiseWing(build);
  raiseLowHouse(build);
}

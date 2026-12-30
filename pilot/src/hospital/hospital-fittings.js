/**
 * @file What belongs to the walls inside Horten sykehus: frames, doors that stand open, radiators, and green
 * tiles.
 *
 * Gjengangeren told on 23 April 1954 that the frames of the doors were shielded, so that beds and trolleys did
 * not harm them, and that the tiles in the operating theatres were green, so that they did not reflect the
 * light. The rest is assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { openWall } from '../core/open-walls.js';
import { NORTH_PASSAGE, WARD_CORRIDOR } from './hospital-plan.js';
import { DOOR_TOP } from './hospital-walls.js';

/** Height of the tiles in the theatres. */
const TILED = 2.1;

/**
 * A door that stands open into its room, with a frame around the opening.
 *
 * @param {Object} house - the storey
 * @param {Object} wall - the wall beside a corridor
 * @param {{at: number, width: number}} opening - the doorway
 */
function hangOpenDoor(house, { side, at }, { at: middle, width }) {
  const { floor } = house.look;
  const frame = indoorPaint(house.name, '#8d8a7c', { roughness: 0.45 });
  const leaf = indoorPaint(house.name, '#c3a077', { roughness: 0.5 });
  const steel = indoorPaint(house.name, '#b9bdbb', { metalness: 0.6, roughness: 0.3 });
  const into = at == WARD_CORRIDOR.z1 || at == NORTH_PASSAGE.x1 ? 1 : -1;
  const box = (w, h, d, material, u, y, v) =>
    side == 'l'
      ? house.inner.box(w, h, d, material, middle + u, floor + y, at + into * v)
      : house.inner.box(d, h, w, material, at + into * v, floor + y, middle + u);
  const half = width / 2;
  for (const e of [-1, 1]) box(0.07, DOOR_TOP, 0.2, frame, e * (half - 0.02), 0, 0);
  box(width + 0.1, 0.07, 0.2, frame, 0, DOOR_TOP - 0.05, 0);
  // two leaves in the wide doors to the theatres and the kitchen
  const long = width > 1.5 ? half - 0.04 : width - 0.06;
  for (const e of width > 1.5 ? [-1, 1] : [-1]) {
    const u = e * (half - 0.08);
    box(0.045, DOOR_TOP - 0.06, long, leaf, u, 0.02, 0.1 + long / 2);
    box(0.055, 0.28, long - 0.06, steel, u, 0.06, 0.1 + long / 2);
    box(0.13, 0.025, 0.11, steel, u, 1.02, 0.02 + long);
  }
}

/**
 * The pale frame of a window inside, and the radiator below it.
 *
 * @param {Object} house - the storey
 * @param {Object} wall - an outer wall
 * @param {{at: number, width: number, y0: number, y1: number}} opening - the window
 */
function fitWindow(house, { side, at, out, thickness }, { at: middle, width, y0, y1 }) {
  const { floor } = house.look;
  const pale = indoorPaint(house.name, '#e4dfd0', { roughness: 0.5 });
  const face = at - out * (thickness / 2);
  const box = (w, h, d, u, y, v) =>
    side == 'l'
      ? house.inner.box(w, h, d, pale, middle + u, y, face - out * v)
      : house.inner.box(d, h, w, pale, face - out * v, y, middle + u);
  for (const e of [-1, 1]) box(0.13, y1 - y0 + 0.26, 0.05, e * (width / 2 + 0.05), y0 - 0.13, 0.03);
  box(width, 0.13, 0.05, 0, y1 - 0.01, 0.03);
  box(width + 0.3, 0.045, 0.24, 0, y0 - 0.05, 0.06);
  // the lining of the opening
  for (const e of [-1, 1]) box(0.02, y1 - y0, thickness - 0.08, e * (width / 2 - 0.025), y0, -thickness / 2);
  box(width - 0.04, 0.02, thickness - 0.08, 0, y1 - 0.04, -thickness / 2);
  if (y1 - y0 < 1.8) return;
  for (let i = 0; i < 12; i++) box(0.05, 0.46, 0.09, -0.4 + i * 0.073, floor + 0.12, 0.09);
  for (const y of [0.14, 0.52]) box(0.88, 0.03, 0.05, 0, floor + y, 0.09);
  box(0.02, 0.3, 0.02, 0.43, floor - 0.02, 0.09);
}

/**
 * Fits all doors and windows of a storey.
 *
 * @param {Object} house - the storey
 * @param {Object[]} walls - from hospitalWalls
 */
export function fitOpenings(house, walls) {
  for (const wall of walls)
    for (const opening of wall.openings ?? []) {
      if (opening.kind == 'window') fitWindow(house, wall, opening);
      else if (opening.kind == 'gap' && opening.y1 - opening.y0 == DOOR_TOP)
        hangOpenDoor(house, wall, opening);
      else if (opening.kind == 'gap' && opening.width < 2) hangOpenDoor(house, wall, opening);
    }
}

/**
 * Green tiles on the floor and up the walls of an operating theatre.
 *
 * @param {Object} room - from describeRoom in hospital-rooms.js
 */
export function tileTheatre({ house, x0, x1, wallZ, nearZ, door }) {
  const { floor } = house.look;
  const tile = indoorPaint(house.name, '#93a898', { roughness: 0.6 });
  const joint = indoorPaint(house.name, '#b4c2b6', { roughness: 0.8 });
  const [near, far] = [Math.min(wallZ, nearZ), Math.max(wallZ, nearZ)];
  house.inner.box(x1 - x0 - 0.16, 0.012, far - near, tile, (x0 + x1) / 2, floor + 0.002, (near + far) / 2);
  const count = Math.max(1, Math.round((x1 - x0) / 3.6));
  const windows = Array.from({ length: count }, (_, i) => {
    const at = x0 + ((x1 - x0) * (i + 0.5)) / count;
    return [at - 0.6, at + 0.6, floor + 0.55, floor + 3];
  });
  const doorway = [[door - 0.9, door + 0.9, floor, floor + DOOR_TOP + 0.03]];
  for (const [side, at, from, to, holes] of [
    ['l', wallZ + 0.012, x0 + 0.08, x1 - 0.08, windows],
    ['l', nearZ - 0.012, x0 + 0.08, x1 - 0.08, doorway],
    ['g', x0 + 0.085, near, far, []],
    ['g', x1 - 0.085, near, far, []],
  ]) {
    const panel = (bottom, top, thickness, material) => {
      const openings = holes
        .filter(([, , y0, y1]) => y0 < top && y1 > bottom)
        .map(([a, b, y0, y1]) => [a, b, Math.max(y0, bottom), Math.min(y1, top)]);
      const line = { side, at, from, to, bottom, top, openings };
      openWall(house.inner, line, [{ material, thickness, offset: 0 }]);
    };
    panel(floor + 0.01, floor + TILED, 0.02, tile);
    // the joints between the rows
    for (let y = 0.15; y < TILED; y += 0.15) panel(floor + y, floor + y + 0.006, 0.023, joint);
  }
}

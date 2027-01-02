/**
 * @file The walls of the old wooden school by the gymnas in Bekkegata: the gables, and the long wall towards the yard.
 *
 * They were measured in a photo that was taken from the yard to the north-west after 1970 (printed without a
 * year, photographer unknown, used for comparison). Widerøe 147215 shows the colour in 1964, pale yellow, and
 * that the gable to the south had the same kind of windows. That it was wholly like the other gable is assumed.
 */
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { bareGlass } from '../core/window-glass.js';
import { addPipeRailing } from '../ferry/ramp.js';
import { drawingBoard } from '../houses/front-board.js';
import { STONE } from '../shading/masonry.js';
import { startHouse } from './drawn-house.js';

/** Sill and height of the windows on the ground floor, the floor above and in the attic. */
const SCHOOL_ROWS = { low: [0.7, 2.05], high: [4.15, 2], attic: [6.75, 2.05], loft: [6.95, 1.4] };

/** Windows in a gable, metres from the left: row, middle, width and how many lights. */
const SCHOOL_GABLE = [
  ...[2.5, 4.6, 11.3, 13.35].flatMap((at) => [
    ['low', at, 1, 2],
    ['high', at, 1, 2],
  ]),
  ['high', 7.9, 1.45, 3],
  ['attic', 7.75, 1.45, 3],
  ['loft', 5.25, 1, 2],
  ['loft', 10.25, 1, 2],
];

/** Middles of the windows on the long wall, metres from the north, where the first two and the last stand in pairs. */
const SCHOOL_LONG = [1.4, 2.8, 4.9, 6.7, 8.5, 10.3, 12.1, 14.3, 16.2, 21.3, 22.9];

/** Downpipes on the long wall, metres from the north. */
const SCHOOL_PIPES = [0.3, 9.4, 15.2, 25.3];

/** Colours of the old school. */
const SCHOOL_PAINT = {
  casing: paint('#d6c78f', { roughness: 0.8 }),
  sash: paint('#ece9dd', { roughness: 0.6 }),
  door: paint('#5b4a38', { roughness: 0.7 }),
  iron: paint('#2f3231', { metalness: 0.3 }),
  zinc: paint('#a9aaa2', { metalness: 0.3 }),
  paper: paint('#dcd9cc', { roughness: 0.9 }),
  stairs: paint('#aaa598', { kind: STONE.concrete }),
};

/** The glass of the school, made on first use. */
let schoolGlass = null;

/** Glass without curtains, as in a classroom. */
const schoolPane = () => (schoolGlass ??= bareGlass());

/**
 * A tall window with a transom, a casing in the colour of the wall and a flat cornice on two small brackets.
 *
 * @param {Object} board - from drawingBoard
 * @param {number[]} hole - middle, sill, width and height
 * @param {number} lights - how many panes beside each other
 */
function hangSchoolWindow({ box }, [at, sill, wide, high], lights) {
  const { casing, sash } = SCHOOL_PAINT;
  const [a, b, top] = [at - wide / 2, at + wide / 2, sill + high];
  box(a - 0.14, b + 0.14, sill - 0.06, top + 0.16, 0.06, casing, 0.03);
  box(a - 0.22, b + 0.22, top + 0.16, top + 0.24, 0.2, casing, 0.1);
  box(a - 0.2, b + 0.2, sill - 0.13, sill - 0.05, 0.18, casing, 0.09);
  for (const side of [a - 0.12, b + 0.12]) box(side - 0.04, side + 0.04, top, top + 0.16, 0.12, casing, 0.06);
  box(a, b, sill, top, 0.05, sash, 0.05);
  const bar = high > 1.8 ? sill + high * 0.66 : top;
  const pane = wide / lights;
  for (let i = 0; i < lights; i++) {
    const [from, to] = [a + i * pane + 0.05, a + (i + 1) * pane - 0.05];
    box(from, to, sill + 0.06, bar - 0.05, 0.04, schoolPane(), 0.06);
    if (bar < top) box(from, to, bar + 0.05, top - 0.06, 0.04, schoolPane(), 0.06);
  }
}

/**
 * The belt below the windows, which stops at the doors.
 *
 * @param {Object} board - from drawingBoard
 * @param {number[]} [door] - where the door begins and ends
 */
function runSchoolBelt(board, [from, to] = [0, 0]) {
  for (const [a, b] of [
    [0, from],
    [to, board.long],
  ])
    if (b > a) board.box(a, b, -0.02, 0.1, 0.09, SCHOOL_PAINT.casing, 0.05);
}

/**
 * The windows and the belts of one gable.
 *
 * @param {Object} board - from drawingBoard
 */
function dressSchoolGable(board) {
  for (const [row, at, wide, lights] of SCHOOL_GABLE) {
    const [sill, high] = SCHOOL_ROWS[row];
    hangSchoolWindow(board, [at, sill, wide, high], lights);
  }
  for (const low of [2.95, 6.36]) board.box(0, board.long, low, low + 0.1, 0.09, SCHOOL_PAINT.casing, 0.05);
}

/**
 * The entrance in the north gable: two doors with a transom, the landing, the steps and the railings of iron.
 *
 * @param {Object} house - from startHouse
 * @param {Object} board - of the gable
 */
function buildSchoolSteps(house, board) {
  const { casing, door, iron, stairs } = SCHOOL_PAINT;
  const { build, box: place } = house;
  const at = 7.9;
  board.box(at - 0.95, at + 0.95, -0.05, 2.9, 0.07, casing, 0.03);
  board.box(at - 0.8, at + 0.8, 0, 2.75, 0.06, door, 0.05);
  for (const u of [-0.4, 0.4]) board.box(at + u - 0.26, at + u + 0.26, 0.85, 1.85, 0.05, schoolPane(), 0.07);
  for (const u of [-0.52, 0, 0.52])
    board.box(at + u - 0.22, at + u + 0.22, 2.12, 2.65, 0.05, schoolPane(), 0.07);
  board.box(at - 0.02, at + 0.02, 0, 2.05, 0.05, iron, 0.08);
  const [X, , Z] = board.point(at, 0, 3.6);
  const [cos, sin] = [Math.cos(place[2]), Math.sin(place[2])];
  const ground = groundHeight(place[0] + cos * X + sin * Z, place[1] + sin * X - cos * Z) - place[5];
  const steps = Math.max(2, Math.round(-ground / 0.165));
  board.box(at - 1.35, at + 1.35, ground - 0.3, 0, 1.3, stairs, 0.65);
  for (let i = 1; i < steps; i++) {
    const top = (ground * i) / steps;
    board.box(at - 1.35, at + 1.35, ground - 0.3, top, 0.31, stairs, 1.3 + (i - 0.5) * 0.3);
  }
  const foot = 1.3 + (steps - 1) * 0.3;
  for (const side of [-1.28, 1.28]) {
    const rail = (out, up) => board.point(at + side, up, out);
    addPipeRailing(build, rail(0.1, 0), rail(1.25, 0), iron, [0.3, 0.6, 0.9]);
    addPipeRailing(build, rail(1.25, 0), rail(foot, ground + 0.1), iron, [0.3, 0.6, 0.9]);
  }
  // the notice board, and the case of glass beside it
  board.box(11.2, 13, -0.55, 0.22, 0.08, casing, 0.05);
  board.box(13.15, 14.5, -0.5, 0.2, 0.14, door, 0.08);
  for (const u of [13.5, 14.15]) board.box(u - 0.27, u + 0.27, -0.42, 0.12, 0.05, SCHOOL_PAINT.paper, 0.14);
}

/**
 * The long wall towards the yard: two rows of windows, the door at the corner with a window of pointed arches above,
 * the belt and the downpipes.
 *
 * @param {Object} board - of the long wall
 * @param {number} eaves - height of the wall
 */
function dressSchoolYardWall(board, eaves) {
  const { casing, sash, door, zinc } = SCHOOL_PAINT;
  for (const at of SCHOOL_LONG)
    for (const row of ['low', 'high']) {
      const [sill, high] = SCHOOL_ROWS[row];
      if (row == 'low' && at == 2.8) continue;
      hangSchoolWindow(board, [at, sill, 0.95, high], 2);
    }
  runSchoolBelt(board, [2.45, 3.45]);
  board.box(2.45, 3.45, -1.05, 1.15, 0.06, casing, 0.04);
  board.box(2.55, 3.35, -1, 1.07, 0.06, door, 0.06);
  board.box(2.45, 3.45, 1.45, 2.75, 0.06, casing, 0.03);
  board.box(2.37, 3.53, 2.75, 2.83, 0.2, casing, 0.1);
  board.box(2.57, 3.33, 1.55, 2.65, 0.05, sash, 0.05);
  for (const u of [2.7, 2.95, 3.2]) {
    board.box(u - 0.085, u + 0.085, 1.62, 2.4, 0.05, schoolPane(), 0.06);
    board.box(u - 0.045, u + 0.045, 2.4, 2.54, 0.05, schoolPane(), 0.06);
  }
  for (const at of SCHOOL_PIPES) board.box(at - 0.05, at + 0.05, -0.95, eaves - 0.25, 0.1, zinc, 0.1);
}

/** Builds the windows, the doors and the steps of the old wooden school. */
export function dressOldSchool() {
  const house = startHouse('HORTEN-386', 1);
  const [north, south] = [drawingBoard(house, 'g1'), drawingBoard(house, 'g-1')];
  for (const board of [north, south]) dressSchoolGable(board);
  runSchoolBelt(south);
  runSchoolBelt(north, [6.95, 8.85]);
  buildSchoolSteps(house, north);
  dressSchoolYardWall(drawingBoard(house, 'l-1'), house.eaves);
}

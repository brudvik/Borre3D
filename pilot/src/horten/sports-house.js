/**
 * @file The house of sports, HORTEN-338: the big stand of 1919 at the gravel pitch in Lystlunden, with rooms under the
 * benches.
 *
 * The two halves, the passage between them, the house on top, the rows of benches and the gable in the south are drawn
 * from a colour photo of 6 June 1969 and the aerial photo of 18 May 1964. The wall towards the park is assumed.
 */
import { chimney, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { STONE } from '../shading/masonry.js';
import { startHouse } from './drawn-house.js';

/**
 * Measures in metres. X is along the pitch towards the south, and Z away from it: `end` and `front` are half the length
 * and half the depth, `passage` half the width of the way in between the halves, and `inner` where it ends.
 */
const BLEACHERS = {
  ...{ end: 25.4, front: -6.5, back: 6.5, passage: 0.95, inner: 1.6 },
  ...{ rows: 12, deep: 0.95, first: 0.42, rise: 0.42 },
};

/** Height of the walkway behind the last row. */
const TOP = BLEACHERS.first + BLEACHERS.rows * BLEACHERS.rise;

/** Metres up to where the white wall ends, and the yellow boards begin. */
const WHITE_WALL = 2.55;

/** The materials of the stand. */
const BLEACHER_LOOK = {
  tread: paint('#57504a', { kind: 1 }),
  bench: paint('#776d62', { kind: 1 }),
  boards: paint('#d9c98d', { kind: 1, side: 2 }),
  plaster: paint('#e4e1d6', { kind: 5, side: 2 }),
  concrete: paint('#b5b0a3', { kind: STONE.concrete }),
  edge: paint('#6e655a', { kind: 1 }),
  door: paint('#55614f', { kind: 1 }),
  roof: paint('#8f8c84', { kind: 5 }),
};

/**
 * Height of a row above the ground.
 *
 * @param {number} row - counted from the pitch
 */
const rowLevel = (row) => BLEACHERS.first + row * BLEACHERS.rise;

/**
 * The rows of benches in one half, with a stair in the middle.
 *
 * @param {Object} build - builder of the house
 * @param {number} side - 1 for the half in the south, and -1 for the one in the north
 */
function addBleachers(build, side) {
  const { end, front, passage, inner, rows, deep, rise, back } = BLEACHERS;
  const { tread, bench, concrete } = BLEACHER_LOOK;
  const aisle = (passage + end) / 2;
  for (let row = 0; row < rows; row++) {
    const [level, z] = [rowLevel(row), front + (row + 0.5) * deep];
    const from = z < inner ? passage + 0.05 : 0;
    const [long, middle] = [end - from, (side * (end + from)) / 2];
    build.box(long, 0.07, deep + 0.03, tread, middle, level - 0.07, z);
    build.box(long, rise, 0.04, tread, middle, level - rise, z - deep / 2);
    for (const [a, b] of [
      [from, aisle - 0.5],
      [aisle + 0.5, end],
    ]) {
      const [length, at] = [b - a - 0.15, (side * (a + b)) / 2];
      for (const across of [0.12, 0.3]) build.box(length, 0.045, 0.16, bench, at, level + 0.4, z + across);
      const legs = Math.round(length / 1.9);
      for (let k = 0; k <= legs; k++)
        build.box(0.07, 0.42, 0.3, tread, at + (k / legs - 0.5) * (length - 0.2), level, z + 0.21);
    }
    // a step between the rows in the stair
    build.box(0.95, rise / 2, deep / 2, bench, side * aisle, level, z + deep / 4);
  }
  const last = front + rows * deep;
  build.box(end, 0.07, back - last, tread, (side * end) / 2, TOP - 0.07, (back + last) / 2);
  build.box(end, rise, 0.04, tread, (side * end) / 2, TOP - rise, last);
  // the foot of concrete along the pitch
  build.box(end - passage, 0.34, 0.9, concrete, (side * (end + passage)) / 2, -0.15, front - 0.45);
}

/**
 * A wall across the stand, whose top follows the rows.
 *
 * @param {Object} build - builder of the house
 * @param {number} X - where it stands
 * @param {number} from - metres away from the pitch where it begins
 * @param {number} to - metres away from the pitch where it ends
 * @param {boolean} hasBoards - whether the upper part is boarded
 */
function addSlopingWall(build, X, from, to, hasBoards) {
  const { front, rows, deep, first } = BLEACHERS;
  const slope = (TOP - first) / (rows * deep);
  const top = (z) => Math.min(TOP, first + (z - front) * slope);
  const last = front + rows * deep;
  const turn = front + (WHITE_WALL - first) / slope;
  const { plaster, boards } = BLEACHER_LOOK;
  const strip = (material, a, b, low, isCut) =>
    build.face(
      material,
      [X, low, a],
      [X, low, b],
      [X, isCut ? WHITE_WALL : top(b), b],
      [X, isCut ? WHITE_WALL : top(a), a],
    );
  if (!hasBoards) {
    strip(plaster, from, to, -0.6, false);
    return;
  }
  strip(plaster, from, turn, -0.6, false);
  strip(plaster, turn, to, -0.6, true);
  strip(boards, turn, last, WHITE_WALL, false);
  strip(boards, last, to, WHITE_WALL, false);
}

/**
 * The gable, with the edge along the rows, two small windows and a door.
 *
 * @param {Object} build - builder of the house
 * @param {number} side - 1 for the south, and -1 for the north
 */
function addBleacherGable(build, side) {
  const { end, front, back, rows, deep, first } = BLEACHERS;
  const { edge, door } = BLEACHER_LOOK;
  const X = side * end;
  addSlopingWall(build, X, front, back, true);
  const [run, rise] = [rows * deep, TOP - first];
  const long = Math.hypot(run, rise);
  build.box(...[0.2, 0.34, long, edge, X, first + rise / 2 - 0.02, front + run / 2, -Math.atan2(rise, run)]);
  build.box(0.2, 0.34, back - front - run, edge, X, TOP - 0.14, (back + front + run) / 2);
  build.box(0.1, 0.14, back - 0.2, whitePaint, X + side * 0.02, WHITE_WALL - 0.05, back / 2 + 0.05);
  build.window('g', 5, 1.35, 2.15, 1, X, { columns: 2 });
  build.window('g', 2.1, 1.35, 2.15, 1, X, { columns: 2 });
  build.box(0.1, 2.1, 1.1, whitePaint, X, 0.12, 3.55);
  build.box(0.14, 2, 0.95, door, X, 0.14, 3.55);
}

/**
 * The wall towards the park: white below and boarded above, with windows to the rooms.
 *
 * @param {Object} build - builder of the house
 */
function addParkSide(build) {
  const { end, back } = BLEACHERS;
  const { plaster, boards, door, tread } = BLEACHER_LOOK;
  build.box(end * 2, WHITE_WALL + 0.6, 0.2, plaster, 0, -0.6, back - 0.1);
  build.box(end * 2, TOP - WHITE_WALL, 0.16, boards, 0, WHITE_WALL, back - 0.1);
  build.box(end * 2, 0.14, 0.12, whitePaint, 0, WHITE_WALL - 0.05, back + 0.02);
  for (let i = 0; i < 12; i++) {
    const X = -end + 2.6 + i * 4.2;
    build.window('l', X, 3.3, 4.5, 1.15, back, { crossBars: 1 });
    if (i % 4 != 1) build.window('l', X, 1.5, 2.2, 1.15, back);
    else {
      build.box(1.2, 2.2, 0.1, whitePaint, X, 0.45, back + 0.01);
      build.box(1, 2.05, 0.14, door, X, 0.48, back + 0.01);
      build.box(1.6, 0.6, 1.1, BLEACHER_LOOK.concrete, X, -0.15, back + 0.55);
    }
  }
  // the rail behind the walkway
  for (let k = 0; k <= 24; k++)
    build.box(0.09, 1.1, 0.09, tread, -end + 0.05 + (k * (end * 2 - 0.1)) / 24, TOP, back - 0.12);
  for (const up of [0.5, 1.04]) build.box(end * 2, 0.11, 0.045, tread, 0, TOP + up, back - 0.18);
  for (const X of [20.3, 12.7, -13]) chimney(build, X, back - 0.75, TOP - 0.1, 1.55, 0.62);
}

/**
 * The passage in between the halves, and the house on top of it.
 *
 * @param {Object} build - builder of the house
 */
function addStandPassage(build) {
  const { front, passage, inner, back } = BLEACHERS;
  const { concrete, door, plaster, roof } = BLEACHER_LOOK;
  build.box(passage * 2, 0.2, inner - front + 0.9, concrete, 0, -0.14, (inner + front - 0.9) / 2);
  for (const side of [-1, 1]) addSlopingWall(build, side * passage, front, inner, false);
  const [low, high] = [rowLevel(8), TOP + 2.25];
  build.box(passage * 2, low, 0.15, plaster, 0, 0, inner);
  build.box(1.15, 2.15, 0.1, whitePaint, 0, 0.06, inner - 0.08);
  build.box(1, 2.05, 0.1, door, 0, 0.06, inner - 0.11);
  const middle = (inner + back) / 2 + 0.2;
  build.box(3.3, high - low + 0.3, back - inner - 0.5, plaster, 0, low - 0.3, middle);
  build.box(3.7, 0.16, back - inner, roof, 0, high, middle);
  for (const side of [-1, 1]) {
    build.box(0.08, 1.95, 0.95, whitePaint, side * 1.65, TOP, back - 0.75);
    build.box(0.12, 1.88, 0.82, door, side * 1.65, TOP, back - 0.75);
  }
}

/**
 * Where one can walk, and what stops the visitor.
 *
 * @param {Object} house - from startHouse
 */
function openBleachers({ build, box }) {
  const { end, front, back, passage, inner, rows, deep, first } = BLEACHERS;
  const [x, y, angle, , , base] = box;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const toGround = (X, Z) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
  const floor = (X, Z, half, low, high) =>
    addFloor({ at: toGround(X, Z), angle, half, heights: [base + low, base + high], along: 'z' });
  const last = front + rows * deep;
  const slope = (TOP - first) / (rows * deep);
  for (const side of [-1, 1]) {
    const middle = (side * (end + passage)) / 2;
    floor(middle, (front + last) / 2, [(end - passage) / 2, (last - front) / 2], first, TOP);
    build.obstruct(side * end, 0, 0.25, back);
    build.obstruct(side * passage, (front + inner) / 2, 0.2, (inner - front) / 2);
  }
  floor(0, (last + back) / 2, [end, (back - last) / 2], TOP, TOP);
  floor(0, (inner + last) / 2, [passage, (last - inner) / 2], first + (inner - front) * slope, TOP);
  build.obstruct(0, back, end, 0.3);
  build.obstruct(0, (inner + back) / 2, 1.8, (back - inner) / 2 - 0.1);
}

/**
 * Builds the stand.
 */
export function buildSportsHouse() {
  const house = startHouse('HORTEN-338');
  const { build } = house;
  for (const side of [-1, 1]) {
    addBleachers(build, side);
    addBleacherGable(build, side);
  }
  addParkSide(build);
  addStandPassage(build);
  openBleachers(house);
  build.finish();
}

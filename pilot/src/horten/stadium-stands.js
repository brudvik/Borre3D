/**
 * @file The places for spectators around the grass pitch in Lystlunden: steps of earth and gravel behind boards, with
 * benches on them along both sides of the field.
 *
 * The steps, the stairs between the sections and the bank in the north-west are measured in the aerial photo of 18 May
 * 1964, and seen on an oblique photo from August 1951. How high they are is measured in what is left of the banks. The
 * benches are drawn from colour photos of 1969 and 1970.
 */
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';
import { STADIUM, bendRadius, stadiumBuilder } from './stadium-frame.js';

/** Trodden earth and gravel on the steps. */
const EARTH = paint('#978a77', { kind: 4, side: 2 });

/** Boards that hold the steps. */
const STEP_BOARD = paint('#6f6557', { kind: 1, side: 2 });

/** Planks of the benches in the south-west, grey from the weather. */
const GREY_PLANK = paint('#a5a093', { kind: 1 });

/** Painted planks along the other side. */
const PALE_PLANK = paint('#d8d3c4', { kind: 1 });

/** Legs of the benches. */
const LEG = paint('#5b5348', { kind: 1 });

/** Concrete stairs between the sections. */
const STAIR = paint('#bdb8ab', { kind: STONE.concrete });

/** Steps on every bank. */
const STAND_ROWS = 8;

/** How much higher each step is than the one in front. */
const STAND_RISE = STADIUM.high / STAND_ROWS;

/**
 * Height of a step above the field.
 *
 * @param {number} row - counted from the track
 */
const levelOf = (row) => (row + 1) * STAND_RISE - 0.1;

/**
 * The straight stands: which side, metres from the middle of the field to the rail, the depth of a step, where the
 * stairs are in metres along the field, how many rows have benches, and their planks.
 */
const STANDS = [
  {
    ...{ side: 1, front: STADIUM.sprint, deep: 0.95, benches: 8, plank: GREY_PLANK },
    stairs: [-61, -43, -27.5, -16.8, -1.3, 13.6, 25.7, 37.7, 53.2],
  },
  {
    ...{ side: -1, front: STADIUM.outer, deep: 1.05, benches: 4, plank: PALE_PLANK },
    stairs: [-35, -3.8, 14.7, 31.7, 48],
  },
];

/** Half the width of a stair. */
const HALF_STAIR = 0.55;

/**
 * One section of a stand, between two stairs.
 *
 * @param {Object} build - from stadiumBuilder
 * @param {Object} stand - from STANDS
 * @param {number} from - metres along the field
 * @param {number} to - metres along the field
 */
function addSection(build, { side, front, deep, benches, plank }, from, to) {
  const [long, middle] = [to - from, (from + to) / 2];
  for (let row = 0; row < STAND_ROWS; row++) {
    const [level, edge] = [levelOf(row), front + row * deep];
    build.box(long, 0.36, deep, EARTH, middle, level - 0.36, side * (edge + deep / 2));
    build.box(long, 0.27, 0.05, STEP_BOARD, middle, level - 0.255, side * (edge - 0.02));
    if (row >= benches) continue;
    const seat = side * (edge + deep * 0.62);
    for (const across of [-0.09, 0.09])
      build.box(long - 0.1, 0.045, 0.155, plank, middle, level + 0.4, seat + across);
    const legs = Math.max(2, Math.round(long / 2.4));
    for (let k = 0; k <= legs; k++)
      build.box(0.08, 0.42, 0.24, LEG, from + 0.2 + ((long - 0.4) * k) / legs, level - 0.02, seat);
  }
}

/**
 * A stair up through a stand, with two steps for each row.
 *
 * @param {Object} build - from stadiumBuilder
 * @param {Object} stand - from STANDS
 * @param {number} at - metres along the field
 */
function addStair(build, { side, front, deep }, at) {
  for (let step = 0; step < STAND_ROWS * 2; step++) {
    const level = levelOf(step / 2 - 0.5);
    const tread = side * (front + (step + 0.5) * (deep / 2));
    build.box(HALF_STAIR * 2, 0.4, deep / 2, STAIR, at, level - 0.4, tread);
  }
  // a low cheek on both sides, which is the pale line in the photo
  for (const cheek of [-HALF_STAIR, HALF_STAIR])
    for (let row = 0; row < STAND_ROWS; row++)
      build.box(
        0.12,
        0.42,
        deep,
        STAIR,
        at + cheek,
        levelOf(row) - 0.32,
        side * (front + (row + 0.5) * deep),
      );
}

/**
 * The bank around the bend in the north-west, where people stood.
 *
 * @param {Object} build - from stadiumBuilder
 */
function addBend(build) {
  const deep = 1.08;
  const place = (degrees, out, level) => {
    const [turn, radius] = [(degrees * Math.PI) / 180, bendRadius(degrees) + out];
    return [-STADIUM.straight - radius * Math.cos(turn), level, -radius * Math.sin(turn)];
  };
  for (let row = 0; row < STAND_ROWS; row++)
    for (let degrees = -34; degrees < 48; degrees += 2) {
      const [next, level, edge] = [degrees + 2, levelOf(row), row * deep];
      const [a, b] = [place(degrees, edge, level), place(next, edge, level)];
      build.face(EARTH, a, b, place(next, edge + deep, level), place(degrees, edge + deep, level));
      build.face(STEP_BOARD, place(degrees, edge, level - 0.27), place(next, edge, level - 0.27), b, a);
    }
}

/**
 * Builds the steps on all the banks.
 */
export function buildStadiumStands() {
  const build = stadiumBuilder();
  for (const stand of STANDS) {
    const { stairs } = stand;
    for (const at of stairs) addStair(build, stand, at);
    for (let i = 1; i < stairs.length; i++)
      addSection(build, stand, stairs[i - 1] + HALF_STAIR, stairs[i] - HALF_STAIR);
  }
  addBend(build);
  build.finish();
}

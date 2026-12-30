/**
 * @file «Den underjordiske»: the public toilets from 1947 in the slope between Apotekergata and Torget.
 *
 * It follows a postcard from the early 1950s and an aerial photo in colour from 1960, both from Nasjonalbiblioteket.
 * The place, the roof and the two stairs are measured in the aerial photo of 18 May 1964.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { startHouse } from './drawn-house.js';

/** Grey plaster on concrete. */
const TOILET_PLASTER = paint('#b4b1a6', { kind: 5 });

/** Concrete in the steps, and on top of the walls. */
const TOILET_CONCRETE = paint('#a5a298', { kind: 5 });

/** Painted iron. */
const TOILET_IRON = paint('#2c2f2e', { roughness: 0.6 });

/** Doors, and what is dark behind the windows. */
const TOILET_DARK = paint('#1f2221', { roughness: 0.5 });

/** Width of the two stairs, and how far one goes in for each step, in metres. */
const TOILET_STAIR = { wide: 1.4, tread: 0.32 };

/** How far the block in the middle and the low walls stand out from the front, in metres. */
const TOILET_OUT = 1.7;

/**
 * A railing of upright bars.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} from - X, height and Z of the foot at one end
 * @param {number[]} to - the same at the other end
 * @param {number} high - metres
 */
function raiseRailing(build, from, to, high = 0.9) {
  const long = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const turn = Math.atan2(from[2] - to[2], to[0] - from[0]);
  const rise = Math.atan2(to[1] - from[1], long);
  const at = (u) => from.map((value, i) => value + (to[i] - value) * u);
  const [X, Y, Z] = at(0.5);
  for (const up of [0.1, high])
    build.box(Math.hypot(long, to[1] - from[1]), 0.035, 0.035, TOILET_IRON, X, Y + up, Z, 0, turn, rise);
  const count = Math.max(2, Math.round(long / 0.13));
  for (let i = 0; i <= count; i++) {
    const [a, low, b] = at(i / count);
    build.box(0.016, high, 0.016, TOILET_IRON, a, low, b);
  }
}

/**
 * One of the open stairs from the square up to the street, with a wall on each side.
 *
 * @param {Object} house - from startHouse
 * @param {number} side - 1 for the end that the angle points to, or -1
 */
function layStair({ build, box, length, width, eaves }, side) {
  const [x, y, angle, , , base] = box;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const middle = side * (length / 2 + TOILET_STAIR.wide / 2);
  const place = (X, Z) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
  const back = width / 2;
  const top = Math.min(eaves, groundHeight(...place(middle, back + 0.4)) - base + 0.05);
  const low = groundHeight(...place(middle, -back - 0.3)) - base;
  const count = Math.round((top - low) / 0.17);
  const long = count * TOILET_STAIR.tread;
  const foot = back - long;
  for (let i = 0; i < count; i++) {
    const high = low + ((i + 1) * (top - low)) / count;
    build.box(
      TOILET_STAIR.wide,
      high + 1,
      TOILET_STAIR.tread + 0.02,
      TOILET_CONCRETE,
      middle,
      -1,
      foot + (i + 0.5) * TOILET_STAIR.tread,
    );
  }
  const outer = middle + side * (TOILET_STAIR.wide / 2 + 0.11);
  for (let i = 0; i < 6; i++) {
    const high = low + ((i + 1) * (top - low)) / 6 + 0.12;
    build.box(0.22, high + 1, long / 6 + 0.01, TOILET_PLASTER, outer, -1, foot + ((i + 0.5) * long) / 6);
  }
  const rail = middle + side * (TOILET_STAIR.wide / 2 - 0.06);
  raiseRailing(build, [rail, low + 0.1, foot], [rail, top + 0.1, back], 0.85);
  build.obstruct(outer, foot + long / 2, 0.12, long / 2);
  addFloor({
    at: place(middle, foot + long / 2),
    angle,
    half: [TOILET_STAIR.wide / 2, long / 2 + 0.1],
    heights: [base + low, base + top],
    along: 'z',
  });
}

/**
 * Flowers in rows, small and close to the ground.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} bed - from and to along the front, the height of the soil, and the front and back edge
 * @param {number} seed - of the random numbers
 */
function plantBed(build, [from, to, low, front, back], seed) {
  const random = createRandom(seed);
  const colours = ['#c23b32', '#e8d9c8', '#d7a43a', '#b75b8a'].map((colour) => paint(colour));
  const leaf = paint('#4c6a35');
  build.box(to - from, 0.1, back - front, paint('#4b3a2b'), (from + to) / 2, low - 0.08, (front + back) / 2);
  for (let i = 0; i < (to - from) * 9; i++) {
    const [X, Z] = [from + random() * (to - from), front + random() * (back - front)];
    const high = 0.1 + random() * 0.12;
    build.box(0.14, high, 0.14, leaf, X, low, Z, 0, random() * 3, 0);
    build.box(0.1, 0.06, 0.1, colours[Math.floor(random() * 4)], X, low + high, Z, 0, random() * 3, 0);
  }
}

/**
 * Builds the toilets. Seen from the square: a yard with a door to the left, a low block with two small windows and
 * flowers on top, and a yard behind a gate to the right.
 */
export function buildUndergroundToilets() {
  const house = startHouse('HORTEN-056');
  const { build, box, length, width, eaves, deep, roofMat } = house;
  const front = -width / 2;
  // places along the front are counted from the left, as one sees it from the square
  const at = (metres) => length / 2 - metres;
  const wall = (from, to, low, high, thick, out, mat) =>
    build.box(to - from, high - low, thick, mat, at((from + to) / 2), low, front - out);
  build.box(length, deep + eaves, width, TOILET_PLASTER, 0, -deep, 0);
  build.box(length + 0.08, 0.14, width + 0.08, TOILET_CONCRETE, 0, eaves - 0.1, 0);
  build.box(length - 0.5, 0.04, width - 0.5, roofMat, 0, eaves + 0.03, 0);
  build.box(0.55, 0.5, 0.55, TOILET_DARK, at(4.2), eaves, -0.3);
  build.box(0.7, 0.07, 0.7, TOILET_CONCRETE, at(4.2), eaves + 0.5, -0.3);
  // the block, with soil and flowers on the whole top
  const [left, right] = [5.3, 7.8];
  const blockTop = eaves - 0.5;
  build.box(
    right - left,
    deep + blockTop,
    TOILET_OUT,
    TOILET_PLASTER,
    at((left + right) / 2),
    -deep,
    front - TOILET_OUT / 2,
  );
  plantBed(
    build,
    [at(right - 0.12), at(left + 0.12), blockTop + 0.04, front - TOILET_OUT + 0.12, front - 0.05],
    47,
  );
  for (const middle of [6.2, 6.85]) {
    wall(middle - 0.29, middle + 0.29, 0.55, 1.13, 0.06, TOILET_OUT + 0.01, TOILET_CONCRETE);
    wall(middle - 0.23, middle + 0.23, 0.61, 1.07, 0.06, TOILET_OUT + 0.025, TOILET_DARK);
  }
  // the door on the left, below a slab, and the opening in the side of the block
  wall(2.6, 4.5, 1.62, 1.76, 0.5, 0.25, TOILET_CONCRETE);
  wall(2.95, 4.05, 0, 1.6, 0.08, 0.03, TOILET_CONCRETE);
  wall(3.1, 3.9, 0, 1.52, 0.08, 0.05, TOILET_DARK);
  build.box(0.06, 1.5, 0.85, TOILET_DARK, at(left) + 0.03, 0, front - 0.85);
  wall(8.4, 9.2, 0, 1.52, 0.08, 0.05, TOILET_DARK);
  // low walls round the two yards, with a bed of flowers along the foot
  for (const [from, to] of [
    [1.5, left],
    [right, length - 0.1],
  ]) {
    wall(from, to, -deep, 0.48, 0.2, TOILET_OUT - 0.1, TOILET_PLASTER);
    raiseRailing(
      build,
      [at(to), 0.46, front - TOILET_OUT + 0.1],
      [at(from), 0.46, front - TOILET_OUT + 0.1],
      0.75,
    );
  }
  build.box(2.3, 0.05, 0.05, TOILET_IRON, at(8.85), 0.85, front - TOILET_OUT + 0.06, 0, 0, -0.3);
  plantBed(
    build,
    [at(length - 0.2), at(1.5), 0.04, front - TOILET_OUT - 0.55, front - TOILET_OUT - 0.08],
    48,
  );
  // a rail along the edge of the roof, and a low one towards the street
  raiseRailing(build, [-length / 2, eaves + 0.03, front + 0.08], [length / 2, eaves + 0.03, front + 0.08]);
  build.box(length, 0.05, 0.08, TOILET_IRON, 0, eaves + 0.4, width / 2 - 0.1);
  for (let i = 0; i <= 5; i++)
    build.box(0.07, 0.42, 0.07, TOILET_IRON, (i / 5 - 0.5) * (length - 0.1), eaves, width / 2 - 0.1);
  for (const side of [-1, 1]) layStair(house, side);
  build.obstruct(0, front, length / 2, 0.15);
  build.obstruct(
    at((1.5 + length) / 2),
    front - TOILET_OUT / 2 - 0.1,
    (length - 1.5) / 2,
    TOILET_OUT / 2 + 0.1,
  );
  build.obstruct(0, width / 2 - 0.1, length / 2, 0.08);
  addFloor({
    at: [box[0], box[1]],
    angle: box[2],
    half: [length / 2, width / 2],
    heights: [box[5] + eaves + 0.05, box[5] + eaves + 0.05],
    along: 'x',
  });
}

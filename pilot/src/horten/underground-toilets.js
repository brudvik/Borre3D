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
import { buildToiletRooms, startToiletRooms } from './toilet-rooms.js';
import {
  TOILET_CONCRETE,
  TOILET_DARK,
  TOILET_FLOOR,
  TOILET_IRON,
  TOILET_OUT,
  TOILET_PLASTER,
  TOILET_STAIR,
  digToiletYards,
  raiseRailing,
} from './toilet-yards.js';

/** The walls beside the stairs, which one sees from all sides. */
const TOILET_STAIR_TOP = paint('#b4b1a6', { kind: 5, side: 2 });

/** The small, dull panes in the block. */
const TOILET_PANE = paint('#566467', { roughness: 0.12 });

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
  const low = groundHeight(...place(middle, -back - 1.9)) - base;
  const count = Math.round((top - low) / 0.17);
  const long = count * TOILET_STAIR.tread;
  // it begins at the front, and there is a landing at the top
  const foot = -back;
  const landing = back - foot - long;
  build.box(TOILET_STAIR.wide, top + 1, landing, TOILET_CONCRETE, middle, -1, back - landing / 2);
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
  // the wall beside the stair holds back the slope, and its top follows the steps
  const heightAt = (Z) => {
    const stair = low + Math.min(1, (Z + 0.35 - foot) / long) * (top - low);
    return Math.max(groundHeight(...place(outer + side * 0.1, Z)) - base, stair) + 0.12;
  };
  const start = foot - TOILET_STAIR.apron;
  for (let i = 0; i < 10; i++) {
    const [Z0, Z1] = [i, i + 1].map((k) => start + (k * (back - start)) / 10);
    const [high0, high1] = [heightAt(Z0), heightAt(Z1)];
    const [inner, far] = [outer - 0.11, outer + 0.11];
    build.face(TOILET_STAIR_TOP, [inner, high0, Z0], [far, high0, Z0], [far, high1, Z1], [inner, high1, Z1]);
    for (const X of [inner, far])
      build.face(TOILET_STAIR_TOP, [X, -1, Z0], [X, -1, Z1], [X, high1, Z1], [X, high0, Z0]);
  }
  const ends = [heightAt(start), heightAt(back)];
  for (const [i, Z] of [start, back].entries())
    build.box(0.22, ends[i] + 1, 0.02, TOILET_PLASTER, outer, -1, Z);
  const rail = middle + side * (TOILET_STAIR.wide / 2 - 0.06);
  raiseRailing(build, [rail, low + 0.1, foot], [rail, top + 0.1, foot + long], 0.85);
  raiseRailing(build, [rail, top + 0.05, foot + long], [rail, top + 0.05, back], 0.85);
  build.obstruct(outer, (start + back) / 2, 0.12, (back - start) / 2);
  // flat concrete in front, from the stair to the yard
  const inner = side * (length / 2 - (side > 0 ? 1.5 : 0.1));
  const apron = [Math.abs(outer - inner), (outer + inner) / 2, foot - TOILET_STAIR.apron / 2];
  build.box(apron[0], 0.5, TOILET_STAIR.apron, TOILET_CONCRETE, apron[1], low - 0.49, apron[2]);
  addFloor({
    at: place(apron[1], apron[2]),
    angle,
    half: [apron[0] / 2, TOILET_STAIR.apron / 2],
    heights: [base + low, base + low],
    along: 'x',
  });
  addFloor({
    at: place(middle, foot + long / 2),
    angle,
    half: [TOILET_STAIR.wide / 2, long / 2],
    heights: [base + low, base + top],
    along: 'z',
  });
  addFloor({
    at: place(middle, back - landing / 2),
    angle,
    half: [TOILET_STAIR.wide / 2, landing / 2 + 0.1],
    heights: [base + top, base + top],
    along: 'x',
  });
}

/**
 * Flowers in a bed: tulips and pansies between green leaves.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} bed - from and to along the front, the height of the soil, and the front and back edge
 * @param {number} seed - of the random numbers
 */
function plantBed(build, [from, to, low, front, back], seed) {
  const random = createRandom(seed);
  const colours = ['#c23b32', '#e8dfc8', '#d9a93c', '#b75b8a', '#7d4f93'].map((colour) => paint(colour));
  const leaves = ['#4c6a35', '#5c7d40'].map((colour) => paint(colour, { side: 2 }));
  build.box(to - from, 0.14, back - front, paint('#4b3a2b'), (from + to) / 2, low - 0.12, (front + back) / 2);
  const count = Math.round((to - from) * (back - front) * 70);
  for (let i = 0; i < count; i++) {
    const [X, Z] = [from + random() * (to - from), front + 0.04 + random() * (back - front - 0.08)];
    const high = 0.09 + random() * 0.11;
    const turn = random() * 3;
    for (let k = 0; k < 4; k++) {
      const [a, lean] = [turn + k * 1.6, 0.05 + random() * 0.04];
      const [dx, dz] = [Math.cos(a), Math.sin(a)];
      build.face(
        leaves[k % 2],
        [X - dz * 0.014, low, Z + dx * 0.014],
        [X + dz * 0.014, low, Z - dx * 0.014],
        [X + dx * lean, low + high * 0.85, Z + dz * lean],
      );
    }
    const blossom = new THREE.ConeGeometry(0.026 + random() * 0.012, 0.05, 5).rotateX(Math.PI);
    build.add(blossom, colours[Math.floor(random() * 5)], X, low + high, Z);
  }
}

/**
 * Builds the toilets. Seen from the square: a sunken yard with a door to the left, a low block with two small windows
 * and flowers on top, and another sunken yard to the right.
 */
export function buildUndergroundToilets() {
  const house = startHouse('HORTEN-056');
  const { build, box, length, width, eaves, deep, roofMat } = house;
  const front = -width / 2;
  // places along the front are counted from the left, as one sees it from the square
  const at = (metres) => length / 2 - metres;
  const wall = (from, to, low, high, thick, out, mat) =>
    build.box(to - from, high - low, thick, mat, at((from + to) / 2), low, front - out);
  const rooms = startToiletRooms(house);
  build.box(length + 0.08, 0.16, width + 0.08, TOILET_CONCRETE, 0, eaves - 0.12, 0);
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
    wall(middle - 0.23, middle + 0.23, 0.61, 1.07, 0.06, TOILET_OUT + 0.025, TOILET_PANE);
    wall(middle - 0.015, middle + 0.015, 0.61, 1.07, 0.06, TOILET_OUT + 0.035, TOILET_CONCRETE);
  }
  // a slab above the door on the left, and a light door in the side of the block
  wall(2.9, 4.1, 1.24, 1.36, 0.5, 0.25, TOILET_CONCRETE);
  const light = paint('#c9c6b8', { roughness: 0.55 });
  build.box(0.05, 2, 0.95, TOILET_CONCRETE, at(left) + 0.01, TOILET_FLOOR, front - 0.85);
  build.box(0.05, 1.93, 0.83, light, at(left) + 0.03, TOILET_FLOOR, front - 0.85);
  for (const Y of [-0.75, 0.1]) build.box(0.02, 0.72, 0.6, light, at(left) + 0.06, Y, front - 0.85);
  build.box(0.06, 0.03, 0.1, TOILET_IRON, at(left) + 0.08, 0.12, front - 1.18);
  digToiletYards(house, rooms);
  buildToiletRooms(house, rooms);
  // the bed along the foot of the low walls follows the ground
  const [x, y, angle, , , base] = box;
  const [near, far] = [front - TOILET_OUT - 0.55, front - TOILET_OUT - 0.06];
  for (let from = 1.5, i = 0; from < length - 0.25; from += 1.05, i++) {
    const X = at(from + 0.52);
    const under = (Z) =>
      groundHeight(
        x + Math.cos(angle) * X + Math.sin(angle) * Z,
        y + Math.sin(angle) * X - Math.cos(angle) * Z,
      );
    const soil = under(near - 0.1) - base + 0.09;
    plantBed(build, [X - 0.53, X + 0.53, soil, near, far], 48 + i);
    build.box(1.06, 0.4, 0.07, TOILET_CONCRETE, X, soil - 0.37, near - 0.03);
  }
  // a rail along the edge of the roof, and a low one towards the street
  raiseRailing(build, [-length / 2, eaves + 0.03, front + 0.08], [length / 2, eaves + 0.03, front + 0.08]);
  build.box(length, 0.05, 0.08, TOILET_IRON, 0, eaves + 0.4, width / 2 - 0.1);
  for (let i = 0; i <= 5; i++)
    build.box(0.07, 0.42, 0.07, TOILET_IRON, (i / 5 - 0.5) * (length - 0.1), eaves, width / 2 - 0.1);
  for (const side of [-1, 1]) layStair(house, side);
  build.obstruct(at((left + right) / 2), front - TOILET_OUT / 2, (right - left) / 2, TOILET_OUT / 2);
  build.obstruct(0, width / 2 - 0.1, length / 2, 0.08);
  addFloor({
    at: [box[0], box[1]],
    angle: box[2],
    half: [length / 2, width / 2],
    heights: [box[5] + eaves + 0.05, box[5] + eaves + 0.05],
    along: 'x',
  });
}

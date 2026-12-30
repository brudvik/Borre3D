/**
 * @file The gateway and the yard of C. Andersens gate 1, and the plot beside it, where Torvgaten 9 and 11 were torn
 * down in the spring of 1964 to make room for a petrol station.
 *
 * Gjengangeren tells of bicycles in the gateway on 15 September 1964, of the demolition on 6 March and 11 April, and of
 * firewood for sale from it in March. The heaps lie where the aerial photo of 18 May 1964 has dark and light spots.
 * What was in each of them is assumed.
 */
import { paint } from '../core/materials.js';
import { createBuilder } from '../core/builder.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { parkBicycles } from '../outdoors/bicycles.js';
import { CAST_STEPS } from './gjengangeren-front.js';
import { ARCHWAY, LONG, PRESS_PLACE } from './gjengangeren-plan.js';

/** Heaps on the plot: metres east and north, direction, length, width and height, and what most of it is. */
const HEAPS = [
  [1582.6, 3834.2, 0.9, 5.2, 3.2, 1.1, 'stone'],
  [1588.4, 3833.6, -0.7, 4.6, 2.8, 0.9, 'brick'],
  [1586.2, 3840.2, -0.72, 4.2, 1.5, 0.7, 'planks'],
  [1577.4, 3837.2, -0.76, 4.4, 1.3, 0.8, 'planks'],
  [1581.4, 3827.6, 0.8, 4, 2.6, 0.7, 'stone'],
  [1575.6, 3846.2, 0.84, 6.4, 2.4, 0.6, 'stone'],
  [1592.6, 3845.4, 0.3, 3, 2.2, 0.6, 'brick'],
  [1580.6, 3849.6, -0.7, 3.6, 1.6, 0.9, 'firewood'],
];

/**
 * From the coordinates of the house to metres east and north.
 *
 * @param {number} X - along the street
 * @param {number} Z - towards the street
 */
function pressGround(X, Z) {
  const [x, y, , angle] = PRESS_PLACE;
  return [x + Math.cos(angle) * X + Math.sin(angle) * Z, y + Math.sin(angle) * X - Math.cos(angle) * Z];
}

/** Steps of cast concrete at the doors to the yard. */
function layYardSteps({ office, setting }) {
  setting.outer.box(1.5, 1.2, 0.9, CAST_STEPS, 9.4, -1.22, LONG.z0 - 0.45);
  setting.outer.box(1.5, 1, 0.32, CAST_STEPS, 9.4, -1.21, LONG.z0 - 1.05);
  setting.floor(8.65, 10.15, LONG.z0 - 0.9, LONG.z0 + 0.4);
  setting.floor(8.65, 10.15, LONG.z0 - 1.21, LONG.z0 - 0.9, -0.21);
  office.outer.box(0.8, 1.2, 1.3, CAST_STEPS, 0.4, -1.22, -13.6);
  office.floor(-0.4, 0.8, -14.25, -12.95);
}

/**
 * The gateway: two leaves that stand open against the walls, and the bicycles that people leave there.
 *
 * @param {Object} build - builder from createBuilder
 */
function fitGateway(build) {
  const boards = paint('#5a4a3b', { kind: 1 });
  for (const X of [ARCHWAY.x0 + 0.1, ARCHWAY.x1 - 0.1]) {
    build.box(0.06, 2.65, 1.12, boards, X, -1.5, -0.75);
    for (const y of [-1.1, 0.7]) build.box(0.1, 0.12, 1.1, boards, X, y, -0.75);
  }
  // along the wall, so that one can walk past them
  for (const Z of [-4.6, -6.7]) parkBicycles(pressGround(4.35, Z), pressGround(5.3, Z));
}

/**
 * Paving between the slabs of the two streets, at the corner by the door of the office.
 *
 * @param {Object} build - builder from createBuilder
 */
function fillPavement(build) {
  const slab = paint('#8a867e', { kind: 5, side: 2 });
  const [step, floor] = [0.7, PRESS_PLACE[2]];
  const corner = (X, Z) => [X, groundHeight(...pressGround(X, Z)) + 0.098 - floor, Z];
  for (let X = -9.8; X < -3.4; X += step)
    for (let Z = -1.6; Z < 1.1; Z += step)
      build.face(slab, corner(X, Z + step), corner(X + step, Z + step), corner(X + step, Z), corner(X, Z));
}

/**
 * One heap: a low mound of earth with things lying all over it, or planks in a pile.
 *
 * @param {Array} heap - from HEAPS
 * @param {function(): number} chance - random numbers from 0 to 1
 */
function heapUp([x, y, angle, long, wide, high, kind], chance) {
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const pick = (list) => list[Math.floor(chance() * list.length)];
  const wood = ['#7d6a52', '#93816a', '#6a4a3a', '#a3947c'].map((colour) => paint(colour, { kind: 1 }));
  const things = {
    stone: ['#8b877e', '#76736c', '#a09a8c'].map((colour) => paint(colour, { kind: 4 })),
    brick: ['#8a4f3c', '#9b6049', '#77453a', '#b9b1a2'].map((colour) => paint(colour)),
  }[kind];
  if (things) {
    const mound = new THREE.SphereGeometry(1, 26, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const at = mound.attributes.position;
    for (let i = 0; i < at.count; i++) {
      // uneven, and lower towards the edge than a ball
      const [a, b] = [at.getX(i), at.getZ(i)];
      const bumps = 0.62 + 0.16 * Math.sin(a * 5 + x) * Math.cos(b * 4 + y) + 0.08 * Math.sin(a * 11 - b * 9);
      at.setY(i, at.getY(i) ** 1.6 * bumps * 1.3);
    }
    mound.scale(long / 2, high, wide / 2).computeVertexNormals();
    build.add(mound, paint('#6a6153', { kind: 6 }), 0, -0.06, 0);
    for (let i = 0; i < 210; i++) {
      const [turn, out] = [chance() * 7, Math.sqrt(chance())];
      const [X, Z] = [(Math.cos(turn) * out * long) / 2, (Math.sin(turn) * out * wide) / 2];
      const up = (1 - out * out) * high * 0.72 - 0.1;
      const size = kind == 'brick' ? [0.24, 0.07, 0.11] : [0.2, 0.14, 0.18].map((v) => v * (0.4 + chance()));
      build.box(...size, pick(things), X, up, Z, chance() - 0.5, chance() * 7, chance() - 0.5);
    }
  }
  const boards = kind == 'planks' ? 34 : kind == 'firewood' ? 0 : 14;
  for (let i = 0; i < boards; i++) {
    const layer = kind == 'planks' ? Math.floor(i / 7) * 0.13 : high * 0.35 + chance() * 0.15;
    const length = long * (0.55 + chance() * 0.45);
    const Z = kind == 'planks' ? ((i % 7) / 6 - 0.5) * wide * 0.8 : (chance() - 0.5) * wide * 0.5;
    const lean = kind == 'planks' ? (chance() - 0.5) * 0.05 : (chance() - 0.5) * 0.5;
    const turn = (chance() - 0.5) * (kind == 'planks' ? 0.14 : 2);
    build.box(
      length * (things ? 0.6 : 1),
      0.05,
      0.16,
      pick(wood),
      (chance() - 0.5) * 0.5,
      layer,
      Z,
      0,
      turn,
      lean,
    );
  }
  if (kind == 'firewood')
    for (let i = 0; i < 90; i++) {
      const row = i % 18;
      build.box(
        0.13,
        0.13,
        0.5,
        pick(wood),
        (row / 17 - 0.5) * long,
        Math.floor(i / 18) * 0.15,
        0,
        0,
        0,
        chance(),
      );
    }
  build.finish();
  build.obstruct(0, 0, long / 2, wide / 2);
}

/**
 * Builds the steps, the gateway and the paving at the corner, and heaps on the plot beside the house.
 *
 * @param {{office: Object, setting: Object}} houses - from createOpenHouse
 */
export function drawPressYard(houses) {
  const build = houses.setting.outer;
  layYardSteps(houses);
  fitGateway(build);
  fillPavement(build);
  const chance = createRandom(1964);
  for (const heap of HEAPS) heapUp(heap, chance);
}

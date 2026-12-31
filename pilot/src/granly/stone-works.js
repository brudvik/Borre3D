/**
 * @file The yard of Borre Steinhoggeri by Granly skole (GRANLY-002): the derrick, raw slabs of slate on end, slates in
 * heaps, a stack of firewood and gravestones in rows by the main road. Places are from the aerial photo of 1964 and
 * shapes from Widerøe's photos of 1960.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { sharedTile } from '../houses/house-types.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

/** Raw slate in three tones. */
const SLATES = ['#7d8688', '#8d9595', '#6d7679'].map((colour) => paint(colour, { kind: STONE.granite }));

/** Polished stone for the gravestones: black, red and grey. */
const POLISHED_STONES = ['#3c3f42', '#8a5c50', '#6f7274'].map((colour) => paint(colour, { roughness: 0.35 }));

/** Tarred wood, light poles, iron and birch logs. */
const [YARD_TARRED, STAY_WOOD, CRANE_IRON, FIREWOOD] = [
  paint('#4a4038', { kind: 1 }),
  paint('#a4937a', { kind: 1 }),
  paint('#3b3a3a', { roughness: 0.6 }),
  paint('#c2a272', { roughness: 0.9 }),
];

/** Rows of slabs on end between the house and the workshop: from, to, how many. */
const SLAB_ROWS = [
  [[395.2, 1617.4], [396.4, 1621.6], 9],
  [[398.4, 1616.4], [399.8, 1621.4], 11],
  [[401.6, 1615.6], [402.8, 1620.6], 11],
  [[404.6, 1614.4], [405.6, 1619.6], 10],
];

/** Heaps of slate: metres east and north, how far they reach, and how many slates. */
const SLATE_HEAPS = [
  [416.6, 1613.6, 2.2, 26],
  [419, 1611, 1.8, 18],
  [428.6, 1609, 1.6, 20],
  [428.8, 1615.4, 1.2, 14],
];

/** The gravestones by the main road: the first one, the way along a row, the way to the next row. */
const STONES_FOR_SALE = {
  first: [385.9, 1626.6],
  along: [1.15, -0.32],
  next: [-0.28, -1.5],
  rows: 4,
  each: 5,
};

/** The foot of the derrick, its height, where the stay is fastened, and where the jib points and how high. */
const DERRICK = { foot: [413.6, 1613.8], high: 5.6, stay: [408.8, 1609.4], jib: [417.4, 1617.6], tip: 4.3 };

/**
 * A round pole between two points of a builder.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} from - X, height, Z
 * @param {number[]} to - X, height, Z
 * @param {number} thick - radius in metres
 * @param {THREE.Material} material - what it is made of
 */
function addPole(build, from, to, thick, material) {
  const [start, end] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const way = end.clone().sub(start);
  const pole = new THREE.CylinderGeometry(thick * 0.85, thick, way.length(), 8);
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize());
  pole.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
  build.add(pole, material, ...start.add(end).multiplyScalar(0.5).toArray());
}

/** Raises the derrick: a mast of two tarred legs, a stay to the ground, a slanting jib, wires, a winch and a hook. */
function raiseDerrick() {
  const [x, y] = DERRICK.foot;
  const low = groundHeight(x, y);
  const build = createBuilder(x, y, low, 0, sharedTile(x, y));
  const top = [0, DERRICK.high, 0];
  for (const side of [-0.45, 0.45]) addPole(build, [side, -0.3, side * 0.4], top, 0.1, YARD_TARRED);
  for (const up of [0.9, 2.1, 3.4]) build.box(0.95 * (1 - up / 5.6) + 0.1, 0.1, 0.1, YARD_TARRED, 0, up, 0);
  const stay = [DERRICK.stay[0] - x, groundHeight(...DERRICK.stay) - low, y - DERRICK.stay[1]];
  addPole(build, stay, top, 0.075, STAY_WOOD);
  const tip = [DERRICK.jib[0] - x, DERRICK.tip, y - DERRICK.jib[1]];
  addPole(build, [0.15, 0.5, -0.15], tip, 0.09, YARD_TARRED);
  addPole(build, top, tip, 0.012, CRANE_IRON);
  addPole(build, tip, [tip[0], 1.5, tip[2]], 0.012, CRANE_IRON);
  build.box(0.1, 0.24, 0.06, CRANE_IRON, tip[0], 1.3, tip[2]);
  build.add(new THREE.CylinderGeometry(0.16, 0.16, 0.6, 12), CRANE_IRON, 0, 0.8, 0.25, 0, 0, Math.PI / 2);
  for (const side of [-0.33, 0.33]) build.box(0.05, 0.9, 0.3, CRANE_IRON, side, 0.3, 0.25);
  obstacles.push([x, y, 0, 0.7, 0.5]);
}

/**
 * Leans the raw slabs against each other, row by row.
 *
 * @param {function(): number} next - numbers in 0..1
 */
function standSlabs(next) {
  for (const [from, to, count] of SLAB_ROWS) {
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [x, y] = [0, 1].map((axis) => (from[axis] + to[axis]) / 2);
    const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
    for (let i = 0; i < count; i++) {
      const [high, wide] = [1.1 + next() * 1.1, 0.7 + next() * 0.9];
      const at = ((i + 0.5) / count - 0.5) * long;
      const thick = 0.05 + next() * 0.08;
      const slate = SLATES[Math.floor(next() * 3)];
      build.box(thick, high, wide, slate, at, -0.08, (next() - 0.5) * 0.5, 0, 0, -0.1 - next() * 0.12);
    }
    build.box(long + 0.4, 0.12, 0.14, YARD_TARRED, 0, -0.02, 0.5);
    build.box(long + 0.4, 0.12, 0.14, YARD_TARRED, 0, -0.02, -0.5);
    obstacles.push([x, y, angle, long / 2 + 0.2, 0.8]);
  }
}

/**
 * Throws the slates down in heaps, flat and on edge.
 *
 * @param {function(): number} next - numbers in 0..1
 */
function heapSlates(next) {
  for (const [x, y, reach, count] of SLATE_HEAPS) {
    const build = createBuilder(x, y, groundHeight(x, y), next() * 3, sharedTile(x, y));
    for (let i = 0; i < count; i++) {
      const [far, way] = [Math.sqrt(next()) * reach, next() * Math.PI * 2];
      const lift = Math.max(0, 0.55 * (1 - far / reach)) * next();
      const size = [0.6 + next() * 0.8, 0.05 + next() * 0.07, 0.4 + next() * 0.6];
      const slate = SLATES[Math.floor(next() * 3)];
      const tilt = next() < 0.2 ? 1.2 : (next() - 0.5) * 0.4;
      build.box(...size, slate, Math.cos(way) * far, lift, Math.sin(way) * far, tilt, next() * 3, 0);
    }
    obstacles.push([x, y, 0, reach * 0.8, reach * 0.8]);
  }
}

/** Stacks the firewood by the derrick, with the ends of the logs to the sides. */
function stackFirewood() {
  const [x, y] = [411.6, 1611.6];
  const build = createBuilder(x, y, groundHeight(x, y), 1.25, sharedTile(x, y));
  for (let row = 0; row < 8; row++)
    for (let i = 0; i < 17; i++) {
      const log = new THREE.CylinderGeometry(0.075, 0.085, 0.6, 7);
      build.add(log, FIREWOOD, -1.4 + (i + (row % 2) / 2) * 0.17, 0.06 + row * 0.15, 0, Math.PI / 2);
    }
  obstacles.push([x, y, 1.25, 1.6, 0.45]);
}

/**
 * Sets out gravestones for sale by the main road. They carry no names.
 *
 * @param {function(): number} next - numbers in 0..1
 */
function setOutGravestones(next) {
  const { first, along, next: down, rows, each } = STONES_FOR_SALE;
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < each; i++) {
      const [x, y] = [0, 1].map((axis) => first[axis] + along[axis] * i + down[axis] * row);
      const build = createBuilder(x, y, groundHeight(x, y), Math.atan2(along[1], along[0]), sharedTile(x, y));
      const [high, wide] = [0.6 + next() * 0.45, 0.55 + next() * 0.35];
      const face = POLISHED_STONES[Math.floor(next() * 3)];
      build.box(wide + 0.2, 0.2, 0.36, SLATES[1], 0, -0.06, 0);
      build.box(wide, high, 0.14, face, 0, 0.14, 0);
      if (next() < 0.5) build.box(wide * 0.6, 0.09, 0.14, face, 0, 0.14 + high, 0);
      obstacles.push([x, y, 0, 0.4, 0.3]);
    }
}

/**
 * Lays out the yard of the stone works.
 */
export function layStoneYard() {
  const next = createRandom(2002);
  raiseDerrick();
  standSlabs(next);
  heapSlates(next);
  stackFirewood();
  setOutGravestones(next);
}

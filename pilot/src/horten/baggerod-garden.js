/**
 * @file The life in the garden of Baggerød hotell (HORTEN-072): flags of many countries, pots on the terrace, roses,
 * benches, trellises and balconies. It follows a postcard in colour by Normann from the 1960s.
 *
 * In the middle of May the roses have leaves and only a few buds. That the flags were up on that day is assumed.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { drawingBoard } from '../houses/front-board.js';
import { addFlag } from '../landmarks/flags.js';
import { guestFlag } from '../landmarks/guest-flags.js';
import { TOWN } from '../houses/town-records.js';

/** The flag on each pole, in the order of the poles in the file. An empty one is the Norwegian. */
const HOTEL_FLAGS = ['finland', 'denmark', '', 'sweden', 'denmark', 'britain', 'america'];

/** Metres from the left corner along the terrace to each pot on its wall. */
const POTS = [8.4, 11, 12.6, 14, 15.4, 16.8, 18.2, 19.7];

/** White garden furniture of wood. */
const BENCH_WHITE = paint('#efecdf', { roughness: 0.6 });

/** Leaves of the roses and the pot plants, in two greens. */
const ROSE_LEAVES = ['#3f5a2e', '#557440'].map((colour) => paint(colour, { side: 2 }));

/** Red flowers. */
const GERANIUM = paint('#b9252f');

/**
 * A bunch of leaves, with red flowers among them.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - X, the height of its foot, and Z
 * @param {number[]} size - metres from the middle to the edge, and its height
 * @param {number[]} counts - leaves and flowers
 * @param {Function} random - from createRandom
 */
function growBunch(build, [X, Y, Z], [wide, high], [leaves, flowers], random) {
  for (let i = 0; i < leaves + flowers; i++) {
    const turn = random() * Math.PI * 2;
    const up = random();
    const out = Math.sqrt(random()) * wide * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, up + 0.25)));
    const isFlower = i >= leaves;
    const at = [
      X + Math.cos(turn) * out,
      Y + high * (isFlower ? 0.6 + up * 0.45 : up),
      Z + Math.sin(turn) * out,
    ];
    const shape = isFlower
      ? new THREE.IcosahedronGeometry(0.03 + random() * 0.015, 0)
      : new THREE.CircleGeometry(0.05 + random() * 0.03, 5);
    const material = isFlower ? GERANIUM : ROSE_LEAVES[i % 2];
    build.add(shape, material, ...at, random() * 2 - 1, turn, random() * 2 - 1);
  }
}

/**
 * The pots on the wall of the terrace, round and pale, with geraniums.
 *
 * @param {Object} house - from startHouse
 * @param {number} rail - height of the wall
 * @param {number} edge - metres from the house to the wall
 */
function setPots({ build, length, width }, rail, edge) {
  const random = createRandom(72);
  const stone = paint('#cfcabb', { roughness: 0.85 });
  const outline = [
    [0, 0],
    [0.09, 0],
    [0.07, 0.05],
    [0.15, 0.14],
    [0.17, 0.22],
    [0.13, 0.3],
    [0.15, 0.33],
    [0.12, 0.33],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  for (const at of POTS) {
    const [X, Z] = [at - length / 2, width / 2 + edge];
    build.add(new THREE.LatheGeometry(outline, 16), stone, X, rail, Z);
    growBunch(build, [X, rail + 0.28, Z], [0.18, 0.3], [46, 14], random);
  }
}

/**
 * Rose bushes at the foot of the terrace and along the paved place, and two small spruces on the lawn.
 *
 * @param {Object} house - from startHouse
 * @param {Function} heightAt - the height of the ground, by metres from the left corner and from the wall
 */
function plantHotelRoses({ build, length, width }, heightAt) {
  const random = createRandom(1956);
  const place = (at, out) => [at - length / 2, heightAt(at, out) - 0.03, width / 2 + out];
  const earth = paint('#57452f');
  const bed = (at, out, long, deep, turn = 0) => {
    const [X, Y, Z] = place(at, out);
    build.box(long, 0.12, deep, earth, X, Y - 0.05, Z, 0, turn);
  };
  bed(14, 5.55, 12, 0.7);
  for (const at of [9.3, 11.2, 12.1, 14.6, 15.3, 17.7, 18.5])
    growBunch(build, place(at, 5.6), [0.42, 1], [150, 5], random);
  for (let i = 0; i < 9; i++) {
    const share = i / 8;
    const [at, out] = [3.3 + share * 5.1, 10.2 - share * 4];
    bed(at, out, 0.8, 0.5, 0.65);
    growBunch(build, place(at, out), [0.3, 0.5], [80, 3], random);
  }
  const needles = paint('#35523a', { roughness: 1 });
  for (const [at, out, high] of [
    [8.6, 15.6, 1],
    [19.4, 14.6, 0.7],
  ]) {
    const [X, Y, Z] = place(at, out);
    // whorls of branches that hang a little, each turned from the one below
    for (let i = 0; i < 9; i++)
      for (let k = 0; k < 9; k++) {
        const long = high * (0.52 - i * 0.052);
        const turn = (k * Math.PI * 2) / 9 + i * 0.35 + random() * 0.2;
        const branch = new THREE.ConeGeometry(high * 0.07, long, 5);
        branch.rotateX(Math.PI / 2 - 0.25);
        branch.translate(0, 0, long / 2);
        build.add(branch, needles, X, Y + high * (0.12 + i * 0.1), Z, 0, turn);
      }
    build.add(new THREE.ConeGeometry(0.05, high * 0.3, 5), needles, X, Y + high, Z);
  }
}

/**
 * A long white bench of slats on crossed legs.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - X, height of the ground, and Z
 * @param {number} turn - radians, 0 when one sits facing away from the hotel
 */
function setLongBench(build, [X, Y, Z], turn) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const slat = (ahead, high, thick, tall, lean = 0) =>
    build.box(1.6, tall, thick, BENCH_WHITE, X + sin * ahead, Y + high, Z + cos * ahead, lean, turn);
  for (let i = 0; i < 4; i++) slat(-0.18 + i * 0.13, 0.42, 0.1, 0.03);
  for (let i = 0; i < 4; i++) slat(-0.28 - i * 0.035, 0.53 + i * 0.13, 0.025, 0.09, -0.25);
  for (const side of [-0.66, 0.66])
    for (const lean of [-0.62, 0.62]) {
      const [x, z] = [X + cos * side, Z - sin * side];
      build.box(0.05, 0.86, 0.06, BENCH_WHITE, x - sin * 0.05, Y - 0.08, z - cos * 0.05, lean, turn);
    }
}

/**
 * Trellises like fans against the wall, a small flag on a table, and the aerial on the roof.
 *
 * @param {Object} house - from startHouse
 * @param {Function} heightAt - as in plantHotelRoses
 */
function addHotelTrifles({ build, length, width, eaves }, heightAt) {
  const slats = paint('#d8d4c6');
  for (const [at, out, low] of [
    [1.2, 0.12, heightAt(1.2, 0.3)],
    [12, 5.16, heightAt(12, 5.5) + 0.1],
    [15, 5.16, heightAt(15, 5.5) + 0.1],
    [18, 5.16, heightAt(18, 5.5) + 0.1],
  ]) {
    const [X, Z] = [at - length / 2, width / 2 + out];
    for (let i = -3; i <= 3; i++) {
      const lean = i * -0.13;
      build.box(0.025, 1.45, 0.02, slats, X + i * 0.13, low, Z, 0, 0, lean);
    }
    for (const [high, wide] of [
      [0.55, 0.7],
      [1.05, 1.05],
    ])
      build.box(wide, 0.025, 0.02, slats, X, low + high, Z + 0.02);
  }
  const metal = paint('#9b9d9b', { metalness: 0.5, roughness: 0.4 });
  const [X, Z] = [3.6, 1];
  build.box(0.045, 2.3, 0.045, metal, X, eaves + 0.2, Z);
  for (const [high, count, wide] of [
    [2.2, 5, 1.1],
    [1.5, 3, 1.7],
  ]) {
    build.box(0.02, 0.02, 1.5, metal, X, eaves + 0.2 + high, Z);
    for (let i = 0; i < count; i++)
      build.box(
        wide - i * 0.08,
        0.014,
        0.014,
        metal,
        X,
        eaves + 0.2 + high,
        Z - 0.7 + (i * 1.4) / (count - 1),
      );
  }
}

/**
 * The two balconies above each other at the left end: a slab as wide as the door, and a railing of thin bars.
 *
 * @param {Object} board - from drawingBoard
 */
function hangHotelBalconies({ box }) {
  const bar = paint('#8f9693', { roughness: 0.5 });
  const slab = paint('#e7e4d8', { kind: 5 });
  for (const floor of [4.05, 7.25]) {
    box(1.72, 3.08, floor - 0.1, floor, 0.42, slab, 0.21);
    box(1.72, 3.08, floor + 0.92, floor + 0.96, 0.04, bar, 0.38);
    for (let i = 0; i <= 14; i++) {
      const at = 1.74 + i * 0.094;
      box(at - 0.008, at + 0.008, floor, floor + 0.92, 0.016, bar, 0.38);
    }
    for (const at of [1.73, 3.07]) box(at - 0.02, at + 0.02, floor + 0.92, floor + 0.96, 0.36, bar, 0.2);
  }
}

/**
 * Brings the garden to life.
 *
 * @param {Object} house - from startHouse
 * @param {number} rail - height of the wall around the terrace
 * @param {number} edge - metres from the house to that wall
 * @param {Function} heightAt - the height of the ground, by metres from the left corner and from the wall
 */
export function dressHotelGarden(house, rail, edge, heightAt) {
  setPots(house, rail, edge);
  plantHotelRoses(house, heightAt);
  addHotelTrifles(house, heightAt);
  hangHotelBalconies(drawingBoard(house, 'l1'));
  for (const [at, out, turn] of [
    [13.9, 9.4, 1.1],
    [18.4, 14.2, -1.3],
  ])
    setLongBench(house.build, [at - house.length / 2, heightAt(at, out), house.width / 2 + out], turn);
  const { garden } = TOWN.find(({ id }) => id == 'HORTEN-072');
  for (const [i, [x, y, high]] of garden.flagpoles.entries())
    addFlag(
      x,
      y,
      groundHeight(x, y) + high - 0.1,
      high,
      HOTEL_FLAGS[i] ? guestFlag(HOTEL_FLAGS[i]) : undefined,
    );
}

/**
 * @file The market on Torget on an ordinary weekday: tables of planks on trestles under canvas, with vegetables,
 * bedding plants and cut flowers.
 *
 * The stalls follow postcards from about 1964 in Nasjonalbiblioteket. Where they stood is from aerial photos of 1955,
 * 1960 and 1965; the exact places, and what lies on each table, are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { TOWN } from '../houses/town-records.js';

/** Planks that have never been painted. */
const MARKET_PLANKS = paint('#b39b76', { kind: 1 });

/** The dark frame that carries the canvas. */
const MARKET_FRAME = paint('#4b3b2d');

/** Slatted boxes. */
const MARKET_SLATS = paint('#cdb68d', { kind: 1 });

/** Leaves of all kinds. */
const MARKET_LEAVES = paint('#4f7034');

/** Buckets for flowers. */
const MARKET_ZINC = paint('#9aa0a1', { metalness: 0.4, roughness: 0.5 });

/** Canvas of the stalls, in the order of the buildings in the file: one colour, or two in stripes. */
const MARKET_CANVASES = [
  ['#e6dfcc'],
  ['#b63a34', '#ece7da'],
  ['#ded6c1'],
  ['#5b7c9b', '#ece7da'],
  ['#e9e3d3'],
  ['#d8d0ba'],
];

/** Colours of what is sold: carrots, radishes, cauliflower, tomatoes, cabbage and leeks. */
const MARKET_VEGETABLES = ['#d9782f', '#b8324a', '#ece6d0', '#c23a28', '#7fa05a', '#a8bf86'].map((c) =>
  paint(c),
);

/** Colours of flowers in May. */
const MARKET_FLOWERS = ['#d8405a', '#e9c63f', '#efe9e0', '#8f5aa8', '#e58a3a', '#d77fa6'].map((c) =>
  paint(c),
);

/**
 * A table: planks on two trestles.
 *
 * @param {Object} build - from createBuilder
 * @param {number} long - metres
 * @param {number} Z - the middle of the table across the stall
 */
function setTable(build, long, Z) {
  for (const side of [-0.32, 0, 0.32]) build.box(long, 0.035, 0.3, MARKET_PLANKS, 0, 0.78, Z + side);
  for (const X of [-long / 2 + 0.35, long / 2 - 0.35]) {
    build.box(0.07, 0.07, 0.9, MARKET_PLANKS, X, 0.71, Z);
    build.box(0.05, 0.05, 0.75, MARKET_PLANKS, X, 0.28, Z);
    for (const end of [-1, 1])
      for (const lean of [-1, 1])
        build.box(0.05, 0.8, 0.05, MARKET_PLANKS, X + lean * 0.1, -0.02, Z + end * 0.36, 0, 0, lean * 0.24);
  }
}

/**
 * A box of slats, heaped with something.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} at - X, Y and Z of its underside
 * @param {THREE.Material} goods - colour of the goods
 * @param {function(): number} random - gives numbers in 0..1
 */
function fillBox(build, [X, Y, Z], goods, random) {
  build.box(0.5, 0.05, 0.36, MARKET_SLATS, X, Y, Z);
  for (const side of [-1, 1])
    for (const low of [0.04, 0.12]) {
      build.box(0.5, 0.06, 0.02, MARKET_SLATS, X, Y + low, Z + side * 0.18);
      build.box(0.02, 0.06, 0.36, MARKET_SLATS, X + side * 0.25, Y + low, Z);
    }
  for (let i = 0; i < 9; i++)
    build.add(
      new THREE.SphereGeometry(0.06 + random() * 0.025, 7, 5),
      goods,
      X + ((i % 3) - 1) * 0.15,
      Y + 0.14 + random() * 0.04,
      Z + (Math.floor(i / 3) - 1) * 0.11,
    );
}

/**
 * A bucket of cut flowers.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} at - X, Y and Z of its underside
 * @param {function(): number} random - gives numbers in 0..1
 */
function fillBucket(build, [X, Y, Z], random) {
  build.add(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 12), MARKET_ZINC, X, Y + 0.15, Z);
  build.add(new THREE.SphereGeometry(0.2, 9, 7), MARKET_LEAVES, X, Y + 0.38, Z);
  const petals = MARKET_FLOWERS[Math.floor(random() * MARKET_FLOWERS.length)];
  for (let i = 0; i < 12; i++) {
    const [turn, out] = [i * 2.4, 0.05 + 0.16 * Math.sqrt(i / 12)];
    build.add(
      new THREE.SphereGeometry(0.055, 6, 5),
      petals,
      X + Math.cos(turn) * out,
      Y + 0.6 - out * 0.7,
      Z + Math.sin(turn) * out,
    );
  }
}

/**
 * The canvas over a stall: a low ridge, with uneven edges that hang down.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} size - length and width in metres
 * @param {string[]} colours - of the stripes
 */
function stretchCanvas(build, [long, wide], colours) {
  const cloths = colours.map((colour) => paint(colour, { side: 2 }));
  const count = colours.length > 1 ? 10 : 4;
  for (let i = 0; i < count; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / count - 0.5) * (long + 0.5));
    const sag = (X) => 0.05 * Math.cos((X / long) * 7);
    for (const side of [-1, 1]) {
      const edge = side * (wide / 2 + 0.3);
      const cloth = cloths[i % cloths.length];
      build.face(
        cloth,
        [a, 2 + sag(a), edge],
        [b, 2 + sag(b), edge],
        [b, 2.4 - sag(b) / 2, 0],
        [a, 2.4 - sag(a) / 2, 0],
      );
      build.face(
        cloth,
        [a, 1.84 + sag(a), edge],
        [b, 1.84 + sag(b), edge],
        [b, 2 + sag(b), edge],
        [a, 2 + sag(a), edge],
      );
    }
  }
  for (const X of [-long / 2, long / 2]) {
    build.box(0.07, 2.36, 0.07, MARKET_FRAME, X, 0, 0);
    build.box(0.05, 0.05, wide + 0.5, MARKET_FRAME, X, 1.98, 0);
  }
  build.box(long, 0.06, 0.06, MARKET_FRAME, 0, 2.32, 0);
}

/**
 * Sets up the stalls. Every third of them sells flowers, and the rest vegetables.
 */
export function setUpMarket() {
  const { buildings } = TOWN.find(({ id }) => id == 'HORTEN-062');
  for (const [i, { box }] of buildings.entries()) {
    const [x, y, angle, length, width] = box;
    const random = createRandom(620 + i);
    const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
    const front = width / 2 - 0.5;
    setTable(build, length, front);
    stretchCanvas(build, [length, width], MARKET_CANVASES[i % MARKET_CANVASES.length]);
    const sellsFlowers = i % 3 == 1;
    for (let X = -length / 2 + 0.35, k = 0; X < length / 2 - 0.2; X += 0.56, k++) {
      if (sellsFlowers) fillBucket(build, [X, 0.8, front + (k % 2 ? 0.18 : -0.18)], random);
      else
        for (const Z of [-0.2, 0.2])
          fillBox(
            build,
            [X, 0.81, front + Z],
            MARKET_VEGETABLES[Math.floor(random() * MARKET_VEGETABLES.length)],
            random,
          );
    }
    // boxes behind the table, and bedding plants in trays on the ground in front
    for (let k = 0; k < 3; k++)
      fillBox(build, [-length / 2 + 0.5 + k * 0.7, k ? 0 : 0.2, -width / 2 + 0.5], MARKET_LEAVES, random);
    build.box(0.5, 0.2, 0.36, MARKET_SLATS, -length / 2 + 0.5, 0, -width / 2 + 0.5);
    for (let k = 0; k < 5; k++) {
      const [X, Z] = [-length / 2 + 0.4 + k * 0.55, width / 2 + 0.35];
      build.box(0.48, 0.07, 0.34, MARKET_SLATS, X, 0, Z);
      for (let n = 0; n < 6; n++) {
        const [a, b] = [X + ((n % 3) - 1) * 0.14, Z + (n < 3 ? -0.08 : 0.08)];
        build.box(0.1, 0.12, 0.1, MARKET_LEAVES, a, 0.06, b, 0, random() * 3, 0);
        build.box(
          0.07,
          0.04,
          0.07,
          MARKET_FLOWERS[(k + i) % MARKET_FLOWERS.length],
          a,
          0.17,
          b,
          0,
          random() * 3,
          0,
        );
      }
    }
    build.obstruct(0, front, length / 2, 0.55);
    for (const X of [-length / 2, length / 2]) build.obstruct(X, 0, 0.08, 0.08);
  }
}

/**
 * @file The moles of Steinsnes havn and the old piers at Rørestrand, with the boulders along them.
 *
 * Widerøe's colour photo 002486 of 1960 shows a deck of light concrete, squared stones in the sides of the northern
 * mole, and round boulders heaped against the outside. How high they are is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { linearColour } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { wornSlab } from '../core/round-edges.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { PIER_BLOCKS, PIER_SIDE, PIER_TOP } from '../landmarks/harbour-piers.js';
import { SEABED } from '../landmarks/harbour-quay.js';
import { layStones } from '../outdoors/stones.js';
import { MOLE_CORNER, NORTH_ARM, NORTH_MOLE, SOUTH_MOLE, STONE_BANKS } from './berths.js';

/** The pier of stone at Rørestrand, with gravel on top. Today it is inside the harbour that was built later. */
const STONE_PIER = {
  wide: 4.2,
  high: 1.1,
  line: [
    [1374, 1764.6],
    [1400, 1756],
    [1440, 1741.5],
    [1480, 1727.5],
    [1510, 1717],
  ],
};

/** The narrow pier south of it. */
const NARROW_PIER = {
  wide: 1.9,
  high: 1,
  line: [
    [1374, 1593.6],
    [1390, 1584.4],
    [1445, 1552],
  ],
};

/** The low, straight line out from the shore north of the harbour. Nobody has told what it was. */
const STRAIGHT_LINE = {
  wide: 1.1,
  high: 0.6,
  line: [
    [1534, 2150],
    [1683, 2164.5],
  ],
};

/** The row of stones that lies out from the point at Rørestrand. */
const LOOSE_ROW = [
  [1400, 1618],
  [1418, 1615.5],
  [1433, 1613.5],
];

/** Chance for the stones, which does not disturb the rest of the village. */
const moleRandom = createRandom(1931);

/**
 * A number between two values.
 *
 * @param {number} a - lowest value
 * @param {number} b - highest value
 */
const stoneNumber = (a, b) => a + (b - a) * moleRandom();

/**
 * Builds a mole and lets the visitor walk on it.
 *
 * @param {Object} mole - middle line, width and height
 * @param {Map} parts - parts of the harbour by material
 * @param {number[]} [squared] - the sides with squared stones: 1 is to the left along the line, and -1 to the right
 */
function buildMole({ line, wide, high }, parts, squared = []) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle, parts);
      build.box(long + 0.5, high - 0.2 - SEABED, wide - 0.14, PIER_SIDE, 0, SEABED, 0);
      build.add(wornSlab(long + 0.3, 0.3, wide + 0.08), PIER_TOP, 0, high - 0.15, 0);
      for (const X of [-long / 4, long / 4])
        build.box(0.022, 0.02, wide + 0.09, PIER_SIDE, X, high - 0.0185, 0);
      for (const side of squared)
        for (const [bottom, tall, from] of [
          [high - 0.84, 0.52, 0],
          [high - 1.4, 0.54, 0.5],
        ])
          for (let i = 0; i < 3; i++) {
            const X = (long / 3) * (i + 0.5) - long / 2 + from;
            const block = wornSlab(long / 3 - 0.03, tall, 0.4, 0.05);
            build.add(
              block,
              PIER_BLOCKS,
              X,
              bottom + tall / 2,
              -side * (wide / 2 - 0.13 + 0.05 * moleRandom()),
            );
          }
      addFloor({ at: [x, y], angle, half: [long / 2 + 0.3, wide / 2], heights: [high, high], along: 'x' });
    },
    4,
  );
}

/**
 * Stones along a line.
 *
 * @param {number[][]} line - points in metres
 * @param {Object} heap - the `count` in every two metres, from `near` to `far`, height at the `top`, and the `size`
 */
function heapStones(line, { count, near, far, top, steep = 0.5, size: [small, large] }) {
  const stones = [];
  walkAlong(
    line,
    (x, y, long, angle) => {
      for (let i = 0; i < count; i++) {
        const [out, along, size] = [
          stoneNumber(near, far),
          stoneNumber(-long / 2, long / 2),
          stoneNumber(small, large),
        ];
        const [a, b] = [
          x + Math.cos(angle) * along - Math.sin(angle) * out,
          y + Math.sin(angle) * along + Math.cos(angle) * out,
        ];
        const fall =
          (near * far < 0 ? Math.abs(out) : Math.abs(out) - Math.min(Math.abs(near), Math.abs(far))) * steep;
        const height = Math.max(top - fall, groundHeight(a, b) + size * 0.2);
        const tint = new THREE.Color()
          .setHSL(stoneNumber(0.06, 0.11), 0.08, stoneNumber(0.5, 0.95))
          .multiply(linearColour('#aaa296'));
        stones.push([a, b, height, size * 1.25, size * 0.8, size, stoneNumber(0, Math.PI * 2), 0.3, tint]);
      }
    },
    2,
  );
  layStones(stones, 'boulder');
}

/**
 * The filled corner of the northern mole.
 *
 * @param {Map} parts - parts of the harbour by material
 */
function fillCorner(parts) {
  const { high } = NORTH_MOLE;
  const shape = new THREE.Shape(MOLE_CORNER.map(([x, y]) => new THREE.Vector2(x, y)));
  const slab = new THREE.ExtrudeGeometry(shape, { depth: high - SEABED, bevelEnabled: false });
  slab.rotateX(-Math.PI / 2);
  createBuilder(0, 0, SEABED, 0, parts).add(slab, PIER_TOP, 0, 0, 0);
  for (const [x, y, half] of [
    [1668.5, 2061, 3],
    [1664.5, 2063, 2],
  ])
    addFloor({ at: [x, y], angle: 0, half: [half, half], heights: [high, high], along: 'x' });
}

/**
 * Builds the moles of the harbour.
 *
 * @param {Map} parts - parts of the harbour by material
 */
export function buildMoles(parts) {
  buildMole(NORTH_MOLE, parts, [1, -1]);
  buildMole(NORTH_ARM, parts, [1, -1]);
  buildMole(SOUTH_MOLE, parts, [1]);
  fillCorner(parts);
  buildMole(STRAIGHT_LINE, parts);
  const boulders = { count: 5, top: 0.9, size: [0.5, 1.2] };
  heapStones(NORTH_MOLE.line, { ...boulders, near: 1.5, far: 4 });
  heapStones(NORTH_ARM.line, { ...boulders, near: 1.5, far: 4 });
  heapStones(SOUTH_MOLE.line.slice(2), { ...boulders, near: -4.2, far: -1.6, count: 7 });
  for (const bank of STONE_BANKS)
    heapStones(bank, { count: 14, near: -2.2, far: 2.2, top: 0.75, steep: 0.35, size: [0.6, 1.4] });
}

/**
 * Builds the two piers at Rørestrand, and the row of stones between them.
 *
 * @param {Map} parts - parts of the harbour by material
 */
export function buildOldPiers(parts) {
  buildMole(STONE_PIER, parts);
  buildMole(NARROW_PIER, parts);
  const rough = { count: 7, top: 0.8, size: [0.5, 1.3] };
  heapStones(STONE_PIER.line, { ...rough, near: 2, far: 4 });
  heapStones(STONE_PIER.line, { ...rough, near: -4, far: -2 });
  heapStones(LOOSE_ROW, { count: 3, near: -0.7, far: 0.7, top: 0.35, size: [0.4, 1] });
}

/**
 * @file The two piers in the harbour of Åsgårdstrand, and the stones along them and the sea wall.
 *
 * The outer side of the southern pier is drawn after Widerøe 115482 (20 July 1963) and 141598 (23 August 1963): a deck
 * of concrete, wide blocks with narrow, dark openings between them, an even belt, and a row of shorter blocks that the
 * sea has made dark. The bend at the end of the northern pier is covered with broken stone in the same photos. The side
 * towards the harbour is hidden behind the walkway, and is assumed to be alike.
 */
import { createBuilder } from '../core/builder.js';
import { SEA_WALL } from '../core/harbour-ground.js';
import { paint } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { createRandom, randomBetween } from '../core/random.js';
import { wornSlab } from '../core/round-edges.js';
import { addFloor } from '../core/storeys.js';
import { layStones, scatterStones, stoneBetween } from '../outdoors/stones.js';
import { STONE } from '../shading/masonry.js';
import { SEABED, TARRED_POST } from './harbour-quay.js';
import { hangRing, stainWall } from './quay-iron.js';

/** Concrete on top of the piers. */
export const PIER_TOP = paint('#928b7d', { kind: STONE.concrete });

/** The sides of the piers, stained by the sea. */
export const PIER_SIDE = paint('#8f897d', { kind: STONE.concrete });

/** Blocks of granite in the sides. */
export const PIER_BLOCKS = paint('#a39a89', { kind: STONE.granite });

/** The light blocks and the belt under them, on the southern pier. */
const PIER_FACE = paint('#a89d87', { kind: STONE.concrete });

/** The openings between the blocks. */
const PIER_GAP = paint('#4a443b', { kind: STONE.concrete });

/** The northern pier: middle line, width and height in metres. */
export const NORTH_PIER = {
  wide: 3.2,
  high: 1.75,
  line: [
    [407.3, -3547.3],
    [433.3, -3538.7],
    [454.7, -3532],
    [473.3, -3526.3],
    [490.7, -3522],
    [499, -3522.6],
    [506, -3524.8],
  ],
};

/** The outer end of the northern pier, which is wider. */
const NORTH_END = {
  wide: 4.8,
  high: 1.75,
  line: [
    [505, -3524.4],
    [511, -3527.6],
    [517.3, -3534.7],
    [522, -3542.4],
  ],
};

/** The southern pier. */
export const SOUTH_PIER = {
  isNotched: true,
  wide: 3.8,
  high: 2.1,
  line: [
    [471, -3667.4],
    [486.7, -3660],
    [500, -3654.3],
    [513.3, -3648.7],
    [526.7, -3642.7],
    [530.6, -3639.8],
    [533, -3636],
    [534.2, -3630],
    [535.3, -3616.7],
    [537.3, -3603.3],
    [539.9, -3585.5],
  ],
};

/** Wear on the piers, which does not disturb the rest of the village. */
const pierWear = createRandom(1963);

/**
 * One side of the northern pier: two courses of granite, and posts that the boats rub against.
 *
 * @param {Object} build - builder
 * @param {number} long - metres
 * @param {number} high - height of the deck
 * @param {number} Z - of the side
 */
function laySquaredSide(build, long, high, Z) {
  const side = Math.sign(Z);
  for (const [bottom, tall, from] of [
    [high - 0.83, 0.56, 0],
    [0.33, 0.57, 0.4],
    [-0.28, 0.6, -0.2],
  ])
    for (let i = 0; i < 4; i++) {
      const out = 0.05 * pierWear() - 0.01;
      const X = (long / 4) * (i + 0.5) - long / 2 + from;
      const block = wornSlab(long / 4 - 0.02 - pierWear() * 0.03, tall, 0.5, 0.045);
      build.add(block, PIER_BLOCKS, X, bottom + tall / 2, Z - side * (0.25 - out));
    }
  build.box(0.17, 1.7, 0.14, TARRED_POST, 0.3, high - 1.75, Z + side * 0.14);
}

/**
 * One side of the southern pier: blocks with openings between them, a belt, and a row of dark blocks in the water.
 *
 * @param {Object} build - builder
 * @param {number} long - metres
 * @param {number} high - height of the deck
 * @param {number} Z - of the side
 */
function layNotchedSide(build, long, high, Z) {
  const side = Math.sign(Z);
  for (const X of [-long / 4, long / 4]) {
    const wide = long / 2 - 0.26 - pierWear() * 0.08;
    build.add(wornSlab(wide, 0.5, 0.4, 0.03), PIER_FACE, X, high - 0.55, Z - side * 0.2);
    // the iron in the concrete rusts, and water runs out of the openings
    if (pierWear() < 0.3) stainWall(build, X + wide * (pierWear() - 0.5) * 0.8, high - 0.36, Z, side);
  }
  build.box(long + 0.12, 0.36, 0.42, PIER_FACE, 0, high - 1.16, Z - side * 0.2);
  const count = Math.round(long);
  for (const [bottom, tall, from] of [
    [high - 1.75, 0.58, 0],
    [high - 2.36, 0.6, 0.45],
  ])
    for (let i = 0; i < count; i++) {
      const X = ((i + 0.5) / count - 0.5) * long + from;
      const block = wornSlab(long / count - 0.05, tall, 0.5, 0.09);
      build.add(block, PIER_BLOCKS, X, bottom + tall / 2, Z - side * (0.2 - 0.05 * pierWear()));
    }
}

/**
 * Builds a pier of masonry with concrete on top, and lets the visitor walk on it.
 *
 * @param {Object} pier - middle line, width, height, and whether it has openings between the blocks
 * @param {Map} parts - parts of the harbour by material
 */
function buildHarbourPier({ line, wide, high, isNotched }, parts) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle, parts);
      const core = isNotched ? PIER_GAP : PIER_SIDE;
      build.box(long + 0.5, high - 0.2 - SEABED, wide - (isNotched ? 0.44 : 0.24), core, 0, SEABED, 0);
      for (const Z of [-wide / 2, wide / 2]) {
        if (isNotched) layNotchedSide(build, long, high, Z);
        else laySquaredSide(build, long, high, Z);
      }
      build.add(wornSlab(long + 0.5, 0.3, wide + 0.16), PIER_TOP, 0, high - 0.15, 0);
      // joints between the slabs
      for (const X of [-long / 4, long / 4])
        build.box(0.022, 0.02, wide + 0.17, PIER_SIDE, X, high - 0.0185, 0);
      if (pierWear() < 0.5) hangRing(build, long / 4 + 0.3, high - 0.13, -wide / 2 - 0.08, -1);
      addFloor({ at: [x, y], angle, half: [long / 2 + 0.3, wide / 2], heights: [high, high], along: 'x' });
    },
    4.1,
  );
}

/**
 * Fills the gaps that open on the outside of the bends.
 *
 * @param {Object} pier - middle line, width, height, and whether it has openings between the blocks
 * @param {Map} parts - parts of the harbour by material
 */
function turnCorners({ line, wide, high, isNotched }, parts) {
  const layers = isNotched
    ? [
        [PIER_FACE, high - 1.16, 0.86],
        [PIER_BLOCKS, high - 1.75, 0.58],
        [PIER_BLOCKS, high - 2.36, 0.6],
      ]
    : [
        [PIER_BLOCKS, high - 0.83, 0.56],
        [PIER_BLOCKS, 0.33, 0.57],
        [PIER_BLOCKS, -0.28, 0.6],
      ];
  for (let i = 1; i < line.length - 1; i++) {
    const [[ax, ay], [x, y], [bx, by]] = line.slice(i - 1, i + 2);
    const before = Math.atan2(y - ay, x - ax);
    const turn = Math.atan2(by - y, bx - x) - before;
    const gap = Math.tan(Math.abs(turn) / 2) * wide;
    if (gap < 0.05) continue;
    const build = createBuilder(x, y, 0, before + turn / 2, parts);
    // the bend is on the right of the line when it turns to the left
    const Z = Math.sign(turn) * (wide / 2 / Math.cos(turn / 2) - 0.27);
    for (const [material, bottom, tall] of layers)
      build.add(wornSlab(gap + 0.16, tall, 0.5, 0.05), material, 0, bottom + tall / 2, Z);
    build.add(wornSlab(gap + 0.5, 0.3, 0.8), PIER_TOP, 0, high - 0.152, Z - Math.sign(turn) * 0.05);
  }
}

/** Broken stone that protects the bend at the end of the northern pier. */
function coverBend() {
  const stones = [];
  walkAlong(
    [NORTH_PIER.line[5], ...NORTH_END.line.slice(1, 3)],
    (x, y, long, angle) => {
      for (let i = 0; i < 16; i++) {
        const [out, along, size] = [stoneBetween(2.2, 5), stoneBetween(-0.6, 0.6), stoneBetween(0.35, 0.95)];
        stones.push([
          x + Math.cos(angle) * along - Math.sin(angle) * out,
          y + Math.sin(angle) * along + Math.cos(angle) * out,
          1.65 - (out - 2.2) * 0.72,
          size * 1.2,
          size * 0.8,
          size,
          stoneBetween(0, 6),
          0.5,
        ]);
      }
    },
    1,
  );
  layStones(stones, 'boulder');
}

/** Boulders along the outside of the piers, and where the northern one leaves the land. */
function placeHarbourStones() {
  const stones = [];
  const heap = (line, side, near, far, count) =>
    walkAlong(
      line,
      (x, y, long, angle) => {
        for (let i = 0; i < count; i++) {
          const out = side * randomBetween(near, far);
          const size = randomBetween(0.6, 1.5);
          const along = randomBetween(-long / 2, long / 2);
          stones.push([
            x + Math.cos(angle) * along - Math.sin(angle) * out,
            y + Math.sin(angle) * along + Math.cos(angle) * out,
            0.75 - (Math.abs(out) - near) * 0.5,
            size * 1.2,
            size * 0.8,
            size,
          ]);
        }
      },
      2,
    );
  heap(NORTH_PIER.line, 1, 1.9, 4.4, 7);
  heap(NORTH_PIER.line.slice(0, 3), -1, 1.9, 3.4, 4);
  heap(SOUTH_PIER.line.slice(0, 5), -1, 2.2, 3.6, 3);
  heap(SEA_WALL, 1, 1.6, 7, 9);
  scatterStones(stones, '#a39b90');
  coverBend();
}

/**
 * Builds both piers, with the stones along them.
 *
 * @param {Map} parts - parts of the harbour by material
 */
export function buildHarbourPiers(parts) {
  for (const pier of [NORTH_PIER, NORTH_END, SOUTH_PIER]) {
    buildHarbourPier(pier, parts);
    turnCorners(pier, parts);
  }
  placeHarbourStones();
}

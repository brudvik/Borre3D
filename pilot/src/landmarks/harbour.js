/**
 * @file The harbour of Åsgårdstrand in 1960: the quay of timber, the slipway, the two piers with the steamship quay at
 * the end of the southern one, and the sea wall.
 *
 * Places were measured in the aerial photo of 1960. Materials follow colour photos taken from the air in 1960 and 1963.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { QUAY, QUAY_FRONTS, SEA_WALL, SLIPWAY } from '../core/harbour-ground.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { randomBetween } from '../core/random.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { scatterStones } from '../park/park-helpers.js';
import { moorBoats } from './harbour-boats.js';

/** Concrete on top of the piers. */
const PIER_TOP = paint('#a39c8f', { kind: 5 });

/** Gravel on the quay. */
const QUAY_GRAVEL = paint('#a0957f', { kind: 4 });

/** The sides of the piers, stained by the sea. */
const PIER_SIDE = paint('#8f897d', { kind: 5 });

/** Tarred planks of the quay. */
const TARRED = paint('#3b322d', { kind: 1 });

/** Posts and beams, grey from the weather. */
const DRIFTWOOD = paint('#7b7062', { kind: 1 });

/** The northern pier: middle line, width and height in metres. */
const NORTH_PIER = {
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
const SOUTH_PIER = {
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

/** The quay for steamships: middle, direction, and half the length and width. */
const STEAMSHIP_QUAY = { at: [539.3, -3573.6], angle: 1.975, half: [15.1, 6.1], high: 2.1 };

/** Parts of the whole harbour by material, so that it is drawn as few meshes. */
const HARBOUR_PARTS = new Map();

/** Bottom of everything that stands in the sea. */
const SEABED = -2.5;

/**
 * Builds a pier of masonry with concrete on top, and lets the visitor walk on it.
 *
 * @param {Object} pier - middle line, width and height
 */
function buildHarbourPier({ line, wide, high }) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle, HARBOUR_PARTS);
      build.box(long + 0.5, high - 0.25 - SEABED, wide, PIER_SIDE, 0, SEABED, 0);
      build.box(long + 0.5, 0.25, wide + 0.16, PIER_TOP, 0, high - 0.25, 0);
      addFloor({ at: [x, y], angle, half: [long / 2 + 0.3, wide / 2], heights: [high, high], along: 'x' });
    },
    5,
  );
}

/** The steamship quay stands on posts, with timber fenders. */
function buildSteamshipQuay() {
  const {
    at: [x, y],
    angle,
    half: [a, b],
    high,
  } = STEAMSHIP_QUAY;
  const build = createBuilder(x, y, 0, angle, HARBOUR_PARTS);
  build.box(2 * a, 0.35, 2 * b, PIER_TOP, 0, high - 0.35, 0);
  build.box(2 * a - 0.6, 0.5, 2 * b - 0.6, TARRED, 0, high - 0.85, 0);
  for (const e of [-1, 1]) {
    build.box(2 * a, 0.28, 0.28, DRIFTWOOD, 0, high, e * (b - 0.14));
    for (let X = -a + 0.4; X <= a; X += 2.4)
      build.box(0.3, high - SEABED + 0.1, 0.3, DRIFTWOOD, X, SEABED, e * (b + 0.1));
  }
  for (let Z = -b + 0.4; Z <= b; Z += 2.2)
    for (const e of [-1, 1]) build.box(0.3, high - SEABED + 0.1, 0.3, DRIFTWOOD, e * (a + 0.1), SEABED, Z);
  // bollards, and the lamp post in the middle
  for (const [X, Z] of [
    [-12, b - 0.7],
    [-4, b - 0.7],
    [4, b - 0.7],
    [12, b - 0.7],
    [-10, 0.7 - b],
    [8, 0.7 - b],
  ])
    build.add(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 10), TARRED, X, high + 0.27, Z);
  build.add(new THREE.CylinderGeometry(0.07, 0.11, 7, 8), DRIFTWOOD, -4, high + 3.5, -1);
  build.box(0.5, 0.25, 0.3, whitePaint, -3.8, high + 6.6, -1);
  addFloor({ at: [x, y], angle, half: [a, b], heights: [high, high], along: 'x' });
}

/** The front of the quay: tarred planks behind posts, with a beam along the water. */
function buildQuayFront() {
  for (const front of QUAY_FRONTS)
    walkAlong(
      front,
      (x, y, long, angle) => {
        const build = createBuilder(x, y, 0, angle, HARBOUR_PARTS);
        build.box(long + 0.1, QUAY - 0.2 - SEABED, 0.3, TARRED, 0, SEABED, 0.6);
        build.box(long + 0.1, 0.25, 0.6, DRIFTWOOD, 0, QUAY - 0.12, 0.7);
        build.box(long + 0.1, 0.2, 0.2, DRIFTWOOD, 0, 0.45, -0.32);
        // the ground slopes away behind the planks, and is covered here
        build.box(long + 0.1, 0.12, 4.6, QUAY_GRAVEL, 0, QUAY - 0.13, 3.1);
        build.box(0.24, 2.9, 0.24, DRIFTWOOD, -long / 2 + 0.2, SEABED + 1, -0.32);
        build.box(0.18, 0.18, 1, DRIFTWOOD, -long / 2 + 0.2, 0.85, 0.1);
        addFloor({
          at: [x - Math.sin(angle) * -2, y + Math.cos(angle) * -2],
          angle,
          half: [long / 2 + 0.05, 2],
          heights: [QUAY, QUAY],
          along: 'x',
        });
      },
      2.6,
    );
}

/** The slipway, where boats are drawn on land. */
function buildSlipway() {
  const [[a, b], [c, d]] = SLIPWAY;
  const [long, angle] = [Math.hypot(c - a, d - b), Math.atan2(d - b, c - a)];
  const build = createBuilder((a + c) / 2, (b + d) / 2, 0, angle, HARBOUR_PARTS);
  const slope = Math.atan((QUAY + 0.6) / long);
  build.box(long + 1, 0.25, 4.6, PIER_TOP, 0, (QUAY - 0.6) / 2 - 0.15, 0, 0, 0, -slope);
  for (const Z of [-1, 1])
    build.box(long + 1, 0.14, 0.2, DRIFTWOOD, 0, (QUAY - 0.6) / 2 + 0.08, Z * 0.9, 0, 0, -slope);
  for (const Z of [-1, 1]) build.box(long - 2.4, 4.2, 0.35, PIER_SIDE, -1.2, SEABED + 0.1, Z * 2.45);
}

/** The sea wall south of the harbour: concrete on slanting timber, with a low white railing. */
function buildSeaWall() {
  walkAlong(
    SEA_WALL,
    (x, y, long, angle) => {
      const ground = groundHeight(x - Math.sin(angle) * -2, y + Math.cos(angle) * -2);
      const build = createBuilder(x, y, ground, angle, HARBOUR_PARTS);
      build.box(long + 0.06, 2.6, 0.5, PIER_SIDE, 0, -2.5, 0);
      build.box(long + 0.06, 0.14, 0.7, PIER_TOP, 0, 0.1, 0);
      build.box(0.14, 0.62, 0.14, whitePaint, 0, 0.2, 0);
      build.box(long + 0.04, 0.12, 0.1, whitePaint, 0, 0.72, 0);
      build.box(0.16, 1.7, 0.16, DRIFTWOOD, 0, -1.5, -0.65, 0.42);
      obstacles.push([x, y, angle, long / 2, 0.35]);
    },
    2.4,
  );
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
}

/** The corner stones where the piers meet the quay. */
function addPierRoots() {
  const build = createBuilder(471.4, -3667.2, 0, 0.44, HARBOUR_PARTS);
  build.box(5, 1, 4.4, foundationStone, -1.5, QUAY - 1.05, 0);
}

/**
 * Builds the harbour.
 */
export function buildHarbour() {
  for (const pier of [NORTH_PIER, NORTH_END, SOUTH_PIER]) buildHarbourPier(pier);
  buildSteamshipQuay();
  buildQuayFront();
  buildSlipway();
  buildSeaWall();
  addPierRoots();
  placeHarbourStones();
  moorBoats(HARBOUR_PARTS);
  createBuilder(0, 0, 0, 0, HARBOUR_PARTS).finish();
}

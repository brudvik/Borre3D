/**
 * @file Steinbrygga: the boat harbour of 1948 with its two arms, and the old pier of the landing place south of it.
 *
 * Lines and widths were measured in the aerial photo of 18 May 1964. The stones come from the tank barrier of the war.
 */
import { createBuilder } from '../core/builder.js';
import { MOLE_QUAY } from '../core/harbour-ground.js';
import { SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { isMobile } from '../core/stage.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { layWalkway, moorSteinbryggaBoats } from './pier-boats.js';
import { hangRing } from '../landmarks/quay-iron.js';
import { scatterStones } from '../outdoors/stones.js';
import { STONE } from '../shading/masonry.js';

/** Concrete on the outer arm, the quay and the old pier, worn by the sea. */
const MOLE_TOP = paint('#8f897b', { kind: STONE.concrete });

/** Its sides, darker because they are wet. */
const MOLE_SIDE = paint('#6f6a60', { kind: STONE.concrete });

/** Gravel on the arm. */
const MOLE_GRAVEL = paint('#a59c8a', { kind: 4 });

/** Bottom of everything that stands in the sea. */
const MOLE_FOOT = -2;

/** Height of the gravel on the arms, as in `park_terrain.py`. */
const MOLE_HEIGHT = 1.55;

/** The outer half of the southern arm, which has a deck of concrete. */
const OUTER_ARM = [
  [654, -609.3],
  [680, -593.2],
  [705.5, -577.2],
];

/** Parts by material, so that the harbour is drawn as few meshes. */
const MOLE_PARTS = new Map();

/** Rows of stones beside an arm: distance from its middle, height, and how large they are. */
const SOUTHERN_ROWS = [
  [3.3, 1.25, 0.95],
  [4.1, 0.55, 1.05],
  [4.8, -0.15, 1],
];

/** The same along the northern arm, which lies open to the sea. */
const NORTHERN_ROWS = [
  [3.6, 1.35, 1],
  [4.5, 0.6, 1.1],
  [5.3, -0.1, 1.05],
];

/**
 * Lays rows of large stones along a line.
 *
 * @param {Array} stones - the list to add to
 * @param {number[][]} line - middle of the arm
 * @param {Array} rows - as in SOUTHERN_ROWS
 * @param {Function} hasSide - whether there are stones on a side (-1 or 1) at a point
 */
function layStoneRows(stones, line, rows, hasSide) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      for (const side of [-1, 1]) {
        if (!hasSide(side, x, y)) continue;
        for (const [off, height, size] of rows)
          stones.push([
            x - sin * side * (off + randomBetween(-0.2, 0.2)),
            y + cos * side * (off + randomBetween(-0.2, 0.2)),
            height + randomBetween(-0.15, 0.15),
            size * randomBetween(1.3, 2),
            size * randomBetween(1, 1.45),
            size * randomBetween(1.2, 1.8),
          ]);
        const off = rows[0][0] + 0.5;
        obstacles.push([x - sin * side * off, y + cos * side * off, angle, long / 2 + 0.05, 0.75]);
      }
    },
    1.25,
  );
}

/**
 * Builds a pier with straight sides and a deck of concrete that one can walk on.
 *
 * @param {number[][]} line - middle of the pier
 * @param {number} wide - width in metres
 * @param {number} high - height of the deck above the sea
 */
function buildMoleDeck(line, wide, high) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle, MOLE_PARTS);
      build.box(long + 0.03, high - 0.22 - MOLE_FOOT, wide - 0.1, MOLE_SIDE, 0, MOLE_FOOT, 0);
      // cast in lengths, with a gap between them
      build.box(long - 0.03, 0.22, wide, MOLE_TOP, 0, high - 0.22, 0);
      addFloor({ at: [x, y], angle, half: [long / 2 + 0.3, wide / 2], heights: [high, high], along: 'x' });
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      for (const side of [-1, 1])
        obstacles.push([
          x - sin * side * (wide / 2 + 0.25),
          y + cos * side * (wide / 2 + 0.25),
          angle,
          long / 2,
          0.3,
        ]);
    },
    6,
  );
}

/** The quay that the boats lie at, with mooring rings, and the landing on the outside of the arm. */
function buildMoleQuay() {
  walkAlong(
    MOLE_QUAY,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle, MOLE_PARTS);
      build.box(long + 0.1, MOLE_HEIGHT + 0.12 - MOLE_FOOT, 1, MOLE_SIDE, 0, MOLE_FOOT, 0);
      build.box(long + 0.1, 0.05, 1.04, MOLE_TOP, 0, MOLE_HEIGHT + 0.12, 0);
      // the ground slopes away behind the wall, and is covered here
      build.box(long + 0.1, 1.2, 2.6, MOLE_GRAVEL, 0, MOLE_HEIGHT - 1.2, 1.75);
      const [a, b] = [x + Math.sin(angle) * 1.75, y - Math.cos(angle) * 1.75];
      addFloor({
        at: [a, b],
        angle,
        half: [long / 2 + 0.05, 1.3],
        heights: [MOLE_HEIGHT, MOLE_HEIGHT],
        along: 'x',
      });
      hangRing(build, 0, MOLE_HEIGHT - 0.1, -0.5, -1);
      obstacles.push([x - Math.sin(angle) * 0.6, y + Math.cos(angle) * 0.6, angle, long / 2, 0.3]);
    },
    4,
  );
  const landing = createBuilder(622.3, -600, 0, -0.7, MOLE_PARTS);
  landing.box(4.4, 1.4 - MOLE_FOOT, 4, MOLE_SIDE, 0, MOLE_FOOT, 0);
  landing.box(4.5, 0.2, 4.1, MOLE_TOP, 0, 1.4, 0);
}

/** Rubble around the ends of the arms, at the corner, and where the old pier leaves the shore. */
const RUBBLE = [
  { from: [646, -616], to: [645, -625], wide: 3.6, count: 90, high: 1.2 },
  { from: [706, -577], to: [709, -575], wide: 2.6, count: 14, high: 0.5 },
  { from: [729, -559], to: [725, -561], wide: 3, count: 16, high: 0.7 },
  { from: [508, -566], to: [519, -543], wide: 2.6, count: 40, high: 0.5 },
  { from: [519, -543], to: [534, -528], wide: 2.4, count: 34, high: 0.6 },
  { from: [509, -573], to: [490, -588], wide: 3.2, count: 34, high: 0.5 },
];

/**
 * Tips stones along short lines.
 *
 * @param {Array} stones - the list to add to
 */
function tipRubble(stones) {
  for (const { from, to, wide, count, high } of RUBBLE)
    for (let i = 0; i < count; i++) {
      const u = random();
      const x = from[0] + (to[0] - from[0]) * u + randomBetween(-wide, wide);
      const y = from[1] + (to[1] - from[1]) * u + randomBetween(-wide, wide);
      if (isNearLine(SCENE.oldPier, x, y, 3.2)) continue;
      const size = randomBetween(0.7, 1.5);
      const ground = groundHeight(x, y);
      stones.push([x, y, Math.max(ground, high - 1.1 * u - 0.3) + size * 0.1, size * 1.2, size * 0.8, size]);
      if (ground > 0.4 && size > 0.9) obstacles.push([x, y, 0, size * 0.5, size * 0.5]);
    }
}

/**
 * Is a point closer to a line than a distance?
 *
 * @param {number[][]} line - points of the line
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} reach - distance in metres
 */
function isNearLine(line, x, y, reach) {
  return line.some(([a, b]) => Math.hypot(x - a, y - b) < reach);
}

/** Boulders on the foreshore, from the field south of the old pier to the park. */
function scatterBoulders() {
  const stones = [];
  let tries = 0;
  while (stones.length < (isMobile ? 250 : 620) && tries++ < 60000) {
    const x = randomBetween(420, 945),
      y = randomBetween(-690, -150),
      ground = groundHeight(x, y);
    if (ground < 0.12 || ground > 1.15) continue;
    if ([SCENE.pier, SCENE.breakwater, SCENE.oldPier].some((line) => isNearLine(line, x, y, 9))) continue;
    const size = Math.pow(random(), 3) * 1.3 + 0.25;
    stones.push([
      x,
      y,
      ground + size * 0.1,
      size * randomBetween(0.8, 1.3),
      size * randomBetween(0.5, 0.8),
      size,
    ]);
  }
  scatterStones(stones, '#8f8a82');
}

/**
 * Builds Steinbrygga: both arms of the harbour, the old pier, stones and boats.
 */
export function buildPier() {
  const stones = [];
  // the inside of the southern arm has stones only as far as the quay, and the outer arm has its deck
  layStoneRows(stones, SCENE.pier, SOUTHERN_ROWS, (side, x) =>
    side < 0 ? x < 652 : x < 586 || (x > 641 && x < 650),
  );
  layStoneRows(stones, SCENE.breakwater, NORTHERN_ROWS, () => true);
  walkAlong(OUTER_ARM, (x, y, long, angle) => {
    for (const [off, height] of [
      [3.4, 0.35],
      [4.2, -0.25],
    ])
      stones.push([
        x + Math.sin(angle) * off,
        y - Math.cos(angle) * off,
        height + randomBetween(-0.2, 0.2),
        randomBetween(1.1, 1.9),
        randomBetween(0.9, 1.3),
        randomBetween(1.1, 1.7),
      ]);
  });
  walkAlong(SCENE.oldPier, (x, y, long, angle, u) => {
    for (const side of [-1, 1])
      stones.push([
        x - Math.sin(angle) * side * 2.9,
        y + Math.cos(angle) * side * 2.9,
        randomBetween(-0.2, 0.25),
        randomBetween(0.8, 1.6),
        randomBetween(0.6, 1.1),
        randomBetween(0.8, 1.5),
        u,
      ]);
  });
  tipRubble(stones);
  scatterStones(stones, '#8d857d');
  scatterBoulders();
  buildMoleDeck(OUTER_ARM, 5.6, MOLE_HEIGHT + 0.1);
  buildMoleDeck(SCENE.oldPier, 4.8, 1.25);
  buildMoleQuay();
  layWalkway(MOLE_QUAY, MOLE_HEIGHT + 0.17, MOLE_PARTS);
  moorSteinbryggaBoats(MOLE_PARTS);
  createBuilder(0, 0, 0, 0, MOLE_PARTS).finish();
}

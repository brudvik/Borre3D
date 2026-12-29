/**
 * @file The edge of the quay in Åsgårdstrand: a wall of stone with granite slabs on top, and below it a tarred walkway
 * on posts, where the boats are tied. The same walkway runs along the inside of both piers.
 *
 * Measured in the aerial photo of 1960, and drawn after colour photos taken from the air in 1960 and 1963.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone } from '../core/building-parts.js';
import { QUAY, QUAY_FRONTS } from '../core/harbour-ground.js';
import { paint } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { wornSlab } from '../core/round-edges.js';
import { addFloor } from '../core/storeys.js';
import { hangRing } from './quay-iron.js';
import { timber } from './timber.js';
import { STONE } from '../shading/masonry.js';

/** Bottom of everything that stands in the sea. */
export const SEABED = -2.5;

/** Height of the walkway in metres. */
const WALKWAY = 1.3;

/** Tarred planks, some newer than others. */
const TARRED_PLANKS = ['#40352f', '#4b3f37', '#382f2b', '#574a40'].map((colour) => timber(colour));

/** Tarred timber. */
export const TARRED = TARRED_PLANKS[0];

/** Posts and beams, grey from the weather. */
export const DRIFTWOOD = timber('#857a6a');

/** The same, standing upright. */
export const UPRIGHT = timber('#857a6a', true);

/** Tarred posts. */
export const TARRED_POST = timber('#3d332d', true);

/** Posts that have been bleached more than the others. */
const PALE_WOOD = timber('#a59a88', true);

/** Slabs of granite along the edge. */
const QUAY_SLABS = ['#958d80', '#887f74', '#a0978a'].map((colour) => paint(colour, { kind: STONE.granite }));

/** Gravel on the quay. */
const QUAY_GRAVEL = paint('#827b71', { kind: 4 });

/** Wear that does not disturb the rest of the village. */
const wear = createRandom(1960);

/** One of the things in a list. */
const oneOf = (list) => list[Math.floor(wear() * list.length)];

/** Where ropes can be tied: metres east and north, and height. */
export const MOORING_POSTS = [];

/**
 * A round post, slightly out of plumb.
 *
 * @param {Object} build - builder
 * @param {number} X - along
 * @param {number} Z - to the side
 * @param {number} top - height of the top
 * @param {Object} wood - material
 * @param {number} [thick] - radius in metres
 */
export function addPost(build, X, Z, top, wood, thick = 0.115) {
  const post = new THREE.CylinderGeometry(thick * 0.92, thick, top - SEABED, 9);
  build.add(post, wood, X, (top + SEABED) / 2, Z, (wear() - 0.5) * 0.04, wear() * 3, (wear() - 0.5) * 0.04);
}

/**
 * One bay of the walkway: planks on beams, and a post at the outer edge.
 *
 * @param {Object} build - builder; Z grows towards land
 * @param {number} long - length of the bay in metres
 * @param {number} outer - Z of the outer edge
 * @param {number} wide - metres
 * @returns {number} height of the post
 */
function layPlanking(build, long, outer, wide) {
  const boards = Math.round(wide / 0.21);
  const board = wide / boards;
  for (let i = 0; i < boards; i++) {
    // the planks are longer than a bay, and their ends lie in different places
    const split = (wear() - 0.5) * long * 0.7;
    for (const [a, b] of [
      [-long / 2, split],
      [split, long / 2],
    ])
      build.box(
        b - a - 0.012,
        0.06,
        board - 0.016,
        oneOf(TARRED_PLANKS),
        (a + b) / 2,
        WALKWAY - 0.06 + (wear() - 0.5) * 0.014,
        outer + (i + 0.5) * board,
      );
  }
  for (const Z of [outer + 0.1, outer + wide - 0.12])
    build.box(long, 0.2, 0.15, TARRED, 0, WALKWAY - 0.27, Z);
  const X = -long / 2 + 0.2;
  build.box(0.17, 0.18, wide + 0.3, DRIFTWOOD, X + 0.18, WALKWAY - 0.45, outer + wide / 2);
  // a beam along the water, which the boats rub against
  build.box(long + 0.05, 0.17, 0.13, DRIFTWOOD, 0, 0.72 + (wear() - 0.5) * 0.03, outer - 0.2);
  const top = WALKWAY + 0.3 + wear() * 0.55;
  addPost(build, X, outer - 0.03, top, wear() < 0.3 ? PALE_WOOD : UPRIGHT);
  addPost(build, X, outer + wide - 0.25, WALKWAY - 0.1, TARRED_POST);
  return top;
}

/**
 * Remembers a post, given its place in a bay.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {number} angle - direction in radians
 * @param {number} X - along
 * @param {number} Z - to the side
 * @param {number} height - metres above zero
 */
function rememberPost(x, y, angle, X, Z, height) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  MOORING_POSTS.push([x + cos * X + sin * Z, y + sin * X - cos * Z, height]);
}

/**
 * A floor to walk on, between two distances from a line.
 *
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {number} angle - direction in radians
 * @param {number} long - length in metres
 * @param {number[]} sides - from and to, in metres towards land
 * @param {number} height - metres above zero
 */
function layFloor(x, y, angle, long, sides, height) {
  const [from, to] = sides;
  const Z = (from + to) / 2;
  addFloor({
    at: [x + Math.sin(angle) * Z, y - Math.cos(angle) * Z],
    angle,
    half: [long / 2 + 0.05, (to - from) / 2],
    heights: [height, height],
    along: 'x',
  });
}

/**
 * The quay: walkway, wall and slabs.
 *
 * @param {Map} parts - parts of the harbour by material
 */
export function buildTownQuay(parts) {
  for (const front of QUAY_FRONTS)
    walkAlong(
      front,
      (x, y, long, angle) => {
        const build = createBuilder(x, y, 0, angle, parts);
        const top = layPlanking(build, long, 0, 1.6);
        rememberPost(x, y, angle, -long / 2 + 0.2, -0.03, top - 0.12);
        if (wear() < 0.25) hangRing(build, 0.4, QUAY - 0.32, 1.62, -1);
        build.box(long + 0.05, QUAY - 0.2 - SEABED, 0.6, foundationStone, 0, SEABED, 1.92);
        // slabs of different lengths
        const cut = (wear() - 0.5) * 0.8;
        for (const [a, b] of [
          [-long / 2, cut],
          [cut, long / 2],
        ]) {
          const [height, out] = [QUAY + (wear() - 0.5) * 0.03, wear() * 0.05];
          const slab = wornSlab(b - a - 0.02, 0.24, 0.92 + out);
          build.add(slab, oneOf(QUAY_SLABS), (a + b) / 2, height - 0.12, 2.03 - out / 2);
        }
        // the ground slopes away behind the wall, and is covered here
        build.box(long + 0.1, 1.2, 3.1, QUAY_GRAVEL, 0, QUAY - 1.21, 3.98);
        layFloor(x, y, angle, long, [-0.05, 1.6], WALKWAY);
        layFloor(x, y, angle, long, [1.6, 4], QUAY);
      },
      2.6,
    );
}

/**
 * The walkway along the inside of a pier.
 *
 * @param {number[][]} line - middle line of the pier, with the harbour on the right-hand side
 * @param {number} half - half the width of the pier in metres
 * @param {Map} parts - parts of the harbour by material
 */
export function buildPierWalkway(line, half, parts) {
  const wide = 1.2;
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle, parts);
      const top = layPlanking(build, long + 0.03, -half - wide, wide);
      rememberPost(x, y, angle, -long / 2 + 0.2, -half - wide - 0.03, top - 0.12);
      layFloor(x, y, angle, long, [-half - wide - 0.05, -half], WALKWAY);
    },
    2.7,
  );
}

/**
 * A ladder down to the water.
 *
 * @param {Object} build - builder
 * @param {number} X - along
 * @param {number} Z - of the ladder
 * @param {number} top - height of the top
 */
function addLadder(build, X, Z, top) {
  for (const e of [-1, 1]) build.box(0.06, top + 0.7, 0.09, PALE_WOOD, X + e * 0.22, -0.7, Z);
  for (let y = -0.4; y < top - 0.1; y += 0.3) build.box(0.42, 0.045, 0.07, PALE_WOOD, X, y, Z);
}

/**
 * The jetty beside the slipway with its ladder and railings, and the platform farther south.
 *
 * @param {Map} parts - parts of the harbour by material
 */
export function buildJetties(parts) {
  const angle = 0.45;
  const [x, y] = [444.6, -3598.7];
  const build = createBuilder(x, y, 0, angle, parts);
  const [half, wide] = [2.2, 0.75];
  for (let X = -half + 0.1; X < half; X += 0.2)
    build.box(0.184, 0.06, wide * 2, oneOf(TARRED_PLANKS), X, WALKWAY - 0.06, 0);
  for (const e of [-1, 1]) {
    build.box(half * 2, 0.18, 0.14, TARRED, 0, WALKWAY - 0.25, e * (wide - 0.1));
    for (const X of [0.1, half - 0.1]) addPost(build, X, e * wide, WALKWAY + 0.95, UPRIGHT, 0.08);
    build.box(half + 0.1, 0.1, 0.07, DRIFTWOOD, half / 2, WALKWAY + 0.86, e * wide);
  }
  addLadder(build, half - 1, wide + 0.1, WALKWAY + 0.5);
  layFloor(x, y, angle, half * 2, [-wide, wide], WALKWAY);
  rememberPost(x, y, angle, half - 0.1, wide, WALKWAY + 0.7);

  // the platform is a wider part of the walkway
  const [a, b, turn] = [464.4, -3641.1, -1.106];
  const deck = createBuilder(a, b, 0, turn, parts);
  for (let Z = -1.4; Z < 0.2; Z += 0.2)
    deck.box(3.4, 0.06, 0.184, oneOf(TARRED_PLANKS), 0, WALKWAY - 0.055 + wear() * 0.01, Z);
  for (const X of [-1.6, 0, 1.6]) {
    deck.box(0.16, 0.2, 1.9, DRIFTWOOD, X, WALKWAY - 0.27, -0.6);
    addPost(deck, X, -1.5, WALKWAY + (X ? 0.35 : -0.1), UPRIGHT);
  }
  deck.box(3.5, 0.17, 0.13, DRIFTWOOD, 0, 0.72, -1.66);
  layFloor(a, b, turn, 3.4, [-1.5, 0.2], WALKWAY);
  // ladders farther along
  walkAlong(
    [...QUAY_FRONTS[0]],
    (px, py, long, way) => addLadder(createBuilder(px, py, 0, way, parts), 0.3, -0.12, WALKWAY + 0.25),
    17,
  );
}

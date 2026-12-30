/**
 * @file Parts of the quays on Bastøy: decks of planks, piles, fills of stone between walls, and boulders beside them.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { DRIFTWOOD, SEABED, TARRED, TARRED_POST, addPost } from '../landmarks/harbour-quay.js';
import { timber } from '../landmarks/timber.js';
import { scatterStones } from '../outdoors/stones.js';
import { STONE } from '../shading/masonry.js';

/** Planks of the decks, bleached by the sun. */
export const ISLAND_PLANKS = ['#a39a88', '#968c7a', '#b0a795', '#8b8272'].map((colour) => timber(colour));

/** Gravel on the fill, and the masonry in its sides. */
export const FILL = {
  gravel: paint('#8f8676', { kind: STONE.concrete, side: 2 }),
  masonry: paint('#8d7f6c', { kind: STONE.blocks, side: 2 }),
  concrete: paint('#a8a295', { kind: STONE.concrete }),
};

/** Wear that does not disturb the rest of the model. */
export const quayWear = createRandom(1913);

/**
 * Lays planks across a deck, and lets the visitor walk on it.
 *
 * @param {Object} build - from createBuilder, with height 0
 * @param {number[]} place - metres east and north, and direction of the builder
 * @param {number[]} area - from and to along the deck, and from and to across it
 * @param {number} top - height of the deck
 */
export function layQuayDeck(build, [x, y, angle], [x0, x1, z0, z1], top) {
  const count = Math.round((x1 - x0) / 0.24);
  const step = (x1 - x0) / count;
  for (let i = 0; i < count; i++) {
    const plank = ISLAND_PLANKS[Math.floor(quayWear() * ISLAND_PLANKS.length)];
    const [near, far] = [quayWear() * 0.07, quayWear() * 0.07];
    const X = x0 + (i + 0.5) * step;
    const Z = (z0 + z1 + near - far) / 2;
    // turned, so that the grain runs along the plank
    build.box(z1 - z0 - near - far, 0.07, step - 0.018, plank, X, top - 0.07, Z, 0, Math.PI / 2);
  }
  const [X, Z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  addFloor({
    ...{ at: [x + cos * X + sin * Z, y + sin * X - cos * Z], angle, along: 'x' },
    ...{ half: [(x1 - x0) / 2, (z1 - z0) / 2], heights: [top, top] },
  });
}

/**
 * Piles and beams under a deck.
 *
 * @param {Object} build - from createBuilder, with height 0
 * @param {number[]} area - from and to along the deck, and from and to across it
 * @param {number} top - height of the deck
 * @param {number} rows - how many piles beside each other
 */
export function driveQuayPiles(build, [x0, x1, z0, z1], top, rows) {
  const bents = Math.round((x1 - x0) / 2.5);
  const wide = z1 - z0;
  for (let i = 0; i <= bents; i++) {
    const X = x0 + 0.25 + ((x1 - x0 - 0.5) * i) / bents;
    build.box(0.24, 0.26, wide, TARRED, X, top - 0.52, (z0 + z1) / 2);
    for (let row = 0; row < rows; row++) {
      const Z = z0 + 0.2 + ((wide - 0.4) * row) / (rows - 1);
      const isOuter = !row || row == rows - 1;
      addPost(build, X, Z, isOuter && i % 2 ? top + 0.12 : top - 0.4, TARRED_POST, 0.15);
    }
    if (i == bents) continue;
    // braces along the sides
    const [bay, high] = [(x1 - x0 - 0.5) / bents, 1.1];
    const turn = Math.atan2(high, bay) * (i % 2 ? 1 : -1);
    for (const Z of [z0 + 0.03, z1 - 0.03])
      build.box(Math.hypot(bay, high), 0.17, 0.07, TARRED, X + bay / 2, top - 1.2, Z, 0, 0, turn);
  }
  for (let row = 0; row < rows; row++) {
    const Z = z0 + 0.2 + ((wide - 0.4) * row) / (rows - 1);
    build.box(x1 - x0, 0.2, 0.18, TARRED, (x0 + x1) / 2, top - 0.27, Z);
  }
  for (const Z of [z0 + 0.08, z1 - 0.08]) build.box(x1 - x0, 0.16, 0.16, DRIFTWOOD, (x0 + x1) / 2, top, Z);
}

/**
 * A fill of stone between two walls, with gravel on top, which meets the ground at its end.
 *
 * @param {Object} build - from createBuilder, with height 0
 * @param {number[]} place - metres east and north, and direction of the builder
 * @param {number[]} span - from and to along the quay, and half the width
 * @param {number} deck - height of the gravel
 */
export function layStoneFill(build, [x, y, angle], [x0, x1, half], deck) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const bend = x1 - 7;
  const land = groundHeight(x + cos * x1, y + sin * x1) + 0.03;
  const { gravel, masonry } = FILL;
  build.box(bend - x0, deck - 0.05 - SEABED, 2 * half, masonry, (x0 + bend) / 2, SEABED, 0);
  build.face(gravel, [x0, deck, half], [bend, deck, half], [bend, deck, -half], [x0, deck, -half]);
  build.face(gravel, [bend, deck, half], [x1, land, half], [x1, land, -half], [bend, deck, -half]);
  for (const Z of [-half, half]) {
    build.face(masonry, [bend, SEABED, Z], [x1, SEABED, Z], [x1, land, Z], [bend, deck, Z]);
    // large stones along the edge
    for (let X = x0 + 0.6; X < bend; X += 1.25)
      build.box(1.2, 0.3, 0.45, masonry, X, deck - 0.22 + quayWear() * 0.05, Z - Math.sign(Z) * 0.2);
  }
  for (const [a, b, heights] of [
    [x0, bend, [deck, deck]],
    [bend, x1, [deck, land]],
  ]) {
    const X = (a + b) / 2;
    addFloor({ at: [x + cos * X, y + sin * X], angle, half: [(b - a) / 2, half], heights, along: 'x' });
  }
}

/**
 * Tips stones along a line.
 *
 * @param {number[][]} line - metres east and north
 * @param {number} each - how many for every metre
 * @param {number} spread - how far they lie from the line
 * @param {number} top - height of the highest
 */
export function tipStones(line, each, spread, top) {
  const stones = [];
  for (let i = 1; i < line.length; i++) {
    const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
    const count = Math.round(Math.hypot(bx - ax, by - ay) * each);
    for (let k = 0; k < count; k++) {
      const [t, size] = [quayWear(), 0.5 + quayWear() * 0.8];
      const out = () => (quayWear() - 0.5) * 2 * spread;
      const height = top - quayWear() * 0.7;
      stones.push([
        ax + (bx - ax) * t + out(),
        ay + (by - ay) * t + out(),
        height,
        size * 1.3,
        size * 0.8,
        size,
      ]);
    }
  }
  scatterStones(stones, '#9c907e');
}

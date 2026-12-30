/**
 * @file The open deck on top of the ferry, where people sat in the sun: sides, benches, rafts, and the house aft.
 *
 * The benches and the rafts are from a photo of the deck of Bastø II in Moss Avis, 29 May 1961. The left side, with
 * its plates and railings, and the house aft are from a photo of Bastø I in colour (Normann, National Library). The
 * right side is assumed, and so is how many benches there were.
 */
import { paint } from '../core/materials.js';
import { addPipeRailing } from './ramp.js';
import { HULL_PAINT, addShipStair } from './ship-hull.js';
import {
  AFT_HOUSE,
  DECKS,
  DECK_PLATES,
  HULL_HALF,
  RAFTS,
  SHIP_ROOMS,
  STAIRS,
  SUN_BENCHES,
} from './ship-plan.js';

/** Varnished wood. */
export const VARNISHED = paint('#8a5226', { roughness: 0.4, kind: 1 });

/** Planks of the open decks. */
const DECK_PLANKS = paint('#a08a68', { kind: 1 });

/** Paint of the railings between the plates. */
const DECK_RAIL = paint('#6e3223', { roughness: 0.55 });

/** Heights of the pipes in the railings. */
const RAIL_ROWS = [0.2, 0.4, 0.6, 0.8, 1];

/**
 * One side of the open deck: white plates, and railings between them.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} deck - from and to along the ship
 * @param {number} side - 1 for the right side and -1 for the left
 */
function closeDeckSide(build, [from, to], side) {
  const Z = side * (HULL_HALF.beam - 0.06);
  const Y = DECKS.upper;
  let start = from;
  const rail = (end) => {
    if (end - start < 0.1) return;
    addPipeRailing(build, [start, Y, Z], [end, Y, Z], DECK_RAIL, RAIL_ROWS);
  };
  for (const [a, b] of DECK_PLATES[side < 0 ? 'left' : 'right']) {
    rail(a);
    build.box(b - a, 1.02, 0.1, HULL_PAINT.white, (a + b) / 2, Y, Z);
    build.box(b - a + 0.04, 0.05, 0.2, DECK_RAIL, (a + b) / 2, Y + 1.02, Z);
    // the plates curve down where the railing begins
    for (const [X, e] of [
      [a, -1],
      [b, 1],
    ])
      if (X > from + 0.1 && X < to - 0.1)
        for (let i = 0; i < 6; i++) {
          const high = 1.02 * (1 - Math.sqrt(1 - ((5.5 - i) / 6) ** 2));
          build.box(0.12, high, 0.1, HULL_PAINT.white, X + e * (0.06 + i * 0.12), Y, Z);
        }
    start = b;
  }
  rail(to);
}

/**
 * Two benches of slats back to back on legs of steel.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - place along the ship
 * @param {number} [Z] - place across the ship
 * @param {number} [Y] - height of the deck
 */
export function addSunBench(build, X, Z = 0, Y = DECKS.upper) {
  const steel = HULL_PAINT.white;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      build.box(2.4, 0.03, 0.065, VARNISHED, X, Y + 0.42 - i * 0.006, Z + side * (0.5 - i * 0.082));
    for (let i = 0; i < 4; i++)
      build.box(
        2.4,
        0.065,
        0.025,
        VARNISHED,
        X,
        Y + 0.5 + i * 0.1,
        Z + side * (0.115 - i * 0.022),
        side * -0.2,
      );
    for (const e of [-1.05, 0, 1.05]) {
      build.box(0.045, 0.42, 0.045, steel, X + e, Y, Z + side * 0.46);
      build.box(0.045, 0.04, 0.5, steel, X + e, Y + 0.375, Z + side * 0.28);
    }
  }
  for (const e of [-1.05, 0, 1.05]) build.box(0.045, 0.86, 0.045, steel, X + e, Y, Z);
}

/**
 * A stack of rafts made of slats, which people sat on too.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - along the ship and across it
 */
function stackRafts(build, [X, Z]) {
  const Y = DECKS.upper + 0.06;
  for (let i = 0; i < 2; i++) {
    const up = Y + i * 0.27;
    for (const e of [-1, 1]) {
      build.box(1.9, 0.2, 0.2, HULL_PAINT.white, X, up, Z + e * 0.6);
      build.box(0.2, 0.2, 1.2, HULL_PAINT.white, X + e * 0.85, up, Z);
    }
    for (let k = 0; k < 11; k++) build.box(0.12, 0.03, 1.36, VARNISHED, X - 0.85 + k * 0.17, up + 0.2, Z);
  }
}

/**
 * The white house aft, with a door on each side and a wheelhouse window all along the end.
 *
 * @param {Object} build - from createBuilder
 */
export function addAftHouse(build) {
  const { from, to, half, high } = AFT_HOUSE;
  const pane = paint('#26323a', { roughness: 0.12, envMapIntensity: 1 });
  const Y = DECKS.upper;
  const middle = (from + to) / 2;
  build.box(to - from, high, 2 * half, HULL_PAINT.white, middle, Y, 0);
  build.box(to - from + 0.4, 0.09, 2 * half + 0.4, HULL_PAINT.white, middle, Y + high, 0);
  for (let i = -2; i <= 2; i++) build.box(0.04, 0.72, 0.6, pane, from, Y + 1.25, i * 0.82);
  for (const e of [-1.2, 0, 1.2]) build.box(0.04, 0.6, 0.5, pane, to, Y + 1.25, e);
  for (const side of [-1, 1]) {
    build.box(0.8, 1.9, 0.05, VARNISHED, from + 1.4, Y + 0.05, side * half);
    build.box(0.36, 0.5, 0.06, pane, from + 1.4, Y + 1.25, side * half);
    build.box(0.5, 0.72, 0.04, pane, from + 0.5, Y + 1.2, side * half);
    // the ladder to the roof
    for (const e of [-0.2, 0.2])
      build.box(0.04, high + 0.5, 0.04, HULL_PAINT.white, from + 3 + e, Y, side * (half + 0.12));
    for (let up = 0.3; up < high; up += 0.3)
      build.box(0.4, 0.03, 0.03, HULL_PAINT.white, from + 3, Y + up, side * (half + 0.12));
  }
}

/**
 * The open deck on top, with its sides.
 *
 * @param {Object} build - from createBuilder
 */
export function addUpperDeck(build) {
  const deck = [STAIRS[1].to, SHIP_ROOMS.fore[1] + 0.4];
  const [from, to] = deck;
  const Z = HULL_HALF.beam - 0.06;
  const [middle, long] = [(from + to) / 2, to - from];
  build.box(long, 0.06, 2 * Z, DECK_PLANKS, middle, DECKS.upper - 0.02, 0);
  build.box(long + 0.1, 0.2, 2 * Z + 0.12, HULL_PAINT.white, middle, DECKS.upper - 0.23, 0);
  const Y = DECKS.upper;
  const rail = (a, b) => addPipeRailing(build, a, b, DECK_RAIL, RAIL_ROWS);
  for (const side of [-1, 1]) {
    closeDeckSide(build, deck, side);
    rail([from, Y, side * Z], [from, Y, side * 3.95]);
  }
  rail([from, Y, -2.65], [from, Y, 2.65]);
  build.box(0.1, 1.02, 2 * Z, HULL_PAINT.white, to, Y, 0);
  build.box(0.2, 0.05, 2 * Z + 0.1, DECK_RAIL, to, Y + 1.02, 0);
  for (const stair of STAIRS.slice(1)) addShipStair(build, stair, DECK_PLANKS);
  for (const X of SUN_BENCHES) addSunBench(build, X);
  for (const place of RAFTS) stackRafts(build, place);
}

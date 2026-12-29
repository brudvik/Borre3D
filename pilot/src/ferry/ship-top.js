/**
 * @file Everything above the hull of the ferry: the saloons, the open deck and the bridge.
 */
import { paint } from '../core/materials.js';
import { addPipeRailing } from './ramp.js';
import { addEndThings, addFunnels, addLifeboats, addMasts } from './ship-rigging.js';
import { HULL_PAINT, addShipStair } from './ship-hull.js';
import { BRIDGE, BULWARK, DECKS, HULL_HALF, SHIP_ROOMS, STAIRS } from './ship-plan.js';

/** Planks of the open decks. */
const DECK_PLANKS = paint('#a08a68', { kind: 1 });

/** Varnished wood. */
export const VARNISHED = paint('#8a5226', { roughness: 0.4, kind: 1 });

/** Panes one can look through from both sides. */
const SHIP_GLASS = paint('#8fa5ab', {
  transparent: true,
  opacity: 0.28,
  roughness: 0.08,
  side: 2,
  envMapIntensity: 1,
});

/** Heights of the windows of the saloons above the passenger deck. */
const SALOON_PANE = { low: 0.95, high: 1.95 };

/**
 * A wall with a row of windows that one can look through.
 *
 * @param {Object} build - from createBuilder
 * @param {number} from - start along the ship
 * @param {number} to - end along the ship
 * @param {number} Z - place across the ship
 * @param {THREE.Material} material - paint
 */
function addWindowWall(build, from, to, Z, material) {
  const [low, high] = [DECKS.passengers, DECKS.upper];
  const long = to - from;
  const count = Math.round(long / 1.55);
  const step = long / count;
  build.box(long, SALOON_PANE.low, 0.1, material, (from + to) / 2, low, Z);
  build.box(long, high - low - SALOON_PANE.high, 0.1, material, (from + to) / 2, low + SALOON_PANE.high, Z);
  build.box(
    long,
    SALOON_PANE.high - SALOON_PANE.low,
    0.02,
    SHIP_GLASS,
    (from + to) / 2,
    low + SALOON_PANE.low,
    Z,
  );
  for (let i = 0; i <= count; i++) {
    const isEnd = i == 0 || i == count;
    const wide = isEnd ? 0.32 : 0.62;
    const X = from + i * step + (i == 0 ? 0.16 : i == count ? -0.16 : 0);
    build.box(wide, SALOON_PANE.high - SALOON_PANE.low, 0.1, material, X, low + SALOON_PANE.low, Z);
  }
}

/**
 * The walls of the passenger deck: saloons at both ends, and an open hall between them.
 *
 * @param {Object} build - from createBuilder
 */
function addSaloonWalls(build) {
  const { white } = HULL_PAINT;
  const [low, high] = [DECKS.passengers, DECKS.upper];
  const Z = HULL_HALF.beam - 0.06;
  for (const [from, to] of [SHIP_ROOMS.aft, SHIP_ROOMS.fore])
    for (const side of [-1, 1]) addWindowWall(build, from, to, side * Z, white);
  // the hall is open above the bulwark, with posts
  const [from, to] = SHIP_ROOMS.hall;
  for (const side of [-1, 1]) {
    build.box(to - from, 0.5, 0.1, white, (from + to) / 2, high - 0.5, side * Z);
    for (const X of [from + 1.3, 0, to - 1.3]) build.box(0.35, high - low, 0.1, white, X, low, side * Z);
    build.box(to - from, 0.07, 0.16, VARNISHED, (from + to) / 2, BULWARK, side * Z);
  }
  for (const [X, half] of [
    [SHIP_ROOMS.aft[0], 0.75],
    [SHIP_ROOMS.aft[1], 0.95],
    [SHIP_ROOMS.fore[0], 0.95],
    [SHIP_ROOMS.fore[1], 0.75],
  ]) {
    // the stairs from the car deck come up on the right side of the hall
    const right = X == SHIP_ROOMS.aft[1] ? 4.6 : Z;
    build.box(0.1, high - low, Z - half, white, X, low, -(Z + half) / 2);
    build.box(0.1, high - low, right - half, white, X, low, (right + half) / 2);
    build.box(0.1, high - low - 2.1, 2 * half, white, X, low + 2.1, 0);
    for (const side of [-1, 1]) build.box(0.14, 2.15, 0.1, VARNISHED, X, low, side * half);
    build.box(0.14, 0.1, 2 * half, VARNISHED, X, low + 2.05, 0);
  }
}

/**
 * The open deck on top, with its railing.
 *
 * @param {Object} build - from createBuilder
 */
function addUpperDeck(build) {
  const [from, to] = [STAIRS[1].to, SHIP_ROOMS.fore[1] + 0.4];
  const Z = HULL_HALF.beam - 0.15;
  const [middle, long] = [(from + to) / 2, to - from];
  build.box(long, 0.06, 2 * Z, DECK_PLANKS, middle, DECKS.upper - 0.02, 0);
  build.box(long + 0.1, 0.2, 2 * Z + 0.3, HULL_PAINT.white, middle, DECKS.upper - 0.23, 0);
  const rail = (a, b) => addPipeRailing(build, a, b, HULL_PAINT.white);
  const Y = DECKS.upper;
  for (const side of [-1, 1]) {
    rail([from, Y, side * Z], [to, Y, side * Z]);
    rail([from, Y, side * Z], [from, Y, side * 3.95]);
  }
  rail([from, Y, -2.65], [from, Y, 2.65]);
  rail([to, Y, -Z], [to, Y, Z]);
  for (const stair of STAIRS.slice(1)) addShipStair(build, stair, DECK_PLANKS);
  // benches for those who want sun
  for (const X of [-16.5, -12.8, 17.6])
    for (const side of [-1, 1]) {
      for (const out of [0, 0.17, 0.34])
        build.box(2.4, 0.04, 0.14, VARNISHED, X, Y + 0.42, side * (3.2 + out));
      build.box(2.4, 0.34, 0.04, VARNISHED, X, Y + 0.55, side * 3.1);
      for (const e of [-1, 1]) build.box(0.06, 0.44, 0.44, HULL_PAINT.white, X + e, Y, side * 3.37);
    }
}

/**
 * The bridge: a white house, and a wheelhouse with windows all around and wings out to the sides.
 *
 * @param {Object} build - from createBuilder
 * @param {boolean} varnished - whether the wheelhouse is of varnished wood, as on the older ship
 */
function addBridge(build, varnished) {
  const { from, to, half, wheelhouse } = BRIDGE;
  const { white } = HULL_PAINT;
  const lower = varnished ? VARNISHED : white;
  build.box(to - from, DECKS.bridge - DECKS.upper, 2 * half, lower, (from + to) / 2, DECKS.upper, 0);
  const pane = paint('#26323a', { roughness: 0.12, envMapIntensity: 1 });
  const middle = (from + to) / 2;
  for (const side of [-1, 1]) {
    for (const X of [from + 1.3, middle, to - 1.3])
      build.box(0.75, 0.75, 0.04, pane, X, DECKS.upper + 1.05, side * half);
    build.box(0.8, 1.95, 0.05, VARNISHED, middle + 1.85, DECKS.upper + 0.05, side * half);
  }
  const [a, b] = wheelhouse;
  const Y = DECKS.bridge;
  build.box(to - from + 0.5, 0.14, 2 * HULL_HALF.beam - 0.3, white, middle, Y - 0.1, 0);
  build.box(b - a, 1, 2 * half - 0.8, VARNISHED, (a + b) / 2, Y, 0);
  build.box(b - a - 0.1, 0.85, 2 * half - 0.9, pane, (a + b) / 2, Y + 1, 0);
  build.box(b - a, 0.3, 2 * half - 0.8, VARNISHED, (a + b) / 2, Y + 1.85, 0);
  build.box(b - a + 0.7, 0.12, 2 * half, white, (a + b) / 2, Y + 2.15, 0);
  for (let i = 0; i <= 6; i++)
    for (const X of [a, b]) build.box(0.12, 0.9, 0.12, VARNISHED, X, Y + 0.97, ((i - 3) / 3) * (half - 0.44));
  for (let i = 0; i <= 4; i++)
    for (const side of [-1, 1])
      build.box(0.12, 0.9, 0.12, VARNISHED, a + ((b - a) * i) / 4, Y + 0.97, side * (half - 0.4));
  // the wings, where the captain stands when the ship comes in
  for (const side of [-1, 1]) {
    const Z = HULL_HALF.beam - 0.2;
    for (const X of [from, to])
      build.box(0.06, 1, Z - half + 0.4, white, X, Y, (side * (Z + half - 0.4)) / 2);
    build.box(to - from, 1, 0.06, white, middle, Y, side * Z);
    build.box(0.12, 2.4, 0.12, white, to - 0.2, DECKS.upper, side * (Z - 0.1));
    build.box(0.12, 2.4, 0.12, white, from + 0.2, DECKS.upper, side * (Z - 0.1));
  }
}

/**
 * Builds everything above the hull.
 *
 * @param {Object} build - from createBuilder
 * @param {Object} ship - from SHIPS
 */
export function buildShipTop(build, { name, funnels, varnished }) {
  addSaloonWalls(build);
  addUpperDeck(build);
  addBridge(build, varnished);
  addFunnels(build, funnels);
  addMasts(build);
  addLifeboats(build);
  addEndThings(build, name);
}

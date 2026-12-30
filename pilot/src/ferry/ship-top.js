/**
 * @file Everything above the hull of the ferry: the saloons, the open deck and the bridge.
 */
import { paint } from '../core/materials.js';
import { addEndThings, addFunnels, addLifeboats, addMasts } from './ship-rigging.js';
import { HULL_PAINT } from './ship-hull.js';
import { DECK_RAIL, VARNISHED, addAftHouse, addUpperDeck } from './ship-sundeck.js';
import {
  BRIDGE,
  BULWARK,
  CASING,
  DECKS,
  HULL_HALF,
  SALOON_PANE,
  SHIP_GATES,
  SHIP_ROOMS,
  windowWallParts,
} from './ship-plan.js';

/** Panes one can look through from both sides. */
const SHIP_GLASS = paint('#8fa5ab', {
  transparent: true,
  opacity: 0.28,
  roughness: 0.08,
  side: 2,
  envMapIntensity: 1,
});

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
  const low = DECKS.passengers;
  for (const part of windowWallParts(from, to, DECKS.upper - low))
    build.box(part.long, part.high, 0.1, material, part.middle, low + part.low, Z);
  const pane = SALOON_PANE.high - SALOON_PANE.low;
  build.box(to - from, pane, 0.02, SHIP_GLASS, (from + to) / 2, low + SALOON_PANE.low, Z);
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
    for (const X of [-1, 1]) build.box(0.38, high - low, 0.1, white, X, low, side * Z);
    // the gates on the left side have their own rail
    const half = side < 0 ? SHIP_GATES[1][0] : to;
    build.box(2 * half, 0.07, 0.16, VARNISHED, 0, BULWARK, side * Z);
  }
  for (const [X, half] of [
    [SHIP_ROOMS.aft[0], 0.75],
    [SHIP_ROOMS.aft[1], 0.95],
    [SHIP_ROOMS.fore[0], 0.95],
    [SHIP_ROOMS.fore[1], 0.75],
  ]) {
    // the stairs from the car deck come up on the left side of the hall
    const left = X == SHIP_ROOMS.aft[1] ? -CASING.inner : Z;
    build.box(0.1, high - low, left - half, white, X, low, -(left + half) / 2);
    build.box(0.1, high - low, Z - half, white, X, low, (Z + half) / 2);
    build.box(0.1, high - low - 2.1, 2 * half, white, X, low + 2.1, 0);
    for (const side of [-1, 1]) build.box(0.14, 2.15, 0.1, VARNISHED, X, low, side * half);
    build.box(0.14, 0.1, 2 * half, VARNISHED, X, low + 2.05, 0);
  }
}

/**
 * The bridge: a white house of one storey, with the wheelhouse in its fore end.
 *
 * @param {Object} build - from createBuilder
 * @param {boolean} varnished - whether it is of varnished wood, as on the older ship
 */
function addBridge(build, varnished) {
  const { from, to, half, wheelhouse } = BRIDGE;
  const { white } = HULL_PAINT;
  const wall = varnished ? VARNISHED : white;
  const pane = paint('#26323a', { roughness: 0.12, envMapIntensity: 1 });
  const Y = DECKS.upper;
  const high = DECKS.bridge - Y;
  const [middle, front] = [(from + to) / 2, (wheelhouse + to) / 2];
  build.box(to - from, high, 2 * half, wall, middle, Y, 0);
  build.box(to - from + 0.1, 0.1, 2 * half + 0.1, white, middle, Y + high, 0);
  // the roof of the wheelhouse reaches out over the windows as a visor
  build.box(to - wheelhouse + 0.7, 0.16, 2 * half + 0.5, white, front + 0.2, Y + high + 0.04, 0);
  for (let i = -2; i <= 2; i++) {
    build.box(0.06, 0.95, 0.72, wall, to + 0.01, Y + 1.27, i * 1.08);
    build.box(0.06, 0.85, 0.62, pane, to + 0.03, Y + 1.32, i * 1.08);
  }
  for (const side of [-1, 1]) {
    const Z = side * half;
    for (const X of [wheelhouse + 0.7, wheelhouse + 2.1]) build.box(0.8, 0.85, 0.06, pane, X, Y + 1.32, Z);
    build.box(0.8, 1.95, 0.06, VARNISHED, wheelhouse - 0.75, Y + 0.05, Z);
    build.box(0.4, 0.55, 0.08, pane, wheelhouse - 0.75, Y + 1.3, Z);
    for (const X of [from + 1, from + 3.2]) build.box(0.55, 0.75, 0.06, pane, X, Y + 1.25, Z);
    // hatches in the roof, and lamps by the door
    build.box(0.9, 0.16, 0.5, DECK_RAIL, from + 2 + side * 1.2, Y + high + 0.1, side * 0.9);
    build.box(0.14, 0.2, 0.14, white, wheelhouse - 1.5, Y + 2.05, side * (half + 0.07));
  }
  const lamp = new THREE.CylinderGeometry(0.24, 0.24, 0.34, 16);
  build.add(lamp, HULL_PAINT.black, to - 0.3, Y + high + 0.62, 0, 0, 0, Math.PI / 2);
  build.box(0.06, 0.4, 0.06, HULL_PAINT.black, to - 0.3, Y + high + 0.1, 0);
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
  addAftHouse(build);
  addFunnels(build, funnels);
  addMasts(build);
  addLifeboats(build);
  addEndThings(build, name);
}

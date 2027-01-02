/**
 * @file The white boat of the pilots by the pier in Horten, with the letters LOS on its bow.
 *
 * Drawn from a colour postcard of the pier from the 1960s, which the card HORTEN-646 names. The length is judged
 * against the ferry in the same picture. That it lay here on the day of the model is assumed.
 */
import { createBuilder } from '../core/builder.js';
import {
  hullPoint,
  lineHull,
  plankHull,
  skin,
  steps,
  trimHull,
  widthInside,
} from '../landmarks/boat-hull.js';
import {
  BOAT_GLASS,
  BOAT_WHITE,
  BRIGHTWORK,
  IRON,
  PINE,
  RAIL,
  WIRE,
  addSpar,
} from '../landmarks/boat-parts.js';
import { createFleet, tone } from '../landmarks/fleet.js';
import { SEA_LEVEL } from './berths.js';

/** Where it lies: metres east and north, and the direction of the stem in degrees. */
const PILOT_BERTH = [1933.2, 3351, -36.5];

/** The hull, in metres, pointed at both ends. */
const PILOT_HULL = { long: 18.5, beam: 5, depth: 2.6, transom: 0 };

/** How deep it lies, in metres. */
const PILOT_DRAUGHT = 1.1;

/** The deck in metres above the keel. */
const PILOT_DECK = 2;

/** The long house on the deck: from and to along the boat, half the width, and height. */
const DECKHOUSE = { from: -6.9, to: 3.3, half: 1.55, high: 2.1 };

/** The wheelhouse on top of it, in the same way. */
const WHEELHOUSE = { from: -2.7, to: 1.3, half: 1.2, high: 2.1 };

/** The letters as strokes in a box of 1 by 1: from and to, along and up. */
const LOS_STROKES = [
  [
    [0, 1, 0, 0],
    [0, 0, 0.9, 0],
  ],
  [
    [0, 0.2, 0, 0.8],
    [0, 0.8, 0.25, 1],
    [0.25, 1, 0.75, 1],
    [0.75, 1, 1, 0.8],
    [1, 0.8, 1, 0.2],
    [1, 0.2, 0.75, 0],
    [0.75, 0, 0.25, 0],
    [0.25, 0, 0, 0.2],
  ],
  [
    [1, 0.85, 0.7, 1],
    [0.7, 1, 0.25, 1],
    [0.25, 1, 0, 0.78],
    [0, 0.78, 0.2, 0.55],
    [0.2, 0.55, 0.8, 0.45],
    [0.8, 0.45, 1, 0.22],
    [1, 0.22, 0.75, 0],
    [0.75, 0, 0.25, 0],
    [0.25, 0, 0, 0.15],
  ],
];

/**
 * A point on the outside of the hull at some height.
 *
 * @param {number} X - metres from the middle of the boat
 * @param {number} height - metres above the keel
 * @param {number} side - 1 for starboard and -1 for port
 */
function onPilotHull(X, height, side) {
  const u = (2 * X) / PILOT_HULL.long;
  let [low, high] = [0, 1];
  for (let i = 0; i < 12; i++) {
    const middle = (low + high) / 2;
    if (hullPoint(PILOT_HULL, u, middle)[1] < height) low = middle;
    else high = middle;
  }
  return [X, height, side * hullPoint(PILOT_HULL, u, low, 0.025)[2]];
}

/**
 * Paints LOS on both sides of the bow, so that it reads from left to right on both.
 *
 * @param {Object} build - builder
 */
function paintPilotLetters(build) {
  const [tall, wide, step] = [0.62, 0.38, 0.68];
  const black = tone('#20242a');
  for (const side of [-1, 1])
    LOS_STROKES.forEach((strokes, i) => {
      const at = (along, up) =>
        onPilotHull(5.3 + side * ((i - 1) * step + (along - 0.5) * wide), 2 + up * tall, side);
      for (const [a, b, c, d] of strokes) addSpar(build, at(a, b), at(c, d), 0.045, black);
    });
}

/**
 * The long house on the deck and the wheelhouse above it, with their windows and doors.
 *
 * @param {Object} build - builder
 */
function raisePilotHouses(build) {
  const box = ({ from, to, half, high }, low) =>
    build.box(to - from, high, half * 2, BOAT_WHITE, (from + to) / 2, low, 0);
  box(DECKHOUSE, PILOT_DECK);
  const roof = PILOT_DECK + DECKHOUSE.high;
  const grey = tone('#a9b0ab');
  build.box(DECKHOUSE.to - DECKHOUSE.from + 0.3, 0.08, DECKHOUSE.half * 2 + 0.3, grey, -1.8, roof, 0);
  box(WHEELHOUSE, roof + 0.08);
  const top = roof + 0.08 + WHEELHOUSE.high;
  build.box(4.25, 0.08, WHEELHOUSE.half * 2 + 0.25, BOAT_WHITE, -0.7, top, 0);
  const red = tone('#9c3f2a');
  for (const e of [-1, 1]) {
    const Z = e * (DECKHOUSE.half + 0.01);
    for (const X of [-6.2, -5.3, -4.4, -3.5]) {
      const hole = new THREE.CylinderGeometry(0.15, 0.15, 0.03, 14);
      build.add(hole, BOAT_GLASS, X, PILOT_DECK + 1.3, Z, Math.PI / 2);
    }
    build.box(0.7, 1.75, 0.04, red, -2.2, PILOT_DECK + 0.1, Z);
    for (const X of [0, 1.2, 2.5]) {
      build.box(0.56, 0.66, 0.03, BRIGHTWORK, X, PILOT_DECK + 0.97, Z);
      build.box(0.44, 0.54, 0.05, BOAT_GLASS, X, PILOT_DECK + 1.03, Z);
    }
    const wing = e * (WHEELHOUSE.half + 0.01);
    for (const X of [-2, -0.9, 0.5]) build.box(0.5, 0.7, 0.03, BOAT_GLASS, X, roof + 1.15, wing);
  }
  for (const Z of [-0.9, -0.45, 0, 0.45, 0.9])
    build.box(0.03, 0.7, 0.34, BOAT_GLASS, WHEELHOUSE.to + 0.01, roof + 1.15, Z);
  // rails on the roof of the deckhouse, a boat and a raft, and the radar above
  for (const e of [-1, 1])
    for (const [a, b] of [
      [1.4, 3.2],
      [-6.8, -2.8],
    ]) {
      const Z = e * (DECKHOUSE.half + 0.05);
      for (const up of [0.45, 0.9]) addSpar(build, [a, roof + up, Z], [b, roof + up, Z], 0.02, BOAT_WHITE);
      for (const X of steps(a, b, 3)) addSpar(build, [X, roof, Z], [X, roof + 0.9, Z], 0.02, BOAT_WHITE);
    }
  for (const Z of [-0.9, 0, 0.9]) addSpar(build, [3.25, roof, Z], [3.25, roof + 0.9, Z], 0.02, BOAT_WHITE);
  addSpar(build, [3.25, roof + 0.9, -1.5], [3.25, roof + 0.9, 1.5], 0.02, BOAT_WHITE);
  build.box(1.3, 0.45, 0.7, tone('#5a7a55'), -3.9, roof + 0.1, 0.5);
  build.box(0.7, 0.4, 0.7, tone('#a8432f'), 2.3, roof + 0.1, -0.5);
  addSpar(build, [-1.2, top, 0], [-1.2, top + 0.7, 0], 0.05, IRON);
  build.box(0.24, 0.14, 1.3, grey, -1.2, top + 0.7, 0);
}

/**
 * Sets the boat afloat by the pier.
 */
export function moorPilotBoat() {
  const [x, y, degrees] = PILOT_BERTH;
  const parts = new Map();
  const angle = (degrees * Math.PI) / 180;
  const build = createBuilder(x, y, SEA_LEVEL - PILOT_DRAUGHT, angle, parts);
  const add = (geometry, colour) => build.add(geometry, colour, 0, 0, 0);
  const red = tone('#7c3428');
  plankHull(PILOT_HULL, false, (v) => (v < 0.56 ? red : BOAT_WHITE), add);
  trimHull(PILOT_HULL, RAIL, BOAT_WHITE, add);
  lineHull(PILOT_HULL, BOAT_WHITE, add);
  const planks = steps(-0.95, 0.95, 14).map((u) => {
    const high = u > 0.5 ? PILOT_DECK + 0.6 : PILOT_DECK;
    const wide = widthInside(PILOT_HULL, u, high);
    return [-wide, wide].map((Z) => [(u * PILOT_HULL.long) / 2, high, Z]);
  });
  add(skin(planks), PINE);
  raisePilotHouses(build);
  paintPilotLetters(build);
  const yellow = tone('#c9a04a');
  const masts = [
    [3.7, PILOT_DECK, 10.4, 0.13],
    [-6.3, PILOT_DECK + 2, 9.3, 0.09],
  ];
  for (const [X, low, high, thick] of masts)
    addSpar(build, [X, low, 0], [X - 0.15, high, 0], thick, yellow, thick * 0.6);
  addSpar(build, [-6.3, 5.4, 0], [-9.3, 5.8, 0], 0.05, yellow);
  const [stemX, stemY] = hullPoint(PILOT_HULL, 0.97, 1);
  addSpar(build, [stemX, stemY, 0], [3.56, 10.1, 0], 0.012, WIRE);
  addSpar(build, [3.56, 10.1, 0], [-6.44, 9.1, 0], 0.01, WIRE);
  for (const e of [-1, 1]) addSpar(build, [2.9, 3.2, e * 1.9], [3.56, 9.8, 0], 0.012, WIRE);
  build.box(0.7, 0.5, 0.9, IRON, 5.6, PILOT_DECK + 0.6, 0);
  const fleet = createFleet();
  fleet.add(parts, [x, y, angle], 0.3);
  fleet.finish();
}

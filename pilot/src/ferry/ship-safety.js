/**
 * @file Fire hoses, extinguishers and gas bottles on the ferry, the shaft from the engines up to the right funnel, and
 * the signs that show the way.
 *
 * Moss Avis of 29 May 1961 tells that there were hose posts and extinguishers all over the ship, and batteries of
 * bottles on the car deck. Where each of them was, what the signs said, and the bench in the hall is assumed.
 */
import { signTexture } from '../core/building-parts.js';
import { indoorPicture } from '../core/indoor-light.js';
import { CASING, DECKS, FUNNEL_SHAFT, HALL_BENCH, HULL_HALF, SHIP_ROOMS } from './ship-plan.js';
import { HULL_PAINT } from './ship-hull.js';
import { SHIP_LAMPS, shipPaint } from './ship-paint.js';
import { addSunBench } from './ship-sundeck.js';

/** The extinguishers: along the ship, height of the deck, and across, just off the wall they hang on. */
const EXTINGUISHERS = [
  [-3.4, DECKS.passengers, FUNNEL_SHAFT.inner - 0.14],
  [SHIP_ROOMS.aft[0] + 0.18, DECKS.passengers, 1.3],
  [SHIP_ROOMS.fore[1] - 0.18, DECKS.passengers, -1.3],
  [SHIP_ROOMS.fore[0] + 0.18, DECKS.passengers, -1.35],
  [-5.4, DECKS.car, CASING.inner + 0.14],
  [-3.4, DECKS.car, FUNNEL_SHAFT.inner - 0.14],
  [15, DECKS.car, 6.02],
  [15, DECKS.car, -6.02],
];

/** The hose posts: along the ship, height of the deck, across, and 1 when they are seen from the right, or -1. */
const HOSE_POSTS = [
  [-2.4, DECKS.passengers, FUNNEL_SHAFT.inner, -1],
  [-2.4, DECKS.car, FUNNEL_SHAFT.inner, -1],
  [-7, DECKS.car, CASING.inner + 0.04, 1],
];

/**
 * An extinguisher on its hook.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - along the ship, height of the deck, and across
 */
function hangExtinguisher(build, [X, Y, Z]) {
  const [red, black, edge] = ['red', 'black', 'edge'].map(shipPaint);
  const round = (paint, top, foot, high, up) =>
    build.add(new THREE.CylinderGeometry(top, foot, high, 16), paint, X, Y + up + high / 2, Z);
  round(red, 0.075, 0.075, 0.46, 0.75);
  round(red, 0.03, 0.075, 0.07, 1.21);
  round(edge, 0.025, 0.025, 0.07, 1.28);
  round(black, 0.077, 0.077, 0.03, 0.75);
  build.box(0.13, 0.025, 0.03, black, X, Y + 1.33, Z);
  build.box(0.018, 0.34, 0.018, black, X + 0.085, Y + 0.96, Z);
}

/**
 * A red cabinet with a rolled-up hose, and a valve beside it.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} post - from HOSE_POSTS
 */
function hangHosePost(build, [X, Y, Z, facing]) {
  const [red, edge, black, cloth] = ['red', 'edge', 'black', 'sofa'].map(shipPaint);
  build.box(0.72, 0.72, 0.18, red, X, Y + 0.75, Z + facing * 0.09);
  build.box(0.62, 0.62, 0.01, black, X, Y + 0.8, Z + facing * 0.183);
  for (const radius of [0.27, 0.21, 0.15, 0.09])
    build.add(new THREE.TorusGeometry(radius, 0.028, 6, 26), cloth, X, Y + 1.11, Z + facing * 0.2);
  build.add(
    new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12),
    edge,
    X,
    Y + 1.11,
    Z + facing * 0.21,
    Math.PI / 2,
  );
  build.box(0.06, 2.3, 0.06, red, X + 0.5, Y, Z + facing * 0.06);
  build.add(new THREE.TorusGeometry(0.085, 0.014, 6, 18), red, X + 0.5, Y + 1.1, Z + facing * 0.2);
  build.add(
    new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8),
    edge,
    X + 0.5,
    Y + 1.1,
    Z + facing * 0.13,
    Math.PI / 2,
  );
}

/** The lifebuoys: along the ship, height of the middle, and across. */
const LIFEBUOYS = [
  [-3, DECKS.passengers + 0.55, 0.17 - HULL_HALF.beam],
  [3, DECKS.passengers + 0.55, HULL_HALF.beam - 0.17],
  [-6, DECKS.upper + 0.5, 0.16 - HULL_HALF.beam],
  [12, DECKS.upper + 0.5, 0.16 - HULL_HALF.beam],
  [12, DECKS.upper + 0.5, HULL_HALF.beam - 0.16],
];

/**
 * A lifebuoy on the inside of the ship's side, white with four red bands.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - from LIFEBUOYS
 */
function hangLifebuoy(build, place) {
  build.add(new THREE.TorusGeometry(0.3, 0.06, 10, 32), HULL_PAINT.white, ...place);
  for (let i = 0; i < 4; i++) {
    const band = new THREE.TorusGeometry(0.3, 0.064, 10, 5, 0.42).rotateZ((i * Math.PI) / 2 + 0.58);
    build.add(band, shipPaint('red'), ...place);
  }
}

/**
 * A blue sign with white letters across the ship.
 *
 * @param {Object} build - from createBuilder
 * @param {string} text - what it says
 * @param {number[]} place - along the ship, height above the passenger deck, and across
 * @param {number} facing - 1 when it is read from the end with the bridge, or -1
 */
function hangShipSign(build, text, [X, up, Z], facing) {
  const map = signTexture(text, '#23416b', '#f3efe2', 512, 96, '600 54px Arial,sans-serif');
  const wide = 1.5;
  build.add(
    new THREE.PlaneGeometry(wide, (wide * 96) / 512),
    indoorPicture(SHIP_LAMPS, map),
    X + facing * 0.012,
    DECKS.passengers + up,
    Z,
    0,
    (facing * Math.PI) / 2,
  );
}

/**
 * The shaft through the ship below the right funnel. The one below the left funnel is beside the stairs.
 *
 * @param {Object} build - from createBuilder
 */
export function raiseFunnelShaft(build) {
  const { from, to, inner, outer } = FUNNEL_SHAFT;
  const place = [(from + to) / 2, DECKS.car, (inner + outer) / 2];
  build.box(to - from, DECKS.upper - DECKS.car, outer - inner, HULL_PAINT.white, ...place);
}

/**
 * Hangs everything against fire, and the signs in the hall.
 *
 * @param {Object} build - from createBuilder
 */
export function addShipSafety(build) {
  for (const place of EXTINGUISHERS) hangExtinguisher(build, place);
  for (const post of HOSE_POSTS) hangHosePost(build, post);
  for (const place of LIFEBUOYS) hangLifebuoy(build, place);
  addSunBench(build, ...HALL_BENCH, DECKS.passengers);
  const [red, edge] = ['red', 'edge'].map(shipPaint);
  // two batteries of bottles, chained to the wall
  for (const X of [FUNNEL_SHAFT.to + 0.25, FUNNEL_SHAFT.from - 1.35]) {
    for (let i = 0; i < 5; i++) {
      const at = [X + i * 0.27, 6];
      build.add(new THREE.CylinderGeometry(0.11, 0.11, 1.35, 14), red, at[0], DECKS.car + 0.68, at[1]);
      build.add(new THREE.CylinderGeometry(0.035, 0.1, 0.14, 14), red, at[0], DECKS.car + 1.42, at[1]);
      build.add(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 10), edge, at[0], DECKS.car + 1.53, at[1]);
    }
    for (const up of [0.45, 1.05]) build.box(1.4, 0.05, 0.02, edge, X + 0.54, DECKS.car + up, 5.88);
  }
  // the board over the way down to the cars
  const [aft, fore] = [SHIP_ROOMS.aft[1], SHIP_ROOMS.fore[0]];
  const wide = CASING.inner - CASING.outer;
  const middle = (CASING.inner + CASING.outer) / 2;
  build.box(0.1, 0.62, wide + 0.4, HULL_PAINT.white, aft, DECKS.upper - 0.75, middle - 0.15);
  hangShipSign(build, 'TIL BILDEKKET', [aft + 0.05, 2.3, middle], 1);
  hangShipSign(build, 'KAFETERIA', [aft + 0.05, 2.38, 0], 1);
  hangShipSign(build, 'SALONG · KIOSK', [fore - 0.05, 2.38, 0], -1);
}

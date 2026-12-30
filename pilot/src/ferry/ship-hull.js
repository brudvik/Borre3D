/**
 * @file The hull of the ferry, with the car deck that is open at both ends.
 */
import { paint, standardMaterial, canvasTexture } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';
import {
  BULWARK,
  CASING,
  DECKS,
  HULL_HALF,
  PORT,
  SHIP_GATES,
  STAIRS,
  halfBeamAt,
  whiteEdge,
} from './ship-plan.js';

/** Paint of the hull, worn and a little shiny. */
export const HULL_PAINT = {
  black: paint('#1b1c1e', { roughness: 0.5, side: 2, envMapIntensity: 0.6 }),
  white: paint('#ebe8dd', { roughness: 0.5, side: 2 }),
  red: paint('#7c2f25', { roughness: 0.7, side: 2 }),
  deck: paint('#5b5f58', { roughness: 0.85, side: 2 }),
  ceiling: paint('#c9c9bf', { roughness: 0.8, side: 2 }),
};

/** Metres between the ribs that the hull is drawn from. */
const RIB = 0.45;

/** Number of spaces between the ribs. */
const RIB_COUNT = Math.round((2 * HULL_HALF.length) / RIB);

/** Places of the ribs along the ship. */
const RIBS = Array.from({ length: RIB_COUNT + 1 }, (_, i) => HULL_HALF.length * ((2 * i) / RIB_COUNT - 1));

/**
 * A band along one side of the hull, from one height to another.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} material - paint
 * @param {function(number): number} low - height of the lower edge at a place along the ship
 * @param {function(number): number} high - height of the upper edge
 * @param {number} inset - metres in from the outside of the hull; what is inside ends behind the frame of the port
 * @param {number[][]} [gaps] - openings on the left side, from and to along the ship
 */
function addHullBand(build, material, low, high, inset = 0, gaps = []) {
  const rows = 4;
  const places = [...RIBS, ...gaps.flat()].sort((a, b) => a - b);
  const ribs = inset > 0 ? places.filter((X) => Math.abs(X) < HULL_HALF.length - 0.3) : places;
  for (const side of [-1, 1]) {
    const [positions, uvs, indices] = [[], [], []];
    for (const X of ribs)
      for (let j = 0; j <= rows; j++) {
        const Y = low(X) + ((high(X) - low(X)) * j) / rows;
        positions.push(X, Y, side * Math.max(0.02, halfBeamAt(X, Y) - inset));
        uvs.push(X, Y);
      }
    for (let i = 0; i < ribs.length - 1; i++) {
      const middle = (ribs[i] + ribs[i + 1]) / 2;
      if (side < 0 && gaps.some(([from, to]) => middle > from && middle < to)) continue;
      for (let j = 0; j < rows; j++) {
        const a = i * (rows + 1) + j;
        const [b, c, d] = [a + 1, a + rows + 1, a + rows + 2];
        // the outside is the front, so that the light falls on the right side
        indices.push(...(side * (inset ? -1 : 1) > 0 ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
      }
    }
    build.add(buildGeometry(positions, uvs, indices), material, 0, 0, 0);
  }
}

/**
 * A deck as wide as the hull, seen from both sides.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} material - paint
 * @param {number} height - metres above the water
 * @param {number} inset - metres in from the outside of the hull
 * @param {number[]} [hole] - from and to along the ship, and across it
 */
function addShipDeck(build, material, height, inset, hole) {
  const places = hole ? [...RIBS, hole[0], hole[1]].sort((a, b) => a - b) : RIBS;
  for (let i = 0; i < places.length - 1; i++) {
    const [a, b] = [places[i], places[i + 1]];
    if (b - a < 0.01) continue;
    const [wa, wb] = [a, b].map((X) => Math.max(0.05, halfBeamAt(X, Math.max(3, height)) - inset));
    const isHole = hole && a > hole[0] - 0.01 && b < hole[1] + 0.01;
    const strip = (za, zb, ya, yb) =>
      build.face(material, [a, height, za], [a, height, ya], [b, height, yb], [b, height, zb]);
    if (!isHole) strip(-wa, -wb, wa, wb);
    else {
      strip(-wa, -wb, hole[2], hole[2]);
      strip(hole[3], hole[3], wa, wb);
    }
  }
}

/**
 * The ends: a frame around the opening where the cars drive.
 *
 * @param {Object} build - from createBuilder
 */
function addShipEnds(build) {
  const { half, high } = PORT;
  const top = DECKS.car + high;
  for (const end of [-1, 1]) {
    const X = end * (HULL_HALF.length - 0.12);
    const wide = halfBeamAt(HULL_HALF.length, BULWARK);
    build.box(0.3, BULWARK - top, 2 * wide + 0.04, HULL_PAINT.black, X, top, 0);
    for (const side of [-1, 1]) {
      build.box(
        0.5,
        top - DECKS.car,
        wide - half + 0.2,
        HULL_PAINT.black,
        X,
        DECKS.car,
        (side * (wide + half + 0.1)) / 2,
      );
      build.box(
        0.06,
        top - DECKS.car,
        0.12,
        HULL_PAINT.white,
        X + end * 0.2,
        DECKS.car,
        side * (half + 0.02),
      );
    }
    build.box(0.5, 0.75, 2 * half + 0.5, HULL_PAINT.black, X - end * 0.05, DECKS.car - 0.77, 0);
    build.box(0.08, 0.12, 2 * half, HULL_PAINT.white, X + end * 0.16, top - 0.12, 0);
    build.box(0.34, 0.1, 2 * wide + 0.1, HULL_PAINT.white, X, BULWARK, 0);
  }
}

/**
 * Lines between the lanes, ribs along the walls, and lamps in the ceiling of the car deck.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} lamp - glass of the lamps
 */
function furnishCarDeck(build, lamp) {
  const line = paint('#c8a640', { roughness: 0.8 });
  for (const Z of [-3.95, -1.35, 1.25, 3.55]) build.box(56, 0.012, 0.09, line, 0, DECKS.car, Z);
  for (let X = -27; X <= 27; X += 3)
    for (const side of [-1, 1]) {
      const Z = side * (halfBeamAt(X, 4) - 0.42);
      if (side < 0 && X > CASING.from - 0.3 && X < CASING.to + 0.3) continue;
      build.box(0.14, DECKS.passengers - DECKS.car - 0.4, 0.24, HULL_PAINT.ceiling, X, DECKS.car, Z);
    }
  for (let X = -28; X <= 28; X += 3.5) {
    const wide = halfBeamAt(X, 5) - 0.32;
    // they end at the stairs
    const left = X > CASING.from && X < CASING.to ? -CASING.inner : wide;
    build.box(0.16, 0.3, wide + left, HULL_PAINT.ceiling, X, DECKS.passengers - 0.6, (wide - left) / 2);
  }
  for (let X = -26; X <= 26; X += 7)
    for (const Z of [-3, 3]) build.box(0.5, 0.1, 0.26, lamp, X, DECKS.passengers - 0.68, Z);
}

/**
 * The stairs from the car deck, with walls around them.
 *
 * @param {Object} build - from createBuilder
 */
function addCasing(build) {
  const { from, to, inner, outer } = CASING;
  const long = to - from;
  const middle = (from + to) / 2;
  const height = DECKS.passengers - DECKS.car;
  build.box(long, height, 0.08, HULL_PAINT.ceiling, middle, DECKS.car, inner);
  build.box(long, height, 0.08, HULL_PAINT.ceiling, middle, DECKS.car, outer);
  build.box(0.08, height, inner - outer, HULL_PAINT.ceiling, to + 0.02, DECKS.car, (inner + outer) / 2);
  const sign = standardMaterial({
    map: canvasTexture(512, 96, (c) => {
      c.fillStyle = '#23416b';
      c.fillRect(0, 0, 512, 96);
      c.fillStyle = '#f3efe2';
      c.font = '600 54px Arial,sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('OPP TIL SALONGEN', 256, 51, 470);
    }),
  });
  build.add(new THREE.PlaneGeometry(2.2, 0.41), sign, from + 1.4, DECKS.car + 2.5, inner + 0.05);
}

/**
 * Steps of a stair, with a railing on each side.
 *
 * @param {Object} build - from createBuilder
 * @param {Object} stair - from STAIRS
 * @param {THREE.Material} tread - what one steps on
 */
export function addShipStair(build, { from, to, low, high, middle, half }, tread) {
  const steps = Math.round((high - low) / 0.2);
  const [long, rise] = [(to - from) / steps, (high - low) / steps];
  for (let i = 0; i < steps; i++) {
    build.box(
      long + 0.05,
      0.045,
      2 * half,
      tread,
      from + long * (i + 0.5),
      low + rise * (i + 1) - 0.045,
      middle,
    );
    build.box(0.02, rise, 2 * half, HULL_PAINT.ceiling, from + long * i, low + rise * i, middle);
  }
  const tilt = Math.atan2(high - low, to - from);
  const slant = Math.hypot(high - low, to - from);
  for (const side of [-1, 1]) {
    const Z = middle + side * (half + 0.03);
    build.box(slant, 0.24, 0.05, HULL_PAINT.white, (from + to) / 2, (low + high) / 2 - 0.2, Z, 0, 0, tilt);
    build.box(slant, 0.05, 0.05, HULL_PAINT.white, (from + to) / 2, (low + high) / 2 + 0.92, Z, 0, 0, tilt);
  }
}

/**
 * Builds the hull and the car deck.
 *
 * @param {Object} build - builder for what is always drawn
 * @param {Object} inside - builder for what is only drawn when somebody is near
 * @param {Object} materials - `lamp`, the glass of the lamps
 */
export function buildHull(build, inside, { lamp }) {
  const { black, white, red, deck, ceiling } = HULL_PAINT;
  const level = (height) => () => height;
  addHullBand(build, red, level(-1.6), level(0.3));
  addHullBand(build, black, level(0.3), level(2.28));
  addHullBand(build, white, level(2.28), level(2.46), -0.03);
  addHullBand(build, black, level(2.46), whiteEdge);
  // the bulwark has gates in it
  const foot = (X) => Math.max(whiteEdge(X), DECKS.passengers);
  addHullBand(build, white, whiteEdge, foot);
  addHullBand(build, white, foot, level(BULWARK + 0.001), 0, SHIP_GATES);
  // inside the hull: the walls of the car deck, and the inside of the bulwark
  addHullBand(build, ceiling, level(DECKS.car), level(DECKS.passengers - 0.3), 0.3);
  addHullBand(build, white, level(DECKS.passengers), level(BULWARK), 0.12, SHIP_GATES);
  for (const X of SHIP_GATES.flat())
    build.box(0.05, BULWARK - DECKS.passengers, 0.13, white, X, DECKS.passengers, 0.065 - HULL_HALF.beam);
  addShipDeck(build, deck, DECKS.car, 0.28);
  const [stair] = STAIRS;
  const hole = [stair.from, stair.to, CASING.outer, CASING.inner];
  addShipDeck(build, ceiling, DECKS.passengers - 0.3, 0.05, hole);
  addShipDeck(build, paint('#8a7a63', { kind: 1, side: 2 }), DECKS.passengers, 0.05, hole);
  addShipEnds(build);
  furnishCarDeck(inside, lamp);
  addCasing(build);
  addShipStair(inside, stair, deck);
}

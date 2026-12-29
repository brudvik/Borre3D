/**
 * @file Models of the boats of 1960: rowing boats, motor boats, sailing boats and fishing boats, all of wood.
 *
 * Shapes and colours follow colour photos of the harbour of Åsgårdstrand from 1960 and 1963. Which boat has oars or a
 * cover is imagined.
 */
import { createBuilder } from '../core/builder.js';
import { hullPoint, lineHull, plankHull, skin, steps, trimHull, widthInside } from './boat-hull.js';
import {
  addRig,
  addSpar,
  BOAT_GLASS,
  BOAT_WHITE,
  BRIGHTWORK,
  CANVAS_COVER,
  FLOORBOARD,
  IRON,
  layDeck,
  PINE,
  RAIL,
} from './boat-parts.js';
import { fitCutter } from './fishing-boat.js';
import { tone } from './fleet.js';

/** Colours of the hulls by number: the sides, the bottom, the inside, and the foredeck or the cabin. */
const LOOKS = [
  ['#e4e1d6', '#7c3a2c', '#c9cbbf', '#5f7f6d'],
  ['#a07038', '#6f4a2a', '#d8d2bf', '#a07038'],
  ['#76502e', '#3f3128', '#8a6a45', '#76502e'],
  ['#cfc9b6', '#5c6660', '#a9a795', '#b99a63'],
  ['#74392e', '#3a2a26', '#b9a27c', '#74392e'],
  ['#8aa39a', '#4e5a52', '#d5d2c4', '#8aa39a'],
  ['#a9c0c9', '#8a4232', '#d9d8cc', '#e2dfd4'],
  ['#38322c', '#2a2622', '#6d5b43', '#38322c'],
];

/** A number in 0..1 that belongs to a boat, so that it looks the same every time. */
const chance = ([x, y], n) => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + n * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * The shape of a boat.
 *
 * @param {Array} boat - as for buildBoat
 */
export function boatShape(boat) {
  const [, , , long, , kind] = boat;
  if (kind == 'cutter') return { long, beam: long * 0.34, depth: 1.75, transom: 0 };
  if (kind == 'mast') return { long, beam: long * 0.3, depth: 0.35 + long * 0.075, transom: 0.34 };
  if (kind == 'cabin') return { long, beam: long * 0.33, depth: 0.32 + long * 0.09, transom: 0 };
  return {
    long,
    beam: 0.45 + long * 0.25,
    depth: 0.3 + long * 0.062,
    transom: chance(boat, 1) < 0.55 ? 0.62 : 0,
  };
}

/** How deep a boat lies, in metres. */
export const draught = ([, , , long, , kind]) => (kind == 'cutter' ? 0.75 : kind ? 0.1 + long * 0.025 : 0.14);

/**
 * What is inside an open boat: floor, thwarts, and an engine, oars or a cover.
 *
 * @param {Object} build - builder
 * @param {Object} shape - as for hullPoint
 * @param {Array} boat - as for buildBoat
 * @param {string[]} colours - from LOOKS
 * @param {Function} add - takes a geometry and a colour
 */
function fitOpenBoat(build, shape, boat, colours, add) {
  const { long, depth } = shape;
  lineHull(shape, tone(colours[2]), add);
  const floor = draught(boat) + 0.07;
  // five boards, which get narrower towards the ends
  for (let i = 0; i < 5; i++) {
    const rows = steps(-0.95, 0.9, 10).map((u) => {
      const wide = widthInside(shape, u, floor);
      return [i, i + 1].map((k) => [(u * long) / 2, floor + (i % 2) * 0.006, wide * (k * 0.4 - 1)]);
    });
    add(skin(rows), i % 2 ? PINE : FLOORBOARD);
  }
  if (chance(boat, 2) < 0.16) {
    // canvas over a pole
    const cover = steps(-0.97, 0.97, 12).map((u) => {
      const [X, top, half] = hullPoint(shape, u, 1);
      return [1, 0.5, 0, -0.5, -1].map((t) => [
        X,
        top + 0.03 + 0.26 * (1 - Math.abs(t)) * (1 - u ** 4),
        t * (half + 0.03),
      ]);
    });
    add(skin(cover), CANVAS_COVER);
    return;
  }
  const seat = depth * 0.74;
  const hasEngine = long > 4.7 && chance(boat, 3) < 0.7;
  for (const u of hasEngine ? [-0.62, 0.38] : [-0.62, -0.08, 0.42]) {
    const wide = widthInside(shape, u, seat);
    build.box(0.24, 0.035, wide * 2, PINE, (u * long) / 2, seat, 0);
  }
  if (chance(boat, 4) < 0.6) layDeck(shape, 0.6, 0.985, 0.02, tone(colours[3]), add);
  if (hasEngine) {
    build.box(0.85, 0.5, 0.5, BRIGHTWORK, -0.05 * long, floor, 0);
    build.box(0.95, 0.03, 0.58, PINE, -0.05 * long, floor + 0.5, 0);
    build.box(0.05, depth * 0.95, 0.03, RAIL, -long / 2 - 0.09, depth * 0.35, 0);
    addSpar(build, [-long / 2 - 0.08, depth * 1.33, 0], [-long * 0.34, depth * 1.4, 0.05], 0.018, RAIL);
    return;
  }
  for (const side of [-1, 1]) {
    // the oars lie on the thwarts
    const Z = side * (0.18 + 0.1 * chance(boat, 5));
    addSpar(build, [-long * 0.36, seat + 0.07, Z], [long * 0.24, seat + 0.1, Z * 0.8], 0.022, PINE);
    build.box(0.6, 0.02, 0.12, PINE, long * 0.24 + 0.28, seat + 0.09, Z * 0.77);
    for (const u of [-0.32, 0.18]) {
      const [X, top, half] = hullPoint(shape, u, 1);
      build.box(0.05, 0.09, 0.03, IRON, X, top + 0.01, side * (half - 0.02));
    }
  }
}

/**
 * The deck, the open well aft and the low cabin of a sailing boat or a motor boat.
 *
 * @param {Object} build - builder
 * @param {Object} shape - as for hullPoint
 * @param {Array} boat - as for buildBoat
 * @param {string[]} colours - from LOOKS
 * @param {Function} add - takes a geometry and a colour
 */
function fitDeckedBoat(build, shape, boat, colours, add) {
  const { long, depth } = shape;
  const isSailing = boat[5] == 'mast';
  const white = isSailing || chance(boat, 6) < 0.5 ? BOAT_WHITE : BRIGHTWORK;
  const [aft, front] = isSailing ? [-0.55, 0.05] : [-0.8, 0.0];
  const half = shape.beam * (isSailing ? 0.26 : 0.36);
  layDeck(shape, -1, aft, 0.02, white, add);
  layDeck(shape, front, 0.985, 0.02, white, add);
  layDeck(shape, aft, front, 0.02, white, add, half);
  const [X0, X1] = [(aft * long) / 2, (front * long) / 2];
  const [well, middle] = [X1 - X0, (X0 + X1) / 2];
  const floor = draught(boat) + 0.1;
  build.box(well, 0.04, half * 2, PINE, middle, floor, 0);
  for (const e of [-1, 1]) {
    build.box(well, depth + 0.12 - floor, 0.03, BRIGHTWORK, middle, floor, e * half);
    build.box(0.03, depth + 0.12 - floor, half * 2, BRIGHTWORK, middle + (e * well) / 2, floor, 0);
    build.box(well - 0.2, 0.04, 0.3, PINE, middle, floor + 0.3, e * (half - 0.17));
  }
  const cabin = long * (isSailing ? 0.2 : 0.27);
  const high = isSailing ? 0.24 : 0.3 + long * 0.06;
  const wide = shape.beam * (isSailing ? 0.25 : 0.33);
  const start = X1 + cabin / 2;
  const walls = isSailing ? BRIGHTWORK : white;
  build.box(cabin, high + 0.1, wide * 2, walls, start, depth - 0.06, 0);
  const roof = [-1, -0.5, 0, 0.5, 1].map((t) =>
    [-1, 1].map((e) => [
      start + e * (cabin / 2 + 0.06),
      depth + high + 0.06 + 0.07 * (1 - t * t),
      t * (wide + 0.05),
    ]),
  );
  add(skin(roof), isSailing || walls == BRIGHTWORK ? BOAT_WHITE : CANVAS_COVER);
  const panes = isSailing ? 2 : 3;
  for (let i = 0; i < panes; i++) {
    const X = start + ((i + 0.5) / panes - 0.5) * cabin * 0.92;
    for (const e of [-1, 1])
      build.box(
        (cabin / panes) * 0.66,
        high * 0.42,
        0.02,
        BOAT_GLASS,
        X,
        depth + high * 0.36,
        e * (wide + 0.004),
      );
  }
  if (!isSailing)
    for (const Z of [-0.5, 0.5])
      build.box(
        0.02,
        high * 0.42,
        wide * 0.8,
        BOAT_GLASS,
        start + cabin / 2 + 0.004,
        depth + high * 0.36,
        Z * wide,
      );
  else addRig(build, shape);
}

/**
 * Builds one boat.
 *
 * @param {Array} boat - metres east and north, direction of the stem in degrees, length in metres, number of the
 *   colours in LOOKS, and `mast`, `cabin` or `cutter` for boats with a deck
 * @param {number} keel - height of the keel above zero
 * @returns {Map} geometries by colour, in place
 */
export function buildBoat(boat, keel) {
  const [x, y, degrees, , look, kind] = boat;
  const parts = new Map();
  const build = createBuilder(x, y, keel, (degrees * Math.PI) / 180, parts);
  const add = (geometry, colour) => build.add(geometry, colour, 0, 0, 0);
  const [colours, shape] = [LOOKS[look], boatShape(boat)];
  const [sides, bottom] = [tone(colours[0]), tone(colours[1])];
  const paintedTo = kind == 'cutter' ? 0.55 : 0.42;
  plankHull(shape, kind != 'mast', (v) => (v < paintedTo ? bottom : sides), add);
  trimHull(shape, kind == 'cutter' ? tone('#3b4a55') : RAIL, look ? sides : BRIGHTWORK, add);
  if (kind == 'cutter') fitCutter(build, shape, boat, colours, add);
  else if (kind) fitDeckedBoat(build, shape, boat, colours, add);
  else fitOpenBoat(build, shape, boat, colours, add);
  return parts;
}

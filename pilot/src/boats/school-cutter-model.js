/**
 * @file The motor cutter of the school on Bastøy: a deck with benches, a wheelhouse aft that one can enter, and a mast.
 *
 * The length and the width are measured in the aerial photo of 18 May 1964, where she lay by the new quay. The dark
 * hull and the grey-green house are from Widerøe's photo of 9 August 1965. Everything else is assumed.
 */
import { lineHull, plankHull, skin, steps, trimHull, widthInside } from '../landmarks/boat-hull.js';
import {
  BOAT_WHITE,
  BRIGHTWORK,
  FLOORBOARD,
  IRON,
  PINE,
  SPAR,
  WIRE,
  addSpar,
} from '../landmarks/boat-parts.js';
import { tone } from '../landmarks/fleet.js';
import { buildCraft } from './small-craft.js';

/** The hull, how deep she lies, and the height of the deck above the keel and above the water. */
export const CUTTER = {
  ...{ shape: { long: 9.4, beam: 3.15, depth: 1.75, transom: 0 }, deep: 0.8, deck: 1.24, floor: 0.44 },
  house: { x0: -2.6, x1: -0.95, half: 0.68, high: 2.05, door: 0.34 },
  benches: { x0: 0.8, x1: 2.5, z0: 0.6, z1: 0.94 },
  engine: { x0: -0.35, x1: 0.5, half: 0.4 },
};

/** Paint of the cutter. */
const CUTTER_PAINT = {
  hull: tone('#2f3834'),
  bottom: tone('#5d3429'),
  house: tone('#8c9f8f'),
  roof: tone('#d9d6c9'),
  buoy: tone('#c4472f'),
};

/**
 * The wheelhouse, with openings for windows and a door aft.
 *
 * @param {Object} build - builder
 */
function raiseWheelhouse(build) {
  const { house, deck } = CUTTER;
  const { x0, x1, half, high, door } = house;
  const { house: colour, roof } = CUTTER_PAINT;
  const [middle, long] = [(x0 + x1) / 2, x1 - x0];
  const [sill, head] = [deck + 1.12, deck + 1.72];
  for (const e of [-1, 1]) {
    build.box(long, sill - deck, 0.05, colour, middle, deck, e * half);
    build.box(long, deck + high - head, 0.05, colour, middle, head, e * half);
    for (const X of [x0 + 0.05, middle, x1 - 0.05])
      build.box(0.1, head - sill, 0.05, colour, X, sill, e * half);
    // beside the door
    const [a, b] = [door, half];
    build.box(0.05, high, b - a, colour, x0, deck, (e * (a + b)) / 2);
    build.box(0.06, 1.75, 0.05, BRIGHTWORK, x0 - 0.01, deck, e * door);
  }
  build.box(0.05, sill - deck, 2 * half, colour, x1, deck, 0);
  build.box(0.05, deck + high - head, 2 * half, colour, x1, head, 0);
  for (const Z of [-half + 0.05, -0.29, 0.29, half - 0.05])
    build.box(0.05, head - sill, 0.09, colour, x1, sill, Z);
  build.box(0.05, high - 1.75, 2 * door, colour, x0, deck + 1.75, 0);
  build.box(long + 0.35, 0.06, 2 * half + 0.3, roof, middle, deck + high, 0);
  build.box(long + 0.4, 0.05, 2 * half + 0.35, BRIGHTWORK, middle, deck + high - 0.05, 0);
  // the wheel, the compass, and a seat
  const wheel = new THREE.TorusGeometry(0.25, 0.018, 8, 24).rotateY(Math.PI / 2);
  build.add(wheel, BRIGHTWORK, x1 - 0.3, deck + 0.98, -0.3);
  for (let i = 0; i < 4; i++)
    build.box(0.02, 0.56, 0.02, BRIGHTWORK, x1 - 0.3, deck + 0.7, -0.3, (i * Math.PI) / 4);
  build.box(0.24, 0.05, 1.3, BRIGHTWORK, x1 - 0.14, deck + 1.06, 0);
  build.add(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 14), tone('#a98a45'), x1 - 0.16, deck + 1.17, 0.1);
  build.box(0.06, 0.3, 0.06, IRON, x1 - 0.32, deck + 0.85, 0.32);
  build.box(1, 0.05, 0.3, PINE, middle - 0.2, deck + 0.46, half - 0.18);
  // a life buoy on the side, a horn and a lantern on the roof
  const buoy = () => new THREE.TorusGeometry(0.27, 0.055, 8, 22);
  for (const e of [-1, 1]) build.add(buoy(), CUTTER_PAINT.buoy, middle, deck + 0.62, e * (half + 0.07));
  build.add(
    new THREE.CylinderGeometry(0.04, 0.08, 0.3, 10),
    IRON,
    x1 - 0.1,
    deck + high + 0.16,
    0,
    0,
    0,
    -Math.PI / 2,
  );
}

/**
 * Builds the cutter.
 */
export function buildSchoolCutter() {
  const { shape, deep, deck, benches, engine } = CUTTER;
  const { hull, bottom } = CUTTER_PAINT;
  return buildCraft(shape, deep, (build, add) => {
    plankHull(shape, true, (v) => (v < 0.5 ? bottom : hull), add);
    trimHull(shape, BRIGHTWORK, hull, add);
    lineHull(shape, BOAT_WHITE, add);
    // the deck, in boards along her
    const boards = 14;
    for (let i = 0; i < boards; i++) {
      const rows = steps(-0.9, 0.92, 12).map((u) => {
        const wide = widthInside(shape, u, deck);
        return [i, i + 1].map((k) => [
          (u * shape.long) / 2,
          deck + (i % 2) * 0.004,
          wide * ((2 * k) / boards - 1),
        ]);
      });
      add(skin(rows), i % 2 ? PINE : FLOORBOARD);
    }
    raiseWheelhouse(build);
    const { x0, x1, z0, z1 } = benches;
    for (const e of [-1, 1]) {
      build.box(x1 - x0, 0.05, z1 - z0, BRIGHTWORK, (x0 + x1) / 2, deck + 0.42, (e * (z0 + z1)) / 2);
      for (const X of [x0 + 0.1, (x0 + x1) / 2, x1 - 0.1])
        build.box(0.06, 0.42, z1 - z0 - 0.06, PINE, X, deck, (e * (z0 + z1)) / 2);
    }
    // the casing over the engine, with the exhaust
    const [X, long] = [(engine.x0 + engine.x1) / 2, engine.x1 - engine.x0];
    build.box(long, 0.5, 2 * engine.half, BRIGHTWORK, X, deck, 0);
    build.box(long + 0.08, 0.05, 2 * engine.half + 0.08, tone('#d9d6c9'), X, deck + 0.5, 0);
    build.add(new THREE.CylinderGeometry(0.055, 0.055, 2.3, 10), IRON, engine.x0 - 0.2, deck + 1.15, -0.6);
    // the mast, with stays and a lantern
    const foot = 3.35;
    addSpar(build, [foot, 0.5, 0], [foot - 0.1, 5.9, 0], 0.075, SPAR, 0.045);
    for (const [a, up, side] of [
      [4.65, 2.6, 0],
      [2.2, 1.85, 1.33],
      [2.2, 1.85, -1.33],
      [-1.1, deck + 2.1, 0],
    ])
      addSpar(build, [a, up, side], [foot - 0.09, 5.5, 0], 0.008, WIRE);
    build.box(0.14, 0.2, 0.14, tone('#e9dfae'), foot + 0.1, 4.6, 0);
    // bollards, a coil of rope and an anchor
    for (const [a, side] of [
      [3.9, 0],
      [-3.6, 0.36],
      [-3.6, -0.36],
    ])
      build.box(0.12, 0.42, 0.12, BRIGHTWORK, a, deck, side);
    for (const up of [0.03, 0.08, 0.13])
      build.add(
        new THREE.TorusGeometry(0.2, 0.028, 6, 18).rotateX(Math.PI / 2),
        tone('#a08c5f'),
        3.6,
        deck + up,
        0.42,
      );
    build.box(0.7, 0.05, 0.05, IRON, 3.55, deck + 0.05, -0.45, 0, 0.3);
    build.box(0.05, 0.05, 0.42, IRON, 3.85, deck + 0.08, -0.55, 0, 0.3);
    // tyres of rope along the sides
    for (const e of [-1, 1])
      for (const a of [-1.8, 1.2]) {
        const wide = widthInside(shape, (2 * a) / shape.long, 1.5);
        const fender = new THREE.CylinderGeometry(0.1, 0.1, 0.55, 10);
        build.add(fender, tone('#8d7a52'), a, 1.3, e * (wide + 0.17));
      }
  });
}

/**
 * Can one stand here on the cutter?
 *
 * @param {number} along - metres from the middle towards the stem
 * @param {number} across - metres to the right
 */
export function isFreeOnCutter(along, across) {
  const { shape, deck, house, benches, engine } = CUTTER;
  const [u, aside] = [(2 * along) / shape.long, Math.abs(across)];
  if (Math.abs(u) > 0.86 || aside > widthInside(shape, u, deck) - 0.2) return false;
  if (along > benches.x0 - 0.1 && along < benches.x1 + 0.1 && aside > benches.z0 - 0.12) return false;
  if (along > engine.x0 - 0.15 && along < engine.x1 + 0.15 && aside < engine.half + 0.15) return false;
  if (Math.hypot(along - 3.35, across) < 0.22) return false;
  if (along < house.x0 - 0.12 || along > house.x1 + 0.12 || aside > house.half + 0.1) return true;
  // inside the wheelhouse, and in its door
  if (along < house.x0 + 0.14) return aside < house.door - 0.12;
  return along < house.x1 - 0.42 && across < house.half - 0.42 && across > 0.16 - house.half;
}

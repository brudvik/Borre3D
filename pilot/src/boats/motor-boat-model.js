/**
 * @file The motor boat at Steinbrygga that the visitor can drive: an open boat of the kind called «snekke», built of
 * planks and pointed at both ends, with an engine amidships and a tiller.
 *
 * She is assumed. Boats of this kind and size lay in the harbour in 1964, as the aerial photo shows.
 */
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
  BOAT_WHITE,
  BRIGHTWORK,
  FLOORBOARD,
  IRON,
  PINE,
  RAIL,
  SPAR,
  addSpar,
  layDeck,
} from '../landmarks/boat-parts.js';
import { tone } from '../landmarks/fleet.js';
import { buildCraft } from './small-craft.js';

/** The hull, how deep she lies, the floor above the keel, and where the one who steers sits. */
export const SNEKKE = {
  ...{ shape: { long: 5.7, beam: 2.05, depth: 0.94, transom: 0 }, deep: 0.3, floor: 0.5 },
  seat: { along: -1.62, across: 0.42, eyes: 1.18 },
  engine: { x0: -0.72, x1: 0.42, half: 0.3, high: 0.42 },
};

/** Paint of the boat. */
const SNEKKE_PAINT = {
  bottom: tone('#7a3a2c'),
  hood: tone('#5f7466'),
  brass: tone('#a98a45'),
  fender: tone('#d8d2c0'),
  bucket: tone('#8b9094'),
};

/**
 * The floor of loose boards.
 *
 * @param {Function} add - takes a geometry and a colour
 */
function layFloorboards(add) {
  const { shape, floor } = SNEKKE;
  const boards = 7;
  for (let i = 0; i < boards; i++) {
    const rows = steps(-0.72, 0.6, 10).map((u) => {
      const wide = widthInside(shape, u, floor) * 0.98;
      return [i, i + 1].map((k) => [(u * shape.long) / 2, floor, wide * ((2 * k) / boards - 1)]);
    });
    add(skin(rows), i % 2 ? PINE : FLOORBOARD);
  }
}

/**
 * A thwart from side to side.
 *
 * @param {Object} build - builder
 * @param {number} X - its middle
 * @param {number} height - above the keel
 */
function layThwart(build, X, height) {
  const { shape } = SNEKKE;
  const half = widthInside(shape, (2 * X) / shape.long, height) + 0.01;
  build.box(0.27, 0.035, 2 * half, PINE, X, height, 0);
}

/**
 * The benches around the stern, on brackets.
 *
 * @param {Function} add - takes a geometry and a colour
 */
function layBenches(add) {
  const { shape, floor } = SNEKKE;
  const height = floor + 0.33;
  for (const e of [-1, 1]) {
    const rows = steps(-0.86, -0.3, 8).map((u) => {
      const outer = widthInside(shape, u, height) + 0.01;
      const inner = Math.max(0.02, Math.min(outer - 0.05, outer - 0.34));
      return [outer, inner].map((Z) => [(u * shape.long) / 2, height, e * Z]);
    });
    add(skin(rows), BRIGHTWORK);
    const front = rows.map(([, [X, , Z]]) => [
      [X, height, Z],
      [X, height - 0.05, Z],
    ]);
    add(skin(front), BRIGHTWORK);
  }
}

/**
 * The box over the engine, with the flywheel, the lever and the exhaust.
 *
 * @param {Object} build - builder
 */
function fitEngine(build) {
  const { floor, engine } = SNEKKE;
  const { x0, x1, half, high } = engine;
  const { hood, brass } = SNEKKE_PAINT;
  const middle = (x0 + x1) / 2;
  build.box(x1 - x0, high, 2 * half, hood, middle, floor, 0);
  build.box(x1 - x0 + 0.06, 0.035, 2 * half + 0.06, BRIGHTWORK, middle, floor + high, 0);
  for (const X of [x0 + 0.3, x1 - 0.3])
    build.box(0.03, 0.03, 2 * half + 0.08, BRIGHTWORK, X, floor + high + 0.034, 0);
  const wheel = new THREE.CylinderGeometry(0.19, 0.19, 0.05, 20).rotateZ(Math.PI / 2);
  build.add(wheel, IRON, x1 + 0.07, floor + 0.21, 0);
  build.add(
    new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8).rotateZ(Math.PI / 2),
    brass,
    x1 + 0.12,
    floor + 0.21,
    0,
  );
  // the lever for forward and astern, and the throttle
  addSpar(build, [x0 - 0.05, floor + 0.05, 0.18], [x0 - 0.2, floor + 0.62, 0.18], 0.014, IRON);
  build.add(new THREE.SphereGeometry(0.03, 8, 6), brass, x0 - 0.2, floor + 0.63, 0.18);
  addSpar(build, [x0 - 0.03, floor + 0.36, -0.1], [x0 - 0.16, floor + 0.4, -0.1], 0.01, brass);
}

/**
 * The rudder and the tiller, the oars, a bucket, fenders, a coil of rope and the flagstaff.
 *
 * @param {Object} build - builder
 */
function fitGear(build) {
  const { shape, floor } = SNEKKE;
  const { bucket, fender } = SNEKKE_PAINT;
  const [X, top] = hullPoint(shape, -1, 1);
  build.box(0.26, top + 0.12, 0.035, BRIGHTWORK, X - 0.17, 0.02, 0, 0, 0, 0.08);
  addSpar(build, [X - 0.16, top + 0.12, 0], [X + 1.05, top + 0.2, 0], 0.024, RAIL, 0.017);
  for (const e of [-1, 1]) {
    addSpar(build, [-1.05, floor + 0.36, e * 0.52], [1.75, floor + 0.44, e * 0.4], 0.022, SPAR);
    build.box(0.6, 0.12, 0.018, SPAR, 1.62, floor + 0.38, e * 0.4);
  }
  build.add(new THREE.CylinderGeometry(0.14, 0.1, 0.24, 14, 1, true), bucket, 0.95, floor + 0.13, -0.42);
  const coil = () => new THREE.TorusGeometry(0.15, 0.022, 6, 18).rotateX(Math.PI / 2);
  for (const lift of [0, 0.035]) build.add(coil(), fender, 1.45, floor + 0.03 + lift, 0.1);
  for (const [u, e] of [
    [0.32, 1],
    [-0.38, 1],
    [0.32, -1],
    [-0.38, -1],
  ]) {
    const [along, up, side] = hullPoint(shape, u, 1);
    build.add(
      new THREE.CylinderGeometry(0.065, 0.065, 0.34, 10),
      fender,
      along,
      up - 0.26,
      e * (side + 0.08),
    );
    addSpar(
      build,
      [along, up - 0.1, e * (side + 0.08)],
      [along, up + 0.02, e * (side - 0.02)],
      0.008,
      fender,
    );
  }
  addSpar(build, [X + 0.1, top - 0.05, 0.1], [X - 0.12, top + 0.85, 0.1], 0.013, SPAR);
}

/**
 * Builds the boat.
 */
export function buildSnekke() {
  const { shape, deep, floor } = SNEKKE;
  return buildCraft(shape, deep, (build, add) => {
    plankHull(shape, true, (v) => (v < 0.36 ? SNEKKE_PAINT.bottom : v > 0.86 ? BRIGHTWORK : BOAT_WHITE), add);
    trimHull(shape, RAIL, BOAT_WHITE, add);
    lineHull(shape, PINE, add);
    layFloorboards(add);
    layDeck(shape, 0.5, 0.97, 0.03, BRIGHTWORK, add);
    // the bulkhead below the edge of the deck
    const u = 0.5;
    const rows = [0, 1].map((side) =>
      steps(floor, 1.02, 5).map((Y) => {
        const wide = Math.max(0.05, widthInside(shape, u, Math.min(Y, 0.98)));
        return [(u * shape.long) / 2, Y, (side ? 1 : -1) * wide];
      }),
    );
    add(skin(rows), PINE);
    layThwart(build, 0.98, floor + 0.32);
    layBenches(add);
    fitEngine(build);
    fitGear(build);
    build.box(0.1, 0.16, 0.1, RAIL, 2.05, 1.05, 0);
  });
}

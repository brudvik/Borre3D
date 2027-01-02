/**
 * @file The woodwork on the big dormer of Storgata 44 (HORTEN-180): bargeboards with a scalloped edge, brackets below
 * them, and the wide window with its carved frame. Drawn after a photo from the 1950s, when the factory shop was here.
 * The colour photo of Preus Foto shows the same window above the case.
 */
import { paint } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';

/** Middle, width, eaves and ridge of the dormer, and how far its roof reaches out. */
const CARVED = { middle: 1.15, half: 2.05, eave: 6.75, ridge: 8.75, out: 0.47 };

/** The window in it: middle, half the width, sill and height. */
const WIDE_SASH = { middle: 0.95, half: 0.8, sill: 4.95, high: 1.75 };

/** White woodwork. */
const CARVED_WHITE = paint('#ece8dc');

/** The sashes, which were dark. */
const SASH_BROWN = paint('#6b5a4a');

/**
 * The edge of the roof.
 *
 * @param {function(number, number, number, number, number, number, number): void} put - a box of a width, a height and
 *   a depth, at metres to the right, height of its underside, metres in front of the wall, and turned in its own plane
 * @param {function(number, number, number, number): void} disc - a small disc: to the right, up, in front, and radius
 */
function carveBargeboards(put, disc) {
  const { middle, half, eave, ridge, out } = CARVED;
  const slope = (ridge - eave) / half;
  const [run, drop] = [half + 0.5, (half + 0.5) * slope];
  const long = Math.hypot(run, drop);
  for (const side of [-1, 1]) {
    const turn = -side * Math.atan2(drop, run);
    put(long, 0.2, 0.05, middle + (side * run) / 2, ridge - drop / 2 - 0.1, out, turn);
    const count = Math.round(long / 0.16);
    for (let i = 1; i < count; i++) {
      const share = i / count;
      disc(middle + side * run * share, ridge - drop * share - 0.14, out + 0.005, 0.075);
    }
    // the ends of the purlins that carry the verge
    for (const [share, high] of [
      [0.74, 0.3],
      [0.98, 0.34],
    ])
      put(0.13, 0.16, out, middle + side * half * share, ridge - half * share * slope - high, out / 2, 0);
  }
  put(0.14, 0.42, 0.1, middle, ridge - 0.42, out + 0.03, 0);
}

/**
 * The window: six panes, a cornice on brackets above it, and a carved apron below the sill.
 *
 * @param {Function} put - as above
 * @param {Function} disc - as above
 */
function carveWindow(put, disc) {
  const { middle, half, sill, high } = WIDE_SASH;
  put(half * 2, high, 0.04, middle, sill, 0.07, 0, windowMaterial());
  for (const side of [-1, 1]) {
    put(0.14, high + 0.2, 0.09, middle + side * (half + 0.06), sill - 0.1, 0.09, 0);
    put(0.07, high, 0.05, middle + side * (half - 0.035), sill, 0.1, 0, SASH_BROWN);
    put(0.07, high, 0.05, middle + side * 0.27, sill, 0.1, 0, SASH_BROWN);
    put(0.08, 0.34, 0.12, middle + side * (half + 0.17), sill + high - 0.12, 0.1, 0);
    put(0.07, 0.42, 0.1, middle + side * (half + 0.16), sill - 0.46, 0.09, 0);
  }
  for (const up of [0, high * 0.58, high - 0.07])
    put(half * 2, 0.07, 0.05, middle, sill + up, 0.105, 0, SASH_BROWN);
  put(half * 2 + 0.3, 0.16, 0.1, middle, sill + high, 0.09, 0);
  put(half * 2 + 0.56, 0.07, 0.24, middle, sill + high + 0.2, 0.14, 0);
  put(half * 2 + 0.44, 0.07, 0.17, middle, sill - 0.12, 0.12, 0);
  put(half * 2 + 0.2, 0.11, 0.05, middle, sill - 0.23, 0.07, 0);
  for (let i = 0; i < 9; i++) disc(middle + (i - 4) * 0.19, sill - 0.24, 0.075, 0.09);
}

/**
 * Carves the woodwork on the dormer.
 *
 * @param {Object} house - from startHouse
 */
export function carveDormer({ build, halfWidth }) {
  // the street is on the side l-1, so what is to the right lies towards g-1
  const put = (wide, high, deep, at, Y, ahead, turn, material = CARVED_WHITE) =>
    build.box(wide, high, deep, material, -at, Y, -(halfWidth + 0.05 + ahead), 0, 0, -turn);
  const disc = (at, Y, ahead, radius) =>
    build.add(
      new THREE.CylinderGeometry(radius, radius, 0.045, 10).rotateX(Math.PI / 2),
      CARVED_WHITE,
      -at,
      Y,
      -(halfWidth + 0.05 + ahead),
    );
  carveBargeboards(put, disc);
  carveWindow(put, disc);
}

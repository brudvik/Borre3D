/**
 * @file The ornaments of plaster on the front of Storgata 15, the bookshop of Johan Sollie: a frame with pilasters
 * round each window, a frieze with leaves above it and a panel with a garland below it. Drawn after a photo from the
 * 1940s. The colour photos of 1960, taken from the air, show that the frames were still there.
 */
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { startHouse } from './drawn-house.js';

/** Number of the house. */
const BOOKSHOP = 'HORTEN-037';

/** Middle of each window, in metres from the left end of the front, and the width and the heights of the openings. */
const SASHES = { at: [1.5, 3.8, 6.2, 8.5], width: 1.05, low: 4.45, high: 6.25 };

/** Plaster in the colour of the frames, and the deeper shade of the ground behind the leaves. */
const STUCCO = paint('#efe7d2', { kind: 5 });

/** Ground of the panels. */
const PANEL_GROUND = paint('#cdbf9f', { kind: 5 });

/**
 * A garland that hangs between two knots: leaves that are largest in the middle.
 *
 * @param {Object} build - builder of the house
 * @param {number} X - its middle
 * @param {number} Y - height of the knots
 * @param {number} Z - surface it lies on
 * @param {number} long - metres between the knots
 */
function hangStuccoGarland(build, X, Y, Z, long) {
  const leaf = new THREE.SphereGeometry(1, 7, 5);
  const count = 11;
  for (let i = 0; i < count; i++) {
    const share = (i / (count - 1)) * 2 - 1;
    const size = 0.034 + 0.026 * (1 - share * share);
    const shape = leaf.clone().scale(size * 1.25, size, 0.04);
    build.add(shape, STUCCO, X + (share * long) / 2, Y - 0.15 * (1 - share * share), Z);
  }
  for (const side of [-1, 1]) {
    build.add(leaf.clone().scale(0.06, 0.06, 0.045), STUCCO, X + (side * long) / 2, Y + 0.02, Z);
    build.box(0.045, 0.16, 0.03, STUCCO, X + (side * long) / 2, Y - 0.18, Z);
  }
}

/**
 * The frame of one window.
 *
 * @param {Object} build - builder of the house
 * @param {number} X - middle of the window
 * @param {number} face - how far out the wall is
 */
function frameBookshopWindow(build, X, face) {
  const { width, low, high } = SASHES;
  const wide = width + 0.62;
  for (const side of [-1, 1]) {
    const at = X + side * (width / 2 + 0.2);
    build.box(0.2, high - low + 0.12, 0.09, STUCCO, at, low - 0.04, face + 0.045);
    build.box(0.1, high - low - 0.24, 0.03, PANEL_GROUND, at, low + 0.14, face + 0.095);
    build.box(0.25, 0.1, 0.14, STUCCO, at, high + 0.06, face + 0.07);
    build.box(0.25, 0.14, 0.13, STUCCO, at, low - 0.16, face + 0.065);
    // the bracket that carries the cornice
    build.box(0.17, 0.3, 0.16, STUCCO, at, high + 0.2, face + 0.08);
    build.box(0.13, 0.1, 0.22, STUCCO, at, high + 0.4, face + 0.11);
  }
  // the frieze with leaves, and the cornice on top
  build.box(wide - 0.34, 0.34, 0.05, PANEL_GROUND, X, high + 0.16, face + 0.025);
  build.box(wide, 0.05, 0.09, STUCCO, X, high + 0.12, face + 0.045);
  for (let i = 0; i < 7; i++) {
    const at = X + (i - 3) * 0.15;
    const flower = new THREE.SphereGeometry(1, 7, 5).scale(0.05, i % 2 ? 0.05 : 0.1, 0.04);
    build.add(flower, STUCCO, at, high + 0.33, face + 0.05);
  }
  build.box(wide + 0.14, 0.07, 0.24, STUCCO, X, high + 0.5, face + 0.12);
  build.box(wide + 0.26, 0.05, 0.3, STUCCO, X, high + 0.57, face + 0.15);
  // the sill, and the panel with the garland below it
  build.box(wide + 0.08, 0.08, 0.2, STUCCO, X, low - 0.1, face + 0.1);
  build.box(wide - 0.06, 0.48, 0.05, PANEL_GROUND, X, low - 0.6, face + 0.025);
  for (const Y of [low - 0.64, low - 0.17]) build.box(wide - 0.06, 0.05, 0.08, STUCCO, X, Y, face + 0.04);
  for (const side of [-1, 1])
    build.box(0.06, 0.48, 0.08, STUCCO, X + side * (wide / 2 - 0.06), low - 0.6, face + 0.04);
  for (const side of [-1, 1]) hangStuccoGarland(build, X + side * 0.33, low - 0.27, face + 0.06, 0.52);
}

/** Dresses the windows on the first floor. */
export function dressBookshop() {
  if (!isStanding(BOOKSHOP)) return;
  const { build, length, halfWidth } = startHouse(BOOKSHOP);
  for (const at of SASHES.at) frameBookshopWindow(build, at - length / 2, halfWidth);
}

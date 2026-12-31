/**
 * @file The sides of Kronstad, Raveien 10, that do not face the road: the balconies towards the sea, the back door with
 * its landing, and the windows there.
 *
 * All places are measured in the aerial photo of 1960, which shows this side from the south-east. That the large
 * balcony was pale, and not red as in 1958, is from the photo of about 1964.
 */
import { paint } from '../core/materials.js';
import { STEP_STONE } from '../houses/street-shops.js';
import { KRONSTAD_CONCRETE, KRONSTAD_HALF, KRONSTAD_PLASTER } from './kronstad-parts.js';

/** Pale boards of the balcony. */
const PALE_BOARDS = paint('#cfd0c9', { kind: 1, side: 2 });

/** Rails of iron. */
const REAR_IRON = paint('#5d5f5e', { roughness: 0.5, metalness: 0.4 });

/** Windows of the flat towards the sea: middle, lower and upper edge, width, panes. */
const FLAT_WINDOWS = [
  [-6.1, 3.95, 5.22, 1.05, 2],
  [-4.32, 3.95, 5.18, 0.42, 1],
  [-2.1, 3.95, 5.32, 1.2, 2],
  [0.95, 4.1, 5.36, 0.4, 1],
  [3.12, 4.12, 5.45, 1.2, 2],
  [5.75, 4.2, 5.55, 1.15, 2],
];

/**
 * The balcony in the corner to the south, with a rail of upright boards.
 *
 * @param {Object} build - builder of the house
 * @param {number} wall - the outer face of the wall
 * @param {THREE.Material} white - paint
 */
function hangLargeBalcony(build, wall, white) {
  const [from, to, out, floor, top] = [-6.9, -3.4, 1.1, 2.98, 4.05];
  const [middle, wide, tall] = [(from + to) / 2, to - from, top - floor];
  build.box(wide, 0.14, out, white, middle, floor - 0.02, wall + out / 2);
  build.box(wide, tall, 0.05, PALE_BOARDS, middle, floor, wall + out);
  for (const X of [from, to]) build.box(0.05, tall, out, PALE_BOARDS, X, floor, wall + out / 2);
  build.box(wide + 0.1, 0.05, 0.1, white, middle, top, wall + out);
  // beams that carry it, and braces down to the wall
  for (const X of [from + 0.2, middle, to - 0.2]) {
    build.box(0.1, 0.16, out, white, X, floor - 0.18, wall + out / 2);
    build.box(0.08, 0.08, 1.05, white, X, floor - 0.68, wall + 0.38, -0.85);
  }
}

/**
 * The small balcony over the back door, with a rail of iron.
 *
 * @param {Object} build - builder of the house
 * @param {number} wall - the outer face of the wall
 * @param {THREE.Material} white - paint
 */
function hangSmallBalcony(build, wall, white) {
  const [from, to, out, floor] = [-0.5, 1.4, 0.75, 3.05];
  build.box(to - from, 0.12, out, white, (from + to) / 2, floor - 0.02, wall + out / 2);
  for (const y of [0.45, 0.9]) {
    build.box(to - from, 0.035, 0.035, REAR_IRON, (from + to) / 2, floor + y, wall + out - 0.03);
    for (const X of [from, to]) build.box(0.035, 0.035, out, REAR_IRON, X, floor + y, wall + out / 2);
  }
  for (let X = from; X < to + 0.01; X += (to - from) / 8)
    build.box(0.022, 0.9, 0.022, REAR_IRON, X, floor, wall + out - 0.03);
}

/**
 * A door with frame and glass.
 *
 * @param {Object} build - builder of the house
 * @param {number[]} place - middle, sill, height and width
 * @param {number} wall - the outer face of the wall
 * @param {{frame: THREE.Material, leaf: THREE.Material, glassFrom: number}} look - paint, and where the glass begins
 */
function setRearDoor(build, [X, low, tall, wide], wall, { frame, leaf, glassFrom }) {
  build.box(wide + 0.2, tall + 0.1, 0.07, frame, X, low, wall + 0.02);
  build.box(wide, tall, 0.07, leaf, X, low, wall + 0.035);
  const pane = { trim: leaf, columns: 1, sill: false };
  build.window('l', X, low + glassFrom, low + tall - 0.16, wide - 0.32, wall + 0.05, pane);
}

/**
 * The back door, the landing it opens to, and the stairs down to the yard.
 *
 * @param {Object} build - builder of the house
 * @param {number} wall - the outer face of the wall
 */
function buildBackDoor(build, wall) {
  const varnish = paint('#5a3a26', { kind: 1 });
  setRearDoor(build, [0.32, 0.03, 2.12, 0.86], wall, {
    frame: paint('#f1efe6'),
    leaf: varnish,
    glassFrom: 1.05,
  });
  const [out, top] = [1.15, -0.04];
  build.box(1.9, 0.14, out, KRONSTAD_CONCRETE, 0.4, top - 0.14, wall + out / 2);
  for (const X of [-0.45, 1.25]) build.box(0.16, 1.6, out - 0.1, KRONSTAD_CONCRETE, X, -1.75, wall + out / 2);
  for (let i = 0; i < 6; i++)
    build.box(0.28, 0.2, 0.95, STEP_STONE, 1.48 + i * 0.27, top - 0.36 - i * 0.18, wall + 0.55);
  // a rail along the landing and down the stairs
  const edge = wall + out - 0.05;
  for (const X of [-0.5, 0.4, 1.3]) build.box(0.035, 0.95, 0.035, REAR_IRON, X, top, edge);
  build.box(1.84, 0.035, 0.035, REAR_IRON, 0.4, top + 0.92, edge);
  build.box(1.85, 0.035, 0.035, REAR_IRON, 2.1, top + 0.38, edge, 0, 0, -0.588);
  build.box(0.035, 0.95, 0.035, REAR_IRON, 2.86, top - 1.06, edge);
  build.obstruct(0.4, wall + out / 2, 1.05, out / 2 + 0.2);
  build.obstruct(2.2, wall + 0.55, 1, 0.7);
}

/**
 * Builds everything on the side towards the sea, and the window in the gable to the south.
 *
 * @param {Object} build - builder of the house
 * @param {THREE.Material} white - paint of the woodwork
 */
export function buildKronstadRear(build, white) {
  const { long, wide } = KRONSTAD_HALF;
  const upper = wide + 0.02;
  for (const [X, y0, y1, w, columns] of FLAT_WINDOWS)
    build.window('l', X, y0, y1, w, upper, { trim: white, columns });
  const glazed = { frame: white, leaf: white, glassFrom: 0.62 };
  setRearDoor(build, [-5, 3.1, 2.05, 0.68], upper, glazed);
  setRearDoor(build, [0.27, 3.08, 2.28, 0.8], upper, glazed);
  hangLargeBalcony(build, upper, white);
  hangSmallBalcony(build, upper, white);
  // the ground floor: dark red frames in white plaster
  const dark = { trim: paint('#5b2a27'), columns: 2 };
  build.window('l', -2.32, 1.18, 2.36, 1, wide, dark);
  build.window('l', 2.97, 1.22, 2.44, 1.08, wide, dark);
  build.window('g', 2.9, 1.1, 2.3, 0.85, -long, dark);
  build.box(2 * long + 0.02, 0.1, 0.05, KRONSTAD_PLASTER, 0, 2.93, wide);
  for (const X of [-2.28, 2.95])
    build.window('l', X, -0.68, -0.32, 0.9, wide + 0.03, { trim: white, columns: 2, sill: false });
  buildBackDoor(build, wide);
}

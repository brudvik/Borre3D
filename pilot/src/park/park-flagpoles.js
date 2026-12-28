/**
 * @file The flagpoles in Borreparken: one before each pillar of the gate, and the tall one by the house.
 *
 * That they stood there is remembered. The places are measured in photos from the 2010s and 2021. The height of the
 * tall one is measured too, and the height of the two by the gate is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { addFlag } from '../landmarks/flags.js';

/** The flagpoles: metres east and north of the origin, height, and the direction of the foot. */
const PARK_FLAGPOLES = [
  [637.65, 179.65, 8, 1.17],
  [635.35, 174.35, 8, 1.17],
  [586.5, 10.7, 14.5, 1.23],
];

/**
 * Sets up the flagpoles, white, with a flag, a knob on top and a foot that spreads towards the ground.
 */
export function buildParkFlagpoles() {
  const white = paint('#eeece5'),
    knob = paint('#c9a94c');
  for (const [x, y, height, angle] of PARK_FLAGPOLES) {
    const build = createBuilder(x, y, groundHeight(x, y), angle),
      thick = 0.045 + height * 0.004;
    build.add(new THREE.CylinderGeometry(thick * 0.55, thick, height, 10), white, 0, height / 2 + 0.1, 0);
    build.add(new THREE.SphereGeometry(0.09, 10, 8), knob, 0, height + 0.16, 0);
    for (const side of [-1, 1])
      build.box(0.05, 0.75, 0.17, white, side * (thick + 0.045), -0.08, 0, 0, 0, side * 0.09);
    build.finish();
    addFlag(x, y, groundHeight(x, y) + height, height);
    build.obstruct(0, 0, 0.2, 0.2);
  }
}

/**
 * @file The road signals at the level crossing by Borre station.
 *
 * NSB announced them in Gjengangeren on 1 September 1960: from 2 September a white light flashed slowly when the road
 * was clear, and a red one flashed fast when it was closed. Bells rang, and the barriers came down some seconds later.
 * The shapes are measured in the printed photo of the 1960s: a round post with black and white bands, a
 * dark shield with one lamp above the other under hoods, and to the right of the road a warning cross and a bell with a
 * white cover. Red above white is assumed, and so is the red of the cross, for the photo is in black and white.
 */
import { createBuilder } from '../core/builder.js';
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { lampIsLit } from './crossing-lamps.js';

/** How strongly a lit lamp shines. */
const LAMP_STRENGTH = 2.2;

/** The bands of a post from the ground up: where each ends in metres, and whether it is black. */
const BANDS = [
  [0.27, true],
  [0.75, false],
  [1.24, true],
  [1.62, false],
];

/** Heights in metres: the bottom and the top of the shield, and the middle of the cross. */
const [SHIELD_FROM, SHIELD_TO, CROSS_AT] = [1.62, 2.26, 2.72];

/**
 * Adds the warning cross: white in the middle and behind, and red arms.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} white - paint
 */
function addWarningCross(build, white) {
  const red = paint('#a5372c');
  for (const turn of [-0.56, 0.56]) {
    const Z = 0.075 + turn * 0.02;
    build.add(new THREE.BoxGeometry(1.3, 0.135, 0.02), white, 0, CROSS_AT, Z, 0, 0, turn);
    for (const side of [-1, 1]) {
      const out = side * 0.43;
      const arm = new THREE.BoxGeometry(0.438, 0.137, 0.012);
      build.add(arm, red, out * Math.cos(turn), CROSS_AT + out * Math.sin(turn), Z + 0.006, 0, 0, turn);
    }
  }
}

/**
 * Builds the signals.
 *
 * @param {Object[]} places - for each signal: metres east `x` and north `y`, the `angle` it faces in radians, and
 *   whether it `hasCross` and a bell
 * @returns {function(boolean, number): void} lights the lamps: is the road closed, and the time in seconds
 */
export function buildCrossingSignals(places) {
  const lamps = {
    white: standardMaterial({ color: linearColour('#d9d8d0'), emissive: linearColour('#fff6df') }),
    red: standardMaterial({ color: linearColour('#6d1712'), emissive: linearColour('#ff2a17') }),
  };
  const white = paint('#e2dfd4');
  const dark = paint('#1d1f20', { side: 2 });
  const steel = paint('#6f706d', { metalness: 0.6, roughness: 0.35 });
  const tube = (radius, high) => new THREE.CylinderGeometry(radius, radius, high, 18);
  for (const { x, y, angle, hasCross } of places) {
    const build = createBuilder(x, y, groundHeight(x, y), angle);
    let from = -0.3;
    for (const [to, isBlack] of BANDS) {
      build.add(tube(0.058, to - from), isBlack ? dark : white, 0, (from + to) / 2, 0);
      from = to;
    }
    const top = hasCross ? 3 : 2.35;
    build.add(tube(0.058, top - from), white, 0, (from + top) / 2, 0);
    build.box(0.32, SHIELD_TO - SHIELD_FROM, 0.04, white, 0, SHIELD_FROM, 0.08);
    build.box(0.3, SHIELD_TO - SHIELD_FROM - 0.02, 0.05, dark, 0, SHIELD_FROM + 0.01, 0.083);
    build.box(0.22, 0.5, 0.1, dark, 0, SHIELD_FROM + 0.07, 0.02);
    for (const [colour, height] of [
      ['red', 2.09],
      ['white', 1.79],
    ]) {
      build.add(tube(0.085, 0.03), lamps[colour], 0, height, 0.115, Math.PI / 2);
      // the hood is half a pipe over the lamp
      const hood = new THREE.CylinderGeometry(0.1, 0.1, 0.15, 18, 1, true, Math.PI / 2, Math.PI);
      build.add(hood, dark, 0, height, 0.18, Math.PI / 2);
    }
    if (hasCross) {
      addWarningCross(build, white);
      const gong = new THREE.SphereGeometry(0.12, 20, 10, 0, 2 * Math.PI, 0, Math.PI / 2);
      build.add(gong, steel, 0, 3.06, 0, Math.PI);
      build.add(tube(0.125, 0.3), white, 0, 3.21, 0);
      build.add(tube(0.135, 0.025), white, 0, 3.37, 0);
    } else build.add(tube(0.075, 0.33), white, 0, 2.5, 0);
    build.finish();
    obstacles.push([x, y, 0, 0.2, 0.2]);
  }
  return (isClosed, time) => {
    for (const colour of ['white', 'red'])
      lamps[colour].emissiveIntensity = lampIsLit(colour, isClosed, time) ? LAMP_STRENGTH : 0;
  };
}

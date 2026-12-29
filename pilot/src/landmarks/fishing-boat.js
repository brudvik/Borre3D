/**
 * @file What stands on the deck of a fishing boat, after the aerial photo of the harbour from 1958.
 */
import { hullPoint, lineHull, skin, steps, widthInside } from './boat-hull.js';
import {
  addSpar,
  BOAT_GLASS,
  BOAT_WHITE,
  BRIGHTWORK,
  CANVAS_COVER,
  IRON,
  PINE,
  SPAR,
  WIRE,
} from './boat-parts.js';
import { tone } from './fleet.js';

/**
 * A fishing boat: bulwarks, a wheelhouse aft, hatch, winch and two masts.
 *
 * @param {Object} build - builder
 * @param {Object} shape - as for hullPoint
 * @param {Array} boat - as for buildBoat
 * @param {string[]} colours - from LOOKS
 * @param {Function} add - takes a geometry and a colour
 */
export function fitCutter(build, shape, boat, colours, add) {
  const { long } = shape;
  const deck = 1.22;
  const rows = steps(-0.95, 0.95, 12).map((u) => {
    const wide = widthInside(shape, u, deck);
    return [-wide, wide].map((Z) => [(u * long) / 2, deck, Z]);
  });
  add(skin(rows), PINE);
  lineHull(shape, BOAT_WHITE, add);
  const [X, a, b] = [-long * 0.24, 0.95, 0.8];
  build.box(a * 2, 2.05, b * 2, BOAT_WHITE, X, deck, 0);
  build.box(a * 2 + 0.3, 0.09, b * 2 + 0.3, tone('#7b8a86'), X, deck + 2.05, 0);
  for (const Z of [-0.52, 0, 0.52]) build.box(0.03, 0.55, 0.42, BOAT_GLASS, X + a + 0.01, deck + 1.25, Z);
  for (const e of [-1, 1])
    for (const x of [-0.45, 0.45]) build.box(0.5, 0.5, 0.03, BOAT_GLASS, X + x, deck + 1.28, e * (b + 0.01));
  build.box(1.5, 0.4, 1.2, BRIGHTWORK, long * 0.08, deck, 0);
  build.box(1.56, 0.05, 1.26, CANVAS_COVER, long * 0.08, deck + 0.4, 0);
  build.add(new THREE.CylinderGeometry(0.16, 0.16, 1, 10), IRON, X + a + 0.6, deck + 0.42, 0, Math.PI / 2);
  build.box(0.5, 0.35, 0.8, IRON, X + a + 0.6, deck, 0);
  const foot = long * 0.24;
  addSpar(build, [foot, 0.6, 0], [foot - 0.15, 7.6, 0], 0.1, SPAR, 0.06);
  addSpar(build, [foot, deck + 1.5, 0], [X + a - 0.2, deck + 2.75, 0], 0.055, SPAR);
  addSpar(build, [X - a - 0.35, 0.8, 0], [X - a - 0.45, 5.4, 0], 0.07, SPAR, 0.045);
  addSpar(build, [X - a + 0.5, deck + 2, 0.4], [X - a + 0.5, deck + 3.1, 0.4], 0.06, IRON);
  for (const [u, side] of [
    [0.97, 0],
    [0.3, 1],
    [0.3, -1],
  ]) {
    const [x, up, half] = hullPoint(shape, u, 1);
    addSpar(build, [x, up, side * half], [foot - 0.14, 7.2, 0], 0.01, WIRE);
  }
  addSpar(build, [foot - 0.15, 7.4, 0], [X - a - 0.45, 5.2, 0], 0.008, WIRE);
  for (const [x, z] of [
    [0.4, 1],
    [1, 0.95],
    [-0.2, 1.05],
  ])
    build.box(0.55, 0.22, 0.35, PINE, x, deck, z);
}

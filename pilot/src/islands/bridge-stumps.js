/**
 * @file The stumps of the bridge that the Germans built to Løvøya in the war. It fell in 1946, when shipworm had
 * eaten the piles.
 *
 * Four pale marks in the water on the aerial photo of 18 May 1964 stand in line from the shore. They are taken to be
 * what was left. How thick the piles were and how high they stood is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { groundHeight } from '../core/terrain.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { DRIFTWOOD, TARRED } from '../landmarks/harbour-quay.js';

/** The marks in the photo: metres east and north, and how high the tallest pile stands above the water. */
const STUMP_GROUPS = [
  [-645.6, 7114.4, 0.7],
  [-638.8, 7118, 0.35],
  [-634.6, 7121, 0.55],
  [-633.6, 7128.8, 0.6],
];

/** Where the piles of a group stand, how much of the height each has left, and how it leans. */
const STUMPS = [
  [-1.5, 0.3, 1, 0.1],
  [-0.5, -0.1, 0.45, -0.05],
  [0.6, 0.15, 0.75, 0.16],
  [1.6, -0.25, 0.25, -0.12],
];

/** Drives the stumps into the bottom of the sound. */
export function buildBridgeStumps() {
  STUMP_GROUPS.forEach(([x, y, high], n) => {
    const build = createBuilder(x, y, 0, 0.6 + n * 0.14);
    const bottom = Math.min(groundHeight(x, y), SEA_LEVEL - 0.6) - 0.5;
    STUMPS.forEach(([X, Z, part, lean], i) => {
      const top = SEA_LEVEL + high * part;
      const pile = new THREE.CylinderGeometry(0.1, 0.16, top - bottom, 9);
      build.add(pile, TARRED, X, (top + bottom) / 2, Z, lean * (i % 2 ? 1 : -1), 0, lean);
      if (part > 0.6)
        build.add(new THREE.CylinderGeometry(0.03, 0.1, 0.12, 9), DRIFTWOOD, X, top + 0.03, Z, 0.1, 0, lean);
    });
    // a beam still hangs on the two tallest in the group by the shore
    if (!n) build.box(2.6, 0.2, 0.18, DRIFTWOOD, -0.4, SEA_LEVEL + 0.28, 0.25, 0.05, 0.04, 0.12);
    build.finish();
  });
}

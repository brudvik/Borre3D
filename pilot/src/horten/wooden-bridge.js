/**
 * @file The wooden footbridge at the south end of the canal, HORTEN-343: two slopes that meet over the middle, on two
 * trestles and two piers of concrete, so that small boats can pass below.
 *
 * Its place, length and width are measured in the aerial photo of 18 May 1964. The rest is drawn from two photos by
 * Mittet, 2049 and 2059 (National Library of Norway, public domain).
 */
import { signTexture } from '../core/building-parts.js';
import { createBuilder } from '../core/builder.js';
import { paint, standardMaterial } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { timber } from '../landmarks/timber.js';
import { STONE } from '../shading/masonry.js';

/** Middle of the bridge in metres east and north, and its direction, away from the town. */
const FOOTBRIDGE = [2325.4, 3816, 0.44];

/** The deck from the end to the top: metres from the middle, and height above the sea. */
const DECK_LINE = [
  [13.6, 1.62],
  [9.1, 2.18],
  [4.1, 3],
  [0, 3.42],
];

/** Half the width of the deck. */
const DECK_HALF = 1.05;

/** Planks and posts, weathered grey, darker below, and the concrete of the piers. */
const [WALK_PLANK, HANDRAIL_WOOD, TRESTLE_WOOD, PIER_CONCRETE] = [
  timber('#9a8f7e'),
  timber('#a59a88'),
  timber('#4f463c', true),
  paint('#a39d90', { kind: STONE.concrete }),
];

/**
 * Height of the deck.
 *
 * @param {number} X - metres from the middle
 */
function footbridgeHeight(X) {
  const away = Math.abs(X);
  for (let i = 1; i < DECK_LINE.length; i++) {
    const [[far, low], [near, high]] = [DECK_LINE[i - 1], DECK_LINE[i]];
    if (away >= near) return low + ((high - low) * (far - away)) / (far - near);
  }
  return DECK_LINE[DECK_LINE.length - 1][1];
}

/**
 * A straight piece of wood that follows the deck.
 *
 * @param {Object} build - from createBuilder, with height 0
 * @param {THREE.Material} wood - what it is made of
 * @param {number[]} ends - from and to, metres from the middle
 * @param {number[]} heights - its middle above the deck at both ends
 * @param {number[]} size - height and thickness
 * @param {number} Z - metres across the bridge
 */
function addSlanted(build, wood, [a, b], [low, high], [tall, thick], Z) {
  const [from, to] = [footbridgeHeight(a) + low, footbridgeHeight(b) + high];
  const long = Math.hypot(b - a, to - from);
  build.box(
    long,
    tall,
    thick,
    wood,
    (a + b) / 2,
    (from + to - tall) / 2,
    Z,
    0,
    0,
    Math.atan2(to - from, b - a),
  );
}

/**
 * The deck of planks on its beams, and the railings on both sides.
 *
 * @param {Object} build - from createBuilder, with height 0
 */
function buildFootbridgeDeck(build) {
  const end = DECK_LINE[0][0];
  const count = Math.round((2 * end) / 0.21);
  for (let i = 0; i < count; i++) {
    const X = -end + ((i + 0.5) * 2 * end) / count;
    const tilt = Math.atan2(footbridgeHeight(X + 0.1) - footbridgeHeight(X - 0.1), 0.2);
    build.box(
      0.19,
      0.055,
      DECK_HALF * 2 + ((i * 7) % 5) * 0.012,
      WALK_PLANK,
      X,
      footbridgeHeight(X) - 0.055,
      0,
      0,
      0,
      tilt,
    );
  }
  const bends = DECK_LINE.map(([X]) => X);
  const joints = [...bends.map((X) => -X), ...bends.slice(0, -1).reverse()];
  for (let i = 1; i < joints.length; i++) {
    const piece = [joints[i - 1], joints[i]];
    for (const Z of [-0.85, 0, 0.85]) addSlanted(build, TRESTLE_WOOD, piece, [-0.17, -0.17], [0.22, 0.14], Z);
    for (const side of [-1, 1]) {
      const Z = side * (DECK_HALF + 0.02);
      addSlanted(build, HANDRAIL_WOOD, piece, [1.04, 1.04], [0.13, 0.05], Z);
      addSlanted(build, HANDRAIL_WOOD, piece, [0.56, 0.56], [0.13, 0.04], Z);
      addSlanted(build, HANDRAIL_WOOD, piece, [1.13, 1.13], [0.04, 0.13], Z);
    }
  }
  for (const side of [-1, 1]) {
    const Z = side * (DECK_HALF + 0.08);
    for (let X = -end + 0.15; X <= end; X += (2 * end - 0.3) / 14)
      build.box(0.11, 1.38, 0.09, HANDRAIL_WOOD, X, footbridgeHeight(X) - 0.26, Z);
    // struts from the outer bays up to the top rail
    for (const away of [-1, 1]) {
      addSlanted(
        build,
        HANDRAIL_WOOD,
        [away * 7.9, away * 3.6],
        [0.02, 0.98],
        [0.11, 0.045],
        Z + side * 0.06,
      );
    }
  }
}

/**
 * The trestles in the water and the piers of concrete nearer the land.
 *
 * @param {Object} build - from createBuilder, with height 0
 */
function buildFootbridgePiers(build) {
  const foot = -2.6;
  for (const away of [-1, 1]) {
    const X = away * 4.1;
    const top = footbridgeHeight(X) - 0.3;
    for (const side of [-1, 1]) {
      const log = new THREE.CylinderGeometry(0.13, 0.15, top - foot, 10);
      build.add(log, TRESTLE_WOOD, X, (top + foot) / 2, side * 0.82);
      build.box(0.06, 0.16, 2.9, TRESTLE_WOOD, X + side * 0.13, 1.35, 0, side * 0.86);
    }
    build.box(0.24, 0.24, 2.3, TRESTLE_WOOD, X, top, 0);
    const high = footbridgeHeight(9.1) - 0.27 - foot;
    const pier = new THREE.CylinderGeometry(0.78, 1.28, high, 4, 1).rotateY(Math.PI / 4);
    pier.scale(0.72, 1, 1.35);
    build.add(pier, PIER_CONCRETE, away * 9.1, foot + high / 2, 0);
    build.box(1, 2.6, 2.5, PIER_CONCRETE, away * 13.7, -1.27, 0);
  }
  // the board that asks boats to go slowly, on the side towards the canal
  const map = signTexture('SAKTE FART', '#e9e6da', '#23211e', 512, 128, 'bold 84px Arial');
  const board = standardMaterial({ map, roughness: 0.8 });
  build.add(new THREE.PlaneGeometry(1.15, 0.3).rotateY(Math.PI), board, 4.1, 2.35, -1.02);
}

/**
 * Builds the footbridge, and lets the visitor walk over it.
 */
export function buildWoodenBridge() {
  const [x, y, angle] = FOOTBRIDGE;
  const build = createBuilder(x, y, 0, angle);
  buildFootbridgeDeck(build);
  buildFootbridgePiers(build);
  for (const away of [-1, 1])
    for (let i = 1; i < DECK_LINE.length; i++) {
      const [[far, low], [near, high]] = [DECK_LINE[i - 1], DECK_LINE[i]];
      const X = (away * (far + near)) / 2;
      const half = (far - near) / 2;
      addFloor({
        ...{ at: [x + Math.cos(angle) * X, y + Math.sin(angle) * X], angle, along: 'x' },
        ...{ half: [half + 0.02, DECK_HALF], heights: away > 0 ? [high, low] : [low, high] },
      });
      for (const side of [-1, 1])
        build.obstruct(X, side * (DECK_HALF + 0.06), half, 0.05, low - 0.4, high + 1.1);
    }
  build.finish();
}

/**
 * @file The pier of the seamen's school at Langgrunn. In the aerial photo of 1964 it is a lane of planks 72 metres long.
 * North of the lane, over the first 29 metres, only the beams of a wider deck are left. The posts, the lamp, the white
 * frame with a life buoy and the landing at the end are drawn after two colour photos from July 1966.
 */
import { driveQuayPiles, layQuayDeck } from '../bastoy/quay-decks.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { DRIFTWOOD, TARRED, TARRED_POST, addPost } from '../landmarks/harbour-quay.js';
import { launchBoats } from '../landmarks/harbour-boats.js';

/** Where the lane leaves the land, and its direction. */
const PIER_START = [1261.2, 978.2, -0.006];

/** Length and half the width of the lane, and the height of the planks. */
const [PIER_LONG, PIER_HALF, PIER_DECK] = [71.5, 1.75, 2.03];

/** How far the bare beams reach: along the pier, and out to the north. */
const [BARE_LONG, BARE_OUT] = [29, 5.9];

/** The white boat that lay at the end of the pier in 1964. */
const SCHOOL_BOATS = [[1337.2, 984.1, 32, 5.4, 0]];

/** White paint, grey iron, cork and the red bands of the life buoy. */
const PIER_PAINT = {
  white: paint('#ece9df'),
  iron: paint('#6f7271', { metalness: 0.4, roughness: 0.6 }),
  buoy: paint('#eceae2'),
  band: paint('#b3322c'),
};

/**
 * The posts and beams that were left of the northern half.
 *
 * @param {Object} build - builder
 */
function leaveBareBeams(build) {
  const middle = -(BARE_OUT + PIER_HALF) / 2;
  const long = BARE_OUT - PIER_HALF;
  for (let X = 1.2; X < BARE_LONG; X += 1.95) {
    build.box(0.24, 0.26, long, TARRED, X, PIER_DECK - 0.52, middle);
    addPost(build, X, 0.2 - BARE_OUT, PIER_DECK - 0.3, TARRED_POST, 0.15);
  }
  for (const Z of [0.2 - BARE_OUT, middle])
    build.box(BARE_LONG, 0.16, 0.16, DRIFTWOOD, BARE_LONG / 2, PIER_DECK - 0.26, Z);
}

/**
 * The lamp, with an arm that bends out over the planks.
 *
 * @param {Object} build - builder
 * @param {number} X - along the pier
 */
function raisePierLamp(build, X) {
  const { white, iron } = PIER_PAINT;
  const Z = -PIER_HALF - 0.05;
  build.add(new THREE.CylinderGeometry(0.05, 0.075, 4.6, 10), white, X, PIER_DECK + 1.9, Z);
  const arm = new THREE.TorusGeometry(0.55, 0.035, 6, 12, Math.PI);
  build.add(arm, white, X, PIER_DECK + 4.2, Z + 0.55, 0, Math.PI / 2);
  build.add(new THREE.CylinderGeometry(0.07, 0.24, 0.24, 14), iron, X, PIER_DECK + 4.05, Z + 1.1);
  build.obstruct(X, Z, 0.12, 0.12);
}

/**
 * The white frame with the life buoy.
 *
 * @param {Object} build - builder
 * @param {number} X - along the pier
 */
function hangLifeBuoy(build, X) {
  const { white, buoy, band } = PIER_PAINT;
  const Z = 0.3 - PIER_HALF;
  for (const e of [-1, 1]) build.box(0.09, 1.75, 0.09, white, X + e * 0.6, PIER_DECK, Z);
  for (const y of [0.55, 1.68]) build.box(1.35, 0.1, 0.07, white, X, PIER_DECK + y, Z);
  build.add(new THREE.TorusGeometry(0.3, 0.075, 8, 24), buoy, X, PIER_DECK + 1.15, Z + 0.1);
  for (let i = 0; i < 4; i++) {
    const turn = (i + 0.5) * (Math.PI / 2);
    const piece = new THREE.TorusGeometry(0.3, 0.08, 8, 4, 0.3).rotateZ(turn - 0.15);
    build.add(piece, band, X, PIER_DECK + 1.15, Z + 0.1);
  }
  build.obstruct(X, Z, 0.7, 0.1);
}

/**
 * The low landing at the end, with steps down to it.
 *
 * @param {Object} build - builder
 */
function layLanding(build) {
  const [x, y, angle] = PIER_START;
  const low = PIER_DECK - 1.05;
  layQuayDeck(build, PIER_START, [PIER_LONG, PIER_LONG + 1.7, -PIER_HALF, PIER_HALF], low);
  for (const Z of [0.15 - PIER_HALF, PIER_HALF - 0.15])
    addPost(build, PIER_LONG + 1.5, Z, low + 0.7, TARRED_POST);
  for (let i = 0; i < 4; i++)
    build.box(0.26, 0.05, 0.9, DRIFTWOOD, PIER_LONG + 0.05 + i * 0.22, PIER_DECK - 0.21 * (i + 1), 1.1);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const X = PIER_LONG + 0.42;
  const at = [x + cos * X + sin * 1.1, y + sin * X - cos * 1.1];
  addFloor({ at, angle, half: [0.5, 0.45], heights: [PIER_DECK, low], along: 'x' });
}

/**
 * Builds the pier, and moors the boat.
 */
export function buildSchoolPier() {
  const [x, y, angle] = PIER_START;
  const build = createBuilder(x, y, 0, angle);
  const area = [0, PIER_LONG, -PIER_HALF, PIER_HALF];
  layQuayDeck(build, PIER_START, area, PIER_DECK);
  driveQuayPiles(build, [1.5, PIER_LONG, -PIER_HALF, PIER_HALF], PIER_DECK, 2);
  leaveBareBeams(build);
  raisePierLamp(build, 21);
  hangLifeBuoy(build, PIER_LONG - 6);
  layLanding(build);
  build.finish();
  launchBoats(SCHOOL_BOATS);
}

/**
 * @file The playground on the open space by the station fields: a merry-go-round, four seesaws and three swings.
 *
 * Shape and size follow Widerøe 2595 from 1960 and 141623 from 1963, and the places the aerial photo of 1964. Colours
 * are read off the photo of 1960, where the wood is worn grey. Of the swings only thin frames and their shadows are
 * seen, so what hung in them is assumed. The gravel and the worn ground are in `data/plots.json`.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** The middle of the merry-go-round: x and y. */
const MERRY_GO_ROUND = [38.2, -141.9];

/** Seesaws: x, y, direction in degrees, and how much the beam leans, in radians. */
const SEESAWS = [
  [43.4, -144.4, 74, 0.2],
  [44.5, -144.8, 74, 0.2],
  [58, -138.6, 68, 0.2],
  [61.5, -140.3, 66, -0.2],
];

/** Swings: x, y, and the direction of the bar in degrees. */
const SWINGS = [
  [57.6, -149.4, 67],
  [66, -143.6, 67],
  [69.2, -136.6, 67],
];

/**
 * A round floor low above the ground, with a post and handles in the middle.
 *
 * @param {THREE.Material} wood - worn planks
 * @param {THREE.Material} iron - painted iron
 */
function buildMerryGoRound(wood, iron) {
  const [x, y] = MERRY_GO_ROUND;
  const build = createBuilder(x, y, groundHeight(x, y), 0.3);
  const rim = paint('#4c4842');
  build.add(new THREE.CylinderGeometry(1.5, 1.5, 0.09, 28), wood, 0, 0.27, 0);
  build.add(new THREE.CylinderGeometry(1.52, 1.52, 0.13, 28, 1, true), rim, 0, 0.24, 0);
  build.add(new THREE.CylinderGeometry(0.2, 0.26, 0.4, 10), rim, 0, 0.05, 0);
  build.add(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 8), iron, 0, 0.66, 0);
  build.add(new THREE.TorusGeometry(0.3, 0.022, 6, 20), iron, 0, 1, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const turn = (i * Math.PI) / 2;
    const [X, Z] = [Math.cos(turn) * 0.17, Math.sin(turn) * 0.17];
    build.add(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 6), iron, X, 1, Z, 0, -turn, Math.PI / 2);
  }
  build.finish();
  obstacles.push([x, y, 0, 1.4, 1.4]);
}

/**
 * A plank on a low trestle, with a handle at each end.
 *
 * @param {number[]} seesaw - as in SEESAWS
 * @param {THREE.Material} wood - worn planks
 * @param {THREE.Material} iron - painted iron
 */
function buildSeesaw([x, y, degrees, lean], wood, iron) {
  const angle = (degrees * Math.PI) / 180;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const half = 2;
  for (const Z of [-0.24, 0.24]) build.box(0.12, 0.75, 0.1, iron, 0, -0.15, Z);
  build.add(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 8), iron, 0, 0.52, 0, Math.PI / 2);
  build.box(half * 2, 0.07, 0.27, wood, 0, 0.54, 0, 0, 0, lean);
  for (const side of [-1, 1]) {
    const X = side * (half - 0.5);
    const height = 0.6 + Math.sin(lean) * X;
    for (const Z of [-0.13, 0.13]) build.box(0.03, 0.26, 0.03, iron, X, height, Z);
    build.box(0.035, 0.035, 0.32, iron, X, height + 0.24, 0);
  }
  build.finish();
  obstacles.push([x, y, angle, half, 0.25]);
}

/**
 * One seat in chains, in a frame of thin pipes.
 *
 * @param {number[]} swing - as in SWINGS
 * @param {THREE.Material} wood - worn planks
 * @param {THREE.Material} iron - painted iron
 */
function buildSwing([x, y, degrees], wood, iron) {
  const angle = (degrees * Math.PI) / 180;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  for (const side of [-1, 1]) {
    for (const lean of [-1, 1]) build.box(0.05, 2.5, 0.05, iron, side, -0.15, lean * 0.42, lean * -0.36);
    build.box(0.015, 1.75, 0.015, iron, side * 0.24, 0.5, 0);
  }
  build.box(2.1, 0.06, 0.06, iron, 0, 2.2, 0);
  build.box(0.56, 0.04, 0.2, wood, 0, 0.46, 0);
  obstacles.push([x, y, angle, 1.1, 0.15]);
  build.finish();
}

/** Builds the merry-go-round, the seesaws and the swings. */
export function buildPlayground() {
  const wood = paint('#a39885', { kind: 1 });
  const iron = paint('#c9c6ba');
  buildMerryGoRound(wood, iron);
  for (const seesaw of SEESAWS) buildSeesaw(seesaw, wood, iron);
  for (const swing of SWINGS) buildSwing(swing, wood, iron);
}

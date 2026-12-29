/**
 * @file The playground on the open space by the station fields: a merry-go-round and two seesaws.
 *
 * Shape and size follow Widerøe 2595 from 1960, and the places the aerial photo of 1964. Colours are read off the
 * photo of 1960, where the wood is worn grey.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** The middle of the merry-go-round: x and y. */
const MERRY_GO_ROUND = [38.2, -141.9];

/** Seesaws: x, y, direction in degrees, and how much the beam leans, in radians. */
const SEESAWS = [
  [43, -144.9, 35, 0.03],
  [45.4, -145.1, 92, 0.24],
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
  const half = 1.85;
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

/** Builds the merry-go-round and the seesaws. */
export function buildPlayground() {
  const wood = paint('#a39885', { kind: 1 });
  const iron = paint('#c9c6ba');
  buildMerryGoRound(wood, iron);
  for (const seesaw of SEESAWS) buildSeesaw(seesaw, wood, iron);
}

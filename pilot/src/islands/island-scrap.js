/**
 * @file The scrap yard at Øya on Løvøya: old cars in two rows and a cluster, a wide heap of scrap, the lorry of the
 * dealer, batteries, zinc gutters and cable, and the bench with its view over the bay.
 *
 * The places of the cars and the heap are from the aerial photo of 18 May 1964. What was collected, the kinds of cars
 * and the bench are told and shown in Borreminne 2017. Which car stood where is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { buildLorry } from '../ferry/lorry-model.js';
import { sharedTile } from '../houses/house-types.js';
import { layTyre, pileScrap } from '../landmarks/ra-breaker.js';
import { buildCar } from '../outdoors/car-model.js';

/**
 * The wrecks: metres east and north, direction in degrees, colour, and what is gone: `g` the glass, `w` the wheels. The
 * last figures of the colour also give the shape of the car.
 */
const ISLAND_WRECKS = [
  [-527.6, 7302.6, -20, '#b9b7ac', 'g'],
  [-529.4, 7299.6, -35, '#5f4a3c', 'gw'],
  [-524.3, 7296.9, -52, '#a9b2ae', ''],
  [-521.8, 7293.3, -52, '#aeb4b0', 'g'],
  [-519.4, 7290.5, 25, '#b3a077', 'w'],
  [-525.2, 7304.6, -62, '#8a8d86', 'gw'],
  [-514.9, 7265.6, 78, '#3b4652', 'g'],
  [-512.4, 7266.1, 74, '#57382f', 'gw'],
  [-509.9, 7265.7, 80, '#2f3b36', ''],
  [-511.4, 7270.6, 84, '#6c6a5c', 'g'],
  [-508.9, 7271.2, 70, '#4a3b46', 'w'],
  [-503.4, 7291, 25, '#8f9a86', ''],
  [-498.9, 7292.5, 25, '#9aa39d', 'gw'],
  [-492.4, 7294.2, 10, '#b7ab8c', 'g'],
  [-547.4, 7295, -40, '#cfccbf', 'w'],
];

/** The dark blue lorry, a Fargo, by the house: metres east and north, and direction in degrees. */
const DEALER_LORRY = [-516.6, 7273.6, 100];

/** The heaps: metres east and north, half the length and half the width, and how high. */
const ISLAND_HEAPS = [
  [-512.2, 7307.6, 4.2, 3.4, 1.3],
  [-506.4, 7304.4, 3, 2.2, 1],
  [-503.2, 7295.8, 1.9, 1.7, 0.9],
];

/** The bench on the slope, turned to the bay: metres east and north, and direction in degrees. */
const VIEW_BENCH = [-523.6, 7278.4, 80];

/**
 * Puts one wreck on the ground: lacquer gone dull, and without what has been taken off it.
 *
 * @param {Array} wreck - from ISLAND_WRECKS
 * @param {number} i - its number in the list
 */
function leaveWreck([x, y, degrees, colour, gone], i) {
  const angle = (degrees * Math.PI) / 180;
  const parts = new Map();
  buildCar('car', colour, null, createBuilder(0, 0, 0, 0, parts));
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const sunk = gone.includes('w') ? 0.24 : 0.03;
  const rise = groundHeight(x + cos * 1.3, y + sin * 1.3) - groundHeight(x - cos * 1.3, y - sin * 1.3);
  const roll = groundHeight(x + sin * 0.7, y - cos * 0.7) - groundHeight(x - sin * 0.7, y + cos * 0.7);
  const pose = new THREE.Matrix4().makeRotationY(angle);
  pose.multiply(new THREE.Matrix4().makeRotationZ(Math.atan(rise / 2.6)));
  pose.multiply(new THREE.Matrix4().makeRotationX(-Math.atan(roll / 1.4) + (gone ? (i % 3) * 0.02 : 0)));
  pose.setPosition(x, groundHeight(x, y) - sunk, -y);
  const dull = paint(colour, { roughness: 0.75, side: 2 });
  const tile = sharedTile(x, y);
  for (const [material, pieces] of parts) {
    if (gone.includes('g') && material.transparent) continue;
    const own = material.clearcoat ? dull : material;
    if (!tile.has(own)) tile.set(own, []);
    tile.get(own).push(...pieces.map((piece) => piece.applyMatrix4(pose)));
  }
  obstacles.push([x, y, angle, 2.3, 0.95]);
}

/** Sorted metal by the barn: gutters of zinc, rolls of cable, batteries, and crates of bottles. */
function sortMetal() {
  const [x, y] = [-497.2, 7300.4];
  const build = createBuilder(x, y, groundHeight(x, y), 0.19, sharedTile(x, y));
  const random = createRandom(1956);
  const zinc = paint('#8d979b', { roughness: 0.55, side: 2 });
  for (let i = 0; i < 16; i++) {
    const gutter = new THREE.CylinderGeometry(0.065, 0.065, 2.4 + random(), 8, 1, true, 0, Math.PI);
    gutter.rotateZ(Math.PI / 2);
    build.add(
      gutter,
      zinc,
      random() * 0.4,
      0.08 + Math.floor(i / 6) * 0.1,
      (i % 6) * 0.17,
      random() * 6,
      0.05,
    );
  }
  for (const [X, Z, tone] of [
    [3.1, 0.2, '#2b2a28'],
    [3.9, 0.5, '#8a4a2a'],
    [3.4, 1, '#2b2a28'],
  ])
    for (let k = 0; k < 3; k++) {
      const ring = new THREE.TorusGeometry(0.3 - k * 0.03, 0.05, 6, 16).rotateX(Math.PI / 2);
      build.add(ring, paint(tone, { roughness: 0.6 }), X, 0.06 + k * 0.09, Z);
    }
  for (let i = 0; i < 9; i++)
    build.box(
      0.26,
      0.2,
      0.18,
      paint('#26282b'),
      4.9 + (i % 3) * 0.3,
      Math.floor(i / 6) * 0.2,
      (i % 2) * 0.24,
    );
  const crate = paint('#8a6e4a');
  for (let i = 0; i < 10; i++)
    build.box(0.46, 0.27, 0.32, crate, 6.3 + (i % 3) * 0.5, Math.floor(i / 3) * 0.27, 0.1, 0, (i % 4) * 0.03);
  for (let i = 0; i < 8; i++) layTyre(build, [-1.6 - (i % 2) * 0.6, 0.09 + Math.floor(i / 2) * 0.17, 0.4]);
  build.obstruct(0.2, 0.5, 1.6, 0.7);
  build.obstruct(5.2, 0.3, 2.3, 0.6);
}

/** The bench of green slats on an iron frame, as in the photo in Borreminne. */
function placeViewBench() {
  const [x, y, degrees] = VIEW_BENCH;
  const angle = (degrees * Math.PI) / 180;
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const [slat, iron] = [paint('#3d4c3a'), paint('#25282a')];
  for (let i = 0; i < 5; i++) build.box(1.5, 0.03, 0.06, slat, 0, 0.42 + i * 0.006, -0.3 + i * 0.09);
  for (let i = 0; i < 6; i++) build.box(1.5, 0.06, 0.025, slat, 0, 0.5 + i * 0.085, 0.14 + i * 0.03, 0.3);
  for (const X of [-0.55, 0.55]) {
    build.box(0.035, 0.52, 0.035, iron, X, -0.08, -0.26, -0.15);
    build.box(0.035, 1.1, 0.035, iron, X, -0.08, 0.16, 0.2);
  }
  build.obstruct(0, 0, 0.8, 0.35);
}

/** Builds the yard. */
export function buildIslandScrap() {
  for (const [i, wreck] of ISLAND_WRECKS.entries()) leaveWreck(wreck, i);
  const random = createRandom(472);
  for (const heap of ISLAND_HEAPS) pileScrap(heap, random);
  const [x, y, degrees] = DEALER_LORRY;
  const lorry = createBuilder(x, y, groundHeight(x, y), (degrees * Math.PI) / 180, sharedTile(x, y));
  buildLorry(lorry, 'open', '#33475a');
  lorry.obstruct(0, 0, 3.7, 1.15);
  sortMetal();
  placeViewBench();
}

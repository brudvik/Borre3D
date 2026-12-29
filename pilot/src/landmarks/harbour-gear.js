/**
 * @file What stood and lay about in the harbour of Åsgårdstrand: the shed on the steamship quay, the frame beside the
 * slipway, a heap of planks and iron, lamp posts, mooring poles with ropes, and fishing gear.
 *
 * All but the fishing gear is on photos from 1958 to 1963. Crates, barrels, nets and coils of rope are imagined.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { QUAY } from '../core/harbour-ground.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { addBarrel, addCoil, addCrate, addNetHeap, addNetRack, HEMP, HOOP } from './fishing-gear.js';
import { ropeGeometry } from './fleet.js';
import { addPost, DRIFTWOOD, TARRED, TARRED_POST, UPRIGHT } from './harbour-quay.js';

/** White boards of the shed. */
const SHED_WALLS = paint('#dfddd2', { kind: 1 });

/** Corrugated iron on its roof, with some rust. */
const [SHED_ROOF, SHED_RUST] = ['#9aa09f', '#8a5a40'].map((colour) => paint(colour, { kind: 1, side: 2 }));

/** Old planks and rusty iron beside the slipway. */
const SCRAP = ['#6b4a3b', '#7d5a45', '#5d4a40', '#8a7a68'].map((colour) => paint(colour, { kind: 1 }));

/** The poles in the harbour, with a rope between them from the quay to the pier: metres east and north. */
const POLES = [
  [471.3, -3650.6],
  [484.6, -3645.4],
  [493.9, -3640.7],
  [504.3, -3636.8],
  [515.7, -3630.7],
  [532.1, -3623.2],
];

/**
 * The shed on the steamship quay, and gear around it.
 *
 * @param {Object} quay - middle, direction and height of the quay
 * @param {Map} parts - parts of the harbour by material
 */
export function furnishSteamshipQuay({ at: [x, y], angle, high }, parts) {
  const build = createBuilder(x, y, high, angle, parts);
  // X runs along the quay towards its northern end, and Z out to the fjord
  const [X, Z, a, b] = [-6.6, 0.1, 4.2, 1.75];
  const [eaves, ridge] = [2.2, 3.15];
  build.box(a * 2, eaves, b * 2, SHED_WALLS, X, 0, Z);
  for (const e of [-1, 1])
    build.face(SHED_WALLS, [X + e * a, eaves, Z - b], [X + e * a, eaves, Z + b], [X + e * a, ridge, Z]);
  build.gableRoof(SHED_ROOF, X - a, X + a, Z, b, eaves, ridge, 0.3, 0.25);
  // sheets that have rusted
  for (const [from, wide] of [
    [-1.9, 0.7],
    [0.4, 0.8],
    [2.6, 0.5],
  ]) {
    const slope = (ridge - eaves) / b;
    build.face(
      SHED_RUST,
      [X + from, eaves + 0.05, Z + b + 0.18],
      [X + from + wide, eaves + 0.05, Z + b + 0.18],
      [X + from + wide, ridge - slope * 0.3 + 0.13, Z + 0.3],
      [X + from, ridge - slope * 0.3 + 0.13, Z + 0.3],
    );
  }
  build.bargeboards(whitePaint, X - a - 0.22, Z, b, eaves, ridge, 0.3);
  build.bargeboards(whitePaint, X + a + 0.22, Z, b, eaves, ridge, 0.3);
  // double doors towards the harbour
  build.box(1.9, 1.95, 0.05, UPRIGHT, X + 0.6, 0.03, Z - b - 0.02);
  build.box(0.03, 1.95, 0.07, TARRED, X + 0.6, 0.03, Z - b - 0.03);
  build.obstruct(X, Z, a + 0.1, b + 0.1);
  for (const [i, turn] of [0.05, -0.08, 0.1, 0.02].entries())
    addCrate(build, X + a + 0.75, i * 0.2, Z - 1.1, turn);
  for (const [i, turn] of [1.5, 1.62].entries()) addCrate(build, X + a + 0.8, i * 0.2, Z - 0.1, turn);
  build.obstruct(X + a + 0.75, Z - 0.6, 0.45, 0.85);
  addBarrel(build, X - 1.6, 0, Z - b - 0.45);
  addBarrel(build, X - 2.2, 0, Z - b - 0.4);
  build.obstruct(X - 1.9, Z - b - 0.42, 0.65, 0.35);
  // something dark lay here in the photo of 1960
  addNetHeap(build, X + a + 2.9, 0, Z + 0.3, 1.3);
  build.obstruct(X + a + 2.9, Z + 0.3, 1.2, 0.95);
  addNetRack(build, 5.6, 0, -4.4, 4.6);
  build.obstruct(5.6, -4.4, 2.4, 0.2);
  addCoil(build, -3.4, 0, -4.7, 0.3);
  addCoil(build, 9.6, 0, 4.4, 0.34);
}

/**
 * The timber frame beside the slipway, for lifting masts and boats.
 *
 * @param {Map} parts - parts of the harbour by material
 */
function buildLiftingFrame(parts) {
  const [x, y, angle] = [433.5, -3588.5, 1.987];
  const build = createBuilder(x, y, groundHeight(x, y), angle, parts);
  const high = 2.65;
  for (const X of [0, 4.7]) {
    build.box(0.2, high + 0.3, 0.2, UPRIGHT, X, -0.3, 0);
    // the strut slants towards the slipway
    build.box(0.17, 5, 0.17, UPRIGHT, X - 2.05, high / 2 - 2.6, 0.5, 0.16, 0, -1.0);
    build.obstruct(X, 0, 0.15, 0.15);
  }
  build.box(5.1, 0.2, 0.2, DRIFTWOOD, 2.35, high - 0.05, 0);
  build.add(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 10), HOOP, 2.3, high - 0.35, 0, Math.PI / 2);
  build.add(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 5), HEMP, 2.38, high - 0.95, 0);
}

/**
 * The heap of planks and rusty iron by the road in 1963, loose planks, and what the boat owners left. Two covered
 * floats for bathers lay here in 1960.
 *
 * @param {Map} parts - parts of the harbour by material
 */
function buildScrapHeap(parts) {
  const random = createRandom(196307);
  const heap = createBuilder(421.8, -3600.6, groundHeight(421.8, -3600.6), 0.3, parts);
  for (let i = 0; i < 34; i++) {
    const [X, Z] = [(random() - 0.5) * 3.4, (random() - 0.5) * 2.8];
    const up = 0.42 * random() * (1 - Math.abs(X) / 2.4);
    const size = [1.4 + random() * 2.2, 0.05 + random() * 0.1, 0.08 + random() * 0.2];
    const turn = (random() < 0.7 ? 0 : 1.4) + (random() - 0.5) * 0.7;
    heap.box(...size, SCRAP[i % SCRAP.length], X, up, Z, 0, turn, (random() - 0.5) * 0.2);
  }
  heap.obstruct(0, 0, 2.3, 1.7);
  for (const [x, y, long, turn] of [
    [437, -3608.7, 3.4, 0.45],
    [435.2, -3604.6, 3.2, 0.2],
    [434.9, -3604.9, 2.9, 0.24],
    [431.3, -3587, 4.6, 0.36],
  ]) {
    const build = createBuilder(x, y, groundHeight(x, y), turn, parts);
    build.box(long, 0.06, 0.3, DRIFTWOOD, 0, 0.03, 0);
    build.box(long * 0.9, 0.06, 0.24, DRIFTWOOD, 0.1, 0.03, 0.3);
  }
  const corner = createBuilder(452.2, -3625.2, QUAY - 0.01, -1.1, parts);
  addCoil(corner, 0, 0, 0.3, 0.28);
  addCrate(corner, 1.2, 0, 0.35, 0.2);
  addCrate(corner, 1.25, 0.2, 0.33, 0.05);
}

/**
 * Lamp posts on the quay and on the pier.
 *
 * @param {Map} parts - parts of the harbour by material
 */
function placeHarbourLamps(parts) {
  for (const [x, y, z, turn] of [
    [426.6, -3570.6, QUAY, 0.4],
    [439.7, -3601.1, QUAY, 0.4],
    [453.9, -3633.3, QUAY, 0.4],
    [497.4, -3654.2, 2.1, 1.99],
  ]) {
    const build = createBuilder(x, y, z, turn, parts);
    build.add(new THREE.CylinderGeometry(0.075, 0.115, 7.2, 9), UPRIGHT, 0, 3.4, 0);
    build.box(0.7, 0.05, 0.05, HOOP, 0.35, 6.6, 0);
    build.add(new THREE.ConeGeometry(0.2, 0.16, 12, 1, true), whitePaint, 0.66, 6.52, 0);
    build.add(new THREE.SphereGeometry(0.075, 8, 6), whitePaint, 0.66, 6.42, 0);
    build.obstruct(0, 0, 0.12, 0.12);
  }
}

/**
 * The poles in the harbour with the rope between them, which the boats at the pier are tied to.
 *
 * @param {Map} parts - parts of the harbour by material
 * @returns {number[][]} points of the rope: metres east and north, and height
 */
export function buildMooringPoles(parts) {
  const points = [];
  const build = createBuilder(0, 0, 0, 0, parts);
  POLES.forEach(([x, y], i) => {
    const isOutside = i > 0 && i < POLES.length - 1;
    if (isOutside) addPost(createBuilder(x, y, 0, 0, parts), 0, 0, 3.5 + (i % 2) * 0.4, TARRED_POST, 0.14);
    if (!i) return;
    const [a, b] = POLES[i - 1];
    const [from, to] = [i == 1 ? 1.5 : 2.5, isOutside ? 2.5 : 1.9];
    build.add(ropeGeometry([a, b, from], [x, y, to], 1, 0.016), HEMP, 0, 0, 0);
    for (let t = 0.05; t < 1; t += 0.1) {
      const height = from + (to - from) * t - 4 * t * (1 - t);
      points.push([a + (x - a) * t, b + (y - b) * t, Math.max(height, SEA_LEVEL)]);
    }
  });
  return points;
}

/**
 * Places everything that stands on the quay.
 *
 * @param {Map} parts - parts of the harbour by material
 */
export function furnishQuay(parts) {
  buildLiftingFrame(parts);
  buildScrapHeap(parts);
  placeHarbourLamps(parts);
}

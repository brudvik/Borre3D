/**
 * @file The two flat lighters by the store of buoys: one outside the jetty, and one that lay at a mooring buoy further
 * out.
 *
 * Places, sizes and the dark fields on the deck are measured in the aerial photo of 18 May 1964. What the dark things
 * were, and the colours, are assumed.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { SEA_LEVEL } from '../../ferry/berths.js';
import { sharedTile } from '../../houses/house-types.js';

/** The lighter outside the jetty: metres east and north, degrees, length and width. */
const JETTY_LIGHTER = [1908.2, 5203.4, -9.8, 16, 5];

/** The lighter at the buoy, in the same way. */
const MOORED_LIGHTER = [1992.4, 5251.6, 33, 14.2, 6];

/** The buoy it was tied to, from the middle of the lighter: along it and to the right of it, and its radius. */
const LIGHTER_BUOY = [-9, 4, 1.15];

/** Rust, planks, rope and the paint of the buoy. */
const LIGHTER_LOOKS = {
  side: paint('#6b4131', { roughness: 0.95 }),
  iron: paint('#3a3330', { roughness: 0.8, metalness: 0.3 }),
  drum: paint('#a3602f', { roughness: 0.85 }),
  plank: paint('#9a8f7d', { kind: 1 }),
  hatch: paint('#4d4a45', { kind: 1 }),
  rope: paint('#8d7f63', { roughness: 0.95 }),
  buoy: paint('#d9d6cb', { roughness: 0.8 }),
};

/**
 * Lays a flat lighter of steel: rusty sides, a deck of planks, and bollards.
 *
 * @param {number[]} lighter - metres east and north, degrees, length and width
 * @returns {Object} the builder, with X along the lighter and the height from the sea
 */
function layLighter([x, y, degrees, long, wide]) {
  const build = createBuilder(x, y, SEA_LEVEL, (degrees * Math.PI) / 180, sharedTile(x, y));
  const { side, iron, plank } = LIGHTER_LOOKS;
  build.box(long - 2, 1.4, wide, side, 0, -0.6, 0);
  for (const e of [-1, 1]) {
    // the ends slope in under the water
    const end = new THREE.BoxGeometry(1.5, 0.75, wide);
    build.add(end, side, e * (long / 2 - 0.75), 0.42, 0, 0, 0, e * 0.12);
    for (const Z of [-wide / 2 + 0.4, wide / 2 - 0.4]) {
      build.add(new THREE.CylinderGeometry(0.12, 0.14, 0.5, 12), iron, e * (long / 2 - 1.6), 1, Z);
      build.box(0.5, 0.08, 0.12, iron, e * (long / 2 - 1.6), 1.1, Z);
    }
  }
  const count = Math.round((long - 1) / 0.25);
  const step = (long - 1) / count;
  for (let i = 0; i < count; i++)
    build.box(step - 0.015, 0.06, wide - 0.12, plank, -long / 2 + 0.5 + (i + 0.5) * step, 0.8, 0);
  return build;
}

/**
 * Moors the lighter at the buoy: hatches, a hand winch, the round buoy, and the rope between them.
 */
function moorLighter() {
  const build = layLighter(MOORED_LIGHTER);
  const { iron, hatch, rope, buoy } = LIGHTER_LOOKS;
  // the dark fields in the photo, as low hatches with a coaming
  for (const [X, Z, long, wide] of [
    [-5, -1.45, 3.6, 2.5],
    [2.3, -2, 3.4, 0.9],
    [1.9, 0.9, 1.8, 0.8],
  ]) {
    build.box(long + 0.14, 0.2, wide + 0.14, iron, X, 0.84, Z);
    build.box(long, 0.05, wide, hatch, X, 1.04, Z);
  }
  const [X, Z, radius] = LIGHTER_BUOY;
  build.add(new THREE.CylinderGeometry(radius, radius, 1.5, 32), buoy, X, 0.05, Z);
  build.add(new THREE.CylinderGeometry(radius * 0.86, radius, 0.14, 32), buoy, X, 0.87, Z);
  build.add(new THREE.TorusGeometry(radius + 0.02, 0.05, 8, 32), iron, X, 0.25, Z, Math.PI / 2);
  build.add(new THREE.TorusGeometry(0.2, 0.045, 8, 20), iron, X, 1.12, Z);
  // two ropes, from the ring to the bollards at the near end
  const { 3: length, 4: width } = MOORED_LIGHTER;
  for (const e of [-1, 1]) {
    const points = [
      [X, 1.1, Z],
      [(X - length / 2 + 1.6) / 2, 0.98, (Z + e * (width / 2 - 0.4)) / 2],
      [-length / 2 + 1.6, 1.05, e * (width / 2 - 0.4)],
    ].map((point) => new THREE.Vector3(...point));
    build.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.03, 6), rope, 0, 0, 0);
  }
}

/** Lays out both lighters; the one by the jetty has a hand winch. */
export function layFlatLighters() {
  const build = layLighter(JETTY_LIGHTER);
  const X = -JETTY_LIGHTER[3] / 2 + 3;
  build.add(new THREE.CylinderGeometry(0.28, 0.28, 1, 16), LIGHTER_LOOKS.drum, X, 1.3, 0, Math.PI / 2);
  for (const Z of [-0.6, 0.6]) build.box(0.7, 0.75, 0.08, LIGHTER_LOOKS.iron, X, 0.86, Z);
  moorLighter();
}

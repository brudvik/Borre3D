/**
 * @file The beach at Vollen: the narrow jetty and the two south of the mole, the stones on the mole, and the slab of
 * concrete on the grass.
 *
 * All is placed after the aerial photo of 18 May 1964. What the jetties were made of is assumed.
 */
import { layQuayDeck, tipStones } from '../bastoy/quay-decks.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** The jetties: from the shore to the end, the width, and the height of the planks above the sea. */
const BEACH_JETTIES = [
  [[2389.6, 4772.7], [2406.4, 4772.3], 1, 1.05],
  [[2424.5, 4690.6], [2436, 4690.4], 0.9, 0.95],
  [[2424, 4664.9], [2434.6, 4664.1], 0.9, 0.95],
];

/** How far apart the pairs of piles stand. */
const PILE_STEP = 2.6;

/** The line of the stones at the end of the mole. */
const MOLE_STONES = [
  [2449, 4736.6],
  [2457.5, 4736.2],
  [2459.6, 4732],
  [2456, 4727.6],
  [2450.5, 4725.4],
];

/** The slab on the grass: middle, angle, and half the length and the width. */
const GRASS_SLAB = [2364.8, 4912, 0.31, 3.9, 3];

/**
 * Lays one jetty on piles.
 *
 * @param {Array} jetty - from BEACH_JETTIES
 * @param {Map} parts - materials and geometries of the naval base
 */
function layBeachJetty([[x0, y0], [x1, y1], wide, top], parts) {
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const long = Math.hypot(x1 - x0, y1 - y0);
  const build = createBuilder(x0, y0, 0, angle, parts);
  const wood = paint('#6d6254', { kind: 1 });
  layQuayDeck(build, [x0, y0, angle], [0, long, -wide / 2, wide / 2], top);
  for (const side of [-1, 1]) build.box(long, 0.16, 0.1, wood, long / 2, top - 0.24, side * (wide / 2 - 0.1));
  const count = Math.round(long / PILE_STEP);
  for (let i = 0; i <= count; i++) {
    const u = 0.15 + ((long - 0.3) * i) / count;
    const bed = groundHeight(x0 + Math.cos(angle) * u, y0 + Math.sin(angle) * u) - 0.4;
    if (bed > top - 0.3) continue;
    for (const side of [-1, 1]) {
      const pile = new THREE.CylinderGeometry(0.08, 0.09, top - 0.1 - bed, 8);
      build.add(pile, wood, u, (top - 0.1 + bed) / 2, side * (wide / 2 - 0.16));
    }
  }
}

/**
 * The old slab with a block of concrete on it.
 *
 * @param {Map} parts - materials and geometries of the naval base
 */
function castGrassSlab(parts) {
  const [x, y, angle, long, wide] = GRASS_SLAB;
  const concrete = paint('#a29c90', { roughness: 0.95 });
  const ground = groundHeight(x, y);
  const build = createBuilder(x, y, ground, angle, parts);
  build.box(long * 2, 1, wide * 2, concrete, 0, -0.82, 0);
  build.box(1.5, 0.75, 1.1, concrete, 0.9, 0.18, -0.4);
  obstacles.push([x + Math.cos(angle) * 0.9, y + Math.sin(angle) * 0.9, angle, 0.75, 0.55]);
}

/**
 * Builds what stood along the beach.
 *
 * @param {Map} parts - materials and geometries of the naval base
 */
export function buildVollenBeach(parts) {
  for (const jetty of BEACH_JETTIES) layBeachJetty(jetty, parts);
  tipStones(MOLE_STONES, 2.4, 1.3, 1.3);
  castGrassSlab(parts);
}

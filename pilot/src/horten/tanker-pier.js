/**
 * @file The long pier from the point of Fyllinga, HORTEN-360, where oil tankers lay to have their tanks cleaned.
 *
 * Measured in the aerial photo of 18 May 1964. The looks are from Widerøe's colour photos 162182 and 162183 of 30
 * August 1965 (National Library of Norway, public domain).
 */
import { SEA_LEVEL } from '../ferry/berths.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { lineBetween } from './canal-moorings.js';

/** The pier: both ends in metres east and north, width, and height of the deck. */
const PIER = {
  ends: [
    [2401, 3488.4],
    [2560.6, 3357.6],
  ],
  wide: 4,
  top: 3.1,
};

/** The platforms: metres from the land end to the middle, and half the length and width. */
const PIER_PLATFORMS = [
  [100, 2.6, 4.2],
  [161, 4.4, 8.4],
  [204.6, 4.2, 4.2],
];

/** Length of the slope up to the deck, in metres. */
const PIER_SLOPE = 6;

/** Metres between the supports. */
const BENT = 15;

/**
 * Builds the pier with its supports, railing, lamps, and the pipe along the side.
 */
export function buildTankerPier() {
  const concrete = paint('#bab5a8', { kind: STONE.concrete });
  const wet = paint('#8b877c', { kind: STONE.concrete });
  const iron = paint('#6d7376', { roughness: 0.6, metalness: 0.4 });
  const pipe = paint('#c9c8c0', { roughness: 0.6, metalness: 0.2 });
  const { ends, wide, top } = PIER;
  const { x, y, angle, long } = lineBetween(ends);
  const build = createBuilder(x, y, 0, angle);
  const deck = (X, half, across) => {
    build.box(half * 2, 0.5, across * 2, concrete, X, top - 0.5, 0);
    const at = [x + Math.cos(angle) * X, y + Math.sin(angle) * X];
    addFloor({ at, angle, half: [half, across], heights: [top, top], along: 'x' });
  };
  deck(0, long / 2, wide / 2);
  // a slope of concrete from the road
  const foot = groundHeight(ends[0][0] - 5, ends[0][1] + 4);
  const start = -long / 2 - PIER_SLOPE / 2;
  const tilt = Math.atan2(top - foot, PIER_SLOPE);
  build.box(PIER_SLOPE + 0.1, 0.5, wide, concrete, start, (top + foot) / 2 - 0.5, 0, 0, 0, tilt);
  addFloor({
    ...{ at: [x + Math.cos(angle) * start, y + Math.sin(angle) * start], angle, along: 'x' },
    ...{ half: [PIER_SLOPE / 2 + 0.2, wide / 2], heights: [foot, top] },
  });
  for (const side of [-1, 1]) build.box(long, 0.25, 0.25, concrete, 0, top, (side * wide) / 2 - side * 0.125);
  for (let from = BENT; from < long; from += BENT) {
    const X = from - long / 2;
    build.box(1.1, 0.8, wide + 0.4, concrete, X, top - 1.3, 0);
    for (const Z of [-1.3, 1.3]) build.box(0.8, top + 5, 0.8, wet, X, -6.3, Z);
  }
  for (const [from, half, across] of PIER_PLATFORMS) {
    const X = from - long / 2;
    deck(X, half, across);
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        const [a, b] = [X + u * (half - 0.8), v * (across - 0.8)];
        build.box(1, top + 6, 1, wet, a, -6.4, b);
        build.add(new THREE.CylinderGeometry(0.2, 0.24, 0.6, 12), iron, a, top + 0.3, b);
      }
    // tyres of timber against the hull of a ship
    for (const v of [-1, 1]) build.box(half * 2 - 1, 2.6, 0.3, iron, X, SEA_LEVEL + 0.1, v * (across + 0.1));
  }
  const edge = -wide / 2 + 0.35;
  build.add(new THREE.CylinderGeometry(0.17, 0.17, long, 12).rotateZ(Math.PI / 2), pipe, 0, top + 0.5, edge);
  build.add(
    new THREE.CylinderGeometry(0.12, 0.12, long, 12).rotateZ(Math.PI / 2),
    pipe,
    0,
    top + 0.42,
    edge + 0.36,
  );
  for (let from = 1; from < long; from += 2.5) {
    const X = from - long / 2;
    build.box(0.05, 1.1, 0.05, iron, X, top, wide / 2 - 0.12);
    if (Math.round(from) % 5 == 1) build.box(0.2, 0.34, 0.8, concrete, X, top, edge + 0.16);
    if (Math.round(from / 2.5) % 10 == 4) {
      build.add(new THREE.CylinderGeometry(0.06, 0.1, 6, 9), iron, X, top + 3, wide / 2 - 0.25);
      build.box(0.06, 0.06, 1, iron, X, top + 5.9, wide / 2 - 0.75);
      build.box(0.26, 0.1, 0.4, pipe, X, top + 5.8, wide / 2 - 1.2);
    }
  }
  for (const up of [0.55, 1.08]) build.box(long, 0.04, 0.04, iron, 0, top + up, wide / 2 - 0.12);
  build.finish();
}

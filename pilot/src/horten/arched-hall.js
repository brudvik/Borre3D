/**
 * @file The hall with the round roof by Strandpromenaden, HORTEN-353, with a gable of glass towards the harbour.
 *
 * Measured in the aerial photo of 18 May 1964. The arch, the glass and the colours are from Widerøe's colour photos
 * 162183 of 30 August 1965 and 191468 of 6 June 1969 (National Library of Norway, public domain).
 */
import { paint } from '../core/materials.js';
import { startHouse } from './drawn-house.js';

/** Measures in metres: half the length and width, where the arch begins, its top, and how far the roof stands out. */
const HALL = { long: 13.6, wide: 12.1, spring: 2.3, crown: 9.2, over: 1.1 };

/** How many straight pieces the arch is made of. */
const ARCH_PIECES = 24;

/** How many bays there are in the glass. */
const GLASS_BAYS = 12;

/**
 * Height of the arch.
 *
 * @param {number} Z - metres from the middle of the hall
 */
function archHeight(Z) {
  const { wide, spring, crown } = HALL;
  const rise = crown - spring;
  const radius = (wide * wide + rise * rise) / (2 * rise);
  return crown - radius + Math.sqrt(radius * radius - Z * Z);
}

/**
 * Fills a gable below the arch with plates between two heights.
 *
 * @param {Object} build - builder of the house
 * @param {THREE.Material} material - of the plates
 * @param {number} X - where along the hall
 * @param {number} low - height of the lower edge
 */
function fillGable(build, material, X, low) {
  for (let i = 0; i < ARCH_PIECES; i++) {
    const [a, b] = [i, i + 1].map((n) => HALL.wide * ((2 * n) / ARCH_PIECES - 1));
    const [high, next] = [a, b].map((Z) => Math.max(low, archHeight(Z)));
    build.face(material, [X, low, a], [X, low, b], [X, next, b], [X, high, a]);
  }
}

/**
 * The gable of glass, with white bars, and white doors that slide below it.
 *
 * @param {Object} build - builder of the house
 */
function glazeGable(build) {
  const { long, wide } = HALL;
  const white = paint('#e8e6dc');
  const panel = paint('#dcd9cd', { kind: 1, side: 2 });
  fillGable(build, paint('#42525a', { roughness: 0.14, side: 2 }), long, 2.9);
  build.box(0.12, 2.9, wide * 2, panel, long, 0, 0);
  for (const high of [2.85, 4.5, 6.1, 7.7]) {
    const reach =
      high < 3 ? wide : Math.sqrt(Math.max(0, (HALL.crown - high) / (HALL.crown - HALL.spring))) * wide;
    build.box(0.16, high < 3 ? 0.22 : 0.09, reach * 2, white, long + 0.05, high, 0);
  }
  for (let i = 0; i <= GLASS_BAYS; i++) {
    const Z = wide * ((2 * i) / GLASS_BAYS - 1);
    build.box(0.16, archHeight(Z), 0.11, white, long + 0.05, 0, Z);
  }
}

/**
 * Builds the hall.
 */
export function buildArchedHall() {
  const { build } = startHouse('HORTEN-353');
  const { long, wide, spring, over } = HALL;
  const sheet = paint('#c6c4ba', { kind: 5, side: 2 });
  const lining = paint('#dedbd0', { side: 2 });
  const plaster = paint('#d9d5c8', { kind: 5, side: 2 });
  for (let i = 0; i < ARCH_PIECES; i++) {
    const [a, b] = [i, i + 1].map((n) => wide * ((2 * n) / ARCH_PIECES - 1));
    const [high, next] = [archHeight(a), archHeight(b)];
    const [back, front] = [-long - 0.3, long + over];
    build.face(
      sheet,
      [back, high + 0.22, a],
      [front, high + 0.22, a],
      [front, next + 0.22, b],
      [back, next + 0.22, b],
    );
    build.face(lining, [back, high, a], [front, high, a], [front, next, b], [back, next, b]);
    for (const X of [back, front])
      build.face(lining, [X, high, a], [X, next, b], [X, next + 0.22, b], [X, high + 0.22, a]);
  }
  for (const side of [-1, 1]) {
    build.box(long * 2, spring + 0.5, 0.25, plaster, 0, -0.5, side * wide);
    for (let X = -long + 2.3; X < long; X += 4.6)
      build.box(0.35, spring + 0.4, 0.7, plaster, X, -0.5, side * (wide + 0.2));
    for (let X = -long + 4.6; X < long - 2; X += 4.6)
      build.window('l', X, 1, 1.9, 1.6, side * (wide + 0.13), { columns: 3 });
  }
  fillGable(build, plaster, -long, -0.5);
  for (const Z of [-6, 0, 6]) build.window('g', Z, 3.2, 5, 2.2, -long - 0.02, { columns: 4, crossBars: 2 });
  glazeGable(build);
  build.obstruct(0, 0, long, wide + 0.2);
  build.finish();
}

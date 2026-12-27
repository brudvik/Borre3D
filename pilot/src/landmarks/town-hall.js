/**
 * @file The town hall, from the working drawings of 1958.
 */
import { createBuilder } from '../core/builder.js';
import { chimneyBrick, specialBox } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { buildStartMemorial } from './start-memorial.js';

/**
 * Main entrance facing the square.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
function addTownHallEntrance({ ny, B, build, whiteMat, O, concrete, br }) {
  const X = ny(12.2),
    Z = -B / 2,
    zg = 32.75;
  build.box(3.2, 2.75, 0.16, whiteMat, X, 33.65, Z - 0.06);
  build.window('l', X, 33.68, 36.2, 2.3, Z - 0.12, { ...O, columns: 4, crossBars: 0 });
  for (const u of [-0.35, 0.35]) build.box(0.05, 0.5, 0.08, paint('#c9a94c'), X + u * 0.4, 34.7, Z - 0.24);
  build.box(3.6, 0.16, 1.7, whiteMat, X, 36.45, Z - 0.85);
  build.box(3.4, 1.5, 1.5, concrete, X, 32.15, Z - 0.75);
  for (let i = 0; i < 5; i++) build.box(3.4, 1.4 - i * 0.17, 0.34, concrete, X, 32.08, Z - 1.67 - i * 0.34);
  for (const u of [-1.62, 1.62]) {
    build.box(0.05, 0.95, 0.05, br, X + u, 33.6, Z - 1.45);
    build.box(0.05, 0.05, 1.45, br, X + u, 34.5, Z - 0.75);
    build.box(0.05, 0.05, 2.1, br, X + u, 34.05, Z - 2.3, -0.46);
    build.box(0.05, 1, 0.05, br, X + u, 32.7, Z - 3.15);
  }
  build.obstruct(X, Z - 0.9, 1.8, 1.1);
}

/**
 * Balcony and the library entrance in the gable towards Raveien.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
function addTownHallBalcony({ L, build, concrete, O, br, whiteMat }) {
  const Z = -5.4,
    halfLength = L / 2;
  build.box(1.3, 0.18, 3, concrete, halfLength + 0.65, 37.5, Z);
  build.window('g', Z, 37.7, 39.95, 1.6, halfLength, { ...O, columns: 2 });
  for (let i = 0; i <= 14; i++)
    build.box(0.03, 0.95, 0.03, br, halfLength + 1.26, 37.68, Z - 1.46 + (i * 2.92) / 14);
  for (const q of [-1.46, 1.46]) {
    for (let i = 0; i < 6; i++) build.box(0.03, 0.95, 0.03, br, halfLength + 0.1 + i * 0.22, 37.68, Z + q);
    build.box(1.3, 0.06, 0.06, br, halfLength + 0.65, 38.6, Z + q);
  }
  build.box(0.06, 0.06, 3, br, halfLength + 1.26, 38.6, Z);
  build.window('g', -4.4, 31.4, 33.55, 2.6, halfLength - 0.05, { ...O, columns: 4 });
  build.box(1.4, 0.14, 3.4, whiteMat, halfLength + 0.7, 33.72, -4.4);
  build.box(1.6, 0.5, 3.2, concrete, halfLength + 0.8, 30.95, -4.4);
}

/**
 * The town hall: from the working drawings by Kristofer Lange and Eirik Nustad, 31 March 1958.
 * Heights are the elevations given in the drawings.
 */
export function buildTownHall() {
  const [x, y, t] = specialBox('herredshuset'),
    L = 33.5,
    B = 14.5,
    build = createBuilder(x, y, 0, t),
    br = paint('#3d2f28'),
    basementMat = paint('#5d5c59', { kind: 4 }),
    roofMat = paint('#3d434b', { kind: 3, side: 2 }),
    concrete = paint('#a5a39b', { kind: 4 }),
    whiteMat = paint('#e9e7df');
  const pl = canvasTexture(256, 256, (c, w) => {
    c.fillStyle = '#e6e3d8';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 1200; i++) {
      c.fillStyle = `rgba(${random() < 0.5 ? '120,115,100' : '255,255,250'},${random() * 0.06})`;
      c.fillRect(random() * w, random() * w, randomBetween(2, 12), randomBetween(2, 12));
    }
    c.fillStyle = '#aeaba0';
    c.fillRect(0, 0, 3, w);
    c.fillRect(0, 0, w, 3);
    c.fillStyle = '#f4f2ea';
    c.fillRect(3, 3, 2, w);
  });
  pl.wrapS = pl.wrapT = 1000;
  pl.repeat.set(1 / 1.66, 1 / 1.05);
  const wallMat = standardMaterial({ map: pl });
  build.box(L - 0.12, 3.1, B - 0.12, basementMat, 0, 30.8, 0);
  build.box(L, 6.6, B, wallMat, 0, 33.9, 0);
  build.obstruct(0, 0, L / 2 + 0.35, B / 2 + 0.35);
  const e = 0.5,
    roofX = L / 2 + e,
    roofZ = B / 2 + e,
    y0 = 40.46,
    yr = 43.4,
    r = (L - B) / 2;
  build.box(L + 2 * e, 0.2, B + 2 * e, whiteMat, 0, 40.3, 0);
  for (const q of [-1, 1]) {
    build.face(roofMat, [-roofX, y0, q * roofZ], [roofX, y0, q * roofZ], [r, yr, 0], [-r, yr, 0]);
    build.face(roofMat, [q * roofX, y0, -roofZ], [q * roofX, y0, roofZ], [q * r, yr, 0]);
  }
  build.box(L + 2 * e + 0.12, 0.1, 0.12, br, 0, 40.42, roofZ + 0.06);
  build.box(L + 2 * e + 0.12, 0.1, 0.12, br, 0, 40.42, -roofZ - 0.06);
  build.box(0.75, 1.5, 0.75, chimneyBrick, -L / 2 + 4.6, 41.5, -0.6);
  build.box(1.1, 0.7, 0.8, paint('#6d7276'), 1.2, 43.15, 0);
  const O = { trim: br, bars: br, columns: 2, sill: false },
    ny = (s) => L / 2 - (s * L) / 32.8,
    sv = (s) => -L / 2 + (s * L) / 32.8;
  for (let i = 0; i < 18; i++) {
    const s = 2.45 + i * 1.66;
    build.window('l', ny(s), 38.4, 39.9, 1.15, -B / 2, O);
    if (s < 10.3 || s > 14) build.window('l', ny(s), 35.27, 36.8, 1.15, -B / 2, O);
    if (s < 9.8) build.window('l', ny(s), 32.35, 33.45, 1.1, -B / 2 + 0.05, O);
    else if (s > 15.5 && i % 2)
      build.window('l', ny(s), 33.42, 33.82, 0.9, -B / 2 + 0.05, { ...O, columns: 1 });
    if (s < 19 || s > 22.4) {
      build.window('l', sv(s), 38.4, 39.9, 1.15, B / 2, O);
      build.window('l', sv(s), 35.27, 36.8, 1.15, B / 2, O);
      if (s > 22.4) build.window('l', sv(s), 32.35, 33.45, 1.1, B / 2 - 0.05, O);
      else if (i % 2) build.window('l', sv(s), 33.42, 33.82, 0.9, B / 2 - 0.05, { ...O, columns: 1 });
    }
  }
  build.window('l', sv(20.7), 34.2, 39.9, 2.7, B / 2, { ...O, columns: 4, crossBars: 6 });
  build.window('g', -0.15, 34.3, 39.9, 2.6, -L / 2, { ...O, columns: 3, crossBars: 6 });
  build.window('g', 3.6, 33.42, 33.82, 0.9, -L / 2 + 0.05, { ...O, columns: 1 });
  for (let i = 0; i < 6; i++) {
    const Z = 5.6 - i * 2.24;
    build.window('g', Z, 35.27, 36.8, 1.25, L / 2, O);
    if (i < 5) build.window('g', Z, 38.4, 39.9, 1.25, L / 2, O);
    if (i < 4) build.window('g', Z, 32.3, 33.5, 1.25, L / 2 - 0.05, O);
  }
  addTownHallEntrance({ ny, B, build, whiteMat, O, concrete, br });
  addTownHallBalcony({ L, build, concrete, O, br, whiteMat });
  for (const X of [-L / 2 + 0.25, -3, 8.2, L / 2 - 0.25])
    for (const q of [-1, 1]) build.box(0.1, 6.9, 0.1, br, X, 33.5, q * (B / 2 + 0.08));
  build.finish();
  buildStartMemorial();
}

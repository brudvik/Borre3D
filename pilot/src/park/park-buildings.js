/**
 * @file Stone fence, gate, log house and the cottages by the shore.
 */
import { createBuilder } from '../core/builder.js';
import { plinthStone, registerBox } from '../core/building-parts.js';
import { SCENE } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { scatterStones } from './park-helpers.js';

/**
 * The houses by Steinbrygga: footprints from today's map, colours and windows are assumed.
 *
 * @param {string} name - name of the house
 * @param {string} wallColour - CSS colour of the walls
 * @param {string} roofColour - CSS colour of the roof
 * @param {number} eaves - height of the eaves
 * @param {boolean} hipped - hipped roof
 */
export function addCottage(name, wallColour, roofColour, eaves, hipped) {
  const [x, y, angle, length, width, , height] = registerBox(name),
    z = groundHeight(x, y) + 0.3,
    build = createBuilder(x, y, z, angle),
    wallMat = paint(wallColour, { kind: 2, side: 2 }),
    roofMat = paint(roofColour, { kind: 3, side: 2 }),
    whiteMat = paint('#f1efe6'),
    halfLength = length / 2,
    halfWidth = width / 2;
  build.box(length + 0.1, 1.5, width + 0.1, plinthStone, 0, -1.5, 0);
  for (const e of [-1, 1])
    build.face(
      wallMat,
      [-halfLength, 0, e * halfWidth],
      [halfLength, 0, e * halfWidth],
      [halfLength, eaves, e * halfWidth],
      [-halfLength, eaves, e * halfWidth],
    );
  for (const X of [-halfLength, halfLength])
    build.face(
      wallMat,
      [X, 0, -halfWidth],
      [X, 0, halfWidth],
      [X, eaves, halfWidth],
      [X, height, 0],
      [X, eaves, -halfWidth],
    );
  build.gableRoof(roofMat, -halfLength, halfLength, 0, halfWidth, eaves, height, 0.4, 0.4);
  for (const X of [-halfLength - 0.4, halfLength + 0.4])
    build.bargeboards(whiteMat, X, 0, halfWidth, eaves, height, 0.4);
  const O = { columns: 2, crossBars: 2 },
    n2 = Math.max(1, Math.round(length / 3.2)),
    y0 = eaves > 4 ? 1 : 0.85;
  for (let i = 0; i < n2; i++) {
    const a = -halfLength + ((i + 0.5) * length) / n2;
    for (const e of [-1, 1]) {
      if (!(e > 0 && i == 0)) build.window('l', a, y0, y0 + 1.15, 0.95, e * halfWidth, O);
      else {
        build.box(1.05, 2.05, 0.09, whiteMat, a, 0, halfWidth + 0.02);
        build.box(0.85, 1.95, 0.1, paint('#4f5e52'), a, 0, halfWidth + 0.05);
        build.box(1.3, 0.2, 0.8, plinthStone, a, -0.28, halfWidth + 0.45);
      }
      if (eaves > 4) build.window('l', a, eaves - 1.6, eaves - 0.4, 0.95, e * halfWidth, O);
    }
  }
  for (const X of [-halfLength, halfLength]) {
    build.window('g', 0, y0, y0 + 1.15, 1, X, O);
    if (height > 5.5) build.window('g', 0, eaves + 0.1, eaves + 1.1, 0.8, X, O);
  }
  if (length > 8)
    build.box(0.55, 1.3, 0.55, paint('#86503f', { kind: 4 }), halfLength * 0.3, height - 0.5, 0);
  build.finish();
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
}

/**
 * The stone fence along the park, visible as a ridge in the lidar data.
 */
export function buildParkFence() {
  const l = [];
  for (const m of SCENE.parkWalls)
    for (let i = 0; i < m.length - 1; i++) {
      const [a, b] = [m[i], m[i + 1]],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        r = Math.atan2(b[1] - a[1], b[0] - a[0]),
        cos = Math.cos(r),
        sin = Math.sin(r);
      for (let k = 0.35; k < d; k += 0.72) {
        const x = a[0] + cos * k,
          y = a[1] + sin * k,
          z = groundHeight(x, y);
        for (const e of [-0.2, 0.2])
          l.push([
            x - sin * e,
            y + cos * e,
            z + 0.16,
            randomBetween(0.75, 1.15),
            randomBetween(0.5, 0.75),
            randomBetween(0.5, 0.75),
            r + randomBetween(-0.3, 0.3),
          ]);
        l.push([
          x + randomBetween(-0.2, 0.2),
          y,
          z + 0.52,
          randomBetween(0.7, 1.1),
          randomBetween(0.4, 0.62),
          randomBetween(0.5, 0.8),
          r + randomBetween(-0.3, 0.3),
        ]);
      }
      for (let k = 1.5; k < d + 1.5; k += 3)
        obstacles.push([a[0] + cos * Math.min(k, d), a[1] + sin * Math.min(k, d), r, 1.6, 0.55]);
    }
  scatterStones(l, '#96948b');
}

/**
 * The entrance: pillars of large stones and wooden gates.
 */
export function buildParkGate() {
  const x = 619,
    y = 181.2,
    t = -0.314,
    z = groundHeight(x, y),
    build = createBuilder(x, y, z, t),
    wood = paint('#6d5a45', { kind: 1 }),
    l = [],
    w = (X, Z) => [x + Math.cos(t) * X + Math.sin(t) * Z, y + Math.sin(t) * X - Math.cos(t) * Z];
  for (const e of [-1, 1]) {
    const [a, q] = w(0, e * 2.7),
      h = groundHeight(a, q);
    l.push(
      [a, q, h + 0.75, 1.55, 2.1, 1.35, t],
      [a + 0.03, q + 0.02, h + 1.72, 1.3, 0.75, 1.2, t + 0.4],
      [a + 0.75, q + e * 0.35, h + 0.2, 0.9, 0.7, 0.8],
    );
    obstacles.push([a, q, t, 0.8, 0.8]);
    for (const Y of [0.3, 0.62, 0.94, 1.2]) build.box(2.05, 0.09, 0.05, wood, 1.35, Y, e * 2.05);
    for (const X of [0.38, 1.35, 2.33]) build.box(0.09, 1.12, 0.07, wood, X, 0.2, e * 2.05);
    build.box(2.2, 0.08, 0.05, wood, 1.35, 0.72, e * 2.05, 0, 0, 0.42);
  }
  build.finish();
  scatterStones(l, '#8f8c84');
}

/**
 * The log house: footprint from today's map, turf roof and gallery from an undated picture.
 */
export function buildLogHouse() {
  const [x, y, angle, length, width] = registerBox('park_hus'),
    z = groundHeight(x, y) + 0.35,
    build = createBuilder(x, y, z, angle),
    tm = paint('#5a4532', { kind: 2, side: 2 }),
    darkMat = paint('#3d2f24'),
    whiteMat2 = paint('#e9e4d6'),
    halfLength = length / 2,
    halfWidth = width / 2,
    eaves = 2.35,
    ridge = 4.4,
    v = halfWidth - 2.3;
  const turf = canvasTexture(256, 256, (c, W) => {
    c.fillStyle = '#5f7038';
    c.fillRect(0, 0, W, W);
    for (let i = 0; i < 5200; i++) {
      c.fillStyle = [
        'rgba(120,138,70,.55)',
        'rgba(52,64,30,.5)',
        'rgba(150,140,80,.35)',
        'rgba(80,98,44,.6)',
      ][i % 4];
      c.fillRect(random() * W, random() * W, randomBetween(1, 3), randomBetween(3, 11));
    }
  });
  turf.wrapS = turf.wrapT = 1000;
  turf.repeat.set(0.3, 0.3);
  const roofMat = standardMaterial({ map: turf, side: 2, kind: 4 });
  build.box(length + 0.1, 1.4, width + 0.1, plinthStone, 0, -1.45, 0);
  const slope = (ridge - eaves) / halfWidth,
    whiteMat = eaves + slope * (halfWidth - v);
  build.face(
    tm,
    [-halfLength, 0, -halfWidth],
    [halfLength, 0, -halfWidth],
    [halfLength, eaves, -halfWidth],
    [-halfLength, eaves, -halfWidth],
  );
  build.face(
    tm,
    [-halfLength, 0, v],
    [halfLength, 0, v],
    [halfLength, whiteMat, v],
    [-halfLength, whiteMat, v],
  );
  for (const X of [-halfLength, halfLength])
    build.face(tm, [X, 0, -halfWidth], [X, 0, v], [X, whiteMat, v], [X, ridge, 0], [X, eaves, -halfWidth]);
  build.gableRoof(roofMat, -halfLength, halfLength, 0, halfWidth, eaves + 0.12, ridge + 0.12, 0.5, 0.5);
  build.gableRoof(darkMat, -halfLength, halfLength, 0, halfWidth, eaves - 0.04, ridge - 0.04, 0.5, 0.5);
  for (const X of [-halfLength - 0.5, halfLength + 0.5])
    build.bargeboards(darkMat, X, 0, halfWidth, eaves + 0.12, ridge + 0.12, 0.5);
  for (const e of [-1, 1])
    build.box(length + 1, 0.2, 0.1, darkMat, 0, eaves - 0.5 * slope + 0.05, e * (halfWidth + 0.5));
  for (let i = 0; i < 7; i++) {
    const X = -halfLength + 0.12 + (i * (length - 0.24)) / 6;
    build.box(0.2, eaves - 0.1, 0.2, darkMat, X, 0, halfWidth - 0.15);
    if (i != 3 && i < 6)
      build.box((length - 0.24) / 6, 0.09, 0.07, darkMat, X + (length - 0.24) / 12, 0.85, halfWidth - 0.15);
  }
  build.box(length, 0.22, 0.2, darkMat, 0, eaves - 0.22, halfWidth - 0.15);
  for (const X of [-halfLength, halfLength])
    for (let i = 0; i < 8; i++)
      for (const Z of [-halfWidth, v])
        build.box(0.3, 0.17, 0.17, tm, X + Math.sign(X) * 0.12, 0.08 + i * 0.29, Z);
  const O = { trim: whiteMat2, columns: 2, crossBars: 1 };
  for (const a of [-6.2, -3.4, 3.4, 6.2]) {
    build.window('l', a, 0.85, 1.85, 1.05, v, O);
    build.window('l', a, 0.85, 1.85, 1.05, -halfWidth, O);
  }
  for (const X of [-halfLength, halfLength]) build.window('g', -1, 0.85, 1.9, 1.1, X, O);
  build.box(1, 2, 0.09, darkMat, 0, 0, v + 0.03);
  build.box(1.7, 0.22, 1, plinthStone, 0, -0.3, halfWidth + 0.5);
  build.box(0.9, 1.7, 0.9, plinthStone, -2.4, ridge - 0.6, -0.3);
  build.finish();
  build.obstruct(0, (v - halfWidth) / 2, halfLength + 0.35, (v + halfWidth) / 2 + 0.35);
}

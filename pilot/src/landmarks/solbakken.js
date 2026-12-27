/**
 * @file Solbakken, Kirkebakken 11.
 */
import { createBuilder } from '../core/builder.js';
import { chimney, foundationStone, placeSign, specialBox, wallBox } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';

/**
 * The gable with the entrance.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
function addSolbakkenGable({ halfWidth, eaves, build, wallMat, roofMat, trim, darkMat, O, bl, metal }) {
  const c = -2.55,
    g = 2.05,
    Z = halfWidth + 0.45,
    e0 = eaves - 0.1,
    top = eaves + 1.35,
    q = 0.65,
    slope = (top - e0) / g;
  build.face(wallMat, [c - g, -0.05, Z], [c + g, -0.05, Z], [c + g, e0, Z], [c, top, Z], [c - g, e0, Z]);
  for (const e of [-1, 1]) {
    build.face(
      wallMat,
      [c + e * g, -0.05, Z],
      [c + e * g, -0.05, halfWidth],
      [c + e * g, e0, halfWidth],
      [c + e * g, e0, Z],
    );
    const yk = e0 - q * slope + 0.1;
    build.face(
      roofMat,
      [c + e * (g + q), yk, Z + 0.7],
      [c, top + 0.1, Z + 0.7],
      [c, top + 0.1, 1.6],
      [c + e * (g + q), yk, halfWidth - 0.9],
    );
    const n = Math.hypot(g + q, (g + q) * slope);
    build.box(
      n + 0.08,
      0.22,
      0.07,
      trim,
      c + (e * (g + q)) / 2,
      (yk + top) / 2 - 0.1,
      Z + 0.71,
      0,
      0,
      -e * Math.atan(slope),
    );
    build.box(0.12, 0.12, 0.8, darkMat, c + e * (g - 0.1), e0 - 0.35, Z + 0.35, 0.6);
  }
  build.box(0.1, 0.55, 0.07, trim, c, top - 0.5, Z + 0.72);
  build.box(2 * g + 0.1, 0.14, 0.08, darkMat, c, 3, Z);
  build.window('l', c + 0.1, 3.75, 5.3, 1.15, Z, { ...O, crossBars: 3 });
  build.box(1.5, 2.5, 0.08, trim, c + 0.1, 0.1, Z);
  build.box(1.22, 2.32, 0.08, bl, c + 0.1, 0.1, Z + 0.04);
  for (const [u, v] of [
    [-0.3, 0.25],
    [0.3, 0.25],
    [-0.3, 1.05],
    [0.3, 1.05],
  ]) {
    build.box(0.42, 0.7, 0.03, trim, c + 0.1 + u, 0.15 + v, Z + 0.08);
    build.box(0.32, 0.6, 0.03, bl, c + 0.1 + u, 0.2 + v, Z + 0.095);
  }
  build.face(
    metal,
    [c - 2, 2.72, Z + 1.35],
    [c + 2.2, 2.72, Z + 1.35],
    [c + 1.3, 3.5, Z + 0.02],
    [c - 1.1, 3.5, Z + 0.02],
  );
  build.face(metal, [c - 2, 2.72, Z + 1.35], [c - 2, 2.72, Z], [c - 1.1, 3.5, Z + 0.02]);
  build.face(metal, [c + 2.2, 2.72, Z + 1.35], [c + 2.2, 2.72, Z], [c + 1.3, 3.5, Z + 0.02]);
  build.box(4.2, 0.1, 0.07, darkMat, c + 0.1, 2.65, Z + 1.33);
  for (const e of [-1.5, 1.7]) build.box(0.12, 0.12, 1.7, darkMat, c + e, 2.0, Z + 0.62, -0.8);
  build.box(2.6, 0.22, 1.3, foundationStone, c + 0.1, -0.14, Z + 0.6);
  build.box(2.6, 0.3, 0.4, foundationStone, c + 0.1, -0.42, Z + 1.4);
}

/**
 * Solbakken, Kirkebakken 11, where Erik Bryn Hesselberg was a tenant: from fb_263, fb_022 and the
 * house as it stands today.
 */
export function buildSolbakken() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('solbakken'),
    build = createBuilder(x, y, base, angle),
    wallMat = paint('#86392f', { kind: 1, side: 2 }),
    trim = paint('#dcc37c'),
    bl = paint('#2f55a0'),
    roofMat = paint('#8a4f42', { kind: 3, side: 2 }),
    darkMat = paint('#54241f'),
    metal = paint('#4f5557', { side: 2 }),
    O = { trim, bars: bl, columns: 2, crossBars: 2 },
    halfWidth = width / 2,
    halfLength = length / 2,
    o = 0.7;
  build.box(length + 0.06, 1.8, width + 0.06, foundationStone, 0, -1.72, 0);
  wallBox(build, wallMat, -halfLength, halfLength, -halfWidth, halfWidth, eaves);
  build.box(length + 0.14, 0.14, width + 0.14, darkMat, 0, 3, 0);
  {
    const yy = eaves - 0.25,
      r = halfWidth - halfLength;
    for (const e of [-1, 1]) {
      build.face(
        roofMat,
        [e * (halfLength + o), yy, -halfWidth - o],
        [e * (halfLength + o), yy, halfWidth + o],
        [0, ridge, r],
        [0, ridge, -r],
      );
      build.face(
        roofMat,
        [-halfLength - o, yy, e * (halfWidth + o)],
        [halfLength + o, yy, e * (halfWidth + o)],
        [0, ridge, e * r],
      );
      build.box(length + 2 * o, 0.16, 0.07, darkMat, 0, yy - 0.14, e * (halfWidth + o));
      build.box(0.07, 0.16, width + 2 * o, darkMat, e * (halfLength + o), yy - 0.14, 0);
    }
    build.box(length + 2 * o - 0.1, 0.05, width + 2 * o - 0.1, paint('#6b3a30'), 0, yy - 0.1, 0);
  }
  addSolbakkenGable({ halfWidth, eaves, build, wallMat, roofMat, trim, darkMat, O, bl, metal });
  build.window('l', 1.95, 3.7, 5.35, 1.75, halfWidth, { ...O, columns: 3, crossBars: 2 });
  build.window('l', 1.95, 0.95, 2.6, 1.75, halfWidth, { ...O, columns: 3, crossBars: 2 });
  build.window('g', 3.6, 1.7, 2.3, 0.7, halfLength, { ...O, crossBars: 0 });
  for (const Z of [-3.4, 0.4])
    for (const f of [0, 1]) build.window('g', Z, 0.95 + f * 2.8, 2.5 + f * 2.8, 1.1, halfLength, O);
  for (const a of [-2.4, 2.2])
    for (const f of [0, 1]) build.window('l', a, 0.95 + f * 2.8, 2.5 + f * 2.8, 1.1, -halfWidth, O);
  for (const Z of [-3.8])
    for (const f of [0, 1]) build.window('g', Z, 0.95 + f * 2.8, 2.5 + f * 2.8, 1.1, -halfLength, O);
  chimney(build, -0.4, -0.9, ridge - 0.5, 1.7);
  chimney(build, 0.9, 0.6, ridge - 0.5, 1.3, 0.5);
  // the low wing to the west
  const X0 = -halfLength - 4.9,
    X1 = -halfLength,
    centreZ = 2.2,
    fw = 3.9,
    h1 = 3.05,
    h2 = 5.5;
  {
    const c = build;
    c.box(4.96, 1.8, 2 * fw + 0.06, foundationStone, (X0 + X1) / 2, -1.72, centreZ);
    for (const e of [-1, 1])
      c.face(
        wallMat,
        [X0, 0, centreZ + e * fw],
        [X1, 0, centreZ + e * fw],
        [X1, h1, centreZ + e * fw],
        [X0, h1, centreZ + e * fw],
      );
    c.face(
      wallMat,
      [X0, 0, centreZ - fw],
      [X0, 0, centreZ + fw],
      [X0, h1, centreZ + fw],
      [X0, h2, centreZ],
      [X0, h1, centreZ - fw],
    );
    c.gableRoof(roofMat, X0, X1 - 0.4, centreZ, fw, h1, h2, 0.5, 0.5);
    c.bargeboards(trim, X0 - 0.5, centreZ, fw, h1, h2, 0.5);
    c.window('l', (X0 + X1) / 2, 0.9, 2.5, 1.75, centreZ + fw, { ...O, columns: 3 });
    c.window('g', centreZ, 0.9, 2.4, 1.2, X0, O);
    c.window('l', (X0 + X1) / 2, 0.95, 2.4, 1.1, centreZ - fw, O);
  }
  const vm = canvasTexture(512, 512, (c, W) => {
      c.fillStyle = '#000';
      c.fillRect(0, 0, W, W);
      for (let i = 0; i < 900; i++) {
        const X = random() * W,
          Y = W - Math.pow(random(), 1.5) * W * (0.62 + 0.36 * Math.sin(X * 0.021 + 1) * Math.sin(X * 0.013));
        c.fillStyle = '#fff';
        c.beginPath();
        c.ellipse(X, Y, randomBetween(9, 17), randomBetween(7, 12), random() * 3, 0, 7);
        c.fill();
      }
    }),
    vk = canvasTexture(512, 512, (c, W) => {
      c.fillStyle = '#4e6b3a';
      c.fillRect(0, 0, W, W);
      for (let i = 0; i < 2200; i++) {
        c.fillStyle = ['#5d7d43', '#446033', '#6f8f50', '#3a522c'][i % 4];
        c.beginPath();
        c.ellipse(random() * W, random() * W, randomBetween(8, 15), randomBetween(6, 10), random() * 3, 0, 7);
        c.fill();
      }
    });
  vm.encoding = THREE.LinearEncoding;
  const instances = standardMaterial({ map: vk, alphaMap: vm, alphaTest: 0.5, side: 2 });
  for (const [W, H, X, Z, r] of [
    [1.6, 3.1, -halfLength - 0.7, centreZ + fw + 0.14, 0],
    [1.5, 3.3, 0.35, halfWidth + 0.14, 0],
    [1.4, 2.4, 3.8, halfWidth + 0.14, 0],
    [4, 4.5, halfLength + 0.14, -2, Math.PI / 2],
  ])
    placeSign(new THREE.PlaneGeometry(W, H), instances, x, y, base, angle, X, H / 2, Z, r);
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
  build.obstruct(-2.55, halfWidth + 0.5, 2.2, 0.5);
  build.obstruct((X0 + X1) / 2, centreZ, 2.8, fw + 0.35);
  build.finish();
}

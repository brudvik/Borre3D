/**
 * @file Benches and signs, the small road triangle, the notice board and the kiosk.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, specialBox, wallBox, whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addBox, addMesh, buildGeometry } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { windowMaterial } from '../core/window-glass.js';

/**
 * The small triangle with the road sign at the crossroads.
 */
export function buildRoadTriangle() {
  const T = [
      [21.6, -6.5],
      [11.3, -10.4],
      [14.35, -15.4],
    ],
    mx = (T[0][0] + T[1][0] + T[2][0]) / 3,
    my = (T[0][1] + T[1][1] + T[2][1]) / 3,
    N = 14,
    positions = [],
    uvs = [],
    pt = (i, j) => {
      const u = i / N,
        v = j / N,
        w = 1 - u - v,
        x = T[0][0] * u + T[1][0] * v + T[2][0] * w,
        y = T[0][1] * u + T[1][1] * v + T[2][1] * w;
      return [x, groundHeight(x, y) + 0.05 + Math.min(u, v, w) * 0.35, -y];
    },
    ad = (q) => {
      positions.push(...q);
      uvs.push(q[0] * 0.4, q[2] * 0.4);
    };
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N - i; j++) {
      ad(pt(i, j));
      ad(pt(i + 1, j));
      ad(pt(i, j + 1));
      if (i + j < N - 1) {
        ad(pt(i + 1, j));
        ad(pt(i + 1, j + 1));
        ad(pt(i, j + 1));
      }
    }
  const jo = canvasTexture(256, 256, (c, w) => {
    c.fillStyle = '#75684f';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = ['rgba(70,58,42,.5)', 'rgba(140,126,98,.4)', 'rgba(92,112,58,.55)'][i % 3];
      c.fillRect(random() * w, random() * w, randomBetween(1, 6), randomBetween(1, 5));
    }
  });
  jo.wrapS = jo.wrapT = 1000;
  const o = addMesh(buildGeometry(positions, uvs), standardMaterial({ map: jo, side: 2, kind: 4 }));
  o.castShadow = false;
  const K = [];
  for (let i = 0; i < 3; i++) {
    const a = T[i],
      q = T[(i + 1) % 3],
      d = Math.hypot(q[0] - a[0], q[1] - a[1]),
      r = Math.atan2(q[1] - a[1], q[0] - a[0]);
    for (let k = 0.25; k < d; k += 0.52)
      K.push([a[0] + ((q[0] - a[0]) * k) / d, a[1] + ((q[1] - a[1]) * k) / d, r]);
  }
  const instances = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.48, 0.22, 0.18),
      paint('#918f88', { kind: 4 }),
      K.length,
    ),
    dummy = new THREE.Object3D();
  K.forEach(([x, y, r], i) => {
    dummy.position.set(x, groundHeight(x, y) + randomBetween(-0.02, 0.02), -y);
    dummy.rotation.set(0, r + randomBetween(-0.03, 0.03), 0);
    dummy.updateMatrix();
    instances.setMatrixAt(i, dummy.matrix);
  });
  instances.castShadow = instances.receiveShadow = true;
  instances.frustumCulled = false;
  scene.add(instances);
}

/**
 * The kiosk on Raveien: yellow with a red roof (fb_092). Hatch and sign are simplified, the sign
 * carries no text.
 */
export function buildKiosk() {
  const [x, y, angle, length, width, base, eaves, ridge] = specialBox('kiosk'),
    build = createBuilder(x, y, base, angle),
    wallMat = paint('#e8dcab', { kind: 1, side: 2 }),
    trim = paint('#f1efe6'),
    roofMat = paint('#93403a', { kind: 3, side: 2 }),
    ro = paint('#a5483c'),
    halfLength = length / 2,
    halfWidth = width / 2;
  build.box(length + 0.1, 0.9, width + 0.1, foundationStone, 0, -0.85, 0);
  wallBox(build, wallMat, -halfLength, halfLength, -halfWidth, halfWidth, eaves);
  gables(build, wallMat, -halfLength, halfLength, halfWidth, eaves, ridge);
  build.gableRoof(roofMat, -halfLength, halfLength, 0, halfWidth, eaves, ridge, 0.4, 0.45);
  for (const X of [-halfLength - 0.45, halfLength + 0.45])
    build.bargeboards(trim, X, 0, halfWidth, eaves, ridge, 0.4);
  build.window('g', 0.2, 1.05, 2.05, 2.3, halfLength, {
    trim,
    columns: 3,
    glass: windowMaterial(1),
    sill: false,
  });
  build.box(0.45, 0.06, 2.7, trim, halfLength + 0.22, 0.95, 0.2);
  build.box(0.8, 0.06, 2.9, ro, halfLength + 0.42, 2.18, 0.2, 0, 0, -0.22);
  build.window('l', halfLength - 1.1, 1.05, 2, 1.2, halfWidth, {
    trim,
    columns: 2,
    glass: windowMaterial(1),
  });
  build.box(0.62, 0.62, 0.04, ro, halfLength - 2.2, 1.2, halfWidth + 0.03);
  build.window('l', -halfLength + 1, 1.15, 1.95, 0.8, halfWidth, { trim });
  build.box(0.95, 2, 0.08, ro, -halfLength + 1.4, 0.02, -halfWidth - 0.03);
  build.box(0.06, 2.9, 0.06, trim, halfLength + 1, -0.2, halfWidth + 0.2);
  build.box(0.07, 0.6, 0.6, paint('#efe3b0'), halfLength + 1, 2.6, halfWidth + 0.2);
  build.obstruct(0, 0, halfLength + 0.35, halfWidth + 0.35);
  build.finish();
  for (let i = 0; i < 6; i++) {
    const X = -137 + i * 1.7,
      Y = -218.2 + i * 0.35,
      k = addMesh(paintedStone(i), whitePaint);
    k.position.set(X, groundHeight(X, Y) + 0.07, -Y);
    k.rotation.y = i * 2;
  }
}

/**
 * The shape of a stone from the beach, painted white and dug halfway into the ground.
 *
 * @param {number} i - number that gives each stone its own shape
 */
function paintedStone(i) {
  const stone = new THREE.IcosahedronGeometry(0.25, 3);
  const points = stone.attributes.position;
  for (let j = 0; j < points.count; j++) {
    const [x, y, z] = [points.getX(j), points.getY(j), points.getZ(j)];
    const bump =
      1 + 0.09 * Math.sin(x * 11 + i) + 0.08 * Math.sin(z * 13 + i * 2) + 0.05 * Math.sin(y * 17 + i);
    points.setXYZ(j, x * bump * (1.05 + (i % 3) * 0.1), y * bump * 0.72, z * bump);
  }
  return stone;
}

/**
 * The notice board the residents' association put up in the triangle (Borreminne 2016). Its shape
 * is assumed.
 */
export function buildNoticeBoard() {
  const x = 16.7,
    y = -11.3,
    t = -1.2,
    build = createBuilder(x, y, groundHeight(x, y), t),
    tr = paint('#5d4937', { kind: 1 });
  for (const e of [-0.62, 0.62]) build.box(0.1, 2.05, 0.1, tr, e, -0.1, 0);
  build.box(1.3, 0.9, 0.05, paint('#7b6248', { kind: 1 }), 0, 0.95, 0);
  build.gableRoof(paint('#4a3b30', { side: 2 }), -0.7, 0.7, 0, 0.2, 1.9, 2.02, 0.05, 0.06);
  for (const e of [1, -1])
    for (const [X, Y, w, h, f] of [
      [-0.36, 1.36, 0.36, 0.42, '#efeada'],
      [0.08, 1.42, 0.3, 0.24, '#e8dfc2'],
      [0.42, 1.3, 0.26, 0.36, '#f3f0e6'],
      [0.04, 1.05, 0.34, 0.24, '#e9e4d2'],
    ])
      build.box(w, h, 0.012, paint(f), X, Y - 0.1, e * 0.032);
  build.finish();
  build.obstruct(0, 0, 0.7, 0.15);
}

/**
 * Places benches and the road sign.
 *
 * @param {THREE.Material} whitePaint - white paint
 */
export function buildBenchesAndSign(whitePaint) {
  const addBench = (x, y, r) => {
    const z = groundHeight(x, y);
    addBox(x, y, z + 0.42, 1.7, 0.06, 0.45, r, whitePaint);
    const o = addBox(
      x - Math.sin(r) * -0.22,
      y - Math.cos(r) * 0.0 + 0.0,
      z + 0.55,
      1.7,
      0.4,
      0.05,
      r,
      whitePaint,
    );
    for (const e of [-0.7, 0.7])
      addBox(x + Math.cos(r) * e, y + Math.sin(r) * e, z, 0.07, 0.45, 0.4, r, whitePaint);
  };
  addBench(12.6, -36.3, 0.7);
  addBench(17.6, -37.4, -0.3);
  addBench(10.6, -15.4, 0.35);
  const sx = 14.4,
    sy = -10.4,
    sz = groundHeight(sx, sy);
  addBox(sx, sy, sz, 0.09, 2.3, 0.09, 0, paint('#4c4a45'));
  for (const [X, Y, Z, r, t] of [
    [0.5, 0.2, 2.05, 0.4, 'Kirkebakken'],
    [-0.45, 0.05, 1.65, 0.1, ''],
  ]) {
    addBox(sx + X, sy + Y, sz + Z, 1.25, 0.32, 0.05, r, paint('#e0b53a'));
    if (!t) continue;
    const c = canvasTexture(512, 132, (q, w, h) => {
      q.fillStyle = '#e0b53a';
      q.fillRect(0, 0, w, h);
      q.strokeStyle = '#1d1b17';
      q.lineWidth = 7;
      q.strokeRect(6, 6, w - 12, h - 12);
      q.fillStyle = '#1d1b17';
      q.font = '600 78px Arial,sans-serif';
      q.textAlign = 'center';
      q.textBaseline = 'middle';
      q.fillText(t, w / 2, h / 2 + 5, w - 50);
    });
    for (const e of [0, 1]) {
      const o = addMesh(new THREE.PlaneGeometry(1.24, 0.31), standardMaterial({ map: c }), false, false),
        a = r + e * Math.PI;
      o.position.set(sx + X + Math.sin(a) * 0.032, sz + Z + 0.16, -(sy + Y - Math.cos(a) * 0.032));
      o.rotation.y = a;
    }
  }
}

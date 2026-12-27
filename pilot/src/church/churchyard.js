/**
 * @file The gate in the churchyard wall, the steps over it, and the gravestones.
 */
import { distanceToPath } from './churchyard-paths.js';
import { createBuilder } from '../core/builder.js';
import { foundationStone } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles, sharedDummy } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';

/**
 * The gate in the churchyard wall: two stone pillars under one tiled roof (postcard from the 1950s;
 * colours from today's gate).
 */
export function buildChurchGate() {
  const x = 38.2,
    y = -12.4,
    t = Math.atan2(-15.5, 1.2),
    z = groundHeight(x, y) - 0.1,
    build = createBuilder(x, y, z, t),
    tm = paint('#80564a', { kind: 3, side: 2 }),
    wood = paint('#4b3b31');
  const st = canvasTexture(256, 512, (c, w, h) => {
    c.fillStyle = '#6f706d';
    c.fillRect(0, 0, w, h);
    let Y = 0;
    while (Y < h) {
      const H = randomBetween(44, 78);
      let X = -randomBetween(0, 60);
      while (X < w) {
        const W = randomBetween(60, 130),
          l = randomBetween(38, 55);
        c.fillStyle = `hsl(${randomBetween(35, 60)},${randomBetween(2, 7)}%,${l}%)`;
        c.beginPath();
        c.rect(X + 4, Y + 4, W - 8, H - 8);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.08)';
        c.fillRect(X + 4, Y + 4, W - 8, 7);
        X += W;
      }
      Y += H;
    }
  });
  st.wrapS = st.wrapT = 1000;
  st.repeat.set(0.7, 0.35);
  const sm = standardMaterial({ map: st, kind: 4 });
  for (const e of [-1, 1]) {
    build.box(1, 2.25, 1, sm, e * 2, -0.3, 0);
    build.box(1.12, 0.12, 1.12, sm, e * 2, 1.92, 0);
    build.obstruct(e * 2, 0, 0.62, 0.62);
  }
  build.box(5.2, 0.16, 0.16, wood, 0, 2.04, 0.38);
  build.box(5.2, 0.16, 0.16, wood, 0, 2.04, -0.38);
  for (const X of [-2.45, -1.5, 0, 1.5, 2.45]) {
    build.box(0.1, 0.1, 1.5, wood, X, 2.18, 0);
    build.box(0.1, 0.62, 0.1, wood, X, 2.2, 0);
  }
  build.gableRoof(tm, -2.6, 2.6, 0, 0.62, 2.3, 2.95, 0.28, 0.12);
  for (const X of [-2.55, 2.55]) {
    build.face(wood, [X, 2.2, -0.62], [X, 2.2, 0.62], [X, 2.92, 0]);
    build.bargeboards(wood, X + Math.sign(X) * 0.15, 0, 0.62, 2.3, 2.95, 0.28);
  }
  build.box(5.4, 0.12, 0.22, tm, 0, 2.97, 0);
  build.finish();
  // the flagstone walk up to the main door
  const l = [
      [35.4, -13.2],
      [38.2, -12.4],
      [44, -10.6],
      [64.5, -8.3],
      [68.4, -8],
    ],
    P = [];
  for (let i = 0; i < l.length - 1; i++) {
    const [a, q] = [l[i], l[i + 1]],
      d = Math.hypot(q[0] - a[0], q[1] - a[1]),
      r = Math.atan2(q[1] - a[1], q[0] - a[0]);
    for (let k = 0; k < d; k += 0.62)
      for (const e of [-0.58, 0, 0.58])
        P.push([
          a[0] + ((q[0] - a[0]) * k) / d - Math.sin(r) * e + randomBetween(-0.05, 0.05),
          a[1] + ((q[1] - a[1]) * k) / d + Math.cos(r) * e + randomBetween(-0.05, 0.05),
          r,
        ]);
  }
  const instances = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.08, 7),
      paint('#83847f', { kind: 4 }),
      P.length,
    ),
    dummy = new THREE.Object3D(),
    tint = new THREE.Color();
  P.forEach(([a, q, r], i) => {
    dummy.position.set(a, groundHeight(a, q) + 0.012 + random() * 0.012, -q);
    dummy.rotation.set(0, r + randomBetween(-0.4, 0.4), 0);
    dummy.scale.set(randomBetween(0.8, 1.1), 1, randomBetween(0.72, 0.92));
    dummy.updateMatrix();
    instances.setMatrixAt(i, dummy.matrix);
    instances.setColorAt(i, tint.setHSL(0.12, 0.05, randomBetween(0.62, 0.95)));
  });
  instances.receiveShadow = true;
  instances.frustumCulled = false;
  scene.add(instances);
}

/**
 * The stone steps over the wall to the south, visible in the aerial photo.
 */
export function buildWallSteps() {
  const x = 75.3,
    y = -43.8,
    t = Math.atan2(-4, 30),
    build = createBuilder(x, y, 0, t),
    n = 6,
    southZ = groundHeight(x + 0.3, y - 2.6),
    northZ = groundHeight(x - 0.3, y + 2.6),
    topZ = groundHeight(x, y) + 1.02;
  for (const [e, z0] of [
    [1, southZ],
    [-1, northZ],
  ])
    for (let i = 0; i < n; i++) {
      const h = ((topZ - z0) * (i + 1)) / n + 0.4;
      build.box(2.7, h, 0.36, foundationStone, 0, z0 - 0.4, e * (0.28 + 0.34 * (n - 1 - i) + 0.17));
    }
  build.box(2.7, 1.3, 0.6, foundationStone, 0, topZ - 1.3, 0);
  build.finish();
}

/**
 * Gravestones: the rows are assumed, the area is from the map.
 */
export function placeGravestones() {
  const l = [],
    out = [
      [62, -16, 115, 6],
      [112, -6, 130, 1],
    ];
  for (let x = 50; x < 148; x += 2.6)
    for (let y = -44; y < 28; y += 3.4) {
      const X = x + randomBetween(-0.3, 0.3),
        Y = y + randomBetween(-0.3, 0.3);
      if (
        Math.hypot(X - 38, Y + 12) < 7 ||
        Y < -34 - (X - 50) * 0.13 ||
        X < 48 + Math.max(0, -Y - 20) * 0.7 ||
        X < 44 + Math.max(0, Y) * 1.1 ||
        Y > 26 ||
        random() < 0.3 ||
        out.some((u) => X > u[0] - 2 && X < u[2] && Y > u[1] - 2 && Y < u[3] + 2) ||
        (X > 126 && Y > 14) ||
        (Y > -8.3 - (64.5 - X) * 0.12 - 2.2 && Y < -8.3 - (64.5 - X) * 0.12 + 2 && X < 68) ||
        distanceToPath(X, Y) < 1.7
      )
        continue;
      l.push([X, Y]);
    }
  const g = new THREE.BoxGeometry(0.62, 1, 0.16),
    instances = new THREE.InstancedMesh(g, paint('#77756f'), l.length),
    tint = new THREE.Color();
  l.forEach(([x, y], i) => {
    const h = randomBetween(0.55, 1.35);
    sharedDummy.position.set(x, groundHeight(x, y) + h / 2 - 0.08, -y);
    sharedDummy.rotation.set(randomBetween(-0.05, 0.05), Math.PI / 2 + 0.15, randomBetween(-0.04, 0.04));
    sharedDummy.scale.set(randomBetween(0.6, 1.15), h, 1);
    sharedDummy.updateMatrix();
    instances.setMatrixAt(i, sharedDummy.matrix);
    instances.setColorAt(i, tint.setHSL(0.08, randomBetween(0, 0.08), randomBetween(0.45, 1.05)));
    obstacles.push([x, y, 0, 0.35, 0.4]);
  });
  instances.castShadow = instances.receiveShadow = true;
  instances.frustumCulled = false;
  scene.add(instances);
  sharedDummy.rotation.set(0, 0, 0);
  sharedDummy.scale.set(1, 1, 1);
}

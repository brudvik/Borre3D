/**
 * @file Sam Eyde's mausoleum.
 */
import { createBuilder } from '../core/builder.js';
import { TAU, vec3 } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addBox, addMesh, obstacles } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

/**
 * Sam Eyde's mausoleum: shape from Widerøe 32479 (1951) and 128832 (1959), stone, door and dome
 * from a photo of 2013, position from the aerial photo of 1964.
 */
export function buildMausoleum() {
  const x = 163.4,
    y = -37.2,
    t = -1.52,
    z =
      Math.min(
        groundHeight(x - 2, y),
        groundHeight(x + 2, y),
        groundHeight(x, y - 2),
        groundHeight(x, y + 2),
      ) - 0.05,
    build = createBuilder(x, y, z, t),
    H = 3.45,
    iron = paint('#1d2020'),
    copper = paint('#6f7f78', { side: 2 }),
    ledge = paint('#c4c4bf', { kind: STONE.granite }),
    darkMat = paint('#15171a'),
    frameStone = paint('#a9aaa7', { kind: STONE.granite });
  const mat = canvasTexture(512, 512, (c, w) => {
    c.fillStyle = '#949798';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 110; i++) {
      const Y = random() * w * 1.3 - w * 0.15,
        a = randomBetween(8, 34),
        f = randomBetween(0.006, 0.02),
        g = random() * 7;
      c.strokeStyle = `rgba(${random() < 0.55 ? '58,64,70' : '205,206,203'},${randomBetween(0.12, 0.42)})`;
      c.lineWidth = randomBetween(2, 11);
      c.beginPath();
      for (let X = 0; X <= w; X += 8)
        c[X ? 'lineTo' : 'moveTo'](X, Y + Math.sin(X * f + g) * a + Math.sin(X * 0.05 + g * 3) * 4);
      c.stroke();
    }
    c.fillStyle = 'rgba(60,64,66,.6)';
    for (const Y of [0, 128, 256, 384]) c.fillRect(0, Y, w, 2);
  });
  mat.wrapS = mat.wrapT = 1000;
  mat.repeat.set(1, 1);
  const mm = standardMaterial({ map: mat, roughness: 0.62 });
  build.box(5.5, 0.3, 5.5, ledge, 0, -0.18, 0);
  build.box(4.7, H, 2.9, mm, 0, 0.1, 0);
  build.box(2.9, H, 4.7, mm, 0, 0.1, 0);
  build.box(4.25, H, 4.25, mm, 0, 0.1, 0);
  build.box(4.94, 0.14, 3.14, frameStone, 0, H + 0.1, 0);
  build.box(3.14, 0.141, 4.94, frameStone, 0, H + 0.1, 0);
  build.box(4.49, 0.139, 4.49, frameStone, 0, H + 0.1, 0);
  // the door faces north, where the path arrives: wrought iron in front of the dark, a frame and a name plate above
  build.box(0.12, 2.55, 1.5, frameStone, -2.36, 0.12, 0);
  build.box(0.1, 2.25, 1.14, darkMat, -2.41, 0.14, 0);
  for (let i = -3; i <= 3; i++) build.box(0.05, 2.25, 0.035, iron, -2.49, 0.14, i * 0.165);
  for (const Y of [0.16, 0.8, 1.45, 2.32]) build.box(0.05, 0.05, 1.14, iron, -2.49, Y, 0);
  build.box(0.14, 0.4, 0.95, frameStone, -2.38, 2.72, 0);
  // cross-shaped openings on the other three sides
  for (const [X, Z] of [
    [1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const q = 2.36;
    if (X) {
      build.box(0.06, 0.78, 0.2, darkMat, q, 1.95, 0);
      build.box(0.061, 0.2, 0.72, darkMat, q, 2.26, 0);
    } else {
      build.box(0.2, 0.78, 0.06, darkMat, 0, 1.95, Z * q);
      build.box(0.72, 0.2, 0.061, darkMat, 0, 2.26, Z * q);
    }
  }
  build.finish();
  const d = addMesh(new THREE.SphereGeometry(1.86, 36, 12, 0, TAU, 0, Math.PI / 2), copper);
  d.scale.y = 0.66;
  d.position.set(x, z + H + 0.22, -y);
  for (let i = 0; i < 16; i++) {
    const c = new THREE.CatmullRomCurve3(
        [0, 0.25, 0.5, 0.75, 1].map((u) => {
          const f = (u * Math.PI) / 2;
          return vec3(Math.cos(f) * 1.875, Math.sin(f) * 1.875 * 0.66, 0);
        }),
      ),
      r = addMesh(new THREE.TubeGeometry(c, 8, 0.028, 4), copper, false);
    r.position.copy(d.position);
    r.rotation.y = (i / 16) * TAU;
  }
  const T = z + H + 0.22 + 1.86 * 0.66;
  addBox(x, y, T - 0.05, 0.34, 0.12, 0.34, t, copper);
  addBox(x, y, T, 0.05, 1, 0.05, t, iron);
  addBox(x, y, T + 0.62, 0.05, 0.05, 0.52, t, iron);
  obstacles.push([x, y, t, 2.5, 2.5]);
  // the hedge and the ring of flagstones
  const n = 150,
    wheelMat = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.27, 0), paint('#3f5a34'), n),
    dummy = new THREE.Object3D(),
    tint = new THREE.Color();
  let k = 0;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI - t), Math.cos(a - Math.PI - t))) < 0.42) continue;
    const R = 3.62 + randomBetween(-0.2, 0.2),
      X = x + Math.cos(a) * R,
      Y = y + Math.sin(a) * R;
    dummy.position.set(X, groundHeight(X, Y) + randomBetween(0.08, 0.52), -Y);
    dummy.rotation.set(random() * 3, random() * 3, 0);
    const s = randomBetween(0.85, 1.12);
    dummy.scale.set(s, s * 0.95, s);
    dummy.updateMatrix();
    wheelMat.setColorAt(k, tint.setHSL(0.26, 0.05, randomBetween(0.7, 1)));
    wheelMat.setMatrixAt(k++, dummy.matrix);
    obstacles.push([X, Y, a, 0.22, 0.22]);
  }
  wheelMat.count = k;
  wheelMat.castShadow = wheelMat.receiveShadow = true;
  wheelMat.frustumCulled = false;
  scene.add(wheelMat);
  const N = 40,
    rm = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.52, 0.09, 0.62),
      paint('#8d8e89', { kind: 4 }),
      N + 6,
    );
  for (let i = 0; i < N + 6; i++) {
    let a = (i / N) * TAU,
      X = x + Math.cos(a) * 4.5,
      Y = y + Math.sin(a) * 4.5;
    if (i >= N) {
      a = Math.PI + t + Math.PI / 2;
      const u = 2.95 + Math.floor((i - N) / 2) * 0.56,
        v = (((i - N) % 2) - 0.5) * 0.66;
      X = x - Math.cos(t) * u - Math.sin(t) * v;
      Y = y - Math.sin(t) * u + Math.cos(t) * v;
    }
    dummy.position.set(X, groundHeight(X, Y) + 0.002, -Y);
    dummy.rotation.set(0, a + randomBetween(-0.04, 0.04), 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    rm.setMatrixAt(i, dummy.matrix);
    rm.setColorAt(i, tint.setHSL(0.11, 0.04, randomBetween(0.75, 1)));
  }
  rm.receiveShadow = true;
  rm.frustumCulled = false;
  scene.add(rm);
}

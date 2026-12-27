/**
 * @file Amundsen's general store.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { buildGeometry, obstacles } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { windowMaterial } from '../core/window-glass.js';

/**
 * Amundsen's general store: the west gable from the Esso picture (Ludvig Amundsen) and the postcard
 * "Landhandleriet og Kirken", both in Borreminne 2020.
 */
export function buildGeneralStore() {
  const [x, y, angle, length, width, base, eaves, ridge] = DATA.buildings.find((h) => h.name == 'stor1').box,
    g = new THREE.Group();
  g.position.set(x, base, -y);
  g.rotation.y = angle;
  scene.add(g);
  const addPart = (geometry, mat, X, Y, Z, k = true) => {
      const o = new THREE.Mesh(geometry, mat);
      o.position.set(X, Y, Z);
      o.castShadow = k;
      o.receiveShadow = true;
      g.add(o);
      return o;
    },
    box = (w, h, d, mat, X, Y, Z) => addPart(new THREE.BoxGeometry(w, h, d), mat, X, Y + h / 2, Z);
  const panelling = canvasTexture(512, 512, (q, w) => {
    q.fillStyle = '#e6e4da';
    q.fillRect(0, 0, w, w);
    for (let i = 0; i < 16; i++) {
      q.fillStyle = `rgba(${random() < 0.5 ? '150,146,132' : '255,255,250'},${random() * 0.14})`;
      q.fillRect(i * 32, 0, 32, w);
      q.fillStyle = '#f3f1e8';
      q.fillRect(i * 32, 0, 9, w);
      q.fillStyle = '#8f8c80';
      q.fillRect(i * 32 + 9, 0, 3, w);
    }
    for (let i = 0; i < 60; i++) {
      q.fillStyle = 'rgba(120,112,96,.13)';
      q.fillRect(random() * w, random() * w, randomBetween(3, 10), randomBetween(10, 60));
    }
  });
  panelling.wrapS = panelling.wrapT = 1000;
  panelling.repeat.set(0.37, 0.37);
  const wallMat = standardMaterial({ map: panelling, side: 2, roughness: 0.82 }),
    trim = paint('#f1efe6'),
    darkMat = paint('#2a3034'),
    glass = paint('#6d7f8a', { roughness: 0.08, metalness: 0.55, envMapIntensity: 1.1 }),
    X = -length / 2 - 0.06;
  const face = (X, pk) => {
    const positions = [],
      uvs = [];
    for (let i = 1; i < pk.length - 1; i++)
      for (const k of [0, i, i + 1]) {
        positions.push(X, pk[k][1], pk[k][0]);
        uvs.push(pk[k][0], pk[k][1]);
      }
    const o = new THREE.Mesh(buildGeometry(positions, uvs), wallMat);
    o.receiveShadow = true;
    g.add(o);
  };
  face(X, [
    [-width / 2, 0],
    [width / 2, 0],
    [width / 2, eaves],
    [0, ridge],
    [-width / 2, eaves],
  ]);
  const addWindow = (z0, z1, h0, h1, mullion = true, XX = X) => {
    const w = z1 - z0,
      h = h1 - h0,
      z = (z0 + z1) / 2;
    box(0.05, h + 0.24, w + 0.24, trim, XX - 0.03, h0 - 0.12, z);
    box(0.05, h, w, windowMaterial(), XX - 0.045, h0, z);
    if (mullion) {
      box(0.05, h, 0.07, trim, XX - 0.06, h0, z);
      box(0.05, 0.07, w, trim, XX - 0.06, h0 + h * 0.62, z);
    }
    box(0.14, 0.05, w + 0.5, trim, XX - 0.07, h1 + 0.2, z);
    box(0.1, 0.05, w + 0.3, trim, XX - 0.05, h0 - 0.15, z);
  };
  addWindow(-0.52, 0.42, 4.45, 5.75);
  addWindow(-2.95, -2.45, 4.3, 4.9, false);
  addWindow(2.3, 2.8, 4.3, 4.9, false);
  addWindow(-3.25, -2.2, 1.35, 3.05);
  // entrance
  const centreZ = 2.6,
    dy = 1.25;
  box(dy, 0.28, 2.2, paint('#8b8880'), X - dy / 2, 0, centreZ);
  box(0.45, 0.14, 1.7, paint('#8b8880'), X - dy - 0.2, 0, centreZ);
  box(0.06, 2.15, 1.15, darkMat, X - 0.03, 0.28, centreZ);
  box(0.05, 1.05, 0.9, paint('#5b5a50'), X - 0.07, 0.3, centreZ);
  for (const e of [-1, 1]) {
    for (const d of [0.08, dy - 0.08]) box(0.12, 2.45, 0.12, trim, X - d, 0.28, centreZ + e * 1);
    box(dy, 0.1, 0.12, trim, X - dy / 2, 2.65, centreZ + e * 1);
    box(0.04, 1, 0.9 * 0 + 0.06, trim, X - dy / 2, 0.28, centreZ + e * 1);
    const o = addPart(
      new THREE.BoxGeometry(dy + 0.35, 0.08, 1.55),
      paint('#9c5f4c', { kind: 3 }),
      X - dy / 2 - 0.08,
      3.08,
      centreZ + e * 0.62,
    );
    o.rotation.x = e * 0.56;
    const v = addPart(new THREE.BoxGeometry(0.05, 0.18, 1.55), trim, X - dy - 0.27, 3.04, centreZ + e * 0.62);
    v.rotation.x = e * 0.56;
  }
  box(0.08, 0.12, 2.1, trim, X - dy + 0.05, 2.68, centreZ);
  const lp = addPart(new THREE.SphereGeometry(0.14, 12, 8), paint('#f7f5ea'), X - dy + 0.1, 2.5, centreZ);
  // the extension to the north: width from the picture, length assumed
  const w = 2.35,
    l = 5.5,
    z1 = -width / 2 - w,
    h1 = 2.75,
    h0 = eaves - 0.12;
  face(X, [
    [z1, 0],
    [-width / 2, 0],
    [-width / 2, h0],
    [z1, h1],
  ]);
  box(l, h1, 0.08, wallMat, X + l / 2, 0, z1);
  box(0.08, h1, w, wallMat, X + l, 0, -width / 2 - w / 2);
  const sk = Math.atan2(h0 - h1, w),
    roofMat = addPart(
      new THREE.BoxGeometry(l + 0.5, 0.1, Math.hypot(w, h0 - h1) + 0.45),
      paint('#9c5f4c', { kind: 3 }),
      X + l / 2 - 0.1,
      (h0 + h1) / 2 + 0.02,
      -width / 2 - w / 2 - 0.15,
    );
  roofMat.rotation.x = -sk;
  const vs = addPart(
    new THREE.BoxGeometry(0.05, 0.2, Math.hypot(w, h0 - h1) + 0.45),
    trim,
    X - 0.37,
    (h0 + h1) / 2,
    -width / 2 - w / 2 - 0.15,
  );
  vs.rotation.x = -sk;
  addWindow(z1 + 0.6, z1 + 1.5, 1.25, 2.35);
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    H = (a, b, p, q) => obstacles.push([x + cos * a - sin * b, y + sin * a + cos * b, angle, p, q]);
  H(X - dy / 2, -centreZ, dy / 2 + 0.25, 1.3);
  H(X + l / 2, width / 2 + w / 2, l / 2 + 0.3, w / 2 + 0.3);
}

/**
 * @file The street fronts of Raveien 10 and Wivestad's shop.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { buildGeometry, obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { windowMaterial } from '../core/window-glass.js';
import { addFacade } from './facades.js';

/**
 * Starts a shop front: returns the group of the house and helpers for boxes, windows and faces.
 *
 * @param {string} name - name of the house
 */
function shopFront(name) {
  const h = DATA.buildings.find((q) => q.name == name),
    [x, y, angle, length, width, base, eaves, ridge] = h.box,
    g = new THREE.Group();
  g.position.set(x, base, -y);
  g.rotation.y = angle;
  scene.add(g);
  const addPart = (geometry, mat, X, Y, Z) => {
      const o = new THREE.Mesh(geometry, mat);
      o.position.set(X, Y, Z);
      o.castShadow = o.receiveShadow = true;
      g.add(o);
      return o;
    },
    box = (w, H, d, mat, X, Y, Z) => addPart(new THREE.BoxGeometry(w, H, d), mat, X, Y + H / 2, Z);
  const trim = paint('#f1efe6'),
    glass = paint('#5f707a', { roughness: 0.08, metalness: 0.55, envMapIntensity: 1.1 });
  // a window on the street side (s=1) or on a gable; a is the position along the wall, y0..y1 the height
  const windowPane = (side, a, y0, y1, w, pos, columns = 2, crossBars = 0) => {
    const H = y1 - y0,
      s = Math.sign(pos),
      b = (W, h2, d, mat, o, Y, u) =>
        side == 'l' ? box(W, h2, d, mat, a + u, Y, pos + s * o) : box(d, h2, W, mat, pos + s * o, Y, a + u);
    b(w + 0.22, H + 0.22, 0.06, trim, 0.02, y0 - 0.11, 0);
    b(w, H, 0.06, w > 2 ? windowMaterial(1) : windowMaterial(), 0.035, y0, 0);
    for (let i = 1; i < columns; i++) b(0.07, H, 0.07, trim, 0.045, y0, -w / 2 + (w * i) / columns);
    for (let i = 1; i <= crossBars; i++) b(w, 0.045, 0.07, trim, 0.045, y0 + (H * i) / (crossBars + 1), 0);
    b(w + 0.34, 0.05, 0.16, trim, 0.05, y0 - 0.16, 0);
  };
  const face = (pk, mat, X) => {
    const positions = [];
    for (let i = 1; i < pk.length - 1; i++)
      for (const k of [0, i, i + 1]) positions.push(X, pk[k][1], pk[k][0]);
    const o = new THREE.Mesh(buildGeometry(positions), mat);
    o.receiveShadow = true;
    g.add(o);
  };
  return {
    length,
    width,
    eaves,
    ridge,
    group: g,
    addPart,
    box,
    trim,
    glass,
    window: windowPane,
    face,
    angle,
    x,
    y,
  };
}

/**
 * Street front of Raveien 10.
 */
export function buildRaveien10Front() {
  const {
      length: L,
      width: B,
      eaves,
      ridge,
      addPart,
      box,
      trim,
      glass,
      window: windowPane,
      face,
    } = shopFront('toetasjes'),
    pu = paint('#e6e2d5'),
    ro = paint('#7d2f31', { kind: 1, side: 2 }),
    darkMat = paint('#352a26'),
    Z = -B / 2,
    E = 3.3,
    gr = paint('#8d8a83');
  box(L + 0.1, E, 0.12, pu, 0, 0, Z - 0.05);
  box(L + 0.2, eaves - E - 0.03, 0.24, ro, 0, E, Z - 0.11);
  for (const s of [-1, 1]) {
    const X = s * (L / 2 + 0.06);
    box(0.1, E, B + 0.1, pu, s * (L / 2 + 0.03), 0, 0);
    face(
      [
        [-B / 2 - 0.12, E],
        [B / 2 + 0.02, E],
        [B / 2 + 0.02, eaves],
        [0, ridge],
        [-B / 2 - 0.12, eaves],
      ],
      ro,
      X + s * 0.05,
    );
  }
  box(L + 0.3, 0.14, 0.75, trim, 0, 3.0, Z - 0.38); // narrow roof slab above the shop
  // five windows on the upper floor
  for (const a of [5.5, 3.1, 0.7, -1.7, -4.6]) windowPane('l', a, 4.35, 5.75, 1.05, Z - 0.24);
  const roundWindow = addPart(
    new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24),
    glass,
    L / 2 - 1.05,
    1.85,
    Z - 0.13,
  );
  roundWindow.rotation.x = Math.PI / 2;
  const rk = addPart(new THREE.TorusGeometry(0.44, 0.06, 8, 24), trim, L / 2 - 1.05, 1.85, Z - 0.15);
  windowPane('l', 3.55, 0.85, 2.75, 2.7, Z - 0.11, 2);
  windowPane('l', -0.75, 0.85, 2.75, 3.0, Z - 0.11, 2);
  windowPane('l', -5.75, 0.85, 2.75, 2.35, Z - 0.11, 1);
  windowPane('g', Z + 1.15, 0.85, 2.75, 2.3, -L / 2 - 0.08, 1);
  for (const a of [1.5, -3.35]) {
    box(1.15, 2.5, 0.1, trim, a, 0.3, Z - 0.1);
    box(0.95, 2.35, 0.1, darkMat, a, 0.3, Z - 0.13);
    box(1.5, 0.3, 0.9, gr, a, 0, Z - 0.5);
    box(1.5, 0.15, 0.4, gr, a, 0, Z - 1.1);
  }
  windowPane('g', -B / 2 + 1.75, 4.3, 5.7, 1.25, -L / 2 - 0.11, 1);
  windowPane('g', B / 2 - 1.0, 4.3, 5.6, 1.5, -L / 2 - 0.11, 2);
  windowPane('g', B / 2 - 1.5, 1.3, 2.5, 0.95, -L / 2 - 0.08, 2);
  for (const [a, w, H] of [
    [-L / 2 + 0.9, 0.7, 1.7],
    [L / 2 - 2.6, 1, 1.3],
  ])
    box(w, H, 0.6, paint('#8f8478'), a, ridge - 0.35, 0);
  box(0.35, 0.9, 0.35, paint('#b9b5aa'), -0.6, ridge - 0.2, 0);
}

/**
 * Street front of Harald Wivestad's shop.
 */
export function buildWivestadFront() {
  const {
      length: L,
      width: B,
      eaves,
      ridge,
      group: g,
      addPart,
      box,
      trim,
      glass,
      window: windowPane,
      face,
      x,
      y,
      angle: t,
    } = shopFront('graatt'),
    wallPaint = paint('#e6e3d8', { kind: 2, side: 2 }),
    tm = paint('#87847f', { kind: 3, side: 2 }),
    darkMat = paint('#3a342f'),
    a0 = -0.61,
    w = 2.65,
    p = 0.05,
    geometry = 3.55,
    Z = -B / 2 - p,
    slope = (ridge - geometry) / w;
  // cross gable towards the road
  const positions = [];
  const T = (...v) => v.forEach((c) => positions.push(...c));
  T(
    [a0 + w, 0, Z],
    [a0 - w, 0, Z],
    [a0 - w, geometry, Z],
    [a0 + w, 0, Z],
    [a0 - w, geometry, Z],
    [a0 + w, geometry, Z],
    [a0 + w, geometry, Z],
    [a0 - w, geometry, Z],
    [a0, ridge, Z],
  );
  for (const e of [-1, 1])
    T(
      [a0 + e * w, eaves - 0.4, Z],
      [a0 + e * w, geometry, Z],
      [a0 + e * w, geometry, Z + 2.4],
      [a0 + e * w, eaves - 0.4, Z],
      [a0 + e * w, geometry, Z + 2.4],
      [a0 + e * w, eaves - 0.4, Z + 2.4],
    );
  {
    const o = new THREE.Mesh(buildGeometry(positions), wallPaint);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
  }
  for (const e of [-1, 1]) {
    const wy = w + 0.45,
      y1 = ridge - wy * slope + 0.12,
      positions = [],
      za = Z - 0.5,
      R = [a0, ridge + 0.12];
    const base = (v) => (-B / 2) * (1 - Math.min(1, Math.max(0, (v - eaves) / (ridge - eaves)))) + 0.15;
    const A1 = [a0 + e * wy, y1, za],
      B1 = [R[0], R[1], za],
      C1 = [R[0], R[1], 0.2],
      D1 = [a0 + e * wy, y1, base(y1)];
    positions.push(...A1, ...B1, ...C1, ...A1, ...C1, ...D1);
    const o = new THREE.Mesh(buildGeometry(positions), tm);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    const l = Math.hypot(wy, R[1] - y1),
      bo = addPart(
        new THREE.BoxGeometry(l + 0.1, 0.2, 0.07),
        trim,
        a0 + (e * wy) / 2,
        (y1 + R[1]) / 2 - 0.06,
        za,
      );
    bo.rotation.z = -e * Math.atan2(R[1] - y1, wy);
    const st = addPart(new THREE.BoxGeometry(1.5, 0.09, 0.07), trim, a0 + e * 0.62, ridge - 0.95, za + 0.02);
    st.rotation.z = -e * 0.55;
  }
  box(2.3, 0.09, 0.07, trim, a0, ridge - 1.15, Z - 0.48);
  box(0.09, 1.1, 0.07, trim, a0, ridge - 1.15, Z - 0.48);
  windowPane('l', a0, 3.05, 4.6, 1.05, Z, 2, 2);
  box(1.2, 2.25, 0.08, trim, a0 + 0.7, 0.2, Z - 0.02);
  box(1, 2.1, 0.08, darkMat, a0 + 0.7, 0.2, Z - 0.05);
  box(1.6, 0.2, 0.8, paint('#8b8880'), a0 + 0.7, 0, Z - 0.4);
  windowPane('l', a0 - 1.45, 0.95, 2.2, 1, Z, 2, 1);
  const lm = addPart(new THREE.SphereGeometry(0.15, 12, 8), paint('#efece0'), a0 + 0.7, 2.68, Z - 0.35);
  box(0.04, 0.04, 0.35, darkMat, a0 + 0.7, 2.8, Z - 0.18);
  for (const [X, Y, f] of [
    [a0 + 1.65, 1.5, '#b03a2c'],
    [a0 + 1.65, 0.95, '#2f4d74'],
    [a0 - 0.25, 1.55, '#d9c04a'],
  ])
    box(0.42, 0.42, 0.03, paint(f), X, Y, Z - 0.03);
  // the part of the shop nearest the crossroads: two display windows under the sign
  const xs = (a0 + w + L / 2) / 2;
  box(L / 2 - a0 - w, eaves - 0.1, 0.06, wallPaint, xs, 0, -B / 2 - 0.04);
  for (const e of [-0.82, 0.82]) windowPane('l', xs + e, 0.45, 1.68, 1.2, -B / 2 - 0.06, 1);
  // the sign hangs right over the windows, clear of the eaves, as in the photo
  const sk = canvasTexture(1024, 134, (c, W, H) => {
    c.fillStyle = '#2b2622';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = '#cfc6ae';
    c.lineWidth = 6;
    c.strokeRect(9, 9, W - 18, H - 18);
    c.fillStyle = '#ece4cc';
    c.font = '600 88px Georgia,serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('HARALD WIVESTAD', W / 2, H / 2 + 5, W - 90);
  });
  box(3.3, 0.43, 0.06, darkMat, xs, 1.83, -B / 2 - 0.16);
  const o = addPart(
    new THREE.PlaneGeometry(3.3, 0.43),
    standardMaterial({ map: sk }),
    xs,
    2.045,
    -B / 2 - 0.195,
  );
  o.rotation.y = Math.PI;
  for (const a of [-1.2, 1.1]) box(0.55, 1.3, 0.55, paint('#4d3f3b'), a, ridge - 0.35, 0);
  const cos = Math.cos(t),
    sin = Math.sin(t);
  obstacles.push([x + cos * a0 - sin * (B / 2), y + sin * a0 + cos * (B / 2), t, w + 0.3, 0.5]);
  addFacade('graatt', 'g', 0, [
    [2.3, 3.35, 4, 0.5, 1],
    [4.95, 3.25, 4.55, 1, 3],
    [7.45, 3.35, 4, 0.5, 1],
    [2.9, 0.95, 2.15, 0.95],
    [6.9, 0.95, 2.15, 0.95],
  ]);
}

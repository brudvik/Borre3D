/**
 * @file Hedges with leaves.
 */
import { SCENE, TAU, vec3 } from '../core/helpers.js';
import { canvasTexture, foliageMaterial, linearColour, standardMaterial } from '../core/materials.js';
import { addMesh, buildGeometry, obstacles, walkAlong } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { addInSquares } from '../core/squares.js';
import { isMobile } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { foliageTextures } from './foliage.js';
import { TREE_TYPES } from './tree-types.js';

/** Metres from the visitor where the leaves of the hedges cannot be told from the body below them. */
const LEAF_SIGHT = 280;

/**
 * Material for the body of the hedges.
 */
export function createHedgeMaterial() {
  const hedgeMap = canvasTexture(256, 256, (x, w) => {
      x.fillStyle = '#2c3f25';
      x.fillRect(0, 0, w, w);
      for (let i = 0; i < 2600; i++) {
        x.fillStyle = ['#46603a', '#54704378', '#2c3d25', '#637d49'][i % 4];
        x.beginPath();
        x.ellipse(random() * w, random() * w, 5, 3, random() * 3, 0, 7);
        x.fill();
      }
    }),
    hedgeMat = standardMaterial({ map: hedgeMap, kind: 4, color: linearColour('#c4ccba') });
  hedgeMap.wrapS = hedgeMap.wrapT = 1000;
  return hedgeMat;
}

/** The sharpest turn a hedge makes in a bend, in radians. A sharper one is a corner of the garden, and stays. */
const BEND = 1.25;

/** How far from a point the bend begins, in metres. */
const BEND_REACH = 3.2;

/**
 * Makes soft bends where the line of a hedge was read off a photo as a few straight pieces.
 *
 * @param {number[][]} line - points in metres
 * @returns {number[][]} the line with bends in place of the blunt corners
 */
function bendLine(line) {
  const points = line.filter((p, i) => !i || Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) > 0.05);
  const bent = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [from, at, to] = [points[i - 1], points[i], points[i + 1]];
    const legs = [from, to].map((p) => [p[0] - at[0], p[1] - at[1], Math.hypot(p[0] - at[0], p[1] - at[1])]);
    const [[ax, ay, a], [bx, by, b]] = legs;
    const turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / (a * b))));
    if (turn > BEND) {
      bent.push(at);
      continue;
    }
    const [near, far] = [Math.min(BEND_REACH, a / 2) / a, Math.min(BEND_REACH, b / 2) / b];
    for (let k = 0; k <= 6; k++) {
      const [u, v] = [(1 - k / 6) ** 2 * near, (k / 6) ** 2 * far];
      bent.push([at[0] + ax * u + bx * v, at[1] + ay * u + by * v]);
    }
  }
  bent.push(points[points.length - 1]);
  return bent;
}

/**
 * Every hedge is one continuous, rounded body with an uneven top and sides, covered with small
 * tufts of leaves.
 *
 * @param {THREE.Material} hedgeMat - material of the hedges
 * @param {Array[]} [hedges] - for each hedge a line in metres, the height and the width, and the
 *   height of its foot above the sea when it stands on a wall
 */
export function buildHedges(hedgeMat, hedges = SCENE.hedges) {
  const K = [],
    T = TREE_TYPES.bush,
    [lt, mat] = foliageTextures(T),
    R0 = 11,
    bulge = (x, y, k) =>
      Math.sin(x * 1.7 + y * 0.9 + k) * 0.5 +
      Math.sin(x * 0.63 - y * 1.1 + k * 2.1) * 0.6 +
      Math.sin(x * 3.9 + y * 3.1 + k * 0.7) * 0.28;
  for (const [line, h, b, base] of hedges) {
    const l = bendLine(line);
    const floor = (x, y) => base ?? groundHeight(x, y);
    let p = [];
    walkAlong(
      l,
      (x, y, d, r) => {
        p.push([x, y]);
        obstacles.push([x, y, r, d / 2 + 0.1, b / 2 + 0.3]);
      },
      0.35,
    );
    p = [l[0], ...p, l[l.length - 1]];
    for (let k = 0; k < 4; k++)
      p = p.map((q, i) =>
        i && i < p.length - 1
          ? [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4]
          : q,
      );
    const tv = [0],
      vv = [0];
    {
      let ox = b / 2,
        eyeHeight = 0;
      for (let k = 1; k <= 400; k++) {
        const v = (k / 400) * Math.PI,
          cos = Math.cos(v),
          X = (Math.sign(cos) * Math.pow(Math.abs(cos), 0.62) * b) / 2,
          Y = Math.pow(Math.max(0, Math.sin(v)), 0.5) * h;
        tv.push(tv[k - 1] + Math.hypot(X - ox, Y - eyeHeight));
        vv.push(v);
        ox = X;
        eyeHeight = Y;
      }
    }
    const om = tv[400],
      profileAngle = (t) => {
        const m = (t / R0) * om;
        let k = 1;
        while (k < 400 && tv[k] < m) k++;
        return vv[k - 1] + (vv[k] - vv[k - 1]) * Math.min(1, (m - tv[k - 1]) / (tv[k] - tv[k - 1] || 1));
      };
    const n = p.length,
      positions = [],
      uvs = [],
      indices = [],
      surfacePoint = (i, t, f) => {
        const [x, y] = p[i],
          a = p[Math.max(0, i - 1)],
          c = p[Math.min(n - 1, i + 1)],
          m = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1,
          nx = -(c[1] - a[1]) / m,
          ny = (c[0] - a[0]) / m,
          e = Math.min(i, n - 1 - i) * 0.35,
          en = Math.sqrt(Math.min(1, (e + 0.04) / 0.6)),
          v = profileAngle(t),
          co = Math.cos(v),
          si = Math.sin(v),
          w =
            ((Math.sign(co) * Math.pow(Math.abs(co), 0.62) * b) / 2) *
            en *
            (1 + 0.13 * bulge(x, y, t * 0.8)) *
            f,
          H =
            Math.pow(Math.max(0, si), 0.5) *
            h *
            (0.72 + 0.28 * en) *
            (1 + 0.055 * bulge(x, y, 7)) *
            (f < 1 ? 0.95 : 1);
        return vec3(x + nx * w, floor(x + nx * w, y + ny * w) - 0.05 + H, -(y + ny * w));
      };
    for (let i = 0; i < n; i++)
      for (let t = 0; t <= R0; t++) {
        const q = surfacePoint(i, t, 0.84);
        positions.push(q.x, q.y, q.z);
        uvs.push((i * 0.35) / 1.3, ((t / R0) * om) / 1.3);
        if (i && t) {
          const k = i * (R0 + 1) + t;
          indices.push(k - R0 - 2, k - 1, k, k - R0 - 2, k, k - R0 - 1);
        }
      }
    for (const i of [0, n - 1]) {
      const o = i * (R0 + 1);
      for (let t = 1; t < R0; t++) i ? indices.push(o, o + t + 1, o + t) : indices.push(o, o + t, o + t + 1);
    }
    let geometry = buildGeometry(positions, uvs, indices);
    if (geometry.attributes.normal.getY(Math.floor(n / 2) * (R0 + 1) + 5) < 0) {
      for (let q = 0; q < indices.length; q += 3) [indices[q], indices[q + 1]] = [indices[q + 1], indices[q]];
      geometry = buildGeometry(positions, uvs, indices);
    }
    const o = addMesh(geometry, hedgeMat);
    o.receiveShadow = false;
    hedgeMat.shadowSide = THREE.BackSide;
    const N = Math.round(n * 0.35 * (2 * h + b) * (isMobile ? 14 : 32));
    for (let k = 0; k < N; k++) {
      const i = Math.min(n - 2, Math.floor(random() * (n - 1))),
        t = random() * R0,
        t0 = Math.min(R0 - 1, Math.floor(t)),
        A = surfacePoint(i, t0, 1),
        B = surfacePoint(i, t0 + 1, 1),
        C = surfacePoint(i + 1, t0, 1),
        q = A.clone()
          .lerp(B, t - t0)
          .addScaledVector(C.clone().sub(A), random()),
        nn = C.sub(A).cross(B.sub(A)).normalize(),
        z = floor(p[i][0], p[i][1]);
      if (nn.x * (q.x - p[i][0]) + nn.z * (q.z + p[i][1]) + nn.y * (q.y - z - h * 0.5) < 0) nn.negate();
      K.push([q, nn, Math.max(0, Math.min(1, (q.y - z) / h))]);
    }
  }
  const m = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      foliageMaterial(
        { map: lt, alphaMap: mat, alphaTest: 0.3, alphaToCoverage: true, side: 2 },
        { translucent: 1 },
      ),
      K.length,
    ),
    dummy = new THREE.Object3D(),
    tint = new THREE.Color();
  K.forEach(([q, n, h], i) => {
    dummy.position.copy(q).addScaledVector(n, randomBetween(-0.03, 0.07));
    dummy.up.set(0, 1, 0.01);
    dummy.lookAt(
      q.x + n.x + randomBetween(-0.75, 0.75),
      q.y + n.y + randomBetween(-0.5, 0.9),
      q.z + n.z + randomBetween(-0.75, 0.75),
    );
    dummy.rotateZ(random() * TAU);
    const s = randomBetween(0.24, 0.44);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    m.setMatrixAt(i, dummy.matrix);
    const g = (0.62 + 0.5 * h) * randomBetween(0.82, 1.14);
    m.setColorAt(i, tint.setRGB(g * randomBetween(0.94, 1.06), g, g * 0.9));
  });
  m.castShadow = false;
  m.receiveShadow = true;
  addInSquares(m, { nearer: LEAF_SIGHT });
}

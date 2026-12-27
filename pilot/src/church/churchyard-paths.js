/**
 * @file Flagstone paths around the church and in the memorial park.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone } from '../core/building-parts.js';
import { TAU } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';

/**
 * The path around the church (aerial photo 18 May 1964): south and north of the church, joined behind
 * the chancel, and on to the east. The last line leads to the Eyde mausoleum.
 */
const CHURCH_PATHS = [
  [
    [
      [66, -9.2],
      [67.2, -12.6],
      [71, -15.2],
      [75.5, -16.4],
      [84, -15.4],
      [98, -12.5],
      [108, -9.6],
      [114, -6.2],
      [119, -3.2],
      [125, -1.6],
    ],
    3,
  ],
  [
    [
      [66.3, -6.5],
      [67, -2.6],
      [70, 0.9],
      [75, 2.2],
      [84, 3.9],
      [94, 5.2],
      [101, 4.4],
      [107, 3.2],
      [112, 1],
      [118, -1],
      [125, -1.6],
    ],
    3,
  ],
  [
    [
      [113, 0.6],
      [113.4, -6.2],
    ],
    2,
  ],
  [
    [
      [125, -1.6],
      [134, -0.6],
      [150, 1.2],
      [162, 3],
      [171.6, 4.9],
    ],
    3,
  ],
  [
    [
      [161.6, 3],
      [162.2, -14],
      [162.9, -32.6],
    ],
    2,
  ],
];

/**
 * Distance from a point to the nearest church path.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function distanceToPath(x, y) {
  let m = 99;
  for (const [l] of CHURCH_PATHS)
    for (let i = 0; i < l.length - 1; i++) {
      const [a, b] = l[i],
        [c, d] = l[i + 1],
        u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
      m = Math.min(m, Math.hypot(x - a - u * (c - a), y - b - u * (d - b)));
    }
  return m;
}

/**
 * The path around the church, laid with flagstones.
 */
export function paveChurchPaths() {
  const P = [];
  for (const [l0, n] of CHURCH_PATHS) {
    let l = l0;
    for (let k = 0; k < 2; k++)
      l = l.flatMap((q, i) =>
        i == l.length - 1
          ? [q]
          : i == 0
            ? [q, [q[0] * 0.25 + l[1][0] * 0.75, q[1] * 0.25 + l[1][1] * 0.75]]
            : [
                [q[0] * 0.75 + l[i + 1][0] * 0.25, q[1] * 0.75 + l[i + 1][1] * 0.25],
                [q[0] * 0.25 + l[i + 1][0] * 0.75, q[1] * 0.25 + l[i + 1][1] * 0.75],
              ],
      );
    let carry = 0;
    for (let i = 0; i < l.length - 1; i++) {
      const [a, q] = [l[i], l[i + 1]],
        d = Math.hypot(q[0] - a[0], q[1] - a[1]),
        r = Math.atan2(q[1] - a[1], q[0] - a[0]);
      let k = carry;
      for (; k < d; k += 0.62)
        for (let e = 0; e < n; e++) {
          const v = (e - (n - 1) / 2) * 0.6 + randomBetween(-0.05, 0.05);
          P.push([
            a[0] + ((q[0] - a[0]) * k) / d - Math.sin(r) * v,
            a[1] + ((q[1] - a[1]) * k) / d + Math.cos(r) * v,
            r,
          ]);
        }
      carry = k - d;
    }
  }
  const instances = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.08, 7),
      paint('#85867f', { kind: 4 }),
      P.length,
    ),
    dummy = new THREE.Object3D(),
    tint = new THREE.Color();
  P.forEach(([a, q, r], i) => {
    dummy.position.set(a, groundHeight(a, q) + 0.01 + random() * 0.012, -q);
    dummy.rotation.set(0, r + randomBetween(-0.4, 0.4), 0);
    dummy.scale.set(randomBetween(0.8, 1.1), 1, randomBetween(0.74, 0.94));
    dummy.updateMatrix();
    instances.setMatrixAt(i, dummy.matrix);
    instances.setColorAt(i, tint.setHSL(0.12, 0.05, randomBetween(0.62, 0.95)));
  });
  instances.receiveShadow = true;
  instances.frustumCulled = false;
  scene.add(instances);
}

/**
 * The park: five straight flagstone paths and a ring around the memorial (aerial photo 1960 and map
 * 1964).
 */
export function paveParkPaths() {
  const P = [],
    G = [
      [
        [-3.2, -52.5],
        [29.9, -72.2],
      ],
      [
        [39, -39.6],
        [37.1, -68.7],
      ],
      [
        [42.9, -72.6],
        [55.6, -68.4],
      ],
      [
        [36.7, -82.2],
        [37.1, -95.5],
      ],
      [
        [28.9, -80.2],
        [15.3, -87.9],
      ],
    ];
  for (const [a, q] of G) {
    const d = Math.hypot(q[0] - a[0], q[1] - a[1]),
      r = Math.atan2(q[1] - a[1], q[0] - a[0]);
    for (let k = 0.3; k < d; k += 0.62)
      for (const e of [-0.32, 0.32])
        P.push([
          a[0] + ((q[0] - a[0]) * k) / d - Math.sin(r) * e,
          a[1] + ((q[1] - a[1]) * k) / d + Math.cos(r) * e,
          r,
        ]);
  }
  for (let i = 0; i < 68; i++) {
    const a = (i / 68) * TAU;
    P.push([36.3 + 6.8 * Math.cos(a), -75.4 + 6.8 * Math.sin(a), a + Math.PI / 2, 1.35]);
  }
  const instances = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.59, 0.1, 0.61),
      paint('#8d8e89', { kind: 4 }),
      P.length,
    ),
    dummy = new THREE.Object3D(),
    tint = new THREE.Color();
  P.forEach(([a, q, r, b], i) => {
    dummy.position.set(a, groundHeight(a, q) - 0.022 + random() * 0.01, -q);
    dummy.rotation.set(
      randomBetween(-0.012, 0.012),
      r + randomBetween(-0.02, 0.02),
      randomBetween(-0.012, 0.012),
    );
    dummy.scale.set(1, 1, b || 1);
    dummy.updateMatrix();
    instances.setMatrixAt(i, dummy.matrix);
    instances.setColorAt(i, tint.setHSL(0.11, 0.04, randomBetween(0.72, 0.98)));
  });
  instances.receiveShadow = true;
  instances.frustumCulled = false;
  scene.add(instances);
  // the step by Raveien
  const t = Math.atan2(19.7, 33.1),
    build = createBuilder(-3.9, -52.1, 0, t),
    h = groundHeight(-3.9, -52.1);
  build.box(0.5, 0.5, 2.1, foundationStone, 0, h - 0.36, 0);
  build.box(0.5, 0.5, 2.1, foundationStone, 0.55, h - 0.27, 0);
  build.finish();
}

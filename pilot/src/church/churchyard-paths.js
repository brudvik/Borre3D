/**
 * @file Flagstone paths in the memorial park. The walks by the church are in
 * flagstones.js, and the gravel paths there are in the road mask.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone } from '../core/building-parts.js';
import { TAU } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';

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

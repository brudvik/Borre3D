/**
 * @file Fences and the stone wall around the churchyard.
 */
import { SCENE } from '../core/helpers.js';
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { addBox, obstacles, sharedDummy, walkAlong } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

/** Paint on picket fences. The turquoise one stood around Granly skole. */
const PICKETS = { yellow: '#c39a5c', white: '#e8e6de', turquoise: '#6fa3ae' };

/**
 * Builds rail, masonry and picket fences.
 *
 * @param {THREE.Material} whitePaint - white paint
 */
export function buildFences(whitePaint) {
  for (const [l, t, h] of SCENE.fences)
    walkAlong(
      l,
      (x, y, d, r) => {
        const z = groundHeight(x, y);
        if (t == 'rail') {
          for (const q of [0.38, 0.8]) addBox(x, y, z + q, d + 0.02, 0.12, 0.04, r, whitePaint);
          addBox(x, y, z - 0.1, 0.09, h + 0.05, 0.09, r, whitePaint);
        } else if (t == 'masonry') addBox(x, y, z - 0.3, d + 0.05, h + 0.3, 0.25, r, whitePaint);
        else {
          const m = paint(PICKETS[t]);
          for (const q of [0.3, h - 0.25]) addBox(x, y, z + q, d + 0.02, 0.09, 0.05, r, m);
          const n = Math.round(d / 0.16);
          for (let i = 0; i < n; i++) {
            const u = ((i + 0.5) / n) * d - d / 2;
            addBox(x + Math.cos(r) * u, y + Math.sin(r) * u, z + 0.08, 0.09, h, 0.03, r, m);
          }
        }
        obstacles.push([x, y, r, d / 2 + 0.1, 0.35]);
      },
      2.4,
    );
}

/**
 * Builds the stone walls, with gaps for the gate and the steps.
 */
export function buildStoneWalls() {
  const st = [],
    coreMat = paint('#4d4a43');
  SCENE.stoneWalls.forEach((l, trim) =>
    walkAlong(
      l,
      (x, y, d, r) => {
        if (trim == 0 && (Math.hypot(x - 38.2, y + 12.4) < 2.55 || Math.hypot(x - 75.3, y + 43.8) < 1.45))
          return;
        const z = groundHeight(x, y),
          cos = Math.cos(r),
          sin = Math.sin(r);
        addBox(x, y, z - 0.3, d + 0.04, 0.92, 0.36, r, coreMat);
        for (let j = 0; j < 4; j++)
          for (const e of [-1, 1])
            st.push([
              x + cos * (randomBetween(-0.1, 0.1) + (j % 2 ? 0.2 : 0)) - sin * e * (0.21 - j * 0.022),
              y + sin * (randomBetween(-0.1, 0.1) + (j % 2 ? 0.2 : 0)) + cos * e * (0.21 - j * 0.022),
              z + 0.05 + j * 0.185,
              r,
              j,
            ]);
        st.push([x + cos * randomBetween(-0.1, 0.1), y + sin * randomBetween(-0.1, 0.1), z + 0.74, r, 5]);
        obstacles.push([x, y, r, d / 2 + 0.1, 0.5]);
      },
      0.46,
    ),
  );
  const instances = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(0.25, 0),
      standardMaterial({ color: linearColour('#8f8e87'), flatShading: true, kind: STONE.granite }),
      st.length,
    ),
    tint = new THREE.Color();
  st.forEach(([x, y, z, r, j], i) => {
    sharedDummy.position.set(x, z, -y);
    sharedDummy.rotation.set(
      randomBetween(-0.35, 0.35),
      r + randomBetween(-0.4, 0.4),
      randomBetween(-0.35, 0.35),
    );
    sharedDummy.scale.set(randomBetween(0.8, 1.45), randomBetween(0.55, 0.9), randomBetween(0.7, 1));
    sharedDummy.updateMatrix();
    instances.setMatrixAt(i, sharedDummy.matrix);
    const m = random();
    instances.setColorAt(
      i,
      m < 0.16 && j > 2
        ? tint.setHSL(0.2, 0.22, randomBetween(0.34, 0.5))
        : m < 0.4
          ? tint.setHSL(0.08, 0.08, randomBetween(0.36, 0.6))
          : tint.setHSL(0.12, 0.025, randomBetween(0.42, 0.82)),
    );
  });
  instances.castShadow = instances.receiveShadow = true;
  instances.frustumCulled = false;
  scene.add(instances);
  sharedDummy.rotation.set(0, 0, 0);
  sharedDummy.scale.set(1, 1, 1);
}

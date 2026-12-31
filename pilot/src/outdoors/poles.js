/**
 * @file Power poles, flagpoles, the radio mast and the wires.
 */
import { SCENE, vec3 } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { addBox, addMesh, obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';

/**
 * Places the poles.
 *
 * @param {THREE.Material} whitePaint - white paint
 */
export function placePoles(whitePaint) {
  for (const [i, [x, y, h, t]] of SCENE.poles.entries()) {
    if (i > 3 && i < 7) continue;
    const z = groundHeight(x, y);
    if (t == 'mast') {
      for (const e of [-1, 1])
        for (const f of [-1, 1]) {
          const o = addMesh(new THREE.BoxGeometry(0.12, h, 0.12), paint('#5a5e5c'));
          o.position.set(x + e * 0.55, z + h / 2, -y + f * 0.55);
        }
      for (let q = 2; q < h; q += 2.2) addBox(x, y, z + q, 1.2, 0.08, 1.2, 0, paint('#5a5e5c'));
      addBox(x, y, z + h - 1.5, 5, 0.12, 0.12, 0.6, paint('#5a5e5c'));
      continue;
    }
    const o = addMesh(
      new THREE.CylinderGeometry(t == 'flag' ? 0.05 : 0.1, t == 'flag' ? 0.09 : 0.15, h, 8),
      t == 'flag' ? whitePaint : paint('#5b4637'),
    );
    o.position.set(x, z + h / 2, -y);
    obstacles.push([x, y, 0, 0.25, 0.25]);
    if (t == 'flag') {
      const k = addMesh(new THREE.SphereGeometry(0.12, 8, 6), paint('#c9a94c'));
      k.position.set(x, z + h, -y);
    } else for (const q of [0.35, 0.85]) addBox(x, y, z + h - q, 1.3, 0.08, 0.08, 1.1, paint('#5b4637'));
  }
}

/**
 * Hangs the wires between the power poles.
 */
export function stringPowerLines() {
  const s = SCENE.poles.filter((q) => q[3] == 'power'),
    stringWires = (a, b) => {
      for (const e of [-0.5, 0, 0.5]) {
        const p = [];
        for (let i = 0; i <= 12; i++) {
          const u = i / 12,
            A = groundHeight(a[0], a[1]) + a[2] - 0.3,
            B = groundHeight(b[0], b[1]) + b[2] - 0.3;
          p.push(
            vec3(
              a[0] + (b[0] - a[0]) * u + e * 0.4,
              A + (B - A) * u - Math.sin(u * Math.PI) * 0.9,
              -(a[1] + (b[1] - a[1]) * u) + e * 0.4,
            ),
          );
        }
        scene.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(p),
            new THREE.LineBasicMaterial({ color: '#33363a' }),
          ),
        );
      }
    };
  stringWires(s[0], s[1]);
  stringWires(s[1], s[2]);
  stringWires(s[0], s[9]);
  const n = (i) => SCENE.poles[i];
  stringWires(n(2), n(33));
  stringWires(n(33), n(3));
  stringWires(n(2), n(34));
  stringWires(n(21), n(22));
  stringWires(n(22), n(23));
  stringWires(n(17), n(18));
  for (const [a, b] of SCENE.wires) stringWires(n(a), n(b));
}

/**
 * @file The cars parked in the village.
 */
import { SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';

/**
 * Parks the cars.
 */
export function parkCars() {
  for (const [x, y, t, f, v] of SCENE.cars) {
    const g = new THREE.Group(),
      z = groundHeight(x, y),
      addPart = (a, h, b, l, hh, w, m) => {
        const o = new THREE.Mesh(new THREE.BoxGeometry(l, hh, w), m);
        o.position.set(a, h + hh / 2, b);
        o.castShadow = true;
        g.add(o);
      },
      k = paint(f),
      glass = paint('#2f3a40'),
      hook = paint('#d6d6d2');
    g.position.set(x, z, -y);
    g.rotation.y = (v * Math.PI) / 180;
    if (t == 'van') {
      addPart(-0.3, 0.4, 0, 3.4, 1.5, 1.65, k);
      addPart(1.65, 0.4, 0, 0.9, 0.75, 1.5, k);
      addPart(-0.3, 1.35, 0, 3.1, 0.4, 1.68, glass);
      addPart(-0.3, 1.75, 0, 3.3, 0.16, 1.6, k);
    } else {
      addPart(0, 0.38, 0, 4.2, 0.5, 1.62, k);
      addPart(0.0, 0.62, 0, 3.5, 0.26, 1.56, k);
      addPart(-0.15, 0.88, 0, 1.95, 0.42, 1.42, glass);
      addPart(-0.15, 1.28, 0, 1.75, 0.1, 1.36, k);
      addPart(2.14, 0.42, 0, 0.1, 0.13, 1.6, hook);
      addPart(-2.14, 0.42, 0, 0.1, 0.13, 1.6, hook);
    }
    for (const a of [-1.25, 1.3])
      for (const b of [-0.72, 0.72]) {
        const o = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), paint('#22211f'));
        o.rotation.x = Math.PI / 2;
        o.position.set(a, 0.32, b);
        g.add(o);
      }
    scene.add(g);
    obstacles.push([x, y, (v * Math.PI) / 180, 2.4, 1.1]);
  }
}

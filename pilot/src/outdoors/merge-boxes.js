/**
 * @file Merges loose boxes to save draw calls.
 */
import { addMesh } from '../core/meshes.js';
import { scene } from '../core/stage.js';

/**
 * Merge loose boxes that share a material, which saves many draw calls.
 */
export function mergeBoxes() {
  scene.updateMatrixWorld(true);
  const G = new Map(),
    merged = [];
  scene.traverse((o) => {
    if (
      !o.isMesh ||
      o.isInstancedMesh ||
      o.geometry.type != 'BoxGeometry' ||
      Array.isArray(o.material) ||
      o.material.transparent
    )
      return;
    const k = o.material.uuid + o.castShadow;
    if (!G.has(k)) G.set(k, []);
    G.get(k).push(o);
  });
  for (const l of G.values()) {
    if (l.length < 4) continue;
    const n = l.length * 36,
      p = new Float32Array(n * 3),
      q = new Float32Array(n * 3),
      u = new Float32Array(n * 2);
    l.forEach((o, i) => {
      const g = o.geometry.toNonIndexed().applyMatrix4(o.matrixWorld);
      p.set(g.attributes.position.array, i * 108);
      q.set(g.attributes.normal.array, i * 108);
      u.set(g.attributes.uv.array, i * 72);
      merged.push(o);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(q, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
    addMesh(g, l[0].material, l[0].castShadow);
  }
  for (const o of merged) o.parent.remove(o);
}

/**
 * @file Lake Borrevannet and the fjord.
 */
import { SCENE } from '../core/helpers.js';
import { linearColour } from '../core/materials.js';
import { addMesh } from '../core/meshes.js';
import { patchMaterial } from '../shading/patch-material.js';

/**
 * Builds the lake and the sea.
 */
export function buildWater() {
  const waterMat = patchMaterial(
    new THREE.MeshStandardMaterial({
      color: linearColour('#35555f'),
      roughness: 0.13,
      envMapIntensity: 0.42,
    }),
    { water: 1 },
  );
  {
    const f = new THREE.Shape(SCENE.water.lake.map((q) => new THREE.Vector2(...q))),
      o = addMesh(new THREE.ShapeGeometry(f), waterMat, false, false);
    o.rotation.x = -Math.PI / 2;
    o.position.y = SCENE.water.level;
  }
  const sea = addMesh(new THREE.PlaneGeometry(14000, 14000), waterMat, false, false);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(4000, 0.35, 0);
}

/**
 * @file The water in the basin of a fountain: it has ripples and rings, and mirrors what stands in it, like all other
 * water in the model.
 */
import { linearColour } from '../core/materials.js';
import { addMesh } from '../core/meshes.js';
import { mirrorBasin } from '../shading/mirror.js';
import { patchMaterial } from '../shading/patch-material.js';

/**
 * Fills a basin.
 *
 * @param {number[]} middle - metres east and north
 * @param {number} level - height of the water above the sea
 * @param {THREE.BufferGeometry} surface - a flat shape around the middle, as it lies on the ground seen from above
 * @param {{reach: number, foot: number, colour: string}} look - how far out the water goes, half the width of the
 *   pillar in it, and the colour of the water
 */
export function fillBasin([x, y], level, surface, { reach, foot, colour }) {
  const material = new THREE.MeshStandardMaterial({ color: linearColour(colour), envMapIntensity: 0.8 });
  material.userData.u = { basinFoot: { value: new THREE.Vector3(x, -y, foot) } };
  patchMaterial(material, { water: 0.16, isBasin: true, extraUniforms: 1 });
  const water = addMesh(surface, material, false, true);
  water.rotation.x = -Math.PI / 2;
  water.position.set(x, level, -y);
  mirrorBasin([x, y], reach, level);
}

/**
 * @file Leaves out small things that may move, such as doors and cars, when they are too far away to be seen.
 * Those that never move are looked after by `still-things.js`.
 *
 * It uses the layers of the meshes, and not `visible`, which belongs to those who built them.
 */
import { scene } from './stage.js';
import { LARGE, TIMES_ITS_SIZE } from './still-things.js';

/** Metres the camera moves before the list is gone through again. */
const LOOK_AGAIN = 15;

/** The meshes that may be left out, with their middle and radius. */
let smallThings = null;

/** Where the camera was the last time, and how far one could see then. */
const lastLook = { at: new THREE.Vector3(Infinity, 0, 0), haze: 0 };

/**
 * Finds the meshes that stand still by themselves in the scene. What shines in the dark is seen from far away.
 */
function findSmallThings() {
  const found = [];
  for (const mesh of scene.children) {
    if (!mesh.isMesh || mesh.isInstancedMesh || !mesh.frustumCulled || !mesh.geometry.attributes.position)
      continue;
    const { material, geometry } = mesh;
    if (Array.isArray(material) || material.emissive?.getHex() || material.blending != THREE.NormalBlending)
      continue;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const { radius } = geometry.boundingSphere;
    if (radius < LARGE) found.push({ mesh, radius });
  }
  return found;
}

/**
 * Leaves out what is too small or behind the haze. Call this when the camera is in place.
 *
 * @param {THREE.Vector3} eye - where the camera is
 * @param {number} haze - metres to where the haze hides everything
 */
export function leaveOutSmallThings(eye, haze) {
  smallThings ??= findSmallThings();
  if (lastLook.at.distanceTo(eye) < LOOK_AGAIN && Math.abs(lastLook.haze - haze) < 100) return;
  lastLook.at.copy(eye);
  lastLook.haze = haze;
  const middle = new THREE.Vector3();
  for (const { mesh, radius } of smallThings) {
    // some of them move, so their places are looked up each time
    middle.copy(mesh.geometry.boundingSphere.center).applyMatrix4(mesh.matrixWorld);
    const away = middle.distanceTo(eye);
    if (away < Math.min(radius * TIMES_ITS_SIZE, haze + radius)) mesh.layers.enable(0);
    else mesh.layers.disable(0);
  }
}

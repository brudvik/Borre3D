/**
 * @file Leaves out small things that may move, such as doors and cars, when they are too far away to be seen.
 * Those that never move are looked after by `still-things.js`.
 *
 * It uses the layers of the meshes, and not `visible`, which belongs to those who built them.
 */
import { scene } from './stage.js';
import { LARGE, TIMES_ITS_SIZE, sizeOfCopies, stillThings } from './still-things.js';

/** Metres the camera moves before the whole list is gone through again. */
const LOOK_AGAIN = 15;

/** Parts of the list. One of them is gone through in every frame, for what moves while the camera stands still. */
const LIST_PARTS = 40;

/** Many copies of a small thing, such as a flock of birds, are seen at least this far away, in metres. */
const COPIES_SIGHT = 600;

/** The meshes that may be left out, with how far away they are seen. */
let smallThings = null;

/** Where the camera was the last time, how far one could see then, and the part of the list that is next. */
const lastLook = { at: new THREE.Vector3(Infinity, 0, 0), haze: 0, part: 0 };

/** Helpers for the places. */
const [smallMiddle, copyMiddle] = [new THREE.Vector3(), new THREE.Vector3()];

/**
 * Finds the meshes that stand by themselves or in a group. What shines in the dark is seen from far away, and so are
 * leaves, which are seen together as a wood.
 */
function findSmallThings() {
  const found = [];
  const look = (mesh) => {
    if (!mesh.isMesh || !mesh.geometry.attributes.position) return;
    const { material, geometry } = mesh;
    if (Array.isArray(material) || material.emissive?.getHex() || material.blending != THREE.NormalBlending)
      return;
    if (mesh.isInstancedMesh) {
      // the copies lie all over the model, so the nearest of them counts
      if (mesh.frustumCulled || material.alphaTest) return;
      found.push({ mesh, radius: 0, sight: Math.max(COPIES_SIGHT, sizeOfCopies(mesh) * TIMES_ITS_SIZE) });
      return;
    }
    if (!mesh.frustumCulled) return;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const { radius } = geometry.boundingSphere;
    if (radius < LARGE) found.push({ mesh, radius, sight: radius * TIMES_ITS_SIZE });
  };
  for (const thing of scene.children) if (thing != stillThings) thing.traverse(look);
  return found;
}

/**
 * How far it is to a mesh, or to the nearest copy in it.
 *
 * @param {THREE.Mesh} mesh - one mesh, or many copies
 * @param {THREE.Vector3} eye - where the camera is
 * @returns {number} metres
 */
function distanceTo(mesh, eye) {
  // some of them move, so their places are looked up each time
  if (!mesh.isInstancedMesh)
    return smallMiddle
      .copy(mesh.geometry.boundingSphere.center)
      .applyMatrix4(mesh.matrixWorld)
      .distanceTo(eye);
  let nearest = Infinity;
  for (let i = 0; i < mesh.count; i++) {
    copyMiddle.fromArray(mesh.instanceMatrix.array, i * 16 + 12).applyMatrix4(mesh.matrixWorld);
    nearest = Math.min(nearest, copyMiddle.distanceToSquared(eye));
  }
  return Math.sqrt(nearest);
}

/**
 * Leaves out what is too small or behind the haze. Call this when the camera is in place.
 *
 * @param {THREE.Vector3} eye - where the camera is
 * @param {number} haze - metres to where the haze hides everything
 */
export function leaveOutSmallThings(eye, haze) {
  smallThings ??= findSmallThings();
  let [first, step] = [lastLook.part, LIST_PARTS];
  if (lastLook.at.distanceTo(eye) >= LOOK_AGAIN || Math.abs(lastLook.haze - haze) >= 100) {
    lastLook.at.copy(eye);
    lastLook.haze = haze;
    [first, step] = [0, 1];
  }
  lastLook.part = (lastLook.part + 1) % LIST_PARTS;
  for (let i = first; i < smallThings.length; i += step) {
    const { mesh, radius, sight } = smallThings[i];
    if (distanceTo(mesh, eye) < Math.min(sight, haze + radius)) mesh.layers.enable(0);
    else mesh.layers.disable(0);
  }
}

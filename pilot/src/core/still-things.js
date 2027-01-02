/**
 * @file Things that never move: houses, trees, tufts and the ground. There are more than twenty thousand of them. They
 * have a list of their own, and only those that can be seen from where the visitor is are handed on to be drawn. The
 * others cost nothing, neither in the picture nor in the shadows.
 *
 * What stands by itself in the scene and may move is looked after by `small-things.js`.
 */
import { scene } from './stage.js';

/** A thing is left out when it is farther away than this many times its own radius: some pixels on the screen. */
export const TIMES_ITS_SIZE = 300;

/** Things larger than this, in metres from the middle, are drawn however small they look. */
export const LARGE = 60;

/** By day, window glass is left out when it is farther away than this, in metres: a pane is less than a pixel wide. */
const GLASS_SIGHT = 1500;

/** Metres the eyes move before the list is gone through again. */
const LOOK_STEP = 4;

/** The things that are drawn now. */
export const stillThings = new THREE.Group();

scene.add(stillThings);

/** All still things: the mesh, the ball around it, and when it is shown. */
const allStill = [];

/** Where the eyes were the last time, and how far one could see then. */
const lastSight = { eyes: null, haze: 0, isDark: false };

// those who look for something in the scene find everything, and not only what is drawn now
stillThings.traverse = (visit) => {
  visit(stillThings);
  for (const { mesh } of allStill) visit(mesh);
};

/** What shines in the dark is seen from far away. */
const shines = ({ emissive, blending }) => !!emissive?.getHex() || blending != THREE.NormalBlending;

/** The radius of the shapes that many copies are made of, by their points. */
const shapeSizes = new WeakMap();

/**
 * How large the largest copy of a shape is.
 *
 * @param {THREE.InstancedMesh} mesh - the copies
 * @returns {number} its radius in metres
 */
export function sizeOfCopies({ geometry, instanceMatrix, count }) {
  const { position } = geometry.attributes;
  if (!shapeSizes.has(position)) {
    const box = new THREE.Box3().setFromBufferAttribute(position);
    shapeSizes.set(position, box.getSize(new THREE.Vector3()).length() / 2);
  }
  const matrix = new THREE.Matrix4();
  let widest = 0;
  for (let i = 0; i < count; i++)
    widest = Math.max(widest, matrix.fromArray(instanceMatrix.array, i * 16).getMaxScaleOnAxis());
  return shapeSizes.get(position) * widest;
}

/**
 * How far away a thing can be seen.
 *
 * @param {THREE.Mesh} mesh - the thing
 * @param {number} radius - of the ball around all of it
 * @returns {number} metres from the eyes to the middle of it
 */
function sightOf(mesh, radius) {
  const materials = [mesh.material].flat();
  if (materials.some(shines)) return Infinity;
  // the crowns of trees are seen together, as a wood
  if (mesh.isInstancedMesh)
    return materials.some(({ alphaTest }) => alphaTest)
      ? Infinity
      : sizeOfCopies(mesh) * TIMES_ITS_SIZE + radius;
  return radius < LARGE ? radius * TIMES_ITS_SIZE : Infinity;
}

/**
 * Hands over a mesh that never moves or turns, and never changes its shape. Whoever made it may still hide it.
 *
 * @param {THREE.Mesh} mesh - in its place, and not inside a group
 * @param {Object} [range] - when it is shown
 * @param {THREE.Vector3} [range.middle] - what the distances are measured to, when it is not the middle of the mesh
 * @param {number} [range.nearer] - shown when the eyes are nearer than this, in metres
 * @param {number} [range.farther] - shown when the eyes are not nearer than this, in metres
 * @param {Object} [range.group] - when it belongs to something that is drawn as one piece from afar: `middle`, and
 *   `reach`, the metres from there to where the one piece takes over
 * @returns {Object} the thing, for `switchThings`
 */
export function keepStill(mesh, { middle, nearer = Infinity, farther = 0, group } = {}) {
  mesh.updateMatrix();
  mesh.matrixWorld.copy(mesh.matrix);
  mesh.matrixAutoUpdate = false;
  mesh.geometry.userData.isFixed = true;
  if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
  const ball = mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrix);
  const sight = sightOf(mesh, ball.radius);
  const isGlass = [mesh.material].flat().every(({ userData }) => userData.isGlass);
  const sightByDay = isGlass ? Math.min(sight, GLASS_SIGHT + ball.radius) : sight;
  const thing = {
    mesh,
    ball,
    middle: middle ?? ball.center,
    nearer,
    farther,
    group,
    sight,
    sightByDay,
    isOff: false,
  };
  allStill.push(thing);
  scene.remove(mesh);
  mesh.parent = stillThings;
  stillThings.children.push(mesh);
  lastSight.eyes = null;
  return thing;
}

/**
 * Switches things on or off, whatever the distance is.
 *
 * @param {Object[]} things - from `keepStill`
 * @param {boolean} isOn - false to hide them
 */
export function switchThings(things, isOn) {
  for (const thing of things) thing.isOff = !isOn;
  lastSight.eyes = null;
}

/**
 * Changes where a thing gives way to something with more details.
 *
 * @param {Object} thing - from `keepStill`
 * @param {number} metres - shown when the eyes are not nearer than this, and always when it is 0
 */
export function giveWayAt(thing, metres) {
  thing.farther = metres;
  lastSight.eyes = null;
}

/**
 * Takes things away for good, and gives their memory back.
 *
 * @param {Object[]} things - from `keepStill`
 */
export function discardThings(things) {
  const gone = new Set(things);
  const left = allStill.filter((thing) => !gone.has(thing));
  allStill.length = 0;
  for (const thing of left) allStill.push(thing);
  for (const { mesh } of things) mesh.geometry.dispose();
  lastSight.eyes = null;
}

/**
 * Picks out the things that can be seen. Call this when the camera is in place.
 *
 * @param {THREE.Vector3} eyes - where the camera is
 * @param {number} haze - metres to where the haze hides everything
 * @param {boolean} isDark - true when lamps are lit behind the windows
 */
export function showStillThings(eyes, haze, isDark) {
  const isSame = lastSight.isDark == isDark && Math.abs(lastSight.haze - haze) < 100;
  if (isSame && lastSight.eyes?.distanceTo(eyes) < LOOK_STEP) return;
  Object.assign(lastSight, { eyes: eyes.clone(), haze, isDark });
  const seen = [];
  for (const { mesh, ball, middle, nearer, farther, group, sight, sightByDay, isOff } of allStill) {
    if (isOff || (group && group.middle.distanceTo(eyes) >= group.reach)) continue;
    const away = middle.distanceTo(eyes);
    if (away >= nearer || away < farther) continue;
    const toBall = middle == ball.center ? away : ball.center.distanceTo(eyes);
    if (toBall < (isDark ? sight : sightByDay) && toBall < haze + ball.radius) seen.push(mesh);
  }
  stillThings.children = seen;
}

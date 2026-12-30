/**
 * @file Things that never move: houses, trees, tufts and the ground. There are more than twenty thousand of them. They
 * have a list of their own, and only those that can be seen from where the visitor is are handed on to be drawn. The
 * others cost nothing, neither in the picture nor in the shadows.
 *
 * What stands by itself in the scene and may move is looked after by `small-things.js`.
 */
import { scene } from './stage.js';

/** A thing is left out when it is farther away than this many times its own radius: some pixels on the screen. */
export const TIMES_ITS_SIZE = 380;

/** Things larger than this, in metres from the middle, are drawn however small they look. */
export const LARGE = 60;

/** Metres the eyes move before the list is gone through again. */
const LOOK_STEP = 4;

/** The things that are drawn now. */
const stillThings = new THREE.Group();

scene.add(stillThings);

/** All still things: the mesh, the ball around it, and when it is shown. */
const allStill = [];

/** Where the eyes were the last time, and how far one could see then. */
const lastSight = { eyes: null, haze: 0 };

// those who look for something in the scene find everything, and not only what is drawn now
stillThings.traverse = (visit) => {
  visit(stillThings);
  for (const { mesh } of allStill) visit(mesh);
};

/** What shines in the dark is seen from far away. */
const shines = ({ emissive, blending }) => !!emissive?.getHex() || blending != THREE.NormalBlending;

/**
 * Hands over a mesh that never moves or turns, and never changes its shape. Whoever made it may still hide it.
 *
 * @param {THREE.Mesh} mesh - in its place, and not inside a group
 * @param {Object} [range] - when it is shown
 * @param {THREE.Vector3} [range.middle] - what the distances are measured to, when it is not the middle of the mesh
 * @param {number} [range.nearer] - shown when the eyes are nearer than this, in metres
 * @param {number} [range.farther] - shown when the eyes are not nearer than this, in metres
 * @returns {Object} the thing, for `switchThings`
 */
export function keepStill(mesh, { middle, nearer = Infinity, farther = 0 } = {}) {
  mesh.updateMatrix();
  mesh.matrixWorld.copy(mesh.matrix);
  mesh.matrixAutoUpdate = false;
  mesh.geometry.userData.isFixed = true;
  if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
  const ball = mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrix);
  const isSmall = !mesh.isInstancedMesh && ball.radius < LARGE && ![mesh.material].flat().some(shines);
  const sight = isSmall ? ball.radius * TIMES_ITS_SIZE : Infinity;
  const thing = { mesh, ball, middle: middle ?? ball.center, nearer, farther, sight, isOff: false };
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
 * Picks out the things that can be seen. Call this when the camera is in place.
 *
 * @param {THREE.Vector3} eyes - where the camera is
 * @param {number} haze - metres to where the haze hides everything
 */
export function showStillThings(eyes, haze) {
  if (lastSight.eyes?.distanceTo(eyes) < LOOK_STEP && Math.abs(lastSight.haze - haze) < 100) return;
  Object.assign(lastSight, { eyes: eyes.clone(), haze });
  const seen = [];
  for (const { mesh, ball, middle, nearer, farther, sight, isOff } of allStill) {
    if (isOff) continue;
    const away = middle.distanceTo(eyes);
    if (away >= nearer || away < farther) continue;
    const toBall = middle == ball.center ? away : ball.center.distanceTo(eyes);
    if (toBall < sight && toBall < haze + ball.radius) seen.push(mesh);
  }
  stillThings.children = seen;
}

/**
 * @file The wide shadow map of the sun. It covers what lies beyond the sharp one that follows the visitor.
 *
 * What stands far away hardly moves, so the map is only drawn again when the visitor or the sun has moved.
 */
import { isMobile, scene } from './stage.js';
import { sunDirection } from '../shading/uniforms.js';

/** Metres from the middle of the wide map to its edge. */
const FAR_REACH = 520;

/** The map is drawn again when the visitor has moved this many metres, or the sun this much, but not more often. */
const REDRAW = { metres: 45, sun: 0.006, seconds: 0.4 };

/** What only casts shadows in the wide map, such as houses drawn in a simple way. */
const farCasters = [];

/** A light without light. It only carries the map. */
const farSun = new THREE.DirectionalLight('#000000', 0);

/** Where the middle of the map was, the direction to the sun, and when it was drawn. */
const drawnFor = { middle: new THREE.Vector3(1e9, 0, 0), sun: new THREE.Vector3(), at: 0 };

/** Phones and tablets have only the sharp map. */
const HAS_FAR_SHADOWS = !isMobile;

if (HAS_FAR_SHADOWS) {
  farSun.castShadow = true;
  farSun.shadow.mapSize.set(4096, 4096);
  farSun.shadow.bias = -0.0003;
  farSun.shadow.normalBias = 0.35;
  farSun.shadow.autoUpdate = false;
  Object.assign(farSun.shadow.camera, {
    left: -FAR_REACH,
    right: FAR_REACH,
    top: FAR_REACH,
    bottom: -FAR_REACH,
    near: 1,
    far: 1500,
  });
  scene.add(farSun, farSun.target);
}

/**
 * Lets something cast shadows when it is seen from afar.
 *
 * @param {THREE.Mesh} mesh - houses or trees that are drawn in a simple way
 */
export function castFarShadow(mesh) {
  farCasters.push(mesh);
  return mesh;
}

/**
 * Moves the wide map along with the visitor. Call this before the frame is drawn.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} height - height of the ground in metres
 */
export function aimFarShadows(x, y, height) {
  if (!HAS_FAR_SHADOWS) return;
  const { shadow, target, position } = farSun;
  const now = performance.now() / 1000;
  const { middle, sun, at } = drawnFor;
  const moved = Math.hypot(middle.x - x, middle.z + y);
  const isDue = moved > REDRAW.metres || sun.distanceTo(sunDirection) > REDRAW.sun;
  const isNew = moved > 300;
  if (!isDue || (now - at < REDRAW.seconds && !isNew)) return;
  middle.set(x, height, -y);
  sun.copy(sunDirection);
  drawnFor.at = now;
  target.position.copy(middle);
  position.copy(middle).addScaledVector(sunDirection, 750);
  shadow.needsUpdate = true;
  for (const mesh of farCasters) mesh.castShadow = true;
}

/**
 * Puts things back after the frame is drawn.
 */
export function endFarShadows() {
  for (const mesh of farCasters) mesh.castShadow = false;
}

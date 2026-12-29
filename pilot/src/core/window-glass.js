/**
 * @file Window glass: in some rooms the lamp is on, in some it is dim, and the rest are dark.
 */
import { BARE_GLASS_OPTIONS, coachGlassOptions } from '../shading/coach-interior.js';
import { classroomGlassOptions } from '../shading/classroom.js';
import { GLASS_OPTIONS } from '../shading/glass.js';
import { patchMaterial } from '../shading/patch-material.js';
import { linearColour } from './materials.js';

/**
 * Glass in front of a room.
 *
 * @param {number} lamp - strength of the lamp in the room
 * @param {Object} [options] - what is behind the glass, for patchMaterial
 */
function makeGlass(lamp, options = GLASS_OPTIONS) {
  const material = patchMaterial(
    new THREE.MeshStandardMaterial({
      color: linearColour('#101417'),
      roughness: 0.05,
      metalness: 0,
      envMapIntensity: 1.5,
      emissive: new THREE.Color(1, 1, 1),
      emissiveIntensity: lamp,
    }),
    options,
  );
  material.userData.isGlass = 1;
  return material;
}

/** The kinds of window glass, made on first use. */
export let windowMaterials = null;

/** Number of windows made so far. It decides which ones are lit. */
let windowCount = 0;

/**
 * Glass for the next window. Windows are lit in a fixed pattern.
 *
 * @param {boolean} alwaysLit - always a lit window
 */
export function windowMaterial(alwaysLit) {
  if (!windowMaterials) {
    const dark = makeGlass(0.02);
    const [bright, medium] = [makeGlass(1.7), makeGlass(1.25)];
    windowMaterials = [
      bright,
      medium,
      dark,
      makeGlass(0.6),
      makeGlass(1.7),
      dark,
      makeGlass(1.25),
      makeGlass(0.35),
    ];
  }
  return windowMaterials[alwaysLit ? 1 : (windowCount++ * 5 + (windowCount >> 3)) % 8];
}

/**
 * Glass of a room where the lamps are off, also at night.
 */
export function darkGlass() {
  windowMaterial(true);
  return windowMaterials[2];
}

/**
 * Glass in the side of a coach, with the benches of the saloon behind it.
 *
 * @param {number} pitch - metres from one pair of windows to the next
 * @param {number} end - metres from the middle of the coach to the end wall of the saloon
 * @param {number} sill - height of the lower edge of the windows
 */
export const coachGlass = (pitch, end, sill) => makeGlass(1.1, coachGlassOptions(pitch, end, sill));

/** Glass of barns, sheds and garages, made on first use. */
let outhousePane = null;

/** Glass in a barn or a shed: a dark, bare room without lamps. */
export const outhouseGlass = () => (outhousePane ??= makeGlass(0.02, BARE_GLASS_OPTIONS));

/** Glass in cabs, vestibules and the guard's van: nobody has curtains or potted plants there. */
export const bareGlass = () => makeGlass(0.5, BARE_GLASS_OPTIONS);

/**
 * Glass in a school, where the lamps are off in the evening.
 *
 * @param {Object} plan - the rooms behind it, as in classroomGlassOptions
 */
export const classroomGlass = (plan) => makeGlass(0.02, classroomGlassOptions(plan));

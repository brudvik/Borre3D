/**
 * @file Clear glass, for windows with a real room behind them. Near by one sees what is inside, and far away, where the
 * rooms are not drawn, the glass shows an imagined room, as in all other windows.
 */
import { BARE_GLASS_OPTIONS } from '../shading/coach-interior.js';
import { CLEAR_GLASS_OPTIONS } from '../shading/glass.js';
import { makeGlass } from './window-glass.js';

/** Metres to a house, a coach or a bus when one can see into it. What is inside must be drawn a little farther off. */
export const CLEAR_WITHIN = 52;

/** Seconds it takes for the glass to change. */
const CLEARING_TIME = 0.9;

/** All clear glass, each with its veil and whether somebody is near. */
const panes = [];

/**
 * Glass with a real room behind it.
 *
 * @param {number} lamp - strength of the lamp in the imagined room
 * @param {Object} [options] - the imagined room, for patchMaterial
 * @returns {{material: THREE.Material, look: function(boolean, boolean=): void}} the glass, and what to call in each
 *   frame with whether the real room is in sight, and whether its lamps are in use
 */
export function clearGlass(lamp, options = BARE_GLASS_OPTIONS) {
  const material = makeGlass(lamp, { ...options, ...CLEAR_GLASS_OPTIONS });
  const u = { uVeil: { value: 1 }, uLit: { value: 1 } };
  material.userData.u = u;
  material.envMapIntensity = 2.6;
  // what is mirrored in the glass comes on top of what is behind it
  Object.assign(material, { transparent: true, depthWrite: false, blending: THREE.CustomBlending });
  Object.assign(material, { blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const pane = { u, isSeen: false };
  panes.push(pane);
  return {
    material,
    look: (isSeen, isLit = true) => {
      pane.isSeen ||= isSeen;
      u.uLit.value = isLit ? 1 : 0;
    },
  };
}

/**
 * Lets all clear glass follow the visitor for one frame, after everybody has called `look`.
 *
 * @param {number} dt - time step in seconds
 */
export function updateClearGlass(dt) {
  for (const pane of panes) {
    const { uVeil } = pane.u;
    const step = dt / CLEARING_TIME;
    uVeil.value = Math.min(1, Math.max(0, uVeil.value + (pane.isSeen ? -step : step)));
    pane.isSeen = false;
  }
}

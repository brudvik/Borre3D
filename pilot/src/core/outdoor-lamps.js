/**
 * @file Lamps outside doors. They are lit when it gets dark, and light up the wall, the steps and the ground around.
 *
 * Only the lamps nearest to the visitor give light, for every surface has to ask each of them.
 */
import { camera } from './stage.js';
import { linearColour, standardMaterial } from './materials.js';
import { NEAR_LAMPS } from '../shading/outdoor-light.js';
import { sharedUniforms } from '../shading/uniforms.js';

/** The lamps are lit when there is less daylight than this. */
const DUSK = 0.55;

/** Farther away than this, no lamp gives any light that can be seen, in metres. */
const LAMP_REACH = 130;

/** How much nearer than the next a lamp must be to give all its light, in metres. */
const TAKES_OVER = 6;

/** All the lamps: where they are in the picture, and how strong. */
const outdoorLamps = [];

/** The frosted glass of all the lamps, which glows when they are lit. */
let lampPane = null;

/** Frosted glass for a lamp outside. */
export function outdoorLampGlass() {
  if (!lampPane) {
    lampPane = standardMaterial({
      color: '#c3cbca',
      roughness: 0.35,
      emissive: linearColour('#ffb455'),
      glows: 1,
    });
    lampPane.emissiveIntensity = 0;
    // time-of-day.js leaves it alone
    lampPane.userData.followsRoom = true;
  }
  return lampPane;
}

/**
 * Lights a lamp.
 *
 * @param {number[]} place - metres east and north, and above the sea
 * @param {number} [strength] - 1 for a lamp above a church door
 */
export function lightOutdoorLamp([x, y, z], strength = 1) {
  outdoorLamps.push({ place: new THREE.Vector3(x, z, -y), strength });
}

/** Gives the surfaces the nearest lamps for one frame. */
export function updateOutdoorLamps() {
  const lit = Math.min(1, Math.max(0, (DUSK - sharedUniforms.daylight.value) * 4));
  if (lampPane) lampPane.emissiveIntensity = 2.6 * lit;
  const { uDoorLamps, uDoorLampLit } = sharedUniforms;
  uDoorLampLit.value = lit;
  if (!lit) return;
  const near = outdoorLamps
    .map((lamp) => ({ ...lamp, away: lamp.place.distanceTo(camera.position) }))
    .filter(({ away }) => away < LAMP_REACH)
    .sort((a, b) => a.away - b.away);
  for (let i = 0; i < NEAR_LAMPS; i++) {
    const lamp = near[i];
    // a lamp far away fades in, and so does one that takes over from another, so that none comes with a jump
    if (lamp) {
      const { x, y, z } = lamp.place;
      const next = near[NEAR_LAMPS]?.away ?? LAMP_REACH;
      const share = Math.min(1, (LAMP_REACH - lamp.away) / 30, (next - lamp.away) / TAKES_OVER);
      uDoorLamps.value[i].set(x, y, z, lamp.strength * share);
    } else uDoorLamps.value[i].set(0, 0, 0, 0);
  }
}

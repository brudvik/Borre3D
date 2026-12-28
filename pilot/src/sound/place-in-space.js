/**
 * @file Makes a sound come from a place: weaker, duller and to the right side when it is far away.
 */
import { camera } from '../core/stage.js';

/** Metres per second. */
export const SPEED_OF_SOUND = 340;

/**
 * A way from a place in the landscape to the ears of the visitor.
 *
 * @param {{context: AudioContext, output: AudioNode}} sound - from soundOutput
 * @param {number} reach - metres to where the sound is half as strong
 * @returns {{input: AudioNode, move: function(THREE.Vector3, number): number}} where to connect the sound, and what to
 * call with its place and strength, now and whenever it moves; gives the distance in metres
 */
export function placeInSpace({ context, output }, reach) {
  const air = context.createBiquadFilter();
  air.type = 'lowpass';
  const volume = context.createGain();
  volume.gain.value = 0;
  const side = context.createStereoPanner();
  air.connect(volume).connect(side).connect(output);
  let placed = false;
  const move = (place, strength) => {
    const distance = camera.position.distanceTo(place);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    for (const [parameter, value] of [
      [volume.gain, strength / (1 + (distance / reach) ** 1.6)],
      [air.frequency, 700 + 7000 * Math.exp(-distance / 260)],
      [side.pan, (0.7 * right.dot(place.clone().sub(camera.position))) / Math.max(20, distance)],
    ])
      // a moving sound changes softly, or it would crackle
      if (placed) parameter.setTargetAtTime(value, context.currentTime, 0.06);
      else parameter.value = value;
    placed = true;
    return distance;
  };
  return { input: air, move };
}

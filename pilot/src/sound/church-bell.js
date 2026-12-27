/**
 * @file The church bell strikes the hours. The sound is an imitation, not a recording of the real bell.
 */
import { camera } from '../core/stage.js';
import { state } from '../core/state.js';
import { timeOfDay } from '../hud/time-of-day.js';
import { strokesBetween } from './bell-hours.js';
import { makeSound, soundOutput } from './sound-engine.js';

/** Where the bell hangs: metres east, metres up, metres south. */
const BELL = new THREE.Vector3(84, 47, 6);

/** Partials of a bell: pitch relative to the prime, strength, and seconds before it dies out. */
const PARTIALS = [
  [0.5, 0.42, 5.2],
  [1, 0.5, 3.2],
  [1.19, 0.42, 2.5],
  [1.5, 0.2, 1.7],
  [2, 0.55, 1.6],
  [2.51, 0.18, 0.9],
  [2.66, 0.14, 0.8],
  [3.01, 0.2, 0.6],
  [4.1, 0.12, 0.35],
];

/** Pitch of the prime in hertz. It is assumed. */
const PRIME = 392;

/** The prepared stroke. */
let stroke = null;

/** Time of day in the last frame. */
let lastTime = null;

/** Strokes that remain, and seconds until the next one. */
const ringing = { left: 0, wait: 0 };

/**
 * Plays one stroke, as it sounds from where the visitor is.
 */
function strike() {
  const sound = soundOutput();
  if (!sound) return;
  const { context, output } = sound;
  stroke ??= makeSound(context, 6, (t) => {
    let sum = 0;
    for (const [pitch, strength, length] of PARTIALS)
      sum += Math.sin(t * PRIME * pitch * 2 * Math.PI) * strength * Math.exp(-t / length);
    return sum * 0.3 * Math.min(1, t / 0.003) * Math.min(1, (6 - t) * 2);
  });
  const distance = camera.position.distanceTo(BELL);
  const source = context.createBufferSource();
  source.buffer = stroke;
  const volume = context.createGain();
  volume.gain.value = 0.85 / (1 + (distance / 110) ** 1.6);
  const air = context.createBiquadFilter();
  air.type = 'lowpass';
  air.frequency.value = 700 + 7000 * Math.exp(-distance / 260);
  const side = context.createStereoPanner();
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  side.pan.value = (0.7 * right.dot(BELL.clone().sub(camera.position))) / Math.max(20, distance);
  source.connect(air).connect(volume).connect(side).connect(output);
  // sound travels at 340 m/s
  source.start(context.currentTime + Math.min(3, distance / 340));
}

/**
 * Follows the clock for one frame, and rings when it passes an hour. A new hour stops the old one.
 *
 * @param {number} dt - time step in seconds
 */
export function updateChurchBell(dt) {
  const strokes = lastTime === null ? null : strokesBetween(lastTime, timeOfDay);
  if (strokes) {
    ringing.left = strokes;
    ringing.wait = state.timeRunning ? 0 : 0.35;
  }
  lastTime = timeOfDay;
  if (!ringing.left) return;
  ringing.wait -= dt;
  if (ringing.wait > 0) return;
  strike();
  ringing.left--;
  // when the day passes by itself, an hour takes eight seconds
  ringing.wait = state.timeRunning ? 0.62 : 1.9;
}

/** How many strokes remain. Used by the tests. */
export const strokesLeft = () => ringing.left;

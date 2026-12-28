/**
 * @file The church bell strikes the hours. The sound is a recording of another old church bell.
 */
import { state } from '../core/state.js';
import { timeOfDay } from '../hud/time-of-day.js';
import { strokesBetween } from './bell-hours.js';
import { placeInSpace, SPEED_OF_SOUND } from './place-in-space.js';
import { recording } from './recordings.js';
import { soundOutput } from './sound-engine.js';

/** Where the bell hangs: metres east, metres up, metres south. */
const BELL = new THREE.Vector3(84, 47, 6);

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
  const { context } = sound;
  const stroke = recording(context, 'bell');
  if (!stroke) return;
  const source = context.createBufferSource();
  source.buffer = stroke;
  const way = placeInSpace(sound, 110);
  source.connect(way.input);
  const distance = way.move(BELL, 0.85);
  source.start(context.currentTime + Math.min(3, distance / SPEED_OF_SOUND));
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
  if (!ringing.left) {
    // unpacked in good time before the first stroke
    const sound = soundOutput();
    if (sound) recording(sound.context, 'bell');
    return;
  }
  ringing.wait -= dt;
  if (ringing.wait > 0) return;
  strike();
  ringing.left--;
  // when the day passes by itself, an hour takes eight seconds
  ringing.wait = state.timeRunning ? 0.62 : 1.9;
}

/** How many strokes remain. Used by the tests. */
export const strokesLeft = () => ringing.left;

/**
 * @file The sound of the visitor's own steps, from recordings. It depends on what the ground is made of.
 */
import { surfaceAt } from './ground-surface.js';
import { recording } from './recordings.js';
import { soundOutput } from './sound-engine.js';

/** Seconds for each step in the recordings, which hold several steps after each other. */
const STEP = 0.5;

/** The step that was played last, so that the same one is not heard twice in a row. */
let lastStep = -1;

/**
 * Plays one step.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} speed - metres per second
 * @param {?Object} vehicle - set when the visitor walks on the floor of a vehicle
 */
export function playFootstep(x, y, speed, vehicle) {
  const sound = soundOutput();
  if (!sound) return;
  const { context, output } = sound;
  const steps = recording(context, `steps-${vehicle ? 'stone' : surfaceAt(x, y)}`);
  if (!steps) return;
  const count = Math.floor(steps.duration / STEP + 0.1);
  lastStep = (lastStep + 1 + Math.floor(Math.random() * (count - 1))) % count;
  const source = context.createBufferSource();
  source.buffer = steps;
  source.playbackRate.value = 0.94 + Math.random() * 0.12;
  const volume = context.createGain();
  volume.gain.value = Math.min(0.75, 0.24 + speed * 0.055) * (0.85 + Math.random() * 0.3);
  source.connect(volume).connect(output);
  source.start(0, lastStep * STEP, STEP - 0.02);
}

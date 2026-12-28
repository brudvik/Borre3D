/**
 * @file The wind in the trees, and the birds. The wind follows the weather, and the birds sing while it is light
 * and dry.
 */
import { state } from '../core/state.js';
import { sharedUniforms } from '../shading/uniforms.js';
import { weather } from '../weather/conditions.js';
import { recording } from './recordings.js';
import { soundOutput } from './sound-engine.js';

/** Seconds at the start and the end of a loop that are the same, since packing may add a little silence there. */
const MARGIN = 0.2;

/** How strong each sound is now. Used by the tests. */
export const ambience = { wind: 0, birds: 0 };

/** The loops that play, by name. */
const loops = {};

/** Seconds since the start, for the gusts. */
let gustTime = 0;

/** 0 below a, 1 above b, and even in between. */
const ramp = (a, b, value) => Math.max(0, Math.min(1, (value - a) / (b - a)));

/**
 * How strong the wind and the birds should be.
 */
function measure() {
  const height = ramp(5, 120, state.hover);
  const gust = 1 + 0.25 * Math.sin(gustTime * 0.31) + 0.2 * Math.sin(gustTime * 0.83 + 2);
  ambience.wind = (0.03 + 0.2 * ramp(3, 18, weather.wind)) * gust * (1 + height);
  // there are no trees with birds in them out on the pier, or high above the ground
  const land = 1 - ramp(480, 620, state.x) * ramp(-420, -500, state.y);
  const light = ramp(0.08, 0.45, sharedUniforms.daylight.value);
  ambience.birds = 0.3 * light * (1 - 0.9 * weather.rain) * (1 - height) * land;
  if (state.isIndoors) {
    ambience.wind *= 0.3;
    ambience.birds *= 0.2;
  }
}

/**
 * Follows the weather and the visitor for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateAmbience(dt) {
  gustTime += dt;
  measure();
  const sound = soundOutput();
  if (!sound) return;
  const { context, output } = sound;
  for (const [name, strength] of Object.entries(ambience)) {
    const buffer = recording(context, name);
    if (!buffer) continue;
    if (!loops[name]) {
      const source = context.createBufferSource();
      const volume = context.createGain();
      Object.assign(source, {
        buffer,
        loop: true,
        loopStart: MARGIN / 2,
        loopEnd: buffer.duration - MARGIN / 2,
      });
      volume.gain.value = 0;
      source.connect(volume).connect(output);
      source.start();
      loops[name] = volume.gain;
    }
    loops[name].setTargetAtTime(strength, context.currentTime, 0.5);
  }
}

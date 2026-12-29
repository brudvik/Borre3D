/**
 * @file The bells at the level crossing on Raveien, which ring from the red light until the barriers are down.
 *
 * Gjengangeren wrote on 1 September 1960 that bells would ring. No recording has been found, so the sound is made here.
 */
import { groundHeight } from '../core/terrain.js';
import { RAVEIEN_CROSSING } from '../railway/crossings.js';
import { train } from '../railway/moving-train.js';
import { bellStroke } from './bell-tone.js';
import { placeInSpace, SPEED_OF_SOUND } from './place-in-space.js';
import { soundOutput } from './sound-engine.js';

/** The two bells, one at each signal: the lowest tone in hertz, and seconds between the strokes. */
const BELLS = [
  { pitch: 610, pause: 0.36, wait: 0, stroke: null, way: null },
  { pitch: 645, pause: 0.38, wait: 0.17, stroke: null, way: null },
];

/** Metres to where a bell is half as loud. */
const HALF_AS_LOUD = 38;

/** How many strokes have sounded. Used by the tests. */
export const crossingBells = { strokes: 0 };

/**
 * Where a bell hangs: on the signal to the right of the road, on each side of the track.
 *
 * @param {number} number - 0 for the bell nearest to Kirkebakken, and 1 for the other
 */
function bellPlace(number) {
  const { at, heading } = RAVEIEN_CROSSING;
  const right = number ? -5 : 5;
  const [x, y] = [at[0] + Math.sin(heading) * right, at[1] - Math.cos(heading) * right];
  return new THREE.Vector3(x, groundHeight(x, y) + 3.2, -y);
}

/**
 * Lets the bells ring for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateCrossingBells(dt) {
  if (train.red <= 0 || train.barrier >= 1) return;
  const sound = soundOutput();
  BELLS.forEach((bell, number) => {
    bell.wait -= dt;
    if (bell.wait > 0) return;
    bell.wait = Math.max(0, bell.wait + bell.pause);
    crossingBells.strokes++;
    if (!sound) return;
    const { context } = sound;
    if (!bell.stroke) {
      const samples = bellStroke(context.sampleRate, bell.pitch);
      bell.stroke = context.createBuffer(1, samples.length, context.sampleRate);
      bell.stroke.copyToChannel(samples, 0);
      bell.way = placeInSpace(sound, HALF_AS_LOUD);
      bell.place = bellPlace(number);
    }
    const distance = bell.way.move(bell.place, 0.28);
    const source = context.createBufferSource();
    source.buffer = bell.stroke;
    source.connect(bell.way.input);
    source.start(context.currentTime + Math.min(3, distance / SPEED_OF_SOUND));
  });
}

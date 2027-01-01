/**
 * @file The water that falls over the dam at Sande mølle, heard from the yard and the brook. It is made of noise, since
 * falling water is many drops at once, and not of a recording.
 */
import { state } from '../core/state.js';
import { MILL_FALL } from '../skoppum/mill-dam.js';
import { placeInSpace } from './place-in-space.js';
import { soundOutput } from './sound-engine.js';

/** Metres to where it is no longer heard, to where it is half as strong, and how strong it is close by. */
const [FALL_HEARD, FALL_REACH, FALL_STRENGTH] = [130, 13, 0.34];

/** Seconds of noise before it is repeated. */
const FALL_SECONDS = 5;

/** The sound while it is played: its source, its way to the ears and its context. */
let falling = null;

/**
 * Noise that is strongest in the deep, and swells a little as the water does.
 *
 * @param {AudioContext} context - what it is played with
 */
function fallNoise(context) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, rate * FALL_SECONDS, rate);
  const wave = buffer.getChannelData(0);
  let [deep, middle] = [0, 0];
  for (let i = 0; i < wave.length; i++) {
    const white = Math.random() * 2 - 1;
    deep = deep * 0.985 + white * 0.055;
    middle = middle * 0.8 + white * 0.2;
    const turn = (i / wave.length) * Math.PI * 2;
    const swell = 1 + 0.12 * Math.sin(turn * 7) + 0.09 * Math.sin(turn * 11 + 1);
    wave[i] = (deep * 0.9 + middle * 0.5 + white * 0.045) * swell;
  }
  return buffer;
}

/** Starts, moves or stops the sound for one frame. */
export function updateFallsSound() {
  const [x, y, z] = MILL_FALL;
  const sound = Math.hypot(x - state.x, y - state.y) < FALL_HEARD && !state.photoMode && soundOutput();
  if (!sound) {
    falling?.source.stop();
    falling = null;
    return;
  }
  if (!falling) {
    const source = sound.context.createBufferSource();
    source.buffer = fallNoise(sound.context);
    source.loop = true;
    const way = placeInSpace(sound, FALL_REACH);
    source.connect(way.input);
    source.start();
    falling = { source, way };
  }
  falling.way.move(new THREE.Vector3(x, z, -y), state.isIndoors ? FALL_STRENGTH * 0.25 : FALL_STRENGTH);
}

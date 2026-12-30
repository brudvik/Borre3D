/**
 * @file The engine of the motor boat: one cylinder that thumps, made by the program and not recorded.
 */
import { isInMotorBoat, motorBoat } from '../boats/motor-boat.js';
import { createRandom } from '../core/random.js';
import { placeInSpace } from './place-in-space.js';
import { soundOutput } from './sound-engine.js';

/** Beats in the loop, and how many of them there are in a second when she runs slowly. */
const BEATS = { count: 12, each: 0.19 };

/** The way the sound goes, once it has started. */
let running = null;

/**
 * Makes the loop: for each beat a deep knock, a puff from the exhaust and a little rattle.
 *
 * @param {AudioContext} context - the audio context
 */
function makeBeats(context) {
  const rate = context.sampleRate;
  const next = createRandom(77);
  const whole = Math.floor(BEATS.count * BEATS.each * rate);
  const buffer = context.createBuffer(1, whole, rate);
  const samples = buffer.getChannelData(0);
  let puff = 0;
  for (let beat = 0; beat < BEATS.count; beat++) {
    const start = Math.floor((beat + (next() - 0.5) * 0.05 + 0.05) * BEATS.each * rate);
    const strength = 0.85 + next() * 0.3;
    const pitch = 62 + next() * 7;
    for (let i = 0; i < BEATS.each * rate * 1.6; i++) {
      const t = i / rate;
      puff += (next() * 2 - 1 - puff) * 0.09;
      const knock = Math.sin(2 * Math.PI * pitch * t * (1 - 0.7 * t)) * Math.exp(-t * 26);
      const breath = puff * 2.2 * Math.exp(-t * 21) * Math.min(1, t * 160);
      const rattle = Math.sin(2 * Math.PI * 410 * t) * Math.exp(-t * 75) * 0.12;
      samples[(start + i) % whole] += strength * (0.62 * knock + 0.5 * breath + rattle) * 0.8;
    }
  }
  return buffer;
}

/**
 * Follows the boat for one frame. The engine runs while the visitor is on board.
 */
export function updateBoatEngine() {
  const sound = soundOutput();
  const isOn = isInMotorBoat();
  if (!sound || (!isOn && !running)) return;
  if (!running) {
    const source = sound.context.createBufferSource();
    Object.assign(source, { buffer: makeBeats(sound.context), loop: true });
    const way = placeInSpace(sound, 9);
    source.connect(way.input);
    source.start();
    running = { source, way };
  }
  const { craft, throttle } = motorBoat;
  const pull = Math.min(1, Math.abs(craft.speed) / 8);
  const pace = 0.8 + 0.5 * pull + 0.45 * Math.abs(throttle);
  running.source.playbackRate.setTargetAtTime(pace, sound.context.currentTime, 0.35);
  running.way.move(craft.group.position, isOn ? 0.2 + 0.16 * Math.abs(throttle) : 0);
}

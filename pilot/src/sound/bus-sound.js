/**
 * @file The sound of the bus: the engine at a stop and on the road, the start, the door and the horn.
 *
 * The engine is cut from a film of a Volvo B615 from 1964: Copyright (c) Stoppested
 * [https://www.youtube.com/watch?v=C4hBCoeT9f0]. The door is from YleArkisto, "Linja-auto, bussi, ajoa / Old bus,
 * coach, Volvo B 22/5600", CC BY 4.0 [https://freesound.org/s/322145/]. The horn is by kyles, CC0
 * [https://freesound.org/s/451697/].
 */
import { state } from '../core/state.js';
import { bus } from '../bus/moving-bus.js';
import { placeInSpace, SPEED_OF_SOUND } from './place-in-space.js';
import { recording } from './recordings.js';
import { soundOutput } from './sound-engine.js';

/** Metres per second when the engine sounds as in the recording. */
const RECORDED_SPEED = 10;

/** Nobody hears the bus further away than this, in metres. */
const HEARING = 700;

/** Single sounds: name of the recording, strength, and metres to where it is half as strong. */
const SINGLE = {
  start: ['bus-start', 0.47, 16],
  door: ['bus-door-yle', 0.5, 8],
  horn: ['bus-horn', 0.6, 60],
};

/** The engine at a stop and on the road, once it has started. */
const engine = { idle: null, drive: null };

/** The single sounds that are heard now. */
let heard = [];

/** Until when the recording of the start covers the engine, in the time of the audio context. */
let startsUntil = 0;

/**
 * Starts a recording at the bus.
 *
 * @param {{context: AudioContext, output: AudioNode}} sound - from soundOutput
 * @param {AudioBuffer} buffer - the recording
 * @param {number} reach - metres to where the sound is half as strong
 * @param {boolean} isLoop - does it go on?
 */
function playAtBus(sound, buffer, reach, isLoop) {
  const source = sound.context.createBufferSource();
  source.buffer = buffer;
  source.loop = isLoop;
  const way = placeInSpace(sound, reach);
  source.connect(way.input);
  return { source, way };
}

/**
 * Follows the bus for one frame.
 */
export function updateBusSound() {
  const { signal, speed, model } = bus;
  bus.signal = null;
  const sound = soundOutput();
  const { position } = model.group;
  const distance = Math.hypot(position.x - state.x, position.z + state.y);
  if (!sound || distance > HEARING) {
    for (const part of [engine.idle, engine.drive]) part?.way.move(position, 0);
    return;
  }
  const { context } = sound;
  const now = context.currentTime;
  for (const [part, name] of [
    ['idle', 'bus-idle'],
    ['drive', 'bus-drive'],
  ]) {
    const buffer = recording(context, name);
    if (!buffer || engine[part]) continue;
    engine[part] = playAtBus(sound, buffer, 14, true);
    engine[part].source.start();
  }
  const pull = Math.min(1, speed / RECORDED_SPEED);
  const cover = now < startsUntil ? 0.25 : 1;
  engine.idle?.way.move(position, 0.32 * (1 - Math.min(1, speed / 3)) * cover);
  if (engine.drive) {
    engine.drive.way.move(position, speed > 0.2 ? (0.13 + 0.22 * pull) * cover : 0);
    engine.drive.source.playbackRate.setTargetAtTime(0.72 + 0.32 * pull, now, 0.25);
  }
  if (signal) {
    const [name, strength, reach] = SINGLE[signal];
    const buffer = recording(context, name);
    if (buffer) {
      const single = { ...playAtBus(sound, buffer, reach, false), strength, until: now + buffer.duration };
      single.way.move(position, strength);
      single.source.start(now + Math.min(3, distance / SPEED_OF_SOUND));
      heard.push(single);
      if (signal == 'start') startsUntil = now + Math.max(0, buffer.duration - 1.5);
    }
  }
  heard = heard.filter(({ until }) => now < until + 3);
  for (const { way, strength } of heard) way.move(position, strength);
}

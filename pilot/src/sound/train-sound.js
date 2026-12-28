/**
 * @file The sound of the train: rolling, and the whistle. Both are cut from a recording of El 1 no. 2001.
 *
 * Copyright (c) NjkJarle [https://www.youtube.com/watch?v=DJonIXu1KD0]. Used by agreement with the owner.
 */
import { camera } from '../core/stage.js';
import { train } from '../railway/moving-train.js';
import { placeInSpace, SPEED_OF_SOUND } from './place-in-space.js';
import { recording } from './recordings.js';
import { soundOutput } from './sound-engine.js';

/** Metres per second when the train sounds as in the recording. */
const FULL_SPEED = 19;

/** The sound of the wheels: source and way to the ears. */
let rolling = null;

/** The blast that sounds now: source and way to the ears. */
let blast = null;

/** Metres to the locomotive in the last frame. */
let lastDistance = null;

/**
 * Starts a recording.
 *
 * @param {{context: AudioContext, output: AudioNode}} sound - from soundOutput
 * @param {AudioBuffer} buffer - the recording
 * @param {number} reach - metres to where the sound is half as strong
 */
function play(sound, buffer, reach) {
  const source = sound.context.createBufferSource();
  source.buffer = buffer;
  const way = placeInSpace(sound, reach);
  source.connect(way.input);
  return { source, way };
}

/**
 * How much the pitch changes because the train comes nearer or goes away.
 *
 * @param {number} distance - metres to the locomotive
 * @param {number} dt - time step in seconds
 */
function doppler(distance, dt) {
  const away = lastDistance === null || dt <= 0 ? 0 : (distance - lastDistance) / dt;
  lastDistance = distance;
  // a visitor who jumps to another place should not hear it
  return Math.abs(away) > 40 ? 1 : SPEED_OF_SOUND / (SPEED_OF_SOUND + away);
}

/**
 * Follows the train for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateTrainSound(dt) {
  const { signal, timetable, places } = train;
  train.signal = null;
  const sound = soundOutput();
  if (!sound || !timetable) return;
  const [wheels, long, short] = ['train-rolling', 'whistle-long', 'whistle-short'].map((name) =>
    recording(sound.context, name),
  );
  const now = sound.context.currentTime;
  const [locomotive] = places;
  const pitch = doppler(camera.position.distanceTo(locomotive), dt);

  if (wheels) {
    if (!rolling) {
      rolling = play(sound, wheels, 45);
      rolling.source.loop = true;
      rolling.source.start();
    }
    const speed = timetable.phase == 'away' ? 0 : timetable.speed / FULL_SPEED;
    // the nearest vehicle is what is heard
    const nearest = places.reduce((best, place) =>
      camera.position.distanceTo(place) < camera.position.distanceTo(best) ? place : best,
    );
    rolling.way.move(nearest, 0.6 * Math.min(1, speed) ** 1.3);
    rolling.source.playbackRate.setTargetAtTime((0.6 + 0.4 * speed) * pitch, now, 0.1);
  }
  const whistle = signal == 'long' ? long : short;
  if (signal && whistle) {
    blast = play(sound, whistle, 130);
    const distance = blast.way.move(locomotive, 0.8);
    blast.source.start(now + Math.min(3, distance / SPEED_OF_SOUND));
  } else if (blast) {
    blast.way.move(locomotive, 0.8);
    blast.source.playbackRate.setTargetAtTime(pitch, now, 0.1);
  }
}

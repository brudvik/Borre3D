/**
 * @file The sound of the trains: rolling, and the whistle. Both are cut from a recording of El 1 no. 2001. That the
 * El 11 of the main line sounds the same is assumed.
 *
 * Copyright (c) NjkJarle [https://www.youtube.com/watch?v=DJonIXu1KD0]. Used by agreement with the owner.
 */
import { camera } from '../core/stage.js';
import { mainLineTrain } from '../railway/main-line-train.js';
import { train } from '../railway/moving-train.js';
import { placeInSpace, SPEED_OF_SOUND } from './place-in-space.js';
import { recording } from './recordings.js';
import { soundOutput } from './sound-engine.js';

/** Metres per second when the train sounds as in the recording. */
const FULL_SPEED = 19;

/**
 * What is heard of one train: the wheels and the last blast, each with its source and its way to the ears, and the
 * metres to the locomotive in the last frame.
 */
const silentTrain = () => ({ rolling: null, blast: null, lastDistance: null });

/** The two trains as they are heard. */
const VOICES = { horten: silentTrain(), mainLine: silentTrain() };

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
 * @param {Object} voice - the train as it is heard
 * @param {number} distance - metres to the locomotive
 * @param {number} dt - time step in seconds
 */
function doppler(voice, distance, dt) {
  const { lastDistance } = voice;
  const away = lastDistance === null || dt <= 0 ? 0 : (distance - lastDistance) / dt;
  voice.lastDistance = distance;
  // a visitor who jumps to another place should not hear it
  return Math.abs(away) > 40 ? 1 : SPEED_OF_SOUND / (SPEED_OF_SOUND + away);
}

/**
 * Follows one train for one frame.
 *
 * @param {Object} voice - the train as it is heard
 * @param {Object} followed - the `places` of the vehicles, the `signal` to give now, and the `speed`
 * @param {number} dt - time step in seconds
 */
function followTrain(voice, { places, signal, speed }, dt) {
  const sound = soundOutput();
  if (!sound) return;
  const [wheels, whistle] = ['train-rolling', 'whistle-long'].map((name) => recording(sound.context, name));
  const now = sound.context.currentTime;
  const [locomotive] = places;
  const pitch = doppler(voice, camera.position.distanceTo(locomotive), dt);

  if (wheels) {
    if (!voice.rolling) {
      voice.rolling = play(sound, wheels, 45);
      voice.rolling.source.loop = true;
      voice.rolling.source.start();
    }
    const share = speed / FULL_SPEED;
    // the nearest vehicle is what is heard
    const nearest = places.reduce((best, place) =>
      camera.position.distanceTo(place) < camera.position.distanceTo(best) ? place : best,
    );
    voice.rolling.way.move(nearest, 0.6 * Math.min(1, share) ** 1.3);
    voice.rolling.source.playbackRate.setTargetAtTime((0.6 + 0.4 * share) * pitch, now, 0.1);
  }
  if (signal && whistle) {
    voice.blast = play(sound, whistle, 130);
    const distance = voice.blast.way.move(locomotive, 0.8);
    voice.blast.source.start(now + Math.min(3, distance / SPEED_OF_SOUND));
  } else if (voice.blast) {
    voice.blast.way.move(locomotive, 0.8);
    voice.blast.source.playbackRate.setTargetAtTime(pitch, now, 0.1);
  }
}

/**
 * Follows the trains for one frame.
 *
 * @param {number} dt - time step in seconds
 */
export function updateTrainSounds(dt) {
  const { signal, timetable, places } = train;
  train.signal = null;
  if (timetable) followTrain(VOICES.horten, { places, signal, speed: timetable.speed }, dt);
  const { journey } = mainLineTrain;
  const whistle = mainLineTrain.signal;
  mainLineTrain.signal = null;
  // a train that has not come yet is not heard, and its sound is not made before the first one
  if (!journey && !VOICES.mainLine.rolling) return;
  const speed = journey ? journey.speed : 0;
  followTrain(VOICES.mainLine, { places: mainLineTrain.places, signal: whistle, speed }, dt);
}

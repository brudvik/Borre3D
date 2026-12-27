/**
 * @file The sound: switched on and off with a button, and made in the browser without any recordings.
 */
import { byId } from '../core/helpers.js';
import { view } from '../core/stage.js';

/** Where the choice is remembered. */
const STORAGE_KEY = 'borre3d-sound';

/** The audio context, made after the first click or key, since browsers allow no sound before that. */
let context = null;

/** Everything is played through this volume control. */
let master = null;

/** True when the visitor wants sound. */
let soundOn = true;

/**
 * What to play sounds with.
 *
 * @returns {?{context: AudioContext, output: AudioNode}} null while there is no sound
 */
export function soundOutput() {
  return soundOn && context?.state == 'running' ? { context, output: master } : null;
}

/**
 * Makes a sound buffer from a function.
 *
 * @param {AudioContext} audio - the audio context
 * @param {number} seconds - length
 * @param {function(number): number} sample - gives the sample at a time in seconds
 * @returns {AudioBuffer} mono sound
 */
export function makeSound(audio, seconds, sample) {
  const buffer = audio.createBuffer(1, Math.round(seconds * audio.sampleRate), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = sample(i / audio.sampleRate);
  return buffer;
}

/** Starts the sound, or lets it rest when it is off or the page is hidden. */
function update() {
  if (soundOn && !context && window.AudioContext && navigator.userActivation?.hasBeenActive !== false) {
    context = new AudioContext();
    master = context.createDynamicsCompressor();
    master.connect(context.destination);
  }
  if (!context) return;
  if (soundOn && !document.hidden) context.resume();
  else context.suspend();
}

/** Shows the setting on the button. */
function showSetting() {
  byId('sound-button').setAttribute('aria-pressed', soundOn);
  byId('sound-button').querySelector('span').textContent = soundOn ? 'Lyd på' : 'Lyd av';
}

/**
 * Connects the button, and waits for the first click or key.
 */
export function initSound() {
  try {
    soundOn = localStorage.getItem(STORAGE_KEY) != 'off';
  } catch {
    // the browser may refuse to store anything
  }
  showSetting();
  byId('sound-button').onclick = () => {
    soundOn = !soundOn;
    try {
      localStorage.setItem(STORAGE_KEY, soundOn ? 'on' : 'off');
    } catch {
      // the choice then lasts until the page is closed
    }
    showSetting();
    update();
    view.focus();
  };
  for (const event of ['pointerup', 'keydown']) addEventListener(event, update);
  document.addEventListener('visibilitychange', update);
}

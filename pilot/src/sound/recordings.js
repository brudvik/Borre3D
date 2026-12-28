/**
 * @file The recordings in `data/sounds`, unpacked when they are first needed.
 */

/** The recordings that are ready, by name. */
const ready = {};

/** Names of the recordings that have been asked for. */
const asked = new Set();

/**
 * Finds a recording.
 *
 * @param {AudioContext} context - the audio context
 * @param {string} name - name of the file, without its ending
 * @returns {?AudioBuffer} null until it is unpacked
 */
export function recording(context, name) {
  if (!asked.has(name)) {
    asked.add(name);
    const bytes = Uint8Array.from(atob(DATA.sounds[name]), (letter) => letter.charCodeAt(0));
    context.decodeAudioData(bytes.buffer).then((buffer) => (ready[name] = buffer));
  }
  return ready[name] ?? null;
}

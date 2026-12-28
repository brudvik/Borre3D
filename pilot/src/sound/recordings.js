/**
 * @file The recordings in `data/sounds`, fetched when they are first needed.
 */

/** The recordings that are ready, by name. */
const ready = {};

/** Names of the recordings that have been asked for. */
const asked = new Set();

/** Milliseconds before a recording that could not be fetched is asked for again. */
const RETRY = 15000;

/**
 * Fetches a recording. The model is silent there if it cannot be fetched, and asks again when it is next needed.
 *
 * @param {AudioContext} context - the audio context
 * @param {string} name - name of the file, without its ending
 */
async function fetchRecording(context, name) {
  try {
    const answer = await fetch(DATA.sounds[name]);
    if (!answer.ok) throw new Error(answer.statusText);
    ready[name] = await context.decodeAudioData(await answer.arrayBuffer());
  } catch {
    setTimeout(() => asked.delete(name), RETRY);
  }
}

/**
 * Finds a recording.
 *
 * @param {AudioContext} context - the audio context
 * @param {string} name - name of the file, without its ending
 * @returns {?AudioBuffer} null until it is ready
 */
export function recording(context, name) {
  if (!asked.has(name)) {
    asked.add(name);
    fetchRecording(context, name);
  }
  return ready[name] ?? null;
}

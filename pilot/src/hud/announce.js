/**
 * @file Short messages at the bottom of the screen, in the same place as the first hint.
 */
import { byId } from '../core/helpers.js';

/** Hides the message again. */
let hiding = null;

/**
 * Shows a message for a while.
 *
 * @param {string} text - the message, in Norwegian
 * @param {number} [seconds] - how long it stays
 */
export function announce(text, seconds = 6) {
  const box = byId('hint');
  box.textContent = text;
  box.style.opacity = 1;
  clearTimeout(hiding);
  hiding = setTimeout(() => (box.style.opacity = 0), seconds * 1000);
}

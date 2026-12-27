/**
 * @file Moving with the keyboard.
 */
import { state } from '../core/state.js';
import { toggleFlight } from '../visitor/flight.js';
import { keys } from '../visitor/movement.js';

/** Which movement each key gives. */
const KEY_MAP = {
  Space: 'r',
  KeyR: 'r',
  PageUp: 'r',
  KeyC: 'c',
  PageDown: 'c',
  KeyW: 'w',
  ArrowUp: 'w',
  KeyS: 's',
  ArrowDown: 's',
  KeyA: 'a',
  KeyD: 'd',
  ArrowLeft: 'q',
  ArrowRight: 'e',
  KeyQ: 'q',
  KeyE: 'e',
  ShiftLeft: 'shift',
  ShiftRight: 'shift',
};

/**
 * Connects the keyboard.
 */
export function initKeyboard() {
  addEventListener('keydown', (e) => {
    if (e.code == 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && e.target.tagName != 'INPUT') {
      toggleFlight();
      return;
    }
    const k = KEY_MAP[e.code];
    if (e.code == 'Space' && (!state.flying || e.target.tagName == 'BUTTON')) return;
    if (!k || e.ctrlKey || e.metaKey || e.target.tagName == 'INPUT') return;
    keys[state.orbiting && k == 'q' ? 'a' : state.orbiting && k == 'e' ? 'd' : k] = 1;
    if (e.code.startsWith('Arrow') || e.code == 'Space') e.preventDefault();
  });
  addEventListener('keyup', (e) => {
    const k = KEY_MAP[e.code];
    if (k) {
      keys[k] = 0;
      if (k == 'q') keys.a = 0;
      if (k == 'e') keys.d = 0;
    }
  });
  addEventListener('blur', () => {
    for (const k in keys) keys[k] = 0;
  });
}

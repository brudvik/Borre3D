/**
 * @file The on-screen joystick for touch.
 */
import { byId } from '../core/helpers.js';
import { stick } from '../visitor/movement.js';

/** The joystick. */
const joystick = byId('joystick');

/** The knob of the joystick. */
const joystickKnob = joystick.firstElementChild;

/** True while a finger holds the joystick. */
let stickActive = false;

/**
 * Connects the joystick.
 */
export function initJoystick() {
  const moveStick = (e) => {
    const r = joystick.getBoundingClientRect();
    let a = (e.clientX - r.left - 58) / 44,
      b = (e.clientY - r.top - 58) / 44;
    const n = Math.max(1, Math.hypot(a, b));
    stick.x = a / n;
    stick.y = b / n;
    joystickKnob.style.transform = `translate(${stick.x * 36}px,${stick.y * 36}px)`;
  };
  joystick.addEventListener('pointerdown', (e) => {
    stickActive = true;
    joystick.setPointerCapture(e.pointerId);
    moveStick(e);
  });
  joystick.addEventListener('pointermove', (e) => stickActive && moveStick(e));
  for (const n of ['pointerup', 'pointercancel'])
    joystick.addEventListener(n, () => {
      stickActive = false;
      stick.x = stick.y = 0;
      joystickKnob.style.transform = '';
    });
}

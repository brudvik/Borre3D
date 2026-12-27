/**
 * @file Tests looking around: the mouse points where to look, and a finger pulls the picture along.
 */

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, check }) {
  const { state } = pilot;
  const view = document.querySelector('#view');
  // a made-up pointer cannot be captured
  view.setPointerCapture = () => {};

  /** Drags 100 pixels right and 50 up, and returns how far the view turned right and up. */
  const drag = (pointerType) => {
    Object.assign(state, { yaw: 0, pitch: 0 });
    const send = (type, clientX, clientY) =>
      view.dispatchEvent(
        new PointerEvent(type, { pointerId: 7, pointerType, clientX, clientY, bubbles: true }),
      );
    send('pointerdown', 300, 300);
    send('pointermove', 400, 250);
    send('pointerup', 400, 250);
    return [-state.yaw, state.pitch];
  };

  const mouse = drag('mouse');
  check('the mouse to the right looks to the right', mouse[0] > 0.1, mouse[0].toFixed(2));
  check('the mouse up looks up', mouse[1] > 0.1, mouse[1].toFixed(2));
  const finger = drag('touch');
  check('a finger pulls the picture along', finger[0] < -0.1 && finger[1] < -0.1);
}

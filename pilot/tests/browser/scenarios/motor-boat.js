/**
 * @file Tests the motor boat at Steinbrygga: on board from the arm, out of the harbour, to Østenskjær and ashore.
 */

/** The way out of the harbour and over the fjord. */
const WAY = [
  [722, -561],
  [745, -575],
  [760, -640],
  [900, -1000],
  [2700, -2690],
  [2738, -2692],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys, motorBoat } = pilot;
  const { craft } = motorBoat;
  const button = document.getElementById('boat-step');
  const isAboard = () => state.passenger?.vehicle == craft;
  pilot.goToPlace('snekka');
  for (const end = performance.now() + 5000; button.hidden && performance.now() < end; await wait(50));
  check('the button to get in is shown', !button.hidden && button.textContent == 'Sett deg i båten');
  keys.w = 1;
  for (const end = performance.now() + 8000; !isAboard() && performance.now() < end; await wait(16))
    state.yaw = Math.atan2(craft.y - state.y, craft.x - state.x) - Math.PI / 2;
  keys.w = 0;
  check('one can step into the boat', isAboard(), `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`);
  if (!isAboard()) return;
  await wait(700);
  check(
    'the eyes are above the gunwale',
    state.eyeHeight > 1.3 && state.eyeHeight < 2,
    state.eyeHeight.toFixed(2),
  );
  const start = [craft.x, craft.y];
  let dry = 0;
  for (const [i, [x, y]] of WAY.entries()) {
    const isOpen = i == 3;
    const near = i < 3 ? 6 : i == 5 ? 5 : 30;
    for (const end = performance.now() + 60000; performance.now() < end; await wait(16)) {
      const far = Math.hypot(x - craft.x, y - craft.y);
      if (far < near || (i == 5 && !button.hidden && far < 14)) break;
      const off = Math.atan2(y - craft.y, x - craft.x) - craft.angle;
      const turn = Math.atan2(Math.sin(off), Math.cos(off));
      Object.assign(keys, { a: turn > 0.05 ? 1 : 0, d: turn < -0.05 ? 1 : 0 });
      keys.w = i < 3 ? (Math.abs(craft.speed) < 3 ? 1 : 0) : i == 5 ? (craft.speed < 2 ? 1 : 0) : 1;
      keys.shift = isOpen && far > 50 ? 1 : 0;
      if (pilot.groundHeight(craft.x, craft.y) > 0) dry++;
    }
    if (isOpen) {
      check('she can hurry over the fjord', craft.speed > 12, craft.speed.toFixed(1));
      // the test skips the long way
      Object.assign(craft, { x: 2560, y: -2670, angle: 0, speed: 6 });
      await wait(200);
      check('the visitor comes along', isAboard() && Math.hypot(state.x - craft.x, state.y - craft.y) < 4);
    }
    Object.assign(keys, { w: 0, a: 0, d: 0, shift: 0 });
    if (i == 2)
      check(
        'she comes out of the harbour',
        Math.hypot(craft.x - x, craft.y - y) < 12 && Math.hypot(craft.x - start[0], craft.y - start[1]) > 50,
        `${craft.x.toFixed(0)}, ${craft.y.toFixed(0)}, ${motorBoat.hits} hits`,
      );
  }
  check('she stays on the water', dry == 0, String(dry));
  check('she hits nothing in the harbour', motorBoat.hits == 0, String(motorBoat.hits));
  for (const end = performance.now() + 12000; button.hidden && performance.now() < end; await wait(50));
  check('one can go ashore on Østenskjær', !button.hidden && button.textContent == 'Gå i land');
  button.click();
  await wait(900);
  check(
    'and stands on the rock',
    !state.passenger && pilot.groundHeight(state.x, state.y) > 0.42 && state.x > 2700,
    `${state.x.toFixed(0)}, ${state.y.toFixed(0)}`,
  );
  check('the boat lies beside', Math.hypot(craft.x - state.x, craft.y - state.y) < 12);
  // straight at the land: she stops
  button.click();
  await wait(300);
  check('one can get in again', isAboard());
  craft.angle = 0;
  Object.assign(keys, { w: 1, shift: 1 });
  await wait(5000);
  Object.assign(keys, { w: 0, shift: 0 });
  check('she does not run up on land', pilot.groundHeight(craft.x, craft.y) < 0.1);
  pilot.goToPlace('kirken');
  await wait(1200);
  check('and she is back at Steinbrygga', Math.hypot(craft.x - start[0], craft.y - start[1]) < 3);
}

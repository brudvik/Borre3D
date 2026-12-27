/**
 * @file Taking off, flying over land and sea, and landing where one can stand.
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys } = pilot;
  const hold = async (key, seconds) => {
    keys[key] = 1;
    await wait(seconds * 1000);
    keys[key] = 0;
    await wait(700);
  };
  const land = async (what) => {
    pilot.toggleFlight();
    await wait(1500);
    const { x, y, flying, hover } = state;
    check(what, !flying && hover < 0.2 && pilot.isFree(x, y), `${x.toFixed(0)}, ${y.toFixed(0)}`);
  };
  pilot.standAt(22, -24, 90);
  pilot.toggleFlight();
  await wait(1500);
  check('takes off', state.flying && state.hover > 1, state.hover.toFixed(1));
  const low = state.hover;
  await hold('r', 3);
  check('climbs', state.hover > low + 10, state.hover.toFixed(1));
  const start = state.x;
  await hold('w', 2);
  check('flies ahead', state.x > start + 15, (state.x - start).toFixed(1));
  await hold('c', 7);
  check('stops above the ground', state.hover >= 0 && state.hover < 2, state.hover.toFixed(2));
  await land('lands');

  pilot.standAt(560, -530, 124);
  pilot.toggleFlight();
  await wait(1000);
  keys.shift = 1;
  await hold('w', 4);
  keys.shift = 0;
  check('is over the sea', pilot.groundHeight(state.x, state.y) < 0.42, state.x.toFixed(0));
  await land('lands on dry land after flying over the sea');
}

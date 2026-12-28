/**
 * @file Tests a journey by train: getting on, sitting down, locked doors, riding along, and getting off.
 */

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys, train } = pilot;
  /** Waits until something is true, or the time is up. */
  const until = async (test, seconds) => {
    for (const end = performance.now() + seconds * 1000; performance.now() < end; await wait(30))
      if (test()) return true;
    return false;
  };
  /** Holds a key for a while. */
  const hold = async (key, seconds) => {
    keys[key] = 1;
    await wait(seconds * 1000);
    keys[key] = 0;
  };
  pilot.goToPlace('toget');
  await wait(1500);
  const coach = train.vehicles[2];
  const { position, rotation } = coach.group;
  const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
  const [along, across] = [coach.length / 2 - 1.05, 2.6];
  // on the platform, facing the door
  const direction = (-rotation.y * 180) / Math.PI;
  pilot.standAt(position.x + cos * along + sin * across, -position.z + sin * along - cos * across, direction);
  await wait(200);
  await hold('w', 0.7);
  check('one gets on through the open door', state.passenger?.vehicle == coach);
  check(
    'and stands on the floor',
    await until(() => Math.abs(state.eyeHeight - position.y - 2.95) < 0.05, 3),
  );

  Object.assign(state.passenger, { along: 1, across: -0.18 });
  await hold('w', 0.8);
  check('one sits down by the window', !!state.passenger.seat);
  train.timetable.timer = 0.1;
  const start = state.x;
  check('the train takes the passenger along', await until(() => state.x > start + 25, 20));
  Object.assign(state.passenger, { along, across: 1.1, seat: null });
  state.yaw = rotation.y - Math.PI;
  await hold('w', 1);
  check('the doors are locked on the way', !!state.passenger);

  const { timetable } = train;
  Object.assign(timetable, { at: 4, next: 5, phase: 'arriving' });
  timetable.front = timetable.stops[5] + timetable.reach - 12;
  check('the train stops in Horten', await until(() => timetable.phase == 'turning', 20), timetable.phase);
  await wait(1800);
  const doorstep = state.passenger;
  Object.assign(doorstep, { along, across: -1.1, seat: null });
  state.yaw = coach.group.rotation.y;
  await hold('w', 1);
  check('one gets off on the platform', !state.passenger, `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`);
  const engine = train.vehicles[0].group.position.clone();
  check(
    'and the locomotive leaves the coaches',
    await until(() => engine.distanceTo(train.places[0]) > 5, 25),
  );
}

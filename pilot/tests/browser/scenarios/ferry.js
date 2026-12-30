/**
 * @file Tests a journey with the ferry: on board over the ramp, up the stairs, over the fjord, and on land in Moss.
 */

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys, ferry } = pilot;
  /** Waits until something is true, or the time is up. */
  const until = async (test, seconds) => {
    for (const end = performance.now() + seconds * 1000; performance.now() < end; await wait(30))
      if (test()) return true;
    return false;
  };
  /** Holds a key until something is true. */
  const holdUntil = async (key, test, seconds) => {
    keys[key] = 1;
    const isTrue = await until(test, seconds);
    keys[key] = 0;
    return isTrue;
  };
  const [ship] = ferry.ships;
  const where = () => `${state.x.toFixed(1)}, ${state.y.toFixed(1)}, ${state.eyeHeight.toFixed(2)}`;
  /** Turns the visitor towards the end with the bridge, or the other end. */
  const face = (end) => (state.yaw = ship.group.rotation.y - (Math.PI / 2) * end);
  /** Moves the visitor to a place on board. */
  const place = (along, across, feet) => Object.assign(state.passenger, { along, across, feet });

  pilot.goToPlace('hortenhavn');
  ferry.bring();
  await wait(1500);
  check('the ferry lies in Horten', !ferry.status[0].isSailing && ferry.status[0].berth == 0);
  // up the stairs on the quay as far as they go, and then straight towards her side
  const isUp = () => state.eyeHeight > 10.2 && Math.hypot(...state.walkVelocity) < 0.3;
  pilot.standAt(1905, 3284.4, 116);
  await wait(300);
  check('one walks up the stairs beside the ship', await holdUntil('w', isUp, 9), where());
  state.yaw += Math.PI / 2;
  check('and over the gangway to her side', await holdUntil('w', () => !!state.passenger, 4), where());
  await holdUntil('w', () => state.passenger.across > -4.5, 4);
  check('and into the hall between the saloons', Math.abs(state.eyeHeight - 10.25) < 0.15, where());
  state.yaw += Math.PI;
  check('and back to the quay again', await holdUntil('w', () => !state.passenger, 4), where());

  // on the ramp, facing the bow port
  pilot.standAt(1888.3, 3302.8, 116);
  await wait(300);
  check('one walks on board over the ramp', await holdUntil('w', () => !!state.passenger, 6), where());
  check('and stands on the car deck', await until(() => Math.abs(state.eyeHeight - 4.15) < 0.15, 3), where());

  place(-13.4, -5.4, 2.1);
  face(1);
  check('one walks up the stairs', await holdUntil('w', () => state.passenger.feet > 8.1, 12), where());
  place(-2, 0, 8.2);
  face(-1);
  const isByCounter = () => state.passenger.along < -9;
  check('and past the cafeteria in the saloon', await holdUntil('w', isByCounter, 6), where());
  place(-25.9, 3.3, 8.2);
  face(1);
  check('and up to the open deck', await holdUntil('w', () => state.passenger.feet > 10.9, 12), where());

  ferry.clock += ferry.status[0].until - 1;
  check('the ferry leaves', await until(() => ferry.status[0].isSailing, 5));
  ferry.clock += 400;
  await wait(400);
  const before = [state.x, state.y];
  check(
    'and takes the visitor along',
    await until(() => Math.hypot(state.x - before[0], state.y - before[1]) > 12, 8),
    where(),
  );
  const hurry = document.getElementById('ferry-hurry');
  check('one can hurry over the fjord', !hurry.hidden);
  hurry.click();
  const started = ferry.clock;
  check('and the time goes faster', await until(() => ferry.clock - started > 30, 8));

  ferry.clock += ferry.status[0].crossing - ferry.status[0].since - 1;
  check('she comes to Moss', await until(() => ferry.status[0].berth == 1, 8));
  check('and the time goes as usual again', await until(() => ferry.rate == 1, 2));
  // in Moss the end without the bridge lies at the ramp
  ferry.clock += 110;
  await wait(500);
  place(-29.5, 0, 2.1);
  face(-1);
  check(
    'one walks on land in Moss',
    await holdUntil('w', () => !state.passenger && state.y > 4708, 9),
    where(),
  );
  await holdUntil('w', () => state.y > 4722, 9);
  check('and into the town', state.y > 4720 && Math.abs(state.eyeHeight - 3.65) < 0.6, where());

  // down the stairs beside the waiting house, over the platform
  ferry.stand(0, -2.2, -5.7, 8.2);
  state.yaw = ship.group.rotation.y;
  await until(() => state.eyeHeight > 10, 5);
  check(
    'one steps out on the platform',
    await holdUntil('w', () => !state.passenger && state.x > 11434.1, 6),
    where(),
  );
  face(1);
  await holdUntil('w', () => state.y < 4673, 6);
  check('which is high above the quay', Math.abs(state.eyeHeight - 10.25) < 0.4, where());
  state.yaw = Math.atan2(-6.4, 4.5) - Math.PI / 2;
  await holdUntil('w', () => state.y < 4664.5, 9);
  check('and walks down to the quay', state.y < 4665 && Math.abs(state.eyeHeight - 3.65) < 0.3, where());

  // she lies in Moss now, and is brought to Horten for those who look her up
  pilot.goToHouse(pilot.houses.find(({ name }) => name == 'ferga'));
  await wait(300);
  const { position } = ship.group;
  const distance = Math.hypot(position.x - state.x, -position.z - state.y);
  check('one who looks up the ferry stands beside her in Horten', distance < 90 && state.x < 3000, where());
}

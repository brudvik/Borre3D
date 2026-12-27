/**
 * @file Tests what moves: the visitor's gait, the train, the barriers, the cars and the church bell.
 */

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, gait, keys, train, cars } = pilot;
  /** Waits until something is true, or the time is up. */
  const until = async (test, seconds) => {
    for (const end = performance.now() + seconds * 1000; performance.now() < end; await wait(30))
      if (test()) return true;
    return false;
  };

  pilot.standAt(-20, -62, 220);
  await wait(200);
  keys.w = 1;
  await wait(40);
  const early = Math.hypot(...state.walkVelocity);
  check('walking starts softly', early < 2.6, early.toFixed(2));
  check('and reaches full speed', await until(() => Math.hypot(...state.walkVelocity) > 3.1, 4));
  check('the head follows the steps', await until(() => Math.abs(gait.rise) > 0.01, 4));
  keys.w = 0;
  check('it stops', await until(() => Math.hypot(...state.walkVelocity) == 0, 3));

  const grounds = { asphalt: [-108, 22], stone: [90, 4.7], gravel: [198, 150], grass: [-40, -235] };
  for (const [surface, [x, y]] of Object.entries(grounds))
    check(`the ground is ${surface}`, pilot.surfaceAt(x, y) == surface, pilot.surfaceAt(x, y));

  pilot.goToPlace('toget');
  const record = pilot.houses.find((house) => house.name == 'toget');
  const [startX] = record.boxes[0];
  train.timetable.timer = 0;
  check('the train leaves', await until(() => record.boxes[0][0] > startX + 3, 12));
  check('the barriers close', await until(() => train.barrier > 0.3, 8), train.barrier.toFixed(2));
  pilot.goToPlace('toget');
  check('the menu brings the train back', Math.abs(record.boxes[0][0] - startX) < 0.1);

  const car = cars.find((one) => one.active && one.distance < one.route.points.length - 80);
  const [x, y] = car.route.points[Math.floor(car.distance) + 30];
  pilot.standAt(x, y, 0);
  check('the car stops for the visitor', await until(() => car.speed == 0, 14), car.speed.toFixed(1));
  const gap = Math.hypot(car.x - state.x, car.y - state.y);
  check('at a safe distance', gap > 3.5 && gap < 12, `${gap.toFixed(1)} m`);
  pilot.standAt(x + 9, y + 9, 0);
  check('and drives on', await until(() => car.speed > 2, 10));

  pilot.setTimeOfDay(16.9);
  await wait(150);
  pilot.setTimeOfDay(17.1);
  check('the bell strikes five', await until(() => pilot.strokesLeft() > 0, 2), pilot.strokesLeft());
  check('and falls silent', await until(() => pilot.strokesLeft() == 0, 14));
}

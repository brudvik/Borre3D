/**
 * @file Tests what moves: the visitor, the train, the barriers, the cars, the church bell, the birds and the wind.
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
  check('and whistles as it starts', train.lastSignal == 'long', train.lastSignal);
  check('the signals at the crossing are red', train.red > 0, train.red.toFixed(1));
  check('the bells ring', pilot.crossingBells.strokes > 0, pilot.crossingBells.strokes);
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

  // the train is about to leave, and a car comes towards the crossing
  pilot.goToPlace('toget');
  train.timetable.timer = 8;
  await until(() => train.barrier > 0.1, 8);
  const driver = cars.find((one) => one.active);
  const route = cars.map((one) => one.route).find((one) => one.barrierStop < Infinity);
  Object.assign(driver, { route, distance: route.barrierStop - 45, speed: 8, waited: 0 });
  check('a car stops at the barriers', await until(() => driver.speed == 0, 12), driver.speed.toFixed(1));
  const before = route.barrierStop - driver.distance;
  check('in front of them', Math.abs(before) < 1, `${before.toFixed(1)} m`);
  check('and drives on when they open', await until(() => driver.distance > route.barrierStop + 12, 40));

  const { ambience } = pilot;
  pilot.standAt(-20, -62, 220);
  pilot.setTimeOfDay(12);
  check('the birds sing by day', await until(() => ambience.birds > 0.1, 3), ambience.birds.toFixed(2));
  pilot.setTimeOfDay(0);
  check('and sleep at night', await until(() => ambience.birds == 0, 3), ambience.birds.toFixed(2));
  check('the wind blows', ambience.wind > 0.02, ambience.wind.toFixed(2));
}

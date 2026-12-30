/**
 * @file Tests what moves: the visitor, the train, the barriers, the cars, the church bell and
 * the animals.
 */

/**
 * Waits until something is true, or the time is up.
 *
 * @param {Function} wait - waits a number of milliseconds
 * @param {Function} test - tells whether it is true
 * @param {number} seconds - the longest time to wait
 */
async function until(wait, test, seconds) {
  for (const end = performance.now() + seconds * 1000; performance.now() < end; await wait(30))
    if (test()) return true;
  return false;
}

/**
 * The visitor walks on every kind of ground, and the train leaves.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
async function walkAndTakeTheTrain({ pilot, wait, check }) {
  const { state, gait, keys, train } = pilot;

  pilot.standAt(-20, -62, 220);
  await wait(200);
  keys.w = 1;
  await wait(40);
  const early = Math.hypot(...state.walkVelocity);
  check('walking starts softly', early < 2.6, early.toFixed(2));
  check('and reaches full speed', await until(wait, () => Math.hypot(...state.walkVelocity) > 3.1, 4));
  check('the head follows the steps', await until(wait, () => Math.abs(gait.rise) > 0.01, 4));
  keys.w = 0;
  check('it stops', await until(wait, () => Math.hypot(...state.walkVelocity) == 0, 3));

  const grounds = { asphalt: [-108, 22], stone: [90, 4.7], gravel: [198, 150], grass: [-40, -235] };
  for (const [surface, [x, y]] of Object.entries(grounds))
    check(`the ground is ${surface}`, pilot.surfaceAt(x, y) == surface, pilot.surfaceAt(x, y));

  pilot.goToPlace('toget');
  const record = pilot.houses.find((house) => house.name == 'toget');
  const [startX] = record.boxes[0];
  train.timetable.timer = 0;
  check('the train leaves', await until(wait, () => record.boxes[0][0] > startX + 3, 12));
  check('and whistles as it starts', train.lastSignal == 'long', train.lastSignal);
  check('the signals at the crossing are red', train.red > 0, train.red.toFixed(1));
  check('the bells ring', pilot.crossingBells.strokes > 0, pilot.crossingBells.strokes);
  check('the barriers close', await until(wait, () => train.barrier > 0.3, 8), train.barrier.toFixed(2));
  pilot.goToPlace('toget');
  check('the menu brings the train back', Math.abs(record.boxes[0][0] - startX) < 0.1);
}

/**
 * The cars stop for the visitor, and the church bell strikes.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
async function meetTheCars({ pilot, wait, check }) {
  const { state, cars } = pilot;
  const car = cars.find((one) => one.active && one.distance < one.route.points.length - 80);
  const [x, y] = car.route.points[Math.floor(car.distance) + 30];
  pilot.standAt(x, y, 0);
  check('the car stops for the visitor', await until(wait, () => car.speed == 0, 14), car.speed.toFixed(1));
  const gap = Math.hypot(car.x - state.x, car.y - state.y);
  check('at a safe distance', gap > 3.5 && gap < 12, `${gap.toFixed(1)} m`);
  pilot.standAt(x + 9, y + 9, 0);
  check('and drives on', await until(wait, () => car.speed > 2, 10));

  pilot.setTimeOfDay(16.9);
  await wait(150);
  pilot.setTimeOfDay(17.1);
  check('the bell strikes five', await until(wait, () => pilot.strokesLeft() > 0, 2), pilot.strokesLeft());
  check('and falls silent', await until(wait, () => pilot.strokesLeft() == 0, 14));
}

/**
 * The train is about to leave, and a car comes towards the crossing.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
async function meetTheBarriers({ pilot, wait, check }) {
  const { train, cars } = pilot;
  pilot.goToPlace('toget');
  train.timetable.timer = 8;
  await until(wait, () => train.barrier > 0.1, 8);
  const driver = cars.find((one) => one.active);
  // another car in the queue would keep it from reaching the barriers
  for (const other of cars) if (other != driver) Object.assign(other, { active: false, pause: 90 });
  const route = cars.map((one) => one.route).find((one) => one.barrierStop < Infinity);
  Object.assign(driver, { route, distance: route.barrierStop - 45, speed: 8, waited: 0 });
  check(
    'a car stops at the barriers',
    await until(wait, () => driver.speed == 0, 12),
    driver.speed.toFixed(1),
  );
  const before = route.barrierStop - driver.distance;
  check('in front of them', Math.abs(before) < 1, `${before.toFixed(1)} m`);
  check(
    'and drives on when they open',
    await until(wait, () => driver.distance > route.barrierStop + 12, 40),
  );
}

/**
 * The animals graze, walk and lie down, and none of them gets out of its pasture or into another.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
async function watchTheAnimals({ pilot, wait, check }) {
  const { herds } = pilot;
  const isInside = ([...corners], x, y) =>
    corners.filter(([ax, ay], i) => {
      const [bx, by] = corners[(i + 1) % corners.length];
      return ay > y != by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax;
    }).length % 2;
  check('there are herds', herds.length == 5 && herds.every((herd) => herd.animals.length > 2), herds.length);
  for (const [i, herd] of herds.entries()) {
    const { animals, corners, species } = herd;
    const [{ x, y }] = animals;
    pilot.standAt(x + 12, y + 12, 220);
    // two of them are sent for a walk, so that the test need not wait until they feel like it
    const before = animals.map((one) => [one.x, one.y]);
    for (const one of animals.slice(0, 2)) Object.assign(one, { timer: 0, mood: 'look', lie: 0 });
    let isFenced = true;
    let nearest = Infinity;
    for (let k = 0; k < 40; k++) {
      await wait(200);
      isFenced &&= animals.every((one) => isInside(corners, one.x, one.y));
      for (const one of animals)
        for (const other of animals)
          if (one != other) nearest = Math.min(nearest, Math.hypot(one.x - other.x, one.y - other.y));
    }
    const moved = animals.filter(
      (one, k) => Math.hypot(one.x - before[k][0], one.y - before[k][1]) > 0.2,
    ).length;
    check(`some animals in herd ${i} move`, moved > 0, moved);
    check(`herd ${i} keeps inside the pasture`, isFenced);
    check(`herd ${i} keeps apart`, nearest > species.size[0], nearest.toFixed(2));
    const [beast] = animals;
    check(`the visitor cannot walk through herd ${i}`, !pilot.isFree(beast.x, beast.y));
  }
}

/**
 * Runs the scenario: one half in each browser.
 *
 * @param {Object} context - `pilot`, `wait`, `check` and `share`, which half this browser does
 */
export default async function (context) {
  await [walkAndTakeTheTrain, meetTheCars, meetTheBarriers, watchTheAnimals][context.share](context);
}

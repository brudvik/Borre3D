/**
 * @file Tests a journey by bus: a clear road, getting on at Kirkebakken, sitting down, riding along, and getting off.
 */

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys, bus, obstacles } = pilot;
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

  // nothing stands closer to the path than the side of the bus
  const { points } = bus.line.route;
  const hit = new Set();
  const cells = new Map();
  points.forEach((point) => {
    const key = `${Math.floor(point[0] / 40)},${Math.floor(point[1] / 40)}`;
    cells.has(key) ? cells.get(key).push(point) : cells.set(key, [point]);
  });
  for (const [x, y, angle, length, width] of obstacles) {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    for (const i of [-1, 0, 1])
      for (const j of [-1, 0, 1])
        for (const [px, py] of cells.get(`${Math.floor(x / 40) + i},${Math.floor(y / 40) + j}`) ?? []) {
          const [dx, dy] = [px - x, py - y];
          const u = Math.max(0, Math.abs(dx * cos + dy * sin) - length);
          const v = Math.max(0, Math.abs(dy * cos - dx * sin) - width);
          if (Math.hypot(u, v) < 1.25) hit.add(`${Math.round(x)}/${Math.round(y)}`);
        }
  }
  check('nothing stands in the way of the bus', !hit.size, [...hit].slice(0, 30).join(' '));

  pilot.goToPlace('bussen');
  await wait(1500);
  bus.timetable.timer = 60;
  const { position, rotation } = bus.model.group;
  /** A place beside the bus: metres forward and to the right. */
  const beside = (along, across) => {
    const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
    return [position.x + cos * along + sin * across, -position.z + sin * along - cos * across];
  };
  const towardsBus = (-rotation.y * 180) / Math.PI;
  pilot.standAt(...beside(1.57, 2.1), towardsBus);
  await wait(200);
  await hold('w', 0.6);
  check('one gets on through the open door', state.passenger?.vehicle == bus.model);
  check(
    'and stands on the floor',
    await until(() => Math.abs(state.eyeHeight - position.y - 2.62) < 0.05, 3),
  );
  if (!state.passenger) return;
  // until the visitor is there, for the time it takes depends on how fast the machine draws
  keys.w = 1;
  await until(() => Math.abs(state.passenger.across) < 0.2, 3);
  keys.w = 0;
  check(
    'one walks in to the aisle',
    Math.abs(state.passenger.across) < 0.2,
    state.passenger.across.toFixed(2),
  );
  Object.assign(state.passenger, { along: 0.5, across: 0 });
  await hold('s', 0.9);
  check('one sits down by the window', !!state.passenger.seat);
  bus.timetable.timer = 0.1;
  const start = [state.x, state.y];
  const away = () => Math.hypot(state.x - start[0], state.y - start[1]);
  check('the bus takes the passenger along', await until(() => away() > 40, 25), `${away().toFixed(0)} m`);
  Object.assign(state.passenger, { along: 1.57, across: 0.9, seat: null });
  state.yaw = rotation.y - Math.PI;
  await hold('w', 0.8);
  check('the door is closed on the way', !!state.passenger);

  // the last stretch to the station in Horten
  bus.jumpTo(bus.line.stops[0] - 45, 0);
  check(
    'the bus stops in Horten',
    await until(() => bus.timetable.next === null, 25),
    `at ${bus.timetable.at}`,
  );
  await wait(2200);
  Object.assign(state.passenger, { along: 1.57, across: 0.9, seat: null });
  state.yaw = rotation.y - Math.PI;
  await hold('w', 0.8);
  check('one gets off at the station', !state.passenger, `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`);
}

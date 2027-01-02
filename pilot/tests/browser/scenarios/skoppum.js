/**
 * @file Tests the way to Skoppum: under the railway, over it, the station, the clocks and the trains.
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys, train } = pilot;
  /** Walks straight ahead, and stops when something is true or the time is up. */
  const walk = async (test, seconds) => {
    keys.w = keys.shift = 1;
    let done = false;
    for (const end = performance.now() + seconds * 1000; !done && performance.now() < end; await wait(20))
      done = test();
    keys.w = keys.shift = 0;
    await wait(500);
    return done;
  };
  const feet = () => state.eyeHeight - 1.7;
  const bridge = (name) => DATA.scene.bridges.find((one) => one.name == name);

  // under the railway, along the road
  const under = bridge('undergangen');
  const compass = (angle) => 90 - (angle * 180) / Math.PI;
  const along = (one, angle, metres) => [
    one.at[0] + Math.cos(angle) * metres,
    one.at[1] + Math.sin(angle) * metres,
  ];
  pilot.standAt(...along(under, under.below, -9), compass(under.below));
  await wait(200);
  let highest = 0;
  const [farX, farY] = along(under, under.below, 9);
  const through = await walk(() => {
    highest = Math.max(highest, feet());
    return Math.hypot(state.x - farX, state.y - farY) < 2;
  }, 12);
  check('the visitor walks under the railway', through, `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`);
  check('and stays on the road', highest < under.level + 1, highest.toFixed(1));

  // the walls stop those who walk into them
  pilot.standAt(...under.at, compass(under.below) + 90);
  await wait(200);
  await walk(() => false, 0.6);
  check('the wall stops the visitor', feet() < under.level + 0.6, feet().toFixed(1));

  // over the Horten line
  const over = bridge('plankebrua');
  pilot.standAt(...along(over, over.across, -13), compass(over.across));
  await wait(200);
  let lowest = 99;
  const [endX, endY] = along(over, over.across, 13);
  const across = await walk(() => {
    lowest = Math.min(lowest, feet());
    return Math.hypot(state.x - endX, state.y - endY) < 3;
  }, 14);
  check('the visitor walks over the railway', across, `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`);
  check('and does not fall down', lowest > over.upper - 1.2, lowest.toFixed(1));
  pilot.standAt(...along(over, over.across, -9), compass(over.across));
  await wait(200);
  await walk(() => Math.hypot(state.x - over.at[0], state.y - over.at[1]) < 1.5, 8);
  state.yaw += Math.PI / 2;
  await walk(() => false, 0.8);
  check('the railing holds', feet() > over.upper - 0.3, feet().toFixed(1));

  // the tracks lie level on the bridges, and the train goes to both stations
  const { stops, reach } = train.timetable;
  check('the line has six stops', stops.length == 6 && stops[5] - stops[0] > 6500, stops.map(Math.round));
  Object.assign(train.timetable, { phase: 'arriving', direction: -1, at: 1, next: 0, run: null });
  train.timetable.front = stops[0] - reach + 25;
  pilot.goToPlace('skoppum');
  check('the ground is gravel at the station', pilot.surfaceAt(state.x, state.y) == 'gravel');
  for (const end = performance.now() + 30000; train.timetable.phase != 'turning'; await wait(50))
    if (performance.now() > end) break;
  check('the train stops at Skoppum', train.timetable.phase == 'turning' && train.timetable.at == 0);
  const [locomotive] = pilot.houses.find((house) => house.name == 'toget').boxes;
  check(
    'beside the station',
    Math.hypot(locomotive[0] + 2605, locomotive[1] - 1155) < 40,
    locomotive.slice(0, 2),
  );

  const time = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Oslo' }).split(':').map(Number);
  const shown = pilot.stationClock();
  const minutes = (((shown.minute / Math.PI) * 30 - time[1] - time[2] / 60 + 90) % 60) - 30;
  check('the station clocks are right', Math.abs(minutes) < 0.2, minutes.toFixed(2));

  await testMainLine({ pilot, wait, check });
}

/** Tests the train of the main line: it stands at the platform, goes on, and is hidden when it has left. */
async function testMainLine({ pilot, wait, check }) {
  const { mainLineTrain, state } = pilot;
  const record = pilot.houses.find((house) => house.name == 'hovedlinjetoget');
  pilot.goToPlace('hovedlinjetoget');
  await wait(300);
  const isAtPlatform = Math.hypot(record.boxes[0][0] + 2621, record.boxes[0][1] - 1154) < 6;
  check('the train of the main line stands at Skoppum', isAtPlatform, record.boxes[0].slice(0, 2));
  check(
    'with its coaches in line',
    mainLineTrain.vehicles.every(({ group }) => group.visible),
  );
  const [x, y] = record.boxes[1];
  check('one cannot walk through it', !pilot.isFree(x, y));
  mainLineTrain.journey.standing = 0.1;
  const before = mainLineTrain.journey.front;
  await wait(4000);
  check('it leaves towards the south', mainLineTrain.journey.front < before - 2, mainLineTrain.journey.front);
  const stop = mainLineTrain.journey.stops.length;
  Object.assign(mainLineTrain.journey, { front: -60, stop, speed: 19 });
  await wait(2500);
  check('it is hidden when it has left', !mainLineTrain.vehicles.some(({ group }) => group.visible));
  check('and the track is free again', !mainLineTrain.journey && pilot.isFree(x, y));
  check('the visitor was not moved far', Math.hypot(state.x + 2630.5, state.y - 1131) < 4);
}

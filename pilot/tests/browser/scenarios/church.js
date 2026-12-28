/**
 * @file Tests a visit to the church: in through the porch, up to the altar, behind it to the sacristy, and up the
 * stairs to the gallery. The lamps are lit in the evening, and the sun and the moon shine in through the glass.
 */

/** Middle and direction of the church, and the height of the foot of its walls. */
const PLACE = [84.5, -5.6, 0.14835];

/** The walk, in the coordinates of the church, and the height of the floor above the first one. */
const WALK = [
  [
    'the porch',
    [
      [-18.5, -0.2],
      [-16.6, -0.2],
      [-13.5, -0.2],
    ],
    0,
  ],
  [
    'the nave',
    [
      [-10, 0],
      [-7, 0],
      [0, 0],
      [6.8, 0],
    ],
    -0.2,
  ],
  [
    'the chancel',
    [
      [9, 0],
      [13.4, 0],
    ],
    -0.04,
  ],
  [
    'the back of the altar',
    [
      [14.5, 2.2],
      [17.85, 2.1],
      [17.85, -0.05],
    ],
    -0.04,
  ],
  [
    'the sacristy',
    [
      [19, -0.05],
      [20.6, -0.05],
      [20.6, -1.1],
      [23.4, -1.1],
    ],
    -0.04,
  ],
  [
    'the gallery',
    [
      [20.6, -1.1],
      [20.6, -0.05],
      [17.85, -0.05],
      [17.85, -2.1],
      [14.5, -2.1],
      [13, 0],
      [6.8, 0],
      [-7, 0],
      [-10.4, 0],
      [-14.6, -0.6],
      [-14.7, -2.8],
      [-9.4, -2.8],
      [-6.6, -2.8],
    ],
    2.45,
  ],
  [
    'the end of the north gallery',
    [
      [-3.4, -3.15],
      [6.5, -3.15],
    ],
    2.45,
  ],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys } = pilot;
  const [x, y, angle] = PLACE;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const toGround = ([X, Z]) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
  const base = pilot.groundHeight(82, -16) - 0.1;
  /** Walks to a point, or gives up after some seconds. */
  const walkTo = async (point) => {
    const [east, north] = toGround(point);
    for (const end = performance.now() + 9000; performance.now() < end; await wait(16)) {
      const [dx, dy] = [east - state.x, north - state.y];
      if (Math.hypot(dx, dy) < 0.25) return true;
      state.yaw = Math.atan2(-dx, dy);
      keys.w = 1;
    }
    return false;
  };
  for (const [name, points, height] of WALK) {
    if (name == 'the porch') pilot.standAt(...toGround([-20, -0.2]), 81.5);
    let missed = null;
    for (const point of points) if (!missed && !(await walkTo(point))) missed = point;
    keys.w = 0;
    await wait(500);
    const [dx, dy] = [state.x - x, state.y - y];
    const stands = [dx * cos + dy * sin, dx * sin - dy * cos].map((value) => value.toFixed(1));
    check(`one can walk to ${name}`, !missed, missed ? `stopped at ${stands} on the way to ${missed}` : '');
    const feet = state.eyeHeight - 1.7 - base - 0.1;
    check(`${name} has its floor in place`, Math.abs(feet - height) < 0.1, feet.toFixed(2));
    if (missed) return;
  }
  check('steps sound like stone in the church', pilot.surfaceAt(...toGround([0, 0])) == 'stone');

  pilot.setWeather('rain');
  await wait(400);
  check('no rain falls in the church', pilot.weather.rain > 0 && !pilot.isRaining());
  pilot.setWeather('scattered');

  // the light: the same materials, by day, in the evening and late at night
  let uniforms = null;
  pilot.scene.traverse((part) => {
    if (part.material?.userData?.u?.uBeam) uniforms = part.material.userData.u;
  });
  const level = (name) => uniforms[name].value.r + uniforms[name].value.g + uniforms[name].value.b;
  const lightAt = async (hours) => {
    pilot.setTimeOfDay(hours, true);
    await wait(300);
    return { lamps: level('uLampLight'), beams: level('uBeam'), comesIn: uniforms.uSunIn.value.z };
  };
  const [day, evening, night] = [await lightAt(12.5), await lightAt(21), await lightAt(0.4)];
  check('the lamps are stronger in the evening than by day', evening.lamps > 1.5 * day.lamps);
  check('the lamps are lower late at night', night.lamps < evening.lamps);
  check('the sun shines in at noon', day.comesIn > 0.4 && day.beams > 0.1, day.beams.toFixed(3));
  check('the moon shines in at midnight', night.comesIn > 0.4 && night.beams > 0.03, night.beams.toFixed(3));
}

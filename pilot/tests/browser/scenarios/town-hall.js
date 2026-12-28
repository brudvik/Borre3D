/**
 * @file Tests a walk through the town hall: in from the square, up the stairs, into the council chamber, and down to
 * the library.
 */

/** Middle and direction of the house. */
const PLACE = [-259.7, -269.2, -1.108];

/** The walk, in the coordinates of the house, and the height of the floor where it matters. */
const WALK = [
  [
    'the hall',
    [
      [4.25, -9],
      [4.25, -5.8],
      [4.25, -3.6],
      [4.25, 0],
    ],
    34.5,
  ],
  [
    'the upper floor',
    [
      [5.1, 2.4],
      [5.1, 6],
      [3.4, 6],
      [3.4, 2.4],
      [3.4, 0.2],
    ],
    37.65,
  ],
  [
    'the council chamber',
    [
      [-9.75, 0],
      [-9.75, 1.6],
      [-8.15, 1.9],
    ],
    37.65,
  ],
  [
    'the basement',
    [
      [-9.75, 1.6],
      [-9.75, 0],
      [3.4, 0],
      [3.4, 5.9],
      [5.1, 5.9],
      [5.1, 2.4],
      [5.1, 0.6],
      [3.4, 0.6],
      [3.4, 5.9],
      [5.1, 5.9],
      [5.1, 2.6],
    ],
    31.6,
  ],
  [
    'the library',
    [
      [4.8, -0.1],
      [6.8, -0.1],
      [10.4, -0.3],
    ],
    31.6,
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
  /** Walks to a point, or gives up after some seconds. */
  const walkTo = async (point) => {
    const [east, north] = toGround(point);
    for (const end = performance.now() + 9000; performance.now() < end; await wait(16)) {
      const [dx, dy] = [east - state.x, north - state.y];
      if (Math.hypot(dx, dy) < 0.3) return true;
      state.yaw = Math.atan2(-dx, dy);
      keys.w = 1;
    }
    return false;
  };
  pilot.standAt(...toGround([4.25, -13]), 0);
  await wait(400);
  for (const [name, points, floor] of WALK) {
    let missed = null;
    for (const point of points) if (!missed && !(await walkTo(point))) missed = point;
    keys.w = 0;
    await wait(500);
    const [dx, dy] = [state.x - x, state.y - y];
    const stands = [dx * cos + dy * sin, dx * sin - dy * cos].map((value) => value.toFixed(1));
    check(`one can walk to ${name}`, !missed, missed ? `stopped at ${stands} on the way to ${missed}` : '');
    const feet = state.eyeHeight - 1.7;
    check(`${name} has its floor at ${floor}`, Math.abs(feet - floor) < 0.1, feet.toFixed(2));
    if (missed) return;
  }
}

/**
 * @file Walks through the main house at Semb: in between the lions, through the house and down to the park, through the
 * rooms, up the stairs, and out on both balconies. Then through the park to the lake.
 */

/** Where the house is: metres east and north, height of the ground floor, and direction. */
const PLACE = [-454.5, 1888, 25.95, 1.423];

/** Heights of the floors. */
const LEVELS = [0, 3.42];

/** How far a floor can be from its storey: the porch towards the park is two steps down. */
const STEP_DOWN = 0.35;

/** Walks: a name, where to start when it does not go on from the last one, places, and the floor at the end. */
const WALKS = [
  [
    'in between the lions and into the hall',
    [-0.8, 15],
    [
      [-0.8, 9],
      [-0.8, 6],
      [-0.8, 1.6],
    ],
    0,
  ],
  [
    'through the living room and out on the porch',
    null,
    [
      [-0.8, -3],
      [-0.8, -9.4],
    ],
    0,
  ],
  [
    'down to the park and up again',
    null,
    [
      [-0.8, -15],
      [-0.8, -9.4],
      [-0.8, -6],
    ],
    0,
  ],
  [
    'into the library',
    null,
    [
      [-3, -6.4],
      [-6.4, -6.4],
      [-6.9, -2],
      [-7.4, -0.6],
    ],
    0,
  ],
  [
    'through the room with the stove to the hall',
    null,
    [
      [-7.4, 1.4],
      [-6.6, 2.2],
      [-2, 2.2],
    ],
    0,
  ],
  [
    'into the dining room',
    [1, -3.7],
    [
      [5.4, -3.7],
      [5.4, -0.6],
      [8.6, -0.1],
    ],
    0,
  ],
  [
    'through the kitchen to the foot of the stairs',
    null,
    [
      [8.6, 2.2],
      [9.4, 3],
      [9.4, 5.9],
      [4.9, 6],
      [4.9, 7.1],
      [3.55, 7.1],
    ],
    0,
  ],
  [
    'up the stairs',
    null,
    [
      [3.55, 4],
      [3.55, 1],
    ],
    1,
  ],
  [
    'into the bedroom of the children',
    [-0.8, 1.2],
    [
      [-2.3, 2.6],
      [-5.2, 2.6],
    ],
    1,
  ],
  [
    'out on the balcony above the front door',
    [-0.8, 1.2],
    [
      [0.4, 5],
      [-0.8, 7],
      [-0.8, 8.8],
      [-0.8, 7],
    ],
    1,
  ],
  [
    'through the large bedroom and out on the balcony to the park',
    [-0.8, 1.2],
    [
      [-0.8, -7],
      [-0.8, -9.6],
      [-0.8, -6.4],
      [-5.2, -6.4],
    ],
    1,
  ],
  [
    'into the bathroom',
    [2, 0.9],
    [
      [6, 0.8],
      [7, -1.4],
      [9.2, -1.4],
    ],
    1,
  ],
];

/** The walk through the park, in metres east and north, with the height that the visitor stands at in each place. */
const PARK_WALK = [
  ['the top of the stairs', -473, 1889.1, 24.08],
  ['the foot of the stairs', -481.5, 1890.2, 21.6],
  ['the end of the rose garden', -538.2, 1897.7, 19.6],
  ['the floor of the sunken court', -543.4, 1898.4, 18.26],
  ['the gravel outside, past the fountain', -550.4, 1900.9, 18.1, [-545.4, 1900.8]],
  ['the start of the avenue', -556, 1901, 17.9],
];

/** The end of the avenue: where the walk starts, and the platform above the steps. */
const LAKE_WALK = [
  [-690, 1920],
  [-703.6, 1921.6],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`, and which `share` of the walks this browser does
 */
export default async function ({ pilot, wait, check, share, shares }) {
  const { state, keys } = pilot;
  const [x, y, base, angle] = PLACE;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const ground = ([X, Z]) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
  /** Walks towards a place until it is reached, or the time is up. */
  const walkTo = (place) => walkToPoint(ground(place));
  const walkToPoint = async ([east, north]) => {
    const away = () => Math.hypot(east - state.x, north - state.y);
    keys.w = 1;
    for (const end = performance.now() + 14000; away() > 0.35 && performance.now() < end; await wait(20)) {
      state.yaw = -Math.atan2(east - state.x, north - state.y);
      keys.shift = away() > 1.6 ? 1 : 0;
    }
    keys.w = keys.shift = 0;
    return away() <= 0.6;
  };
  let walk = -1;
  let level = 0;
  for (const [name, start, places, end] of WALKS) {
    if (start) walk++;
    const from = level;
    level = end;
    if (walk % shares != share) continue;
    if (start) {
      pilot.standAt(...ground(start), 0);
      if (start[1] < 8) state.feet = base + LEVELS[from];
      await wait(600);
    }
    let reached = true;
    for (const place of places) reached = reached && (await walkTo(place));
    await wait(300);
    const [dx, dy] = [state.x - x, state.y - y];
    const feet = state.eyeHeight - 1.7 - base;
    const at = `${(dx * cos + dy * sin).toFixed(1)}, ${(dx * sin - dy * cos).toFixed(1)}, ${feet.toFixed(2)}`;
    check(`one can walk ${name}`, reached, at);
    check('and stands on the floor', Math.abs(feet - LEVELS[end]) < STEP_DOWN, at);
  }
  if (share != shares - 1) return;
  const [first, ...others] = PARK_WALK;
  pilot.standAt(first[1], first[2], 278);
  await wait(500);
  for (const [name, east, north, height, by] of others) {
    if (by) await walkToPoint(by);
    const reached = await walkToPoint([east, north]);
    await wait(300);
    const feet = state.eyeHeight - 1.7;
    const at = `${state.x.toFixed(1)}, ${state.y.toFixed(1)}, ${feet.toFixed(2)}`;
    check(`one can walk to ${name}`, reached && Math.abs(feet - height) < 0.6, at);
  }
  pilot.standAt(...LAKE_WALK[0], 277);
  await wait(500);
  check(
    'one can walk out to the steps by the lake',
    await walkToPoint(LAKE_WALK[1]),
    `${state.x}, ${state.y}`,
  );
}

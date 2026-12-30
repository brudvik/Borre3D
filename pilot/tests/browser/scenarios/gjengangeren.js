/**
 * @file Walks through the house of the newspaper Gjengangeren: up the steps, through every room, and out in the yard.
 */

/** Where the house is: metres east and north, height of the floor, and direction. */
const PLACE = [1567, 3805.8, 16.8, 0.796];

/**
 * Walks through the house: a name, where to start when it does not go on from the last one, places in the
 * coordinates of the house, and the floor at the end.
 */
const WALKS = [
  ['up the steps and into the office', [-4.1, 3], [[-4.1, -3]], 0],
  [
    'past the counter to the archive',
    null,
    [
      [-1.3, -3.2],
      [-1.3, -4.6],
      [1.4, -4.6],
    ],
    0,
  ],
  [
    'to the editor',
    [-1.2, -5.6],
    [
      [-1.2, -4.6],
      [-1.2, -8.2],
      [-3.6, -8.2],
    ],
    0,
  ],
  [
    'to the editorial room',
    null,
    [
      [-1.2, -8.2],
      [-1.2, -11.6],
      [-2.6, -13.7],
    ],
    0,
  ],
  [
    'out in the yard',
    [-1.6, -13.6],
    [
      [-1.2, -13.6],
      [2.6, -13.6],
    ],
    null,
  ],
  [
    'through the gateway to the street',
    null,
    [
      [3.9, -11],
      [3.8, 2.4],
    ],
    null,
  ],
  [
    'up the stairs to the hall',
    [4.9, 0.62],
    [
      [7.8, 0.6],
      [8.85, 0.6],
      [8.85, -2.6],
    ],
    0,
  ],
  [
    'to the line-casting machines',
    null,
    [
      [9.2, -3.4],
      [12, -3.35],
    ],
    0,
  ],
  [
    'to the type cases',
    null,
    [
      [15.3, -3.4],
      [15.3, -4.4],
      [20.5, -4.4],
    ],
    0,
  ],
  [
    'to the newspaper press',
    [19.9, -8.2],
    [
      [21, -8.4],
      [21, -12],
      [20.7, -13],
    ],
    0.2,
  ],
  [
    'along the press and out in the yard',
    null,
    [
      [20.7, -20.6],
      [16.6, -20.6],
    ],
    null,
  ],
  [
    'to the job printers from the yard',
    [9.4, -13],
    [
      [9.4, -8],
      [9.4, -7],
    ],
    0,
  ],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait`, `check`, and which `share` of the walks this browser does
 */
export default async function ({ pilot, wait, check, share, shares }) {
  const { state, keys } = pilot;
  const [x, y, floor, angle] = PLACE;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const ground = ([X, Z]) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
  /** Walks towards a place until it is reached, or the time is up. */
  const walkTo = async (place) => {
    const [east, north] = ground(place);
    keys.w = 1;
    const away = () => Math.hypot(east - state.x, north - state.y);
    for (const end = performance.now() + 9000; away() > 0.35 && performance.now() < end; await wait(20)) {
      state.yaw = -Math.atan2(east - state.x, north - state.y);
      // it runs, but not into the frames of the doors
      keys.shift = away() > 1.6 ? 1 : 0;
    }
    keys.w = keys.shift = 0;
    return away() <= 0.6;
  };
  let walk = -1;
  for (const [name, start, places, level] of WALKS) {
    if (start) walk++;
    if (walk % shares != share) continue;
    if (start) {
      pilot.standAt(...ground(start), 0);
      await wait(500);
    }
    let reached = true;
    for (const place of places) reached = reached && (await walkTo(place));
    const [dx, dy] = [state.x - x, state.y - y];
    const at = `${(dx * cos + dy * sin).toFixed(1)}, ${(dx * sin - dy * cos).toFixed(1)}`;
    check(`one can walk ${name}`, reached, at);
    if (!reached) pilot.standAt(...ground(places.at(-1)), 0);
    await wait(400);
    const feet = state.eyeHeight - 1.7 - floor;
    if (level !== null) check('and stands on the floor', Math.abs(feet - level) < 0.06, feet.toFixed(2));
  }
}

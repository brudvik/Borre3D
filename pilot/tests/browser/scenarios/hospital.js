/**
 * @file Walks through Horten sykehus: in from the car park, up all the stairs, into rooms on every floor, and out on
 * the terraces.
 */

/** Where the hospital is: metres east and north, height of the basement floor, and direction. */
const PLACE = [918.1, 3436.1, 61.45, 0.158];

/** Heights of the floors above the basement. */
const LEVELS = [0, 3.1, 6.3, 9.5, 12.7];

/** The way from the corridor on one floor to the corridor above, by the two flights. */
const STAIRS = [
  [2.4, -7.4],
  [2.4, -12.4],
  [0.85, -12.4],
  [0.85, -7.2],
];

/** Walks: a name, where to start when it does not go on from the last one, places, and the floor at the end. */
const WALKS = [
  [
    'in from the car park and along the basement',
    [26.2, 4.5],
    [
      [26.2, -2],
      [26.2, -7],
      [6.9, -7.1],
    ],
    0,
  ],
  [
    'into the chapel and out again',
    null,
    [
      [6.9, -4.6],
      [6.9, -7.1],
    ],
    0,
  ],
  ['up to the clinic', null, STAIRS, 1],
  [
    'into the laboratory',
    [5.4, -7.1],
    [
      [5.4, -4.8],
      [5.4, -7.1],
    ],
    1,
  ],
  ['up to ward A', null, STAIRS, 2],
  [
    'along the ward and out on the terrace for the beds',
    [-1.4, -7.1],
    [
      [-28.8, -7.1],
      [-30.6, -7.1],
      [-30.6, -4],
    ],
    2,
  ],
  [
    'into a room with five beds',
    [-10.8, -7.1],
    [
      [-10.8, -4.6],
      [-10.8, -7.1],
    ],
    2,
  ],
  ['up to ward B', [2.4, -7.1], STAIRS, 3],
  [
    'into the large operating theatre',
    [12, -7.1],
    [
      [12, -9.4],
      [12, -7.1],
    ],
    3,
  ],
  ['up to the top floor', [2.4, -7.1], STAIRS, 4],
  [
    'into the lounge',
    [6.3, -7.1],
    [
      [6.3, -4.8],
      [6.3, -7.1],
    ],
    4,
  ],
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
  const walkTo = async (place) => {
    const [east, north] = ground(place);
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
      if (start[1] < 0) state.feet = base + LEVELS[from];
      await wait(600);
    }
    let reached = true;
    for (const place of places) reached = reached && (await walkTo(place));
    await wait(300);
    const [dx, dy] = [state.x - x, state.y - y];
    const feet = state.eyeHeight - 1.7 - base;
    const at = `${(dx * cos + dy * sin).toFixed(1)}, ${(dx * sin - dy * cos).toFixed(1)}, ${feet.toFixed(2)}`;
    check(`one can walk ${name}`, reached, at);
    check('and stands on the floor', Math.abs(feet - LEVELS[end]) < 0.1, at);
  }
}

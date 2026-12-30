/**
 * @file Walks over the bridges of the canal in Horten, out on the jetties, the breakwater and the tanker pier, and into
 * the battery on Fyllinga.
 */

/** Walks: a name, and places in metres east and north. */
const CANAL_WALKS = [
  [
    'over the bridge of granite',
    [
      [2073, 4257],
      [2088.5, 4265.3],
      [2104, 4273.4],
    ],
  ],
  [
    'over the wooden bridge',
    [
      [2310, 3808.7],
      [2325.4, 3816],
      [2339.8, 3822.8],
    ],
  ],
  [
    'over the footbridge in the north',
    [
      [1929, 4492.2],
      [1942.9, 4501.8],
      [1956, 4510.8],
    ],
  ],
  [
    'out on the jetty in the inner harbour',
    [
      [1910.4, 4496],
      [1893.4, 4517.7],
    ],
  ],
  [
    'out on the long jetty',
    [
      [2314, 3770.6],
      [2332.4, 3778.6],
      [2372, 3692],
    ],
  ],
  [
    'out on the breakwater',
    [
      [2468, 3570],
      [2498.4, 3609.6],
      [2524, 3642.4],
    ],
  ],
  [
    'out on the tanker pier',
    [
      [2394.5, 3494],
      [2401, 3488.4],
      [2440, 3456.3],
    ],
  ],
  [
    'into the battery',
    [
      [2414, 3841],
      [2419.2, 3827.2],
    ],
  ],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys } = pilot;
  for (const [name, [start, ...places]] of CANAL_WALKS) {
    pilot.standAt(...start, 0);
    await wait(700);
    let reached = true;
    for (const [east, north] of places) {
      const away = () => Math.hypot(east - state.x, north - state.y);
      for (const end = performance.now() + 20000; away() > 0.35 && performance.now() < end; await wait(20)) {
        state.yaw = -Math.atan2(east - state.x, north - state.y);
        keys.w = 1;
        keys.shift = away() > 1.6 ? 1 : 0;
      }
      keys.w = keys.shift = 0;
      reached = reached && away() <= 0.6;
    }
    await wait(300);
    const { x, y, eyeHeight } = state;
    check(`one can walk ${name}`, reached, `${x.toFixed(1)}, ${y.toFixed(1)}`);
    check('and stands above the water', eyeHeight > 2.6, eyeHeight.toFixed(2));
  }
  // two tiles of the ground meet here, and there must not be a wall between them
  pilot.standAt(2064, 4236, 0);
  await wait(500);
  state.yaw = -Math.PI / 2;
  keys.w = 1;
  await wait(5000);
  keys.w = 0;
  check('one can walk from one tile of the ground to the next', state.x > 2074, state.x.toFixed(1));
  check('the hall of the factory is closed', !pilot.isFree(2226, 3848));
  check('the wall of the battery stops the visitor', !pilot.isFree(2424.4, 3827.2));
}

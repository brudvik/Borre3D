/**
 * @file Walks into the three open halls of the bus factory at Tveiten, and out again.
 */

/** Walks: a name, the height of the floor in metres, and places in metres east and north. */
const FACTORY_WALKS = [
  [
    'into the new hall in the south, and along it to the north gate',
    37,
    [
      [513, 1833.4],
      [525.4, 1828.4],
      [532.6, 1829.6],
      [538.2, 1843.4],
      [543.4, 1856.2],
    ],
  ],
  [
    'out of the new hall through the north gate',
    null,
    [
      [543.4, 1856.2],
      [541, 1862.4],
      [521, 1866.6],
    ],
  ],
  [
    'into the long hall, where the ground outside is higher',
    37.1,
    [
      [533, 1901.4],
      [520, 1904.4],
      [495, 1914.6],
      [479, 1920.6],
    ],
  ],
  [
    'into the repair shop',
    37,
    [
      [517, 1876],
      [507, 1879.6],
      [501, 1882],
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
  for (const [name, floor, [start, ...places]] of FACTORY_WALKS) {
    pilot.standAt(...start, 0);
    await wait(700);
    let reached = true;
    for (const [east, north] of places) {
      const away = () => Math.hypot(east - state.x, north - state.y);
      for (const end = performance.now() + 15000; away() > 0.35 && performance.now() < end; await wait(20)) {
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
    if (floor === null) continue;
    check('and stands on the floor', Math.abs(eyeHeight - floor - 1.7) < 0.2, eyeHeight.toFixed(2));
    check('and is indoors', state.isIndoors);
  }
  check('a closed gate stops the visitor', !pilot.isFree(521.6, 1841.6));
  check('the workshop is closed', !pilot.isFree(479.6, 1905));
}

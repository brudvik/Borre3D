/**
 * @file Walks around in Lystlunden: in at the gates of the stadium, up on the stands, and in to the tennis courts.
 */

/** Walks: a name, places in metres east and north, and how much higher than the first place the last one is. */
const WALKS = [
  [
    'in at the gate in the north-west and across the pitch',
    [
      [1899, 4116],
      [1903.4, 4100.6],
      [1910, 4080],
      [1930, 4030],
    ],
    null,
  ],
  [
    'in at the gate by the clubhouse',
    [
      [1941, 3941],
      [1945.6, 3953.4],
      [1950, 3965],
    ],
    null,
  ],
  [
    'up between the benches at the gravel pitch to the walkway',
    [
      [2012.6, 3799.1],
      [1996.2, 3794.6],
    ],
    5.46,
  ],
  [
    'up the southern half too, and along the walkway',
    [
      [2019.4, 3775.1],
      [2003, 3770.6],
      [2004.9, 3763.8],
    ],
    5.46,
  ],
  [
    'in at the gate of the tennis courts',
    [
      [1963, 4122],
      [1960, 4128],
      [1955, 4133],
    ],
    null,
  ],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys } = pilot;
  for (const [name, [start, ...places], rise] of WALKS) {
    pilot.standAt(...start, 0);
    await wait(700);
    const from = state.eyeHeight;
    let reached = true;
    for (const [east, north] of places) {
      const away = () => Math.hypot(east - state.x, north - state.y);
      for (const end = performance.now() + 12000; away() > 0.35 && performance.now() < end; await wait(20)) {
        state.yaw = -Math.atan2(east - state.x, north - state.y);
        keys.w = 1;
        keys.shift = away() > 1.6 ? 1 : 0;
      }
      keys.w = keys.shift = 0;
      reached = reached && away() <= 0.6;
    }
    check(`one can walk ${name}`, reached, `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`);
    await wait(400);
    const risen = state.eyeHeight - from;
    if (rise !== null) check('and stands high up', Math.abs(risen - rise) < 0.15, risen.toFixed(2));
  }
  check('the rail stops the visitor', !pilot.isFree(1957.58, 4060.97));
  check('the stand is not open from the side', !pilot.isFree(2011.7, 3760.3));
}

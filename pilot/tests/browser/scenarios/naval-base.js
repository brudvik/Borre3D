/**
 * @file Walks into the houses at Karljohansvern that are open: the yard gate, the museum, the drill hall, the hangar,
 * the flat in barracks C and the wash house.
 */

/** Walks: a name, the places in metres east and north, and how high the feet come above where they began. */
const WALKS = [
  [
    'through the yard gate',
    [
      [2090, 4874],
      [2080, 4873.7],
      [2075, 4873.5],
    ],
  ],
  [
    'into the guard room at the gate',
    [
      [2083, 4873.8],
      [2089.1, 4873.9],
      [2089.1, 4871],
      [2087.2, 4871],
    ],
  ],
  [
    'into the navy museum',
    [
      [2009, 4754.9],
      [2003.7, 4758.8],
      [2000, 4761.5],
    ],
  ],
  [
    'into the drill hall',
    [
      [2200, 4970],
      [2206, 4969.8],
      [2209.2, 4969.6],
      [2214.5, 4969.4],
    ],
  ],
  [
    'into the south hangar',
    [
      [2202, 5265],
      [2207.5, 5265],
      [2213, 5266],
    ],
  ],
  [
    'up to the kitchen in barracks C',
    [
      [2218, 4890.1],
      [2213.1, 4890.2],
      [2210.6, 4889.8],
      [2210.5, 4890.6],
      [2206.8, 4890.7],
      [2206.7, 4888.6],
      [2210.6, 4888.5],
      [2210.6, 4886.9],
    ],
    4.3,
  ],
  [
    'up to the loft of the wash house',
    [
      [2236.6, 4936.8],
      [2239.1, 4936.7],
      [2240.5, 4935.4],
      [2245.1, 4935.2],
      [2246.2, 4936.4],
      [2242.7, 4936.5],
      [2242.6, 4937.6],
      [2242.2, 4940.6],
    ],
    2.7,
  ],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys } = pilot;
  /** Walks towards a place until it is reached, or the time is up. */
  const walkTo = async ([east, north]) => {
    const away = () => Math.hypot(east - state.x, north - state.y);
    keys.w = 1;
    for (const end = performance.now() + 12000; away() > 0.3 && performance.now() < end; await wait(20))
      state.yaw = -Math.atan2(east - state.x, north - state.y);
    keys.w = 0;
    return away() <= 0.5;
  };
  for (const [name, [start, ...places], rise] of WALKS) {
    pilot.standAt(...start, 0);
    await wait(800);
    const from = state.feet;
    let reached = true;
    for (const place of places) reached = reached && (await walkTo(place));
    await wait(200);
    check(`one can walk ${name}`, reached, `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`);
    if (rise)
      check('and stands on the floor above', Math.abs(state.feet - from - rise) < 0.5, state.feet - from);
  }
}

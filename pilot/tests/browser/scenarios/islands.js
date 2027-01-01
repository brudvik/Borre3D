/**
 * @file Walks into what is open on the islands: the chapel on Løvøya, the bridge to Mellomøya, the boat hall on
 * Vealøs, and the fort Norske Løve, from the road to the top of its tower.
 */

/**
 * The winding stair of the fort: its middle, how far from it one walks, and the steps from the bottom to the
 * platform.
 */
const TOWER_CLIMB = Array.from({ length: 70 }, (_, i) => {
  const turn = Math.PI / 2 + 0.75 + (i * Math.PI) / 9;
  return [2250.7 + 1.15 * Math.cos(turn), 6635.1 + 1.15 * Math.sin(turn)];
});

/** From the road, over the bridge and through the gate and the yard of the fort into its canteen. */
const TO_CANTEEN = [
  [2206.8, 6624.6],
  [2212.4, 6629.3],
  [2221.8, 6635.1],
  [2225.8, 6634],
  [2236.2, 6634],
  [2236.2, 6639.6],
  [2244, 6639.8],
];

/** Walks: a name, the places in metres east and north, and how high the feet come above the sea. */
const WALKS = [
  [
    'into the chapel on Løvøya',
    [
      [-668, 7428],
      [-664, 7428],
      [-656, 7427.7],
    ],
  ],
  [
    'into the boat hall on Vealøs',
    [
      [2108.7, 6690.5],
      [2115.7, 6694.7],
      [2118.9, 6698.6],
    ],
  ],
  ['into the canteen of Norske Løve', TO_CANTEEN, 7.2],
  ['up the tower of Norske Løve', [...TO_CANTEEN, [2250.7, 6639.8], [2250.7, 6637], ...TOWER_CLIMB], 22.3],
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
  for (const [name, [start, ...places], height] of WALKS) {
    pilot.standAt(...start, 0);
    await wait(800);
    let reached = true;
    for (const place of places) reached = reached && (await walkTo(place));
    await wait(200);
    check(`one can walk ${name}`, reached, `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`);
    if (height) check('and stands on the right floor', Math.abs(state.feet - height) < 0.2, state.feet);
  }
}

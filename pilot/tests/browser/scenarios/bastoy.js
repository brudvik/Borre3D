/**
 * @file Goes to Bastøy, and walks into the houses there that are open.
 */

/** The houses: where they are, metres east and north, height of the floor above the ground, and direction. */
const HOUSES = {
  administration: { place: [3781.45, -516, 0], foot: [3769, -516], floor: 1.2 },
};

/**
 * Walks: the house, a name, where to start when it does not go on from the last one, places in the coordinates of the
 * house, and the height above its floor at the end.
 */
const WALKS = [
  [
    'administration',
    'up the stairs and into the dining hall',
    [0.35, 21.5],
    [
      [0.35, 16],
      [0.35, 12.5],
    ],
    0,
  ],
  [
    'administration',
    'between the tables to the hatch',
    null,
    [
      [1.35, 12],
      [1.35, 5],
      [1.35, -0.8],
      [-3, -0.8],
    ],
    0,
  ],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys } = pilot;
  for (const [id, name, start, places, level] of WALKS) {
    const { place, foot, floor } = HOUSES[id];
    const [x, y, angle] = place;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const ground = ([X, Z]) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
    /** Walks towards a place until it is reached, or the time is up. */
    const walkTo = async (to) => {
      const [east, north] = ground(to);
      keys.w = 1;
      const away = () => Math.hypot(east - state.x, north - state.y);
      for (const end = performance.now() + 9000; away() > 0.35 && performance.now() < end; await wait(20)) {
        state.yaw = -Math.atan2(east - state.x, north - state.y);
        keys.shift = away() > 1.6 ? 1 : 0;
      }
      keys.w = keys.shift = 0;
      return away() <= 0.6;
    };
    if (start) {
      pilot.standAt(...ground(start), 0);
      await wait(700);
    }
    let reached = true;
    for (const to of places) reached = reached && (await walkTo(to));
    const [dx, dy] = [state.x - x, state.y - y];
    const at = `${(dx * cos + dy * sin).toFixed(1)}, ${(dx * sin - dy * cos).toFixed(1)}`;
    check(`one can walk ${name}`, reached, at);
    if (!reached) pilot.standAt(...ground(places.at(-1)), 0);
    await wait(400);
    const feet = state.eyeHeight - 1.7 - pilot.groundHeight(...foot) - floor;
    if (level !== null) check('and stands on the floor', Math.abs(feet - level) < 0.06, feet.toFixed(2));
  }
}

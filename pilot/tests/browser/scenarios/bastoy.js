/**
 * @file Goes to Bastøy, and walks into the houses there that are open.
 */

/** The houses: where they are, metres east and north, height of the floor above the ground, and direction. */
const HOUSES = {
  administration: { place: [3781.45, -516, 0], foot: [3769, -516], floor: 1.2 },
  school: { place: [3777.9, -458.2, Math.PI / 2], foot: [3786.9, -458.2], floor: 1.1 },
  quay: { place: [3375.2, 215.7, 0.193], foot: [3420, 224], floor: 0 },
  lighthouse: { place: [4499.12, 143.38, 3.6757], foot: [4489.73, 149.44], floor: 0.442 },
  pier: { place: [3387, 70.4, 0.1], foot: [3430, 74], floor: 0 },
};

/** From the yard through the main door of the school to the hall. A walk must start outside, on the ground. */
const TO_HALL = [
  [10.4, 6.85],
  [11.5, 4.6],
];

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
  ['school', 'through the main door', [8, 9.96], TO_HALL, 0],
  [
    'school',
    'along the corridor',
    null,
    [
      [9.9, 3.65],
      [8, 3.65],
      [-13.6, 3.6],
    ],
    0,
  ],
  ['school', 'out by the south door', null, [[-18.6, 3.45]], null],
  ['school', 'into the classroom', [8, 9.96], [...TO_HALL, [13.6, 3.4], [13.6, 1.85], [8.6, 1.85]], 0],
  [
    'school',
    'up the stairs to the church',
    [8, 9.96],
    [...TO_HALL, [14.5, 5.8], [20.3, 5.8], [20.5, 2.9], [13.8, 2.85]],
    4.9,
  ],
  [
    'school',
    'up the aisle to the altar',
    null,
    [
      [13.4, 0],
      [-11, 0],
      [-13.1, 0],
    ],
    5.2,
  ],
  [
    'school',
    'through the wing to the gymnasium',
    [8, 9.96],
    [...TO_HALL, [13.4, 6.6], [13.4, 19], [13.4, 22]],
    0,
  ],
  [
    'school',
    'out in the yard from the gymnasium',
    null,
    [
      [13.8, 29.5],
      [8.4, 29.5],
    ],
    null,
  ],
  [
    'quay',
    'out on the middle quay',
    [46, 0],
    [
      [30, 0],
      [1, 0],
      [-1.8, -9],
    ],
    null,
  ],
  [
    'pier',
    'out on the breakwater',
    [48, 3.4],
    [
      [38, 0],
      [3, 1.4],
      [-8, 2.5],
    ],
    null,
  ],
  [
    'lighthouse',
    'through the yard and into the tower',
    [17, 7.4],
    [
      [14, 6.8],
      [9, 7],
      [5.9, 5.2],
      [5.9, 0.9],
      [3.4, 1.4],
      [0.5, 1.4],
    ],
    0,
  ],
  [
    'lighthouse',
    'up to the room of the watch',
    null,
    [
      [0.6, -1.65],
      [1.72, -1.65],
      [1.72, 1.6],
      [0.6, 1.5],
    ],
    3.3,
  ],
  [
    'lighthouse',
    'up to the gallery',
    null,
    [
      [0.7, -1.65],
      [1.72, -1.65],
      [1.72, 1.9],
    ],
    6.65,
  ],
  [
    'lighthouse',
    'around the lantern',
    null,
    [
      [-1.9, 1.85],
      [-1.95, -1.8],
      [1.6, -1.75],
    ],
    6.65,
  ],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`, and which `share` of the walks this browser does
 */
export default async function ({ pilot, wait, check, share, shares }) {
  const { state, keys } = pilot;
  let walk = -1;
  for (const [id, name, start, places, level] of WALKS) {
    // a walk that goes on from the last one is done by the same browser
    if (start) walk++;
    if (walk % shares != share) continue;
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

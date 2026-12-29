/**
 * @file Tests the stations that one can enter: doors that open in the opening hours, and are locked at night.
 */

/** Each station: middle, direction, and a place outside a door with the way in, all in the coordinates of the house. */
const STATIONS = [
  ['Horten, from the platform', [1758, 3188, 1.195], [-3.1, 6.6], -1, 3.35],
  ['Horten, from the street', [1758, 3188, 1.195], [-3.1, -8.4], 1, 3.35],
  ['Borre', [223.2, 182, 0.1466], [-3.4, -6], 1, 27.15],
  ['Skoppum, from the Horten line', [-2611, 1150, 1.4591], [18, 7.4], -1, 40.3],
  ['Skoppum, from the main line', [-2611, 1150, 1.4591], [18, -5.8], 1, 40.3],
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys } = pilot;
  const realNow = Date.now.bind(Date);
  const utc = new Date();
  /** Sets the clock to an hour in Norway, where winter and summer time make no difference to the answers. */
  const setHour = (hour) => {
    const now = utc.getUTCHours() + utc.getUTCMinutes() / 60;
    Date.now = () => realNow() + (hour - 1 - now) * 3600000;
  };
  /** Walks straight towards a door, and tells how far into the house one came. */
  const walkIn = async ([x, y, angle], [X, Z], side) => {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    pilot.standAt(x + cos * X + sin * Z, y + sin * X - cos * Z, 90 - (angle * 180) / Math.PI + 90 * side);
    await wait(400);
    keys.w = 1;
    await wait(2600);
    keys.w = 0;
    await wait(700);
    return Math.abs((state.x - x) * sin - (state.y - y) * cos);
  };
  /** How clear the clearest glass with a real room behind it is: 0 when one sees the room, and 1 when it is hidden. */
  const veil = () => {
    let least = 1;
    pilot.scene.traverse(({ material }) => {
      const { uVeil } = material?.userData?.u ?? {};
      if (uVeil) least = Math.min(least, uVeil.value);
    });
    return least;
  };
  try {
    pilot.standAt(600, -700, 0);
    await wait(1800);
    check('far away, the windows show imagined rooms', veil() == 1, veil().toFixed(2));
    pilot.standAt(221, 191, 171);
    await wait(1800);
    check('near by, one sees the real room through the windows', veil() == 0, veil().toFixed(2));
    for (const [name, place, from, side, floor] of STATIONS) {
      setHour(12);
      const reached = await walkIn(place, from, side);
      check(`${name}: the door opens by day`, reached < 3.4, reached.toFixed(2));
      const feet = state.eyeHeight - 1.7;
      check(`${name}: one stands on the floor`, Math.abs(feet - floor) < 0.06, feet.toFixed(2));
    }
    setHour(2);
    const [, place, from, side] = STATIONS[0];
    const reached = await walkIn(place, from, side);
    check('the door is locked at night', reached > 4.7, reached.toFixed(2));
  } finally {
    Date.now = realNow;
  }
}

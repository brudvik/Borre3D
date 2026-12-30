/**
 * @file The barn of the vicarage: the visitor can walk through the cowhouse, and up the ramp to the hay loft.
 */

/** The barn: metres east and north, direction in radians, and height of its floor. */
const [x, y, angle, base] = [319.3, 129.8, -0.436332, 26.72];

/** Where to walk, in the coordinates of the barn, and the height of the floor at the end. */
const WALK = [
  { name: 'the open door', start: [-10.6, 20], points: '-10.6 16, -10.6 6', height: 0 },
  { name: 'the way behind the stalls', points: '-4.3 6, 7.9 6.2', height: 0 },
  { name: 'the yard, through the green doors', points: '-4.3 6.2, -4.3 12', height: 0 },
  { name: 'the field, through the barn', points: '-10.6 11, -10.6 0, -12 -6, -12.3 -10', height: 0 },
  { name: 'the ramp', start: [-10.6, 20], points: '-13 24.8, -15.8 24.8, -15.8 9', height: 3.4 },
  { name: 'the passage between the hay', points: '-15.8 5, -10.5 0, 12 0', height: 3.4 },
];

/** Runs the scenario. */
export default async function ({ pilot, wait, check }) {
  const { state, keys } = pilot;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const toGround = ([X, Z]) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
  const walkTo = async (point) => {
    const [east, north] = toGround(point);
    for (const end = performance.now() + 12000; performance.now() < end; await wait(16)) {
      const [dx, dy] = [east - state.x, north - state.y];
      if (Math.hypot(dx, dy) < 0.35) return true;
      state.yaw = Math.atan2(-dx, dy);
      keys.w = 1;
    }
    return false;
  };
  for (const { name, start, points, height } of WALK) {
    if (start) pilot.standAt(...toGround(start), 25);
    let missed = null;
    for (const point of points.split(', ').map((text) => text.split(' ').map(Number)))
      if (!missed && !(await walkTo(point))) missed = point;
    keys.w = 0;
    await wait(500);
    const [dx, dy] = [state.x - x, state.y - y];
    const stands = [dx * cos + dy * sin, dx * sin - dy * cos].map((value) => value.toFixed(1));
    check(`one can walk to ${name}`, !missed, missed ? `stopped at ${stands} on the way to ${missed}` : '');
    const feet = state.eyeHeight - 1.7 - base;
    check(`${name} is at the right height`, Math.abs(feet - height) < 0.25, feet.toFixed(2));
    if (missed) return;
  }
}

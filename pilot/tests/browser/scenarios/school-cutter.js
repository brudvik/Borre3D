/**
 * @file Tests the cutter to Bastøy: on board from the quay, over the fjord to Horten, on land, and back again.
 */

/** The berths: a point on the quay beside her, and the height of the quay. */
const QUAYS = [
  { name: 'Horten', at: [1933.2, 3341.8], high: 1.95 },
  { name: 'Bastøy', at: [3375.4, 226.9], high: 1.99 },
];

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys, cutter } = pilot;
  const hurry = document.getElementById('ferry-hurry');
  /** Walks towards a point until something is true, or the time is up. */
  const walk = async (point, isDone, time = 7000) => {
    keys.w = 1;
    for (const end = performance.now() + time; !isDone() && performance.now() < end; await wait(16)) {
      const [x, y] = point();
      state.yaw = Math.atan2(y - state.y, x - state.x) - Math.PI / 2;
    }
    keys.w = 0;
    await wait(500);
    return isDone();
  };
  const isAboard = () => state.passenger?.vehicle == cutter.craft;
  const boat = () => [cutter.craft.x, cutter.craft.y];
  for (const from of [1, 0]) {
    const [start, goal] = [QUAYS[from], QUAYS[1 - from]];
    if (from) {
      pilot.standAt(3420, 224.6, 270);
      await wait(900);
      for (const point of [[3405, 221.6], [3376.3, 216.6], start.at])
        await walk(
          () => point,
          () => Math.hypot(point[0] - state.x, point[1] - state.y) < 0.5,
          12000,
        );
    }
    check(
      `the visitor stands on the quay: ${start.name}`,
      Math.abs(state.eyeHeight - 1.7 - start.high) < 0.1,
    );
    check('the cutter lies there', !cutter.isSailing && cutter.side == from);
    check(
      'one can step on board',
      await walk(boat, isAboard),
      `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`,
    );
    if (!isAboard()) return;
    check(
      'and stands on her deck',
      Math.abs(state.eyeHeight - 1.7 - 0.79) < 0.15,
      state.eyeHeight.toFixed(2),
    );
    for (const end = performance.now() + 14000; !cutter.isSailing && performance.now() < end;)
      await wait(100);
    check('she leaves', cutter.isSailing);
    let [shallow, wet, hurried] = [[], 0, false];
    for (
      const end = performance.now() + 150000;
      cutter.isSailing && performance.now() < end;
      await wait(60)
    ) {
      const [x, y] = boat();
      wet++;
      if (pilot.groundHeight(x, y) > 0.1) shallow.push(`${x.toFixed(0)},${y.toFixed(0)}`);
      if (!hurry.hidden && cutter.rate == 1) hurry.click();
      hurried ||= cutter.rate > 1;
      // the test skips a part of the way, and most of it on the way back
      if (hurried) cutter.sailed += Math.max(0, Math.min(from ? 45 : 400, 3250 - cutter.sailed));
    }
    check('one can hurry', hurried);
    check('she stays on the water', wet > 20 && !shallow.length, shallow.slice(0, 5).join(' '));
    check(`she comes to ${goal.name}`, !cutter.isSailing && cutter.side == 1 - from && isAboard());
    check(
      'one can climb on land',
      await walk(
        () => goal.at,
        () => !state.passenger,
      ),
    );
    check(
      `and stands on the quay`,
      Math.abs(state.eyeHeight - 1.7 - goal.high) < 0.1,
      state.eyeHeight.toFixed(2),
    );
  }
}

/**
 * @file Tests going on board the ferry like visitors do: askew, running, with small steps, from the air, and when she
 * is out.
 */

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { state, keys, ferry } = pilot;
  const [ship] = ferry.ships;
  const where = () => {
    const { along, across } = state.passenger ?? {};
    const place = state.passenger ? [along, across] : [state.x, state.y];
    return [...place, state.eyeHeight - 1.7].map((value) => value.toFixed(1)).join(', ');
  };
  /** A point by the berth in Horten: metres out from the ramp, and towards the stairs. */
  const quay = (out, side) => {
    const [cos, sin] = [Math.cos(-0.454), Math.sin(-0.454)];
    return [1893 + cos * out + sin * side, 3300.6 + sin * out - cos * side];
  };
  /** A point on board: metres towards the bridge, and to the right. */
  const deck = (along, across) => {
    const { position, rotation } = ship.group;
    const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
    return [position.x + cos * along + sin * across, -position.z + sin * along - cos * across];
  };
  /** Walks from point to point, swaying from side to side, and tells the deepest fall on the way. */
  const walk = async (points, { sway = 0, run = 0, pace = 1, goal = () => false, seconds = 14 } = {}) => {
    let [fall, last] = [0, state.eyeHeight];
    Object.assign(keys, { w: pace, shift: run });
    const end = performance.now() + seconds * 1000;
    for (const [x, y] of points)
      while (performance.now() < end && !goal() && Math.hypot(x - state.x, y - state.y) > 0.6) {
        const lean = sway * Math.sin(performance.now() / 300);
        state.yaw = Math.atan2(y - state.y, x - state.x) - Math.PI / 2 + lean;
        await wait(16);
        fall = Math.min(fall, state.eyeHeight - last);
        last = state.eyeHeight;
      }
    Object.assign(keys, { w: 0, shift: 0 });
    await wait(300);
    return fall;
  };
  const isAboard = () => !!state.passenger;
  /** Puts the visitor somewhere, and lets the ferry lie there. She only stays for those who are near. */
  const arrive = async (point) => {
    pilot.standAt(...point, 116);
    ferry.bring();
    await wait(400);
  };

  for (const [how, options] of [
    ['walks askew', { sway: 0.5 }],
    ['runs', { run: 1 }],
    ['runs along the railing', { run: 1, side: 8.7 }],
  ]) {
    await arrive(quay(17, options.side ?? 9.3));
    const way = [quay(29.6, options.side ?? 9.3), quay(29.6, 4)];
    const fall = await walk(way, { ...options, goal: isAboard });
    check(`one who ${how} up the stairs comes on board`, isAboard() && fall > -0.3, where());
  }

  // small steps, as on a machine that draws many pictures in a second
  await arrive(quay(-2, 0));
  await walk([quay(1.5, 0)], { pace: 0.3, goal: isAboard });
  let left = false;
  const stays = () => {
    left ||= !state.passenger;
    return left;
  };
  await walk([deck(29, 0)], { pace: 0.3, goal: stays, seconds: 8 });
  check('one who walks slowly over the ramp stays on board', isAboard() && !left, where());
  await walk([deck(14, 0), deck(4, -3), deck(-14.6, -3.9), deck(-14.2, -5.4), deck(-3, -5.4)], {
    seconds: 24,
  });
  check('and comes up the stairs to the hall', isAboard() && state.passenger.feet > 6.4, where());

  // from the air
  await arrive(quay(-20, 3));
  for (const [place, point, height, floor] of [
    ['the open deck', deck(0, 2), 25, 9.65],
    ['the hall', deck(0, -5), 8.8, 6.85],
    ['the car deck', deck(10, 1), 4.5, 2.45],
    ['the rail', deck(3, -6.6), 13, 9.65],
    ['the landing beside the ship', quay(29.6, 9.3), 14, 6.85],
  ]) {
    pilot.standAt(...quay(-20, 3), 0);
    await wait(100);
    pilot.toggleFlight();
    Object.assign(state, { x: point[0], y: point[1], flightHeight: height, flightTarget: height });
    await wait(300);
    pilot.toggleFlight();
    await wait(2200);
    check(`one who lands on ${place} stands there`, Math.abs(state.eyeHeight - 1.7 - floor) < 0.15, where());
  }

  // nobody lies in Horten
  const isOut = () => ferry.status.every(({ berth }) => berth !== 0);
  pilot.standAt(...quay(16, 9.3), 116);
  for (let i = 0; i < 80 && !isOut(); i++) {
    ferry.clock = (ferry.clock + 120) % 86400;
    await wait(40);
  }
  const button = document.getElementById('ferry-fetch');
  check('one by the empty berth can fetch the ferry', !button.hidden);
  button.click();
  await wait(300);
  check('and she is on her way in', isOut() && button.hidden);
  ferry.clock += 60;
  await wait(300);
  check('and lies there a minute later', !isOut());
}

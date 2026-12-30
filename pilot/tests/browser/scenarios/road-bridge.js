/**
 * @file Tests the two cast road bridges: one can walk over them, not off them, and below them along the track.
 */

/**
 * Tests one bridge.
 *
 * @param {Object} tools - what the scenario gets
 * @param {string} name - of the bridge in SCENE.bridges
 */
async function testBridge({ pilot, wait, check: report }, name) {
  const check = (what, ...rest) => report(`${name}: ${what}`, ...rest);
  const { state, keys } = pilot;
  const bridge = DATA.scene.bridges.find((one) => one.name == name);
  const feet = () => state.eyeHeight - 1.7;
  const compass = (angle) => 90 - (angle * 180) / Math.PI;
  const place = (angle, metres) => [
    bridge.at[0] + Math.cos(angle) * metres,
    bridge.at[1] + Math.sin(angle) * metres,
  ];

  /** Walks along a way through the middle of the bridge. Returns the heights of the feet on the way. */
  const cross = async (angle, metres) => {
    pilot.standAt(...place(angle, -metres), compass(angle));
    await wait(300);
    const heights = [];
    const [x, y] = place(angle, metres);
    keys.w = keys.shift = 1;
    let arrived = false;
    for (const end = performance.now() + 20000; !arrived && performance.now() < end; await wait(20)) {
      heights.push(feet());
      arrived = Math.hypot(state.x - x, state.y - y) < 2.5;
    }
    keys.w = keys.shift = 0;
    await wait(300);
    return { arrived, lowest: Math.min(...heights), highest: Math.max(...heights) };
  };

  const over = await cross(bridge.across, 13);
  check('the visitor walks over the bridge', over.arrived, `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`);
  check('the road leads evenly up to it', over.lowest > bridge.upper - 0.6, over.lowest.toFixed(2));
  const crown = bridge.upper + (bridge.camber ?? 0);
  check(
    'the deck is as high as it should be',
    Math.abs(over.highest - crown) < 0.12,
    over.highest.toFixed(2),
  );

  const below = await cross(bridge.below, 11);
  check(
    'one can walk below it along the track',
    below.arrived,
    `${state.x.toFixed(1)}, ${state.y.toFixed(1)}`,
  );
  check('and stays down there', below.highest < bridge.level + 1.5, below.highest.toFixed(2));

  pilot.standAt(...place(bridge.across, -9), compass(bridge.across));
  await wait(300);
  keys.w = 1;
  for (const end = performance.now() + 12000; performance.now() < end; await wait(20))
    if (Math.hypot(state.x - bridge.at[0], state.y - bridge.at[1]) < 1) break;
  state.yaw += Math.PI / 2;
  await wait(1800);
  keys.w = 0;
  check('the edge holds', feet() > bridge.upper - 0.1, feet().toFixed(2));
}

export default async function (tools) {
  for (const name of ['skoppumbrua', 'plankebrua']) await testBridge(tools, name);
}

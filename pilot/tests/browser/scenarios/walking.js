/**
 * @file The visitor can walk where there are paths, and is stopped by walls, houses and water.
 */
export default async function ({ pilot, wait, check }) {
  const isInside = ([west, east, south, north]) => {
    const { x, y } = pilot.state;
    return x >= west && x <= east && y >= south && y <= north;
  };

  /** Runs straight ahead until the visitor is inside a box: west, east, south, north. */
  const run = async (what, [x, y, direction, seconds], box) => {
    pilot.standAt(x, y, direction);
    pilot.keys.w = pilot.keys.shift = 1;
    // twice the time that is needed, since a busy machine walks slowly
    const end = performance.now() + seconds * 2000;
    // something that stops the visitor must also hold them there
    if (what.endsWith('stops')) await wait(seconds * 1500);
    while (!isInside(box) && performance.now() < end) await wait(50);
    pilot.keys.w = pilot.keys.shift = 0;
    check(what, isInside(box), `${pilot.state.x.toFixed(1)}, ${pilot.state.y.toFixed(1)}`);
  };
  await run('through the gate towards the church', [30.5, -14.6, 74, 2], [40, 50, -14, -8]);
  await run('along the path to the church', [44, -10.6, 83.6, 3], [60, 72, -12, -4]);
  await run('the wall beside the gate stops', [32, -5, 90, 2.5], [35, 39.5, -7, -3]);
  await run('over the steps in the wall', [75.6, -50, -4, 2], [72, 78, -43, -33]);
  await run('the gravel road past the church', [35, 8, 48, 6], [50, 90, 25, 60]);
  await run('along the drive of the vicarage', [266, 93, 95, 4], [276, 290, 88, 96]);
  await run('the town hall stops', [-240, -258, 240, 3], [-256, -240, -270, -258]);
  await run('along Raveien to the south', [-104, -182, 212, 5], [-140, -110, -225, -190]);
  await run('out on the pier', [526, -514.5, 133, 8], [535, 600, -580, -523]);
  await run('out on the old pier', [505, -566, 120, 6], [511, 562, -600, -569]);
  await run('the sea stops', [575, -480, 90, 5], [575, 612, -490, -470]);
  await run('through the park gate', [622, 181, 106, 4], [642, 654, 165, 182]);
  await run('through the narrow opening beside it', [627.2, 175.5, 192, 4], [620, 628, 160, 167.5]);
  await run('the pillar beside the park gate stops', [628, 183, 98, 2.5], [628, 639.5, 178, 186]);
  await run('into a greenhouse', [-28.3, 76, 349.4, 5], [-35, -28, 86, 102]);
  await run('the wall of a greenhouse stops', [-24, 90, 259, 2.5], [-29, -23, 84, 96]);
  await run('the wall of the park stops', [598, 134, 100, 2.5], [600, 608, 128, 138]);
}

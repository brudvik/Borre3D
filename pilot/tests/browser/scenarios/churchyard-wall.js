/**
 * @file The wall around the churchyard is closed, except at the gate, the steps and the path to the east.
 */
export default async function ({ pilot, check }) {
  const wall = DATA.scene.stoneWalls[0];
  const openings = [];
  for (let i = 0; i < wall.length - 1; i++)
    for (let part = 0; part < 1; part += 0.02) {
      const x = wall[i][0] + (wall[i + 1][0] - wall[i][0]) * part;
      const y = wall[i][1] + (wall[i + 1][1] - wall[i][1]) * part;
      if (pilot.isFree(x, y) && !openings.some(([a, b]) => Math.hypot(a - x, b - y) < 6))
        openings.push([x, y]);
    }
  check(
    'few openings',
    openings.length >= 1 && openings.length <= 3,
    openings.map((p) => p.map(Math.round)).join(' '),
  );
}

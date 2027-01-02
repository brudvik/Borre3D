/**
 * @file The houses are built when the visitor comes near, without the picture standing still, and taken away again.
 */

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const TILE = '5,15';
  const [x, y] = [5.5 * 260, 15.5 * 260];
  const isBuilt = () => pilot.builtTiles().includes(TILE);
  const inTheWay = pilot.obstacles.length;
  check('far away, the houses are not built', !isBuilt());

  pilot.standAt(x, y, 0);
  let [longest, before] = [0, performance.now()];
  const start = before;
  while (performance.now() - start < 6000) {
    await new Promise(requestAnimationFrame);
    longest = Math.max(longest, performance.now() - before);
    before = performance.now();
  }
  check('they are built when one comes there', isBuilt(), `${pilot.builtTiles().length} tiles`);
  check('the picture does not stand still', longest < 1500, `${longest.toFixed(0)} ms at most`);
  check('the same things are in the way', pilot.obstacles.length == inTheWay);

  // as far as one can see is not as far as the houses are kept
  const near = pilot.builtTiles().length;
  pilot.standAt(x, y - 500, 0);
  await wait(1500);
  check('they stay while one is near', isBuilt(), `${near} and ${pilot.builtTiles().length} tiles`);
  pilot.goToPlace('aasgaardstrand');
  await wait(1500);
  check('they are taken away when one leaves', !isBuilt());
  check('their shapes are not left behind', pilot.builtTiles().length < 60);
}

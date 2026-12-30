/**
 * @file The stones along the water on both sides of the canal in Horten. The lines are traced in the step `lystlunden`,
 * and photos by Mittet from about 1950 show the stones: large, rounded ones at the edge, and smaller ones above.
 */
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { layStones } from '../outdoors/stones.js';
import { CANAL_BRIDGE } from './canal-bridge.js';

/**
 * Lays the stones. Under the bridge there are none.
 */
export function layCanalBanks() {
  const wear = createRandom(1878);
  const stones = [];
  for (const line of DATA['lystlunden-land'].banks)
    for (let i = 1; i < line.length; i++) {
      const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
      if (Math.hypot(ax - CANAL_BRIDGE[0], ay - CANAL_BRIDGE[1]) < 5) continue;
      const [long, count] = [Math.hypot(bx - ax, by - ay), 13];
      for (let k = 0; k < count; k++) {
        const [t, out] = [(k + wear()) / count, (wear() - 0.5) * 3];
        const [x, y] = [
          ax + (bx - ax) * t + ((by - ay) / long) * out,
          ay + (by - ay) * t - ((bx - ax) / long) * out,
        ];
        const [ground, size] = [groundHeight(x, y), 0.28 + wear() ** 2 * 0.55];
        if (ground < SEA_LEVEL - 0.4 || ground > SEA_LEVEL + 0.75) continue;
        stones.push([x, y, ground + size * 0.12, size * 1.35, size * 0.75, size, wear() * 6.3, 0.25]);
      }
    }
  layStones(stones, 'boulder');
}

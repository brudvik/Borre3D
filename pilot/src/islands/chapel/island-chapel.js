/**
 * @file Løvøy kapell, from about 1250 to 1300, raised again from the ruin and opened in 1950.
 */
import { createOpenHouse } from '../../indoors/open-house.js';
import { CHAPEL_ROOM, furnishChapel } from './chapel-furniture.js';
import { ISLAND_CHAPEL } from './chapel-plan.js';
import { buildChapelRoof } from './chapel-rafters.js';
import { buildChapelShell } from './chapel-walls.js';

/**
 * Builds the chapel.
 */
export function buildIslandChapel() {
  const house = createOpenHouse(CHAPEL_ROOM, ISLAND_CHAPEL, { door: '#4a3423', trim: '#4a3423' }, () => true);
  buildChapelShell(house);
  buildChapelRoof(house);
  furnishChapel(house);
  house.finish();
}

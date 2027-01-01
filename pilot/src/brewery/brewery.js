/**
 * @file Horten Bryggeri at Sollistrand. The brick houses, the coach house and the open shed are drawn by hand here. The
 * dwelling, the old bakery, the outhouse and the garages are ordinary houses, described in `data/horten`.
 */
import { buildBrewhouse } from './brewhouse.js';
import { breweryLooks } from './brewery-plan.js';
import { buildCoachHouse } from './coach-house.js';
import { buildCrateShed } from './crate-shed.js';
import { buildBreweryStore } from './store-house.js';

/**
 * Builds what is drawn by hand.
 */
export function buildBrewery() {
  const looks = breweryLooks();
  buildBreweryStore(looks);
  buildBrewhouse(looks);
  buildCoachHouse();
  buildCrateShed();
}

/**
 * @file The small harbour at Steinsnes, built by hand in the 1930s, and the old piers
 * and the campsite at Rørestrand.
 */
import { createBuilder } from '../core/builder.js';
import { isStanding } from '../core/period.js';
import { moorBoats } from '../landmarks/harbour-boats.js';
import { NORTH_ARM, NORTH_MOLE, SOUTH_MOLE, STEINSNES_AFLOAT, STEINSNES_ASHORE } from './berths.js';
import { buildCampsite } from './campsite.js';
import { buildMoles, buildOldPiers } from './moles.js';
import { furnishYard, setMooringPosts, stretchLine } from './yard.js';

/**
 * Builds the campsite, the harbour with its boats, and the piers.
 */
export function buildSteinsnes() {
  buildCampsite();
  const parts = new Map();
  buildOldPiers(parts);
  if (isStanding('HORTEN-588')) {
    buildMoles(parts);
    furnishYard(parts);
    const posts = [
      ...setMooringPosts(SOUTH_MOLE, 1, parts),
      ...setMooringPosts(NORTH_MOLE, -1, parts),
      ...NORTH_ARM.line.map(([x, y]) => [x - 1, y - 0.5, NORTH_ARM.high]),
    ];
    moorBoats(parts, posts, stretchLine(parts), STEINSNES_AFLOAT, STEINSNES_ASHORE);
  }
  createBuilder(0, 0, 0, 0, parts).finish();
}

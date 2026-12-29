/**
 * @file The shape of the ramp where cars drive on board, for those who build it and those who drive on it.
 */
import { QUAY_HEIGHT, SEA_LEVEL } from './berths.js';
import { DECKS } from './ship-plan.js';

/** The ramp: metres it reaches in over land, half its width by the ship, and how far out its lip is. */
export const CAR_RAMP = { inland: 17, half: 3.1, lip: 0.9 };

/** Height of the car deck above sea level. */
export const CAR_DECK_LEVEL = DECKS.car + SEA_LEVEL;

/** Where the rise begins and ends, in metres out from the tip of the ship. */
const RISE = { from: -15, to: -3.8 };

/**
 * Height of the ramp above the sea level of the map.
 *
 * @param {number} out - metres out from the tip of the ship; negative is on land
 */
export function rampHeight(out) {
  const u = Math.max(0, Math.min(1, (out - RISE.from) / (RISE.to - RISE.from)));
  const low = QUAY_HEIGHT + 0.02;
  return low + (CAR_DECK_LEVEL - 0.05 - low) * u * u * (3 - 2 * u);
}

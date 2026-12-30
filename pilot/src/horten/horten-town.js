/**
 * @file Builds what is drawn by hand around Storgata and Torget in Horten.
 */
import { sharedTile } from '../houses/house-types.js';
import { standCars } from '../outdoors/cars.js';
import { buildCinema } from './cinema.js';
import { buildFountain } from './fountain.js';
import { setUpMarket } from './market.js';
import { buildMethodistChurch } from './methodist-church.js';
import { buildSavingsBank } from './savings-bank.js';
import { buildSquareThings } from './square-things.js';
import { buildStorgataNineteen } from './storgata-nineteen.js';
import { paveStreets } from './street-paving.js';
import { buildUndergroundToilets } from './underground-toilets.js';

/** Cars in rows on Torget, in places where cars stood in the aerial photo of 1954. Kinds and colours are assumed. */
const TORGET_CARS = [
  [1713, 3752, 'car', '#27435f', 47],
  [1717.5, 3748, 'car', '#8c8f8a', 47],
  [1722, 3743.6, 'van', '#6b7d6a', 47],
  [1729, 3737, 'car', '#1f2326', 47],
  [1737, 3729.6, 'car', '#a9cdd8', 47],
  [1741.5, 3725.4, 'car', '#7a2f2a', 47],
  [1746, 3721, 'car', '#d9d3c0', 47],
  [1695, 3757, 'car', '#4d6b5a', 140],
  [1701, 3764, 'car', '#2b2d30', 140],
  [1688, 3727, 'van', '#c9b98a', 20],
  [1710, 3716, 'car', '#39546e', 200],
];

/**
 * Builds the streets, the hand-drawn houses and the things on the square.
 */
export function buildHortenTown() {
  paveStreets();
  buildStorgataNineteen();
  buildMethodistChurch();
  buildSavingsBank();
  buildCinema();
  buildSquareThings();
  buildFountain();
  buildUndergroundToilets();
  setUpMarket();
  standCars(TORGET_CARS, sharedTile(1700, 3740));
}

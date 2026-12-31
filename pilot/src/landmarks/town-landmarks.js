/**
 * @file Builds what is drawn by hand in Åsgårdstrand, and at Ra on the way there.
 */
import { buildGrandHotel } from './grand-hotel.js';
import { buildHarbourHouse } from './harbour-house.js';
import { buildHarbour } from './harbour.js';
import { layMemorialPark } from './memorial-park.js';
import { buildRaBreaker } from './ra-breaker.js';
import { buildRaPetrol } from './ra-petrol.js';
import { buildTownShops } from './town-shops.js';

/**
 * Builds the landmarks of the town.
 */
export function buildTownLandmarks() {
  buildHarbour();
  buildHarbourHouse();
  buildGrandHotel();
  buildTownShops();
  layMemorialPark();
  buildRaPetrol();
  buildRaBreaker();
}

/**
 * @file Builds what is drawn by hand in Åsgårdstrand.
 */
import { buildGrandHotel } from './grand-hotel.js';
import { buildHarbourHouse } from './harbour-house.js';
import { buildHarbour } from './harbour.js';

/**
 * Builds the landmarks of the town.
 */
export function buildTownLandmarks() {
  buildHarbour();
  buildHarbourHouse();
  buildGrandHotel();
}

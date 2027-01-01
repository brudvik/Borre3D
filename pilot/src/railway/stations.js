/**
 * @file The places where the train stops, from Skoppum to Horten.
 *
 * The distances from Oslo are printed in Banedata 2004: Skoppum 99.54 km, Vestre Sande 101.22, Borre 103.07, Langgrunn
 * 104.05, Steinsnes 105.15 and Horten 106.51. They agree with the line in the model within 30 metres.
 */
import { RAILWAY } from './alignment.js';

/**
 * Name, a point beside the middle of the coaches (metres east and north), the side of the platform seen towards Horten
 * (1 is left and -1 is right), and whether there is a station with staff. `board` is how far past the middle the name
 * of a halt stands, where a shelter has the bench (metres).
 * `hasOwnLook` is for a halt that is not built like the others.
 */
export const STATIONS = [
  { name: 'Skoppum', at: [-2602, 1134], side: -1, isStaffed: true },
  { name: 'Vestre Sande', at: [-1535, 464], side: 1, isStaffed: false },
  { name: 'Borre', at: [208.5, 188], side: -1, isStaffed: true },
  { name: 'Langgrunn', at: [757.9, 952.6], side: -1, isStaffed: false, hasOwnLook: true },
  { name: 'Steinsnes', at: [1231.8, 1961.5], side: 1, isStaffed: false, board: 20 },
  { name: 'Horten', at: [1775.5, 3191], side: 1, isStaffed: true },
];

/** Distances along the line to the middle of the coaches at each stop. */
export const stationDistances = () => STATIONS.map(({ at }) => RAILWAY.distanceAt(...at));

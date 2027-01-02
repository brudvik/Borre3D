/**
 * @file Builds the harbours that the ferry sails between.
 */
import { createBuilder } from '../core/builder.js';
import { launchBoats } from '../landmarks/harbour-boats.js';
import { buildEastShore } from './east-shore.js';
import { furnishCrossing } from './harbour-crossing.js';
import { buildTrafficIslands } from './harbour-square.js';
import { buildPromenade } from './horten-promenade.js';
import { buildHortenQuays } from './horten-quay.js';
import { buildHortenSheds } from './horten-sheds.js';
import { moorHydrofoil } from './hydrofoil.js';
import { moorPilotBoat } from './pilot-boat.js';

/**
 * Boats in the harbour of Horten: as in the list of Åsgårdstrand. Places are assumed. That a dark fishing boat used to
 * lie on the south side of the pier is in the same postcard as the pilot boat.
 */
const HORTEN_BOATS = [
  [1978.2, 3367.2, -37.5, 11.5, 0, 'cutter'],
  [1914.1, 3332.6, -36, 10.5, 7, 'cutter'],
  [1909.5, 3338.8, -38, 4.6, 1],
  [1918.6, 3349.6, -30, 5, 2],
  [1925.5, 3351, -20, 4.4, 0],
  [1959.4, 3254.8, -17, 8.6, 5, 'cabin'],
];

/**
 * Builds the harbour of Horten, and Moss with the shore around it.
 */
export function buildFerryHarbours() {
  const parts = new Map();
  buildHortenQuays(parts);
  buildHortenSheds(parts);
  buildPromenade(parts);
  buildTrafficIslands(parts);
  furnishCrossing();
  launchBoats(HORTEN_BOATS);
  moorHydrofoil();
  moorPilotBoat();
  createBuilder(0, 0, 0, 0, parts).finish();
  buildEastShore();
}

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

/** Boats in the harbour of Horten: as in the list of Åsgårdstrand. Places are assumed. */
const HORTEN_BOATS = [
  [1978.2, 3367.2, -37.5, 11.5, 0, 'cutter'],
  [1934.3, 3350.1, -36, 9.5, 1, 'mast'],
  [1914.8, 3334.9, -36, 6, 0, 'cabin'],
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
  createBuilder(0, 0, 0, 0, parts).finish();
  buildEastShore();
}

/**
 * @file Builds what is drawn by hand on Bastøy. The ordinary houses have files in `data/bastoy`.
 */
import { buildAdministration } from './administration.js';
import { buildBarnBridge } from './barn-bridge.js';

/**
 * Builds the landmarks of the island.
 */
export function buildBastoy() {
  buildAdministration();
  buildBarnBridge();
}

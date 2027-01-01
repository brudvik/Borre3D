/**
 * @file Builds what is drawn by hand at Skoppum and Sande. The houses are in `data/skoppum`, and the sources in
 * `docs/SOURCES-SKOPPUM.md`.
 */
import { layLumberYard } from './lumber.js';
import { buildMillDam } from './mill-dam.js';
import { buildSandeMill } from './mill.js';
import { plantMillPond } from './pond-plants.js';

/**
 * Builds Sande mølle with its dam, and the yard of the sawmill.
 */
export function buildSkoppum() {
  buildSandeMill();
  buildMillDam();
  plantMillPond();
  layLumberYard();
}

/**
 * @file Builds what is drawn by hand at Skoppum and Sande. The houses are in `data/skoppum`, and the sources in
 * `docs/SOURCES-SKOPPUM.md`.
 */
import { buildMillDam } from './mill-dam.js';
import { buildSandeMill } from './mill.js';

/**
 * Builds Sande mølle and its dam.
 */
export function buildSkoppum() {
  buildSandeMill();
  buildMillDam();
}

/**
 * @file Builds what is drawn by hand at Skoppum and Sande. The houses are in `data/skoppum`, and the sources in
 * `docs/SOURCES-SKOPPUM.md`.
 */
import { buildSandeMill } from './mill.js';

/**
 * Builds Sande mølle.
 */
export function buildSkoppum() {
  buildSandeMill();
}

/**
 * @file Builds what is drawn by hand at Langgrunn, where the navy had been, and the state made a school for seamen in
 * 1963. The houses are in `data/langgrunn`, and the sources in `docs/SOURCES-LANGGRUNN.md`.
 */
import { castConcreteRoads } from './concrete-road.js';

/**
 * Builds the roads.
 */
export function buildLanggrunn() {
  castConcreteRoads();
}

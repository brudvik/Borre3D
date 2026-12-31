/**
 * @file Builds what is drawn by hand at Langgrunn, where the navy had been, and the state made a school for seamen in
 * 1963. The houses are in `data/langgrunn`, and the sources in `docs/SOURCES-LANGGRUNN.md`.
 */
import { castConcreteRoads } from './concrete-road.js';
import { buildGunPost } from './gun-post.js';

/**
 * Builds the roads and the post by the shore.
 */
export function buildLanggrunn() {
  castConcreteRoads();
  buildGunPost();
}

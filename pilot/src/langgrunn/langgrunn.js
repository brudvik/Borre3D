/**
 * @file Builds what is drawn by hand at Langgrunn, where the navy had been, and the state made a school for seamen in
 * 1963. The houses are in `data/langgrunn`, and the sources in `docs/SOURCES-LANGGRUNN.md`.
 */
import { castConcreteRoads } from './concrete-road.js';
import { buildGunPost } from './gun-post.js';
import { raiseMainGate } from './main-gate.js';
import { buildSchoolPier } from './school-pier.js';

/**
 * Builds the roads, the gate by the railway, the post by the shore and the pier.
 */
export function buildLanggrunn() {
  castConcreteRoads();
  raiseMainGate();
  buildGunPost();
  buildSchoolPier();
}

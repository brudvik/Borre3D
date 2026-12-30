/**
 * @file Builds what is drawn by hand at Semb hovedgård. The ordinary houses there have files in `data/semb`.
 */
import { raiseFarmPoles } from './farm-poles.js';
import { buildGreatBarn } from './great-barn.js';
import { buildManor } from './manor.js';
import { buildSembStorehouse } from './storehouse.js';

/**
 * Builds the landmark by Borrevannet.
 */
export function buildSemb() {
  buildManor();
  buildGreatBarn();
  buildSembStorehouse();
  raiseFarmPoles();
}

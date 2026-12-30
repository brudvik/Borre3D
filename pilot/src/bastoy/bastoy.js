/**
 * @file Builds what is drawn by hand on Bastøy. The ordinary houses have files in `data/bastoy`.
 */
import { buildAdministration } from './administration.js';
import { buildBarnBridge } from './barn-bridge.js';
import { buildIslandQuays } from './island-quays.js';
import { buildLighthouse } from './lighthouse.js';
import { buildLighthouseShore } from './lighthouse-shore.js';
import { buildSchoolChurch } from './school-church.js';
import { buildSkerryLight } from './skerry-light.js';

/**
 * Builds the landmarks of the island.
 */
export function buildBastoy() {
  buildAdministration();
  buildSchoolChurch();
  buildBarnBridge();
  buildIslandQuays();
  buildLighthouse();
  buildLighthouseShore();
  buildSkerryLight();
}

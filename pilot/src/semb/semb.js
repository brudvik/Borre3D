/**
 * @file Builds what is drawn by hand at Semb hovedgård. The ordinary houses there have files in `data/semb`.
 */
import { layBoxGarden } from './box-garden.js';
import { raiseFarmPoles } from './farm-poles.js';
import { buildGreatBarn } from './great-barn.js';
import { buildLakeLanding } from './lake-landing.js';
import { buildManor } from './manor.js';
import { alongParkAxis } from './park-axis.js';
import { furnishPark } from './park-seat.js';
import { buildParkStairs } from './park-stairs.js';
import { plantRoseGarden } from './rose-garden.js';
import { buildSembStorehouse } from './storehouse.js';
import { buildSunkenCourt } from './sunken-court.js';

/**
 * Builds the landmark by Borrevannet.
 */
export function buildSemb() {
  buildManor();
  buildGreatBarn();
  buildSembStorehouse();
  raiseFarmPoles();
  const axis = alongParkAxis();
  buildParkStairs(axis);
  buildSunkenCourt(axis);
  axis.build.finish();
  plantRoseGarden();
  layBoxGarden();
  furnishPark();
  buildLakeLanding();
}

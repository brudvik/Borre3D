/**
 * @file The fort Norske Løve from the 1850s on the highest part of Vealøs. One can walk over the bridge, through the
 * gate and round the yard, into the canteen and a cabin, and up the winding stair to the top of the tower.
 */
import { createBuilder } from '../../core/builder.js';
import { buildFortBarracks } from './fort-barracks.js';
import { buildFortGate, buildMoatWorks } from './fort-gate.js';
import { FORT_AT } from './fort-plan.js';
import { buildFortRing } from './fort-ring.js';
import { furnishFortRooms } from './fort-rooms.js';

/** Builds the fort. */
export function buildNorskeLove() {
  const build = createBuilder(FORT_AT[0], FORT_AT[1], 0, 0);
  buildFortRing(build);
  buildFortGate(build);
  buildMoatWorks(build);
  buildFortBarracks(build);
  furnishFortRooms(build);
  build.finish();
}

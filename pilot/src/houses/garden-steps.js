/**
 * @file Flights of concrete steps in the gardens, which do not lead to a door: up to a terrace or a bank.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { sharedTile } from './house-types.js';

/** Steps cast in concrete. */
const GARDEN_CONCRETE = paint('#bdb8ac', { kind: STONE.concrete });

/** Height of a step in metres, about. The flight is divided evenly. */
const GARDEN_RISE = 0.17;

/** How far a step reaches under the ground, in metres. */
const UNDER_GROUND = 0.35;

/**
 * Builds one flight.
 *
 * @param {number[]} flight - metres east and north of the middle of the lowest step, the angle it rises along, the
 *   width, the depth of a step, and the height of the uppermost one above the sea
 */
export function buildGardenSteps([x, y, angle, width, tread, top]) {
  const foot = groundHeight(x, y);
  const build = createBuilder(x, y, foot, angle, sharedTile(x, y));
  const count = Math.max(1, Math.round((top - foot) / GARDEN_RISE));
  for (let i = 0; i < count; i++) {
    const high = ((i + 1) * (top - foot)) / count;
    build.box(tread + 0.02, high + UNDER_GROUND, width, GARDEN_CONCRETE, i * tread, -UNDER_GROUND, 0);
  }
}

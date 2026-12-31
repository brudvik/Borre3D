/**
 * @file The yard of T. Braathen's grocery (GRANLY-001): a fence of boards around empty crates west of the house, as
 * the light frame in the aerial photo of 1964 may be, and bicycles by the front. The gravel is in the photo.
 */
import { paint } from '../core/materials.js';
import { parkBicycles } from '../outdoors/bicycles.js';
import { CRATE_YARD } from './granly-shop-plan.js';

/** Light boards, and the wood of the crates. */
const [YARD_BOARDS, YARD_CRATES] = [paint('#cfc8b6', { kind: 1 }), paint('#a58457', { kind: 1 })];

/** Bottom of the fence, below the floor of the shop. */
const YARD_LOW = -0.5;

/**
 * Lays out the yard.
 *
 * @param {Object} house - from createOpenHouse
 */
export function layCrateYard(house) {
  const { outer } = house;
  const { x0, x1, z0, z1, high } = CRATE_YARD;
  const tall = high - YARD_LOW;
  const middle = [(x0 + x1) / 2, (z0 + z1) / 2];
  outer.box(x1 - x0, tall, 0.05, YARD_BOARDS, middle[0], YARD_LOW, z0);
  outer.box(0.05, tall, z1 - z0, YARD_BOARDS, x0, YARD_LOW, middle[1]);
  for (let X = x0; X <= x1 + 0.01; X += (x1 - x0) / 4)
    outer.box(0.1, tall + 0.05, 0.1, YARD_BOARDS, X, YARD_LOW, z0 + 0.06);
  for (let i = 0; i < 14; i++) {
    const [X, layer] = [x0 + 1 + (i % 7) * 0.6, Math.floor(i / 7)];
    if (i < 12) outer.box(0.5, 0.26, 0.36, YARD_CRATES, X, YARD_LOW + 0.1 + layer * 0.28, z0 + 0.45);
  }
  outer.obstruct(...middle, (x1 - x0) / 2 + 0.2, (z1 - z0) / 2 + 0.1);
  parkBicycles(house.toGround(4.6, 5.5), house.toGround(7.4, 5.5));
}

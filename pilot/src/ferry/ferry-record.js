/**
 * @file Keeps the place of Bastø I in the register of houses up to date, so that one can find her and click on her.
 */
import { HOUSES } from '../visitor/collision.js';
import { SEA_LEVEL } from './berths.js';

/** Bastø I in the register of houses. */
const ferryRecord = HOUSES.find((house) => house.name == 'ferga');

/** Called when Bastø I has moved. */
let tellFerryMoved = () => {};

/**
 * Sets who wants to know that Bastø I has moved.
 *
 * @param {function(Object): void} listener - gets the ferry from the register
 */
export function onFerryMoved(listener) {
  tellFerryMoved = listener;
}

/**
 * Writes down where Bastø I is now.
 *
 * @param {THREE.Group} group - the ship in the world
 */
export function recordFerry({ position, rotation }) {
  if (!ferryRecord) return;
  ferryRecord.boxes[0] = [position.x, -position.z, rotation.y, 64.2, 13.3, SEA_LEVEL, 11.4];
  tellFerryMoved(ferryRecord);
}

/**
 * @file Finds which deck of which ferry is below a place on the map.
 */
import { SEA_LEVEL } from './berths.js';
import { ferry } from './ferry.js';
import { HULL_HALF } from './ship-plan.js';
import { deckBelow } from './ship-walk.js';

/**
 * Where a point is on a ship.
 *
 * @param {Object} ship - from buildShip
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @returns {number[]} metres from her middle towards the bridge, and to the right
 */
export function placeOnShip({ group: { position, rotation } }, x, y) {
  const [dx, dy] = [x - position.x, y + position.z];
  const [cos, sin] = [Math.cos(rotation.y), Math.sin(rotation.y)];
  return [dx * cos + dy * sin, dx * sin - dy * cos];
}

/**
 * The deck of a ferry right below someone in the air.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} feet - height of the feet above the sea level of the map
 * @returns {?Object} the `number` of the ship, the place `along` and `across` her, and the `height` on the map
 */
export function deckUnder(x, y, feet) {
  for (const [number, ship] of ferry.ships.entries()) {
    const [length, beam] = [HULL_HALF.length * ship.scale[0], HULL_HALF.beam * ship.scale[1]];
    const point = placeOnShip(ship, x, y);
    if (Math.abs(point[0]) > length || Math.abs(point[1]) > beam + 0.4) continue;
    // above the rail is as good as above the deck inside it
    const [along, across] = [length - 1.7, beam - 0.7].map((most, i) =>
      Math.max(-most, Math.min(most, point[i])),
    );
    const deck = deckBelow(along / ship.scale[0], across / ship.scale[1], feet - SEA_LEVEL);
    if (deck !== null) return { number, along, across, deck, height: deck + SEA_LEVEL };
  }
  return null;
}

/**
 * @file Floors close to the ground in the open houses in Horten, where no grass must come up through the boards.
 */
import { TOWN } from '../houses/town-records.js';

/**
 * The floors: number of the house, the middle along and across it, and half the length and half the width, in metres.
 */
const LOW_FLOORS = [
  // the garage of the fire station, with the concrete in front of its gates
  ['HORTEN-066', 7.3, -0.8, 5.7, 5.7],
  // the concrete in front of the fish shop
  ['HORTEN-644', 0, -5.1, 2.6, 1.15],
  // the public toilets with the two yards in front
  ['HORTEN-056', 0, -1.1, 6.6, 3.6],
  // the shop of Alfred Berg
  ['HORTEN-033', -3.9, 0.3, 4.2, 4.4],
  // the pavement along the side of his house
  ['HORTEN-033', -9, -1.6, 0.9, 5.6],
];

/**
 * The floors on the map: metres east and north, angle, half the length and half the width.
 */
export function bareFloors() {
  return LOW_FLOORS.map(([id, X, Z, halfLength, halfWidth]) => {
    const [x, y, angle] = TOWN.find((house) => house.id == id).buildings[0].box;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return [x + cos * X + sin * Z, y + sin * X - cos * Z, angle, halfLength, halfWidth];
  });
}

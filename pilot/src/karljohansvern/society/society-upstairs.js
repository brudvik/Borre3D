/**
 * @file The first floor of Sjømilitære Samfund: the landing, the library towards the balcony, and the room of the
 * board, «Kong Sverre», which Borreminne tells was on the same floor. Where they were and what stood in them are
 * assumed.
 */
import { indoorPaint } from '../../core/indoor-light.js';
import { placeArmchair } from '../../hospital/ward-furniture.js';
import { hangPicture, layFloorAndCeiling, placeChair, placeTable } from '../../indoors/furniture.js';
import { placeOpalLamp, placeSofa } from '../../indoors/office-furniture.js';
import { placeBookcase } from '../../semb/manor-books.js';
import { hangCandleCrown } from '../../semb/manor-furniture.js';
import { layKnottedCarpet, manorFloor } from '../../semb/manor-pictures.js';
import { seaPicture, signPicture } from '../magazines/museum-pictures.js';
import { hangPortraits } from './society-pictures.js';
import { hangSocietyCurtains } from './society-rooms.js';
import { SOCIETY_STAIRS, SOCIETY_STOREYS } from './society-plan.js';
import { placeClothTable } from './society-things.js';

/** Directions that a thing can look. */
const [UP_EAST, UP_WEST, UP_NORTH, UP_SOUTH] = [0, Math.PI, Math.PI / 2, -Math.PI / 2];

/** The floors upstairs, around the hole for the stairs: X0, X1, Z0, Z1 and the kind of floor. */
export const SOCIETY_UPPER_FLOORS = [
  [-15.55, -5.85, -8.05, 2, 'boards'],
  [-5.85, 6.65, -9.35, -0.3, 'boards'],
  [-5.85, 6.65, -0.3, SOCIETY_STAIRS.foot, 'boards'],
  [SOCIETY_STAIRS.x1, 6.65, SOCIETY_STAIRS.foot, 9.35, 'boards'],
];

/** Dark wood of the furniture. */
const LIBRARY_OAK = '#4f3222';

/**
 * The library.
 *
 * @param {Object} house - the first floor
 */
function furnishSocietyLibrary(house) {
  placeBookcase(house, -3.5, -0.38, UP_WEST, [3.6, 2.5]);
  placeBookcase(house, 4.8, -0.38, UP_WEST, [2.6, 2.5]);
  placeBookcase(house, -5.77, -3.4, UP_NORTH, [3.4, 2.5]);
  placeBookcase(house, 6.57, -5, UP_SOUTH, [4.4, 2.5]);
  layKnottedCarpet(house, [0.4, -4.6], [4.4, 3.2], ['#33505a', '#6b2f2a', '#cdb37a']);
  placeTable(house, 0.4, -4.6, UP_EAST, [2.4, 1.1, 0.76], { colour: LIBRARY_OAK });
  for (const e of [-1, 1])
    for (const u of [-0.6, 0.6])
      placeChair(house, 0.4 + u, -4.6 + e * 0.85, e > 0 ? UP_WEST : UP_EAST, {
        ...{ colour: LIBRARY_OAK, seat: '#4f5f46', hasArms: true },
      });
  const floor = house.look.floor;
  // papers and journals on the table
  for (const [u, v, colour] of [
    [-0.8, 0.1, '#e6e0cf'],
    [-0.3, -0.25, '#c9b68a'],
    [0.35, 0.2, '#e6e0cf'],
    [0.85, -0.1, '#8f4a3c'],
  ])
    house.inner.box(0.24, 0.015, 0.32, indoorPaint(house.name, colour), 0.4 + u, floor + 0.765, -4.6 + v);
  for (const X of [-4.2, 4.9]) placeArmchair(house, X, -7.6, X < 0 ? UP_NORTH : UP_SOUTH, '#6b4a32');
  hangCandleCrown(house, 0.4, -4.6, 6);
}

/**
 * The room of the board, which has its name from the steam frigate «Kong Sverre».
 *
 * @param {Object} house - the first floor
 */
function furnishKongSverre(house) {
  placeClothTable(house, [-10.9, -3], [4.4, 1.3], '#2f5a44');
  const look = { colour: LIBRARY_OAK, seat: '#7a2f2c', hasArms: true };
  for (const e of [-1, 1])
    for (let i = 0; i < 5; i++)
      placeChair(house, -12.7 + i * 0.9, -3 + e * 0.98, e > 0 ? UP_WEST : UP_EAST, look);
  for (const e of [-1, 1]) placeChair(house, -10.9 + e * 2.6, -3, e > 0 ? UP_SOUTH : UP_NORTH, look);
  const size = { width: 1.6, height: 1.07, y: 1.2, frame: '#a58544' };
  hangPicture(house, -10.9, 1.91, UP_WEST, seaPicture(2), size);
  const plate = { width: 0.5, height: 0.1, y: 1.02, frame: '#a58544' };
  hangPicture(
    house,
    -10.9,
    1.91,
    UP_WEST,
    signPicture(['«KONG SVERRE»'], [320, 64], ['#b39a5c', '#2c2415']),
    plate,
  );
  hangPortraits(
    house,
    [-14.4, -13.1, -8.6, -7.4].map((X) => [X, 1.91]),
    UP_WEST,
    { first: 2 },
  );
  hangPortraits(
    house,
    [-7, -5.2, -3.4, -1.6].map((Z) => [-5.94, Z]),
    UP_SOUTH,
    { first: 6 },
  );
  for (const X of [-12.2, -9.6]) placeOpalLamp(house, X, -3);
}

/**
 * Floors, ceilings, curtains and furniture of the first floor.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object[]} walls - of this storey
 */
export function furnishSocietyUpstairs(house, walls) {
  const slab = indoorPaint(house.name, '#efece2');
  const thick = SOCIETY_STOREYS[1].floor - SOCIETY_STOREYS[0].room - 0.1;
  for (const [X0, X1, Z0, Z1, kind] of SOCIETY_UPPER_FLOORS) {
    layFloorAndCeiling(house, [X0, X1, Z0, Z1], { map: manorFloor(kind) });
    const [long, wide, X, Z] = [X1 - X0, Z1 - Z0, (X0 + X1) / 2, (Z0 + Z1) / 2];
    house.inner.box(long, thick, wide, slab, X, house.look.floor - 0.05 - thick, Z);
  }
  house.inner.box(22.2, 0.05, 18.7, slab, -4.45, house.look.height, 0);
  hangSocietyCurtains(house, walls, '#5f6f5a');
  furnishSocietyLibrary(house);
  furnishKongSverre(house);
  // the landing at the top of the stairs
  hangPortraits(
    house,
    [-4.6, -3.4, -2.2, -1, 4, 5.2].map((X) => [X, -0.21]),
    UP_EAST,
    { first: 1 },
  );
  hangPicture(house, 6.56, 3.8, UP_SOUTH, seaPicture(3), {
    ...{ width: 1.2, height: 0.8 },
    y: 1.3,
    frame: '#a58544',
  });
  layKnottedCarpet(house, [1, 2], [7, 1.5], ['#7a2f2c', '#3a2a24', '#b99a5c']);
  placeSofa(house, 3.4, 8.95, UP_WEST, 1.9, '#7a2f2c');
  placeTable(house, 5.6, 8.4, UP_WEST, [0.7, 0.7, 0.6], { colour: LIBRARY_OAK });
  placeOpalLamp(house, 1.9, 2);
  placeOpalLamp(house, 2.7, 7);
}

/**
 * @file The rooms on the ground floor of Sjømilitære Samfund. The sources name the ballroom, the room with a
 * fireplace (Peisstuen), the billiards and the portraits. Where each of them was, and the furniture and the
 * colours, are assumed.
 */
import { indoorPaint } from '../../core/indoor-light.js';
import { placeArmchair } from '../../hospital/ward-furniture.js';
import {
  hangClock,
  hangLamp,
  hangPicture,
  layFloorAndCeiling,
  placeChair,
  placeTable,
} from '../../indoors/furniture.js';
import { hangCurtains, placeSofa } from '../../indoors/office-furniture.js';
import { buildFireplace, hangCandleCrown, placeGrandPiano } from '../../semb/manor-furniture.js';
import { layKnottedCarpet, manorFloor } from '../../semb/manor-pictures.js';
import { seaPicture, signPicture } from '../magazines/museum-pictures.js';
import { SOCIETY_STAIRS } from './society-plan.js';
import { hangPortraits } from './society-pictures.js';
import { hangCues, placeBilliardTable } from './society-things.js';

/** Directions that a thing can look. */
const [FACES_EAST, FACES_WEST, FACES_NORTH, FACES_SOUTH] = [0, Math.PI, Math.PI / 2, -Math.PI / 2];

/** The rooms that are built: X0, X1, Z0, Z1 and the kind of floor. */
const SOCIETY_ROOMS = [
  [-15.55, -5.85, -8.05, 8.75, 'parquet'],
  [-5.85, 6.65, -9.35, -0.3, 'parquet'],
  [-5.85, 6.65, -0.3, 9.35, 'boards'],
  [6.65, 16.25, -8.05, 0.4, 'boards'],
];

/** Dark furniture of the time when the house was built. */
const DARK_OAK = '#4f3222';

/**
 * Curtains for the windows of the rooms that are built.
 *
 * @param {Object} house - the storey
 * @param {Object[]} walls - from the plan
 * @param {string} colour - of the cloth
 */
export function hangSocietyCurtains(house, walls, colour) {
  for (const wall of walls)
    if (wall.out)
      for (const opening of wall.openings)
        if (opening.kind == 'window' && !opening.isClosed) hangCurtains(house, wall, opening, colour);
}

/**
 * A rose of plaster in the ceiling, and a cornice around a room.
 *
 * @param {Object} house - the storey
 * @param {number[]} area - X0, X1, Z0 and Z1
 * @param {number[][]} roses - X, Z and radius of each rose
 */
function layStucco(house, [X0, X1, Z0, Z1], roses) {
  const white = indoorPaint(house.name, '#f1eee4');
  const tint = indoorPaint(house.name, '#cfc4a2');
  const top = house.look.height;
  for (const s of [0, 1]) {
    house.inner.box(X1 - X0, 0.14, 0.16, white, (X0 + X1) / 2, top - 0.14, s ? Z1 - 0.2 : Z0 + 0.2);
    house.inner.box(0.16, 0.14, Z1 - Z0, white, s ? X1 - 0.2 : X0 + 0.2, top - 0.14, (Z0 + Z1) / 2);
    house.inner.box(X1 - X0 - 1.6, 0.03, 0.08, tint, (X0 + X1) / 2, top - 0.03, s ? Z1 - 0.9 : Z0 + 0.9);
    house.inner.box(0.08, 0.03, Z1 - Z0 - 1.6, tint, s ? X1 - 0.9 : X0 + 0.9, top - 0.03, (Z0 + Z1) / 2);
  }
  for (const [X, Z, radius] of roses) {
    house.inner.add(new THREE.CylinderGeometry(radius, radius * 1.08, 0.03, 32), white, X, top - 0.015, Z);
    house.inner.add(
      new THREE.CylinderGeometry(radius * 0.4, radius * 0.5, 0.07, 24),
      white,
      X,
      top - 0.035,
      Z,
    );
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6;
      const leaf = new THREE.SphereGeometry(radius * 0.17, 10, 8);
      leaf.scale(1, 0.25, 1);
      house.inner.add(
        leaf,
        tint,
        X + Math.cos(angle) * radius * 0.74,
        top - 0.035,
        Z + Math.sin(angle) * radius * 0.74,
      );
    }
  }
}

/**
 * The ballroom, with the four kings on the wall towards the sitting room.
 *
 * @param {Object} house - the ground floor
 */
function furnishBallroom(house) {
  layStucco(house, SOCIETY_ROOMS[0], [
    [-10.7, -3.7, 0.9],
    [-10.7, 4.4, 0.9],
  ]);
  for (const Z of [-3.7, 4.4]) hangCandleCrown(house, -10.7, Z, 12);
  placeGrandPiano(house, -13.3, -5.9, FACES_NORTH);
  hangPortraits(
    house,
    [-7.3, -2.2, -0.6, 3.5].map((Z) => [-5.94, Z]),
    FACES_SOUTH,
    { isKing: true, width: 0.86, y: 1.3 },
  );
  hangPortraits(
    house,
    [-14.7, -8.9, -7.4].map((X) => [X, -7.88]),
    FACES_EAST,
    { first: 3 },
  );
  hangPortraits(
    house,
    [-12.2, -11, -9.8, -8.6, -7.4].map((X) => [X, 8.58]),
    FACES_WEST,
    { first: 1 },
  );
  hangPortraits(
    house,
    [-3.6, 0, 3.7].map((Z) => [-15.38, Z]),
    FACES_NORTH,
    { first: 6 },
  );
  // chairs along the walls, as before a ball
  const look = { colour: '#6b4630', seat: '#8f3a36' };
  for (let i = 0; i < 7; i++) placeChair(house, -12.6 + i * 0.95, 8.2, FACES_WEST, look);
  for (const Z of [-3.9, -3.2, -0.4, 0.4, 3.3, 4.1, 7.2]) placeChair(house, -15, Z, FACES_NORTH, look);
  for (const Z of [4.6, 5.5, 6.4, 7.3]) placeChair(house, -6.45, Z, FACES_SOUTH, look);
}

/**
 * The sitting room towards the veranda, with a fireplace.
 *
 * @param {Object} house - the ground floor
 */
function furnishFireplaceRoom(house) {
  layStucco(house, SOCIETY_ROOMS[1], [[0.4, -4.8, 0.7]]);
  hangCandleCrown(house, 0.4, -4.8, 8);
  buildFireplace(house, 6.57, -5, FACES_SOUTH);
  layKnottedCarpet(house, [3.7, -5], [3.4, 3], ['#6f2f2b', '#2f3b4c', '#c2a466']);
  for (const Z of [-6.3, -3.7]) placeArmchair(house, 4.4, Z, Z < -5 ? FACES_EAST : FACES_WEST, '#6b4a32');
  placeTable(house, 3.6, -5, FACES_EAST, [0.8, 1.1, 0.52], { colour: DARK_OAK });
  placeSofa(house, 2.1, -5, FACES_NORTH, 2.1, '#5b6a52');
  layKnottedCarpet(house, [-3.5, -4.9], [3, 3], ['#33505a', '#6b2f2a', '#cdb37a']);
  placeTable(house, -3.5, -6.6, FACES_EAST, [1, 1, 0.75], { colour: DARK_OAK });
  for (const [X, Z, turn] of [
    [-3.5, -7.5, FACES_EAST],
    [-3.5, -5.7, FACES_WEST],
    [-4.4, -6.6, FACES_NORTH],
    [-2.6, -6.6, FACES_SOUTH],
  ])
    placeChair(house, X, Z, turn, { colour: DARK_OAK, seat: '#7a5a36', hasArms: true });
  hangPicture(house, 6.57, -5, FACES_SOUTH, seaPicture(4), {
    width: 1.35,
    height: 0.9,
    y: 1.75,
    frame: '#a58544',
  });
  hangPortraits(
    house,
    [-7.9, -7.1, -3.1].map((Z) => [6.56, Z]),
    FACES_SOUTH,
    { first: 2 },
  );
  hangPortraits(
    house,
    [-7.6, -6.6, -2.6, -1.6].map((Z) => [-5.76, Z]),
    FACES_NORTH,
    { first: 4 },
  );
  hangPortraits(
    house,
    [-4.8, -3.8, -2.8, -1.8, -0.8, 4.2, 5.2].map((X) => [X, -0.39]),
    FACES_WEST,
  );
}

/**
 * The hall inside the door.
 *
 * @param {Object} house - the ground floor
 */
function furnishSocietyHall(house) {
  layStucco(house, [-5.85, 6.65, -0.3, 3.9], [[1.9, 1.8, 0.5]]);
  hangCandleCrown(house, 1.9, 1.8, 6);
  const runner = ['#7a2f2c', '#3a2a24', '#b99a5c'];
  layKnottedCarpet(house, [1.9, 6], [1.6, 5.2], runner);
  hangClock(house, 4.6, -0.21, FACES_EAST, 2.5);
  hangPortraits(
    house,
    [-4.6, -3.4, -2.2, -1].map((X) => [X, -0.21]),
    FACES_EAST,
    { first: 5 },
  );
  hangPortraits(
    house,
    [0.6, 1.9, 3.2].map((Z) => [6.56, Z]),
    FACES_SOUTH,
    { first: 7 },
  );
  const sign = signPicture(
    ['SJØMILITÆRE SAMFUND', 'stiftet 4. desember 1835', 'Huset innviet 15. november 1883'],
    [384, 192],
    ['#2f3a48', '#d9c48a'],
  );
  hangPicture(house, 5.5, -0.21, FACES_EAST, sign, { width: 0.9, height: 0.45, y: 1.6, frame: '#a58544' });
  // pegs for coats and caps, and a table for the guest book
  const wood = indoorPaint(house.name, DARK_OAK, { roughness: 0.5 });
  const brass = indoorPaint(house.name, '#b3954f', { metalness: 0.5, roughness: 0.35 });
  house.inner.box(0.05, 0.16, 2.1, wood, 6.54, 1.72, 7.6);
  for (let i = 0; i < 9; i++) house.inner.box(0.14, 0.03, 0.03, brass, 6.46, 1.77, 6.7 + i * 0.225);
  placeTable(house, 5.95, 2, FACES_SOUTH, [1.2, 0.5, 0.78], { colour: DARK_OAK });
  house.inner.box(0.3, 0.05, 0.44, indoorPaint(house.name, '#5c2a26'), 5.95, 0.79, 2);
  for (const Z of [0.9, 3.1])
    placeChair(house, 6.15, Z, FACES_SOUTH, { colour: DARK_OAK, seat: '#7a5a36', hasArms: true });
}

/**
 * The room for billiards.
 *
 * @param {Object} house - the ground floor
 */
function furnishBilliards(house) {
  placeBilliardTable(house, 11.4, -4, FACES_EAST);
  hangCues(house, 8.6, 0.3, FACES_WEST);
  hangPortraits(
    house,
    [9.6, 10.6, 11.6, 14, 15].map((X) => [X, 0.31]),
    FACES_WEST,
    { first: 8 },
  );
  hangPicture(house, 6.75, -5, FACES_NORTH, seaPicture(1), {
    width: 1.2,
    height: 0.8,
    y: 1.5,
    frame: '#a58544',
  });
  for (const Z of [-6.6, -3.4]) placeArmchair(house, 7.3, Z, FACES_NORTH, '#5b3a2a');
  placeTable(house, 15.4, -3.9, FACES_SOUTH, [0.7, 0.7, 0.72], { colour: DARK_OAK });
  for (const e of [-1, 1])
    placeChair(house, 15.4, -3.9 + e * 0.75, e > 0 ? FACES_WEST : FACES_EAST, {
      colour: DARK_OAK,
      seat: '#3f5a46',
    });
  hangLamp(house, 15, -3.9, { drop: 0.8 });
}

/**
 * Floors, ceilings, curtains and furniture of the ground floor.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object[]} walls - of this storey
 */
export function furnishSocietyGround(house, walls) {
  const ceiling = indoorPaint(house.name, '#efece2');
  SOCIETY_ROOMS.forEach(([X0, X1, Z0, Z1, kind], i) => {
    layFloorAndCeiling(house, [X0, X1, Z0, Z1], { map: manorFloor(kind) });
    // the ceiling of the hall ends where the stairs begin
    const pieces =
      i == 2
        ? [
            [X0, X1, Z0, SOCIETY_STAIRS.foot],
            [SOCIETY_STAIRS.x1 + 0.02, X1, SOCIETY_STAIRS.foot, Z1],
          ]
        : [[X0, X1, Z0, Z1]];
    for (const [a, b, c, d] of pieces)
      house.inner.box(b - a, 0.05, d - c, ceiling, (a + b) / 2, house.look.height, (c + d) / 2);
  });
  hangSocietyCurtains(house, walls, '#8f4a3c');
  furnishBallroom(house);
  furnishFireplaceRoom(house);
  furnishSocietyHall(house);
  furnishBilliards(house);
}

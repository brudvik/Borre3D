/**
 * @file The wards on the second and the third floor: rooms with five, three, two and one bed, the maternity
 * rooms, the day rooms and the terraces.
 *
 * In Widerøe's photos of 1960 and 1962 a pillow is seen in each window of the large rooms, always on the east
 * side: the beds stood along the windows. The rest of the furniture is placed by assumption.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { hangBasin, placeChair, placeTable } from '../indoors/furniture.js';
import { placeSofa } from '../indoors/office-furniture.js';
import { HOSPITAL_FLOORS, SICK_TERRACE, WEST_WING } from './hospital-plan.js';
import { hangLithograph } from './hospital-pictures.js';
import {
  hangBedLamp,
  placeArmchair,
  placeBed,
  placeCot,
  placeNightTable,
  placeScreen,
  wardPaint,
} from './ward-furniture.js';

/** Turn of a bed with its head towards the east. */
const HEAD_EAST = -Math.PI / 2;

/** Colours of the blankets, by turns. */
const BLANKETS = ['#a9bccb', '#d8d3c3', '#b9c6b0'];

/**
 * Beds along the windows, each with a night table and a lamp.
 *
 * @param {Object} room - from hospital-rooms.js
 */
function bedsByWindows({ house, windows, wallZ, inward, inTurn }) {
  windows.forEach((X, i) => {
    placeBed(house, X, wallZ + inward * 0.72, HEAD_EAST, {
      blanket: BLANKETS[i % 3],
      isRaised: i % 2 == 0,
    });
    placeNightTable(house, X + 1.32, wallZ + inward * 0.55, inTurn, i + Math.round(Math.abs(X)));
    hangBedLamp(house, X + 0.86, wallZ, inTurn);
  });
}

/**
 * A room with five beds: three by the windows, and two along the wall to the corridor.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishFiveBeds(room) {
  const { house, x0, x1, nearZ, inward, outTurn } = room;
  bedsByWindows(room);
  [x0 + 1.5, x0 + 4.6].forEach((X, i) => {
    placeBed(house, X, nearZ - inward * 0.72, HEAD_EAST, { blanket: BLANKETS[(i + 1) % 3] });
    placeNightTable(house, X + 1.3, nearZ - inward * 0.4, outTurn, i + 4);
    hangBedLamp(house, X + 0.86, nearZ, outTurn);
  });
  const middle = (room.wallZ + nearZ) / 2;
  placeTable(house, x0 + 1, middle, 0, [0.8, 0.8, 0.72], { colour: '#c9a577' });
  placeChair(house, x0 + 1.75, middle, -Math.PI / 2, { colour: '#c9a577', seat: '#6f8b8f' });
  hangBasin(house, x1 - 0.08, nearZ - inward * 2.6, -Math.PI / 2);
  hangLithograph(house, x0 + 0.09, middle, Math.PI / 2, 0);
}

/**
 * A room with one, two or three beds.
 *
 * @param {Object} room - from hospital-rooms.js
 * @param {number} count - number of beds
 */
export function furnishSmallWard(room, count) {
  const { house, x0, x1, wallZ, nearZ, inward, inTurn, door } = room;
  const isDoorEast = door > (x0 + x1) / 2;
  if (count == 1) {
    const X = (x0 + x1) / 2 - 0.2;
    placeBed(house, X, wallZ + inward * 0.72, HEAD_EAST, { isRaised: true });
    placeNightTable(house, x1 - 0.32, wallZ + inward * 1.6, HEAD_EAST, 3);
    hangBedLamp(house, X + 0.86, wallZ, inTurn);
    placeArmchair(house, x0 + 0.6, wallZ + inward * 2.4, Math.PI / 2, '#b5854f');
  } else {
    // the beds stand with their heads to the side wall away from the door
    const [wall, turn] = isDoorEast ? [x0, Math.PI / 2] : [x1, HEAD_EAST];
    for (let i = 0; i < count; i++) {
      const Z = wallZ + inward * (0.7 + i * (count == 3 ? 1.75 : 2.1));
      const side = isDoorEast ? 1 : -1;
      placeBed(house, wall + side * 1.15, Z, turn, { blanket: BLANKETS[i], isRaised: i == 1 });
      hangBedLamp(house, wall + side * 0.08, Z + 0.3, side * (Math.PI / 2), 0.42);
      if (i < count - 1)
        placeNightTable(house, wall + side * 0.35, Z + inward * 0.85, side * (Math.PI / 2), i);
    }
  }
  const side = isDoorEast ? x1 - 0.08 : x0 + 0.08;
  hangBasin(house, side, nearZ - inward * (count == 1 ? 1.5 : 2), isDoorEast ? -Math.PI / 2 : Math.PI / 2);
}

/**
 * The day room by the terrace, with chairs around a low table.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishDayRoom({ house }) {
  const { x0 } = WEST_WING;
  const x1 = SICK_TERRACE.x1;
  const Z = -10.9;
  const rug = indoorPaint(house.name, '#8c5a48', { roughness: 0.95 });
  house.inner.box(2.6, 0.015, 2, rug, (x0 + x1) / 2, house.look.floor + 0.005, Z);
  placeTable(house, (x0 + x1) / 2, Z, 0, [1.1, 0.55, 0.52], { colour: '#8b5e3a' });
  placeSofa(house, (x0 + x1) / 2, -12.95, 0, 1.9, '#6d8088');
  placeArmchair(house, x0 + 1.2, Z + 0.2, Math.PI / 2, '#b5854f');
  placeArmchair(house, x1 - 0.9, Z + 0.2, -Math.PI / 2, '#8a9a6a');
  placeTable(house, x1 - 0.7, -9.7, 0, [1.1, 0.6, 0.74], { colour: '#8b5e3a', hasDrawers: false });
  placeChair(house, x1 - 0.7, -9.05, Math.PI, { colour: '#8b5e3a', seat: '#a5543f' });
  hangLithograph(house, x1 - 0.09, -11.4, -Math.PI / 2, 2);
}

/**
 * What stood on the open terraces: white beds on the lower one, as in the photo of July 1960, and wicker chairs.
 *
 * @param {Object} house - the storey
 * @param {number} number - the floor
 */
export function furnishSickTerrace(house, number) {
  const x0 = WEST_WING.x0;
  const floor = HOSPITAL_FLOORS[number];
  const wicker = indoorPaint(house.name, '#c19a62', { roughness: 0.9 });
  const cushion = indoorPaint(house.name, '#8fa5a0', { roughness: 0.95 });
  const chairs = number == 2 ? [[x0 + 1, -4.9]] : [-1.2, -2.9, -4.6].map((Z) => [x0 + 1.1, Z]);
  for (const [X, Z] of chairs) {
    house.inner.box(0.6, 0.06, 0.62, wicker, X, floor + 0.36, Z);
    house.inner.box(0.52, 0.07, 0.54, cushion, X, floor + 0.41, Z);
    house.inner.box(0.06, 0.62, 0.62, wicker, X + 0.31, floor + 0.36, Z, 0, 0, -0.22);
    for (const e of [-0.3, 0.3]) {
      house.inner.box(0.62, 0.05, 0.05, wicker, X, floor + 0.6, Z + e);
      for (const u of [-0.27, 0.27]) house.inner.box(0.04, 0.6, 0.04, wicker, X + u, floor, Z + e);
    }
    house.block(X, Z, 0.45, 0.45, floor);
  }
  if (number != 2) return;
  // the white beds could be rolled out through the wide door
  placeBed(house, x0 + 2.2, -0.95, HEAD_EAST, { isRaised: true, blanket: '#e9e6db' });
  placeBed(house, x0 + 2.2, -2.5, HEAD_EAST, { isRaised: true, blanket: '#e9e6db' });
}

/**
 * The room where children were born.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishDelivery({ house, x0, x1, z0, z1 }) {
  const { steel, enamel } = wardPaint(house);
  const Z = (z0 + z1) / 2;
  placeBed(house, x0 + 3.6, Z, Math.PI / 2, { blanket: '#e9e6db' });
  placeCot(house, x0 + 0.9, z1 - 0.8, Math.PI / 2, '#d9aaa6');
  placeScreen(house, x1 - 1.2, z0 + 0.5, 0.2);
  hangBasin(house, x0 + 1.9, z1 - 0.09, Math.PI);
  // scales for the child, on a table by the window
  const floor = house.look.floor;
  placeTable(house, x0 + 0.9, z0 + 0.7, 0, [1.2, 0.55, 0.82], { colour: '#e8e5da' });
  house.inner.box(0.34, 0.12, 0.26, enamel, x0 + 0.9, floor + 0.82, z0 + 0.7);
  house.inner.box(0.6, 0.05, 0.3, steel, x0 + 0.9, floor + 0.96, z0 + 0.7);
}

/**
 * A room for mothers, with an armchair and the cots.
 *
 * @param {Object} room - from hospital-rooms.js
 * @param {number} count - number of beds
 */
export function furnishMothers({ house, x0, x1, z0, z1 }, count) {
  for (let i = 0; i < count; i++) {
    const X = x0 + 0.85 + i * 1.75;
    placeBed(house, X, z0 + 1.2, 0, { blanket: BLANKETS[i % 3], isRaised: i == 0 });
    placeNightTable(house, X + 0.78, z0 + 0.4, 0, i * 3);
    hangBedLamp(house, X + 0.35, z0 + 0.09, 0, 0.35);
    // the Red Cross ladies made blankets in pale blue and pale red
    if (i % 2 == 0) placeCot(house, X + 0.1, z0 + 2.75, Math.PI / 2, i % 4 ? '#d9aaa6' : '#a9c1d6');
  }
  placeArmchair(house, x1 - 0.7, z0 + 0.7, -0.5, '#b5854f');
  hangBasin(house, x1 - 0.09, z1 - 1.9, -Math.PI / 2);
}

/**
 * The room with sofas for patients who were up, and the library that the Sanitetsforening paid for.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishParlour({ house, x0, x1, z0, z1 }) {
  const [X, Z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const { floor } = house.look;
  house.inner.box(
    3.6,
    0.015,
    2.6,
    indoorPaint(house.name, '#7f8a68', { roughness: 0.95 }),
    X,
    floor + 0.005,
    Z,
  );
  placeSofa(house, X, z0 + 0.4, 0, 2.2, '#a5543f');
  placeTable(house, X, Z, 0, [1.3, 0.6, 0.52], { colour: '#8b5e3a' });
  placeArmchair(house, X - 1.7, Z + 0.1, Math.PI / 2, '#8a9a6a');
  placeArmchair(house, X + 1.7, Z + 0.1, -Math.PI / 2, '#8a9a6a');
  placeTable(house, x0 + 0.9, z1 - 0.5, Math.PI, [1.2, 0.6, 0.74], { colour: '#8b5e3a', hasDrawers: true });
  placeChair(house, x0 + 0.9, z1 - 1.15, 0, { colour: '#8b5e3a', seat: '#6f8b8f' });
  hangLithograph(house, X, z0 + 0.09, 0, 1);
  hangLithograph(house, X + 0.6, z1 - 0.09, Math.PI, 3);
}

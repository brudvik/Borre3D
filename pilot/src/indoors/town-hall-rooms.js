/**
 * @file The three storeys of the town hall that are in use: walls, floors, stairs and lamps.
 *
 * The rooms are measured in the working drawings of 31 March 1958. The furniture is assumed.
 */
import { state } from '../core/state.js';
import { indoorPaint } from '../core/indoor-light.js';
import { darkGlass } from '../core/window-glass.js';
import { layFloorAndCeiling } from './furniture.js';
import { createOpenHouse } from './open-house.js';
import { furnishTownHall } from './town-hall-furniture.js';

/** Colours inside: pale plaster, brown skirting and doors of teak. */
const TOWN_HALL_LOOK = {
  panel: '#dcd8ca',
  paint: '#dcd8ca',
  trim: '#6a4a31',
  door: '#7f5c40',
  dado: 0,
  hasOwnFront: true,
};

/** Inner faces of the outer walls. */
const [END, SIDE] = [16.6, 7.1];

/** Height of the porch and of the lower part of the hall. */
const PORCH = 33.99;

/** Metres above and below a floor where the visitor sees that storey: elsewhere, and near the stairs. */
const SEES_STOREY = { rooms: 1.75, stairs: 3.45 };

/** The slabs of each storey: from and to along the house, and across it. The stairs and the porch are left out. */
const SLABS = [
  [[-END, END, -SIDE, SIDE]],
  [
    [-END, 2.65, -SIDE, SIDE],
    [5.85, END, -SIDE, SIDE],
    [2.65, 5.85, -2.45, 2.9],
    [2.65, 4.25, 2.9, 3.3],
  ],
  [
    [-END, 2.65, -SIDE, SIDE],
    [5.85, END, -SIDE, SIDE],
    [2.65, 5.85, -SIDE, 2.9],
  ],
];

/** Flights of stairs: storey, sides, start and end across the house, heights and number of steps. */
const FLIGHTS = [
  [0, 4.4, 5.8, 3.3, 5.3, 31.6, 33.05, 8],
  [0, 4.1, 2.7, 5.3, 3.3, 33.05, 34.5, 8],
  [1, 4.4, 5.8, 2.9, 5.22, 34.5, 36.075, 9],
  [1, 4.1, 2.7, 5.22, 2.9, 36.075, 37.65, 9],
];

/** Landings: storey, start across the house, and height. */
const LANDINGS = [
  [0, 5.3, 33.05],
  [1, 5.22, 36.075],
];

/** Colour of the floor in each room, by storey. The others have linoleum. */
const FLOORS = [
  { stone: ['1', '14', '15', '22', '23', '23B', '24', '9', '9B', '4', '13'], colour: '#8b6f52' },
  { stone: ['101', '102', '107', '116', '125', '126'], colour: '#7c7a66' },
  { stone: ['202', '207', '217', '218'], colour: '#7c7a66' },
];

/**
 * One flight of stairs with its railing on the side of the well.
 *
 * @param {Object[]} storeys - the open houses
 * @param {number[]} flight - from FLIGHTS
 */
function buildFlight(storeys, [storey, well, wall, from, to, low, high, steps]) {
  const house = storeys[storey];
  const stone = indoorPaint(house.name, '#a29d92', { roughness: 0.6 });
  const steel = indoorPaint(house.name, '#33363a', { metalness: 0.4 });
  const [middle, width] = [(well + wall) / 2, Math.abs(wall - well)];
  const [run, rise] = [(to - from) / steps, (high - low) / steps];
  for (let i = 0; i < steps; i++) {
    const Z = from + (i + 0.5) * run;
    house.inner.box(width, 0.3, Math.abs(run) + 0.02, stone, middle, low + (i + 1) * rise - 0.3, Z);
    for (const q of [0.25, 0.75])
      house.inner.box(0.02, 0.86, 0.02, steel, well, low + (i + 1) * rise, from + (i + q) * run);
  }
  const length = Math.hypot(to - from, high - low);
  const slope = -Math.atan2(high - low, to - from);
  const rail = indoorPaint(house.name, TOWN_HALL_LOOK.trim);
  const tilt = to > from ? slope : slope + Math.PI;
  house.inner.box(0.05, 0.05, length + 0.1, rail, well, (low + high) / 2 + 0.95, (from + to) / 2, tilt);
  const ends = from < to ? [from, to, low, high] : [to, from, high, low];
  house.floor(Math.min(well, wall) - 0.15, Math.max(well, wall) + 0.05, ...ends, 'z');
}

/**
 * The stairs, the landings, and the railing around the opening on the upper floor.
 *
 * @param {Object[]} storeys - the open houses
 */
function buildStairs(storeys) {
  FLIGHTS.forEach((flight) => buildFlight(storeys, flight));
  for (const [storey, from, height] of LANDINGS) {
    const house = storeys[storey];
    const stone = indoorPaint(house.name, '#a29d92', { roughness: 0.6 });
    house.inner.box(3.2, 0.2, 6.95 - from, stone, 4.25, height - 0.2, (from + 6.95) / 2);
    house.floor(2.65, 5.85, from - 0.02, 6.95, height);
    // nobody steps from one flight to the other
    for (const floor of [height - 1.45, height + 0.7]) house.block(4.25, 4.1, 0.1, 1.05, floor);
  }
  const upper = storeys[2];
  const steel = indoorPaint(upper.name, '#33363a', { metalness: 0.4 });
  for (let X = 4.2; X < 5.85; X += 0.14) upper.inner.box(0.02, 0.9, 0.02, steel, X, upper.look.floor, 2.86);
  upper.inner.box(
    1.7,
    0.05,
    0.05,
    indoorPaint(upper.name, TOWN_HALL_LOOK.trim),
    5,
    upper.look.floor + 0.9,
    2.86,
  );
  upper.block(5.05, 2.95, 0.85, 0.2);
}

/**
 * The porch, which is lower than the hall, with three steps between them, and the steps outside.
 *
 * @param {Object} house - the first storey
 */
function buildPorch(house) {
  const stone = indoorPaint(house.name, '#a29d92', { roughness: 0.6 });
  const plaster = indoorPaint(house.name, TOWN_HALL_LOOK.paint);
  const { floor } = house.look;
  house.inner.box(3.2, 0.2, 4.2, stone, 4.25, PORCH - 0.2, -5.1);
  house.inner.box(2.4, 0.02, 0.9, indoorPaint(house.name, '#3b3a37'), 4.25, PORCH, -5.7);
  for (const X of [2.68, 5.82])
    house.inner.box(0.12, floor - PORCH + 0.2, 4.6, plaster, X, PORCH - 0.1, -4.75);
  for (let i = 0; i < 3; i++)
    house.inner.box(3.2, 0.17, 0.6 - i * 0.2, stone, 4.25, PORCH + i * 0.17, -2.75 + i * 0.1);
  house.floor(2.65, 5.85, -SIDE, -3.05, PORCH);
  house.floor(2.65, 5.85, -3.05, -2.45, PORCH, floor, 'z');
  house.floor(2.65, 5.85, -8.4, -SIDE, 33.94);
  house.floor(2.5, 6, -9.9, -8.4, 32.85, 33.94, 'z');
}

/**
 * Does the visitor see this storey? From outside only through an open door.
 *
 * @param {Object} house - the storey
 */
function isStoreyShown({ look, toGround, inside, angle }) {
  const feet = state.eyeHeight - 1.7;
  const [dx, dy] = [state.x - inside.position.x, state.y + inside.position.z];
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [X, Z] = [dx * cos + dy * sin, dx * sin - dy * cos];
  if (Math.abs(X) > END || Math.abs(Z) > SIDE) {
    const door = look.number == 0 ? toGround(16.6, -5.45) : toGround(4.25, -SIDE);
    return look.number < 2 && Math.hypot(state.x - door[0], state.y - door[1]) < 9;
  }
  const isByStairs = Math.abs(X - 4.25) < 3.5 && Z > -4;
  return Math.abs(feet - look.floor) < (isByStairs ? SEES_STOREY.stairs : SEES_STOREY.rooms);
}

/**
 * Builds the rooms of the town hall. The visitor can always come in, but the lamps are never lit.
 *
 * @param {number[]} place - of the house, for createOpenHouse
 * @param {{wall: THREE.Material, frame: THREE.Material}} materials - of the outside
 */
export function openTownHall(place, materials) {
  const plan = DATA['town-hall'].storeys;
  const storeys = plan.map(({ floor, ceiling, walls }, number) => {
    const look = { ...TOWN_HALL_LOOK, ...materials, floor, height: ceiling, number, glass: darkGlass() };
    const house = createOpenHouse('town-hall', place, look, () => true);
    house.isShown = () => isStoreyShown(house);
    house.lampsAreLit = () => false;
    house.walls(walls);
    return house;
  });
  storeys.forEach((house, number) => {
    const { floor, height, paint: plaster } = house.look;
    const concrete = indoorPaint(house.name, '#9b978c');
    for (const [X0, X1, Z0, Z1] of SLABS[number]) {
      house.inner.box(X1 - X0, 0.2, Z1 - Z0, concrete, (X0 + X1) / 2, floor - 0.2, (Z0 + Z1) / 2);
      house.floor(X0, X1, Z0, Z1, floor);
    }
    for (const [X0, X1, Z0, Z1] of SLABS[number + 1] ?? SLABS[0])
      house.inner.box(
        X1 - X0,
        0.04,
        Z1 - Z0,
        indoorPaint(house.name, plaster),
        (X0 + X1) / 2,
        height,
        (Z0 + Z1) / 2,
      );
    for (const [X, Z] of plan[number].columns)
      house.inner.box(0.32, height - floor, 0.32, indoorPaint(house.name, plaster), X, floor, Z);
    const { stone, colour } = FLOORS[number];
    for (const { no, area } of plan[number].rooms)
      if (no != '201' && no != '101')
        layFloorAndCeiling(house, area, { colour: stone.includes(no) ? '#a8a497' : colour });
  });
  buildStairs(storeys);
  buildPorch(storeys[1]);
  furnishTownHall(storeys, plan);
  for (const house of storeys) house.finish();
}

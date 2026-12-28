/**
 * @file The rooms in the main part of Skoppum station: 2nd class, 3rd class, and the office with a passage on
 * each side.
 *
 * NSB's register of station buildings (1990, pp. 134-137) has the plan. The rooms are moved to fit the doors and
 * windows in the photos. The low wing had the buffet, the ladies' room and the lamp room, and is closed.
 */
import {
  hangBasin,
  hangLamp,
  layFloorAndCeiling,
  placeBench,
  placeChair,
  placeShelves,
  placeStove,
  placeTable,
} from './furniture.js';
import { createOpenHouse } from './open-house.js';
import {
  fitTicketWindow,
  furnishOffice,
  hangClock,
  hangNotices,
  hangPoster,
  hangRoomSign,
  hangTicketRack,
  openingHours,
  STATION_LOOK,
  tiledFloor,
} from './station-things.js';

/** Height of the ground floor in metres. */
export const SKOPPUM_STOREY = 3.15;

/** Outer walls of the main part: south and north, west and east, and how far out the bays reach. */
const HOUSE = { x0: 13.7, x1: 28.2, z0: -4, z1: 5.4, bay: 1.4, bayFrom: 23.6 };

/** Inner walls: between 2nd class and the passages, between these and 3rd class, and both sides of the office. */
const ROOMS = { second: 17.15, third: 23.55, west: -1.5, east: 2.9 };

/** Half the thickness of an outer wall. */
const HALF_WALL = 0.11;

/** A window of the ground floor. */
const skoppumWindow = (at) => ({ at, width: 1, y0: 1, y1: 2.7, kind: 'window' });

/**
 * The walls towards one track.
 *
 * @param {number} side - 1 for the east and -1 for the west
 */
function trackWalls(side) {
  const { x0, x1, z0, z1, bay, bayFrom } = HOUSE;
  const at = (side > 0 ? z1 : z0) - side * HALF_WALL;
  const [front, middle] = [at + side * bay, (bayFrom + x1) / 2];
  const door = { at: 18, width: 1.2, y0: 0, y1: 2.35, kind: 'door', isGlazed: true, colour: '#85877e' };
  return [
    {
      side: 'l',
      at,
      from: x0 + HALF_WALL,
      to: bayFrom,
      out: side,
      openings: [skoppumWindow(15.4), door, skoppumWindow(20.6)],
    },
    {
      side: 'l',
      at: front,
      from: bayFrom + HALF_WALL,
      to: x1 - HALF_WALL,
      out: side,
      openings: [skoppumWindow(middle - 0.8), skoppumWindow(middle + 0.8)],
    },
    {
      side: 'g',
      at: bayFrom + HALF_WALL,
      from: Math.min(at, front),
      to: Math.max(at, front),
      out: -1,
      openings: [],
    },
    {
      side: 'g',
      at: x1 - HALF_WALL,
      from: Math.min(at, front),
      to: Math.max(at, front),
      out: 1,
      openings: [],
    },
  ];
}

/**
 * Builds the walls of the ground floor, the rooms and the furniture.
 *
 * @param {number[]} place - of the house, for createOpenHouse
 * @param {{wall: THREE.Material, frame: THREE.Material}} materials - of the outside
 */
export function openSkoppumRooms(place, materials) {
  const hours = openingHours(5 + 50 / 60, 22 + 40 / 60);
  const look = { ...STATION_LOOK, ...materials, height: SKOPPUM_STOREY };
  const house = createOpenHouse('skoppum-station', place, look, hours.isOpen);
  house.closedMessage = hours.message;
  const { x0, x1, z0, z1, bay } = HOUSE;
  const { second, third, west, east } = ROOMS;
  const inside = (at) => ({ at, width: 0.95, y0: 0, y1: 2.1, kind: 'door' });
  const [westEnd, eastEnd] = [z0 + HALF_WALL, z1 - HALF_WALL];
  const passages = [(z0 + west) / 2, (east + z1) / 2];
  const hatch = (at) => ({ at, width: 1.25, y0: 1.08, y1: 1.98, kind: 'hatch' });
  house.walls([
    ...trackWalls(-1),
    ...trackWalls(1),
    {
      side: 'g',
      at: x0 + HALF_WALL,
      from: westEnd,
      to: eastEnd,
      out: -1,
      openings: [{ ...inside(-2.6), kind: 'shut' }],
    },
    {
      side: 'g',
      at: x1 - HALF_WALL,
      from: westEnd,
      to: eastEnd,
      out: 1,
      openings: [-1.5, 2.9].map(skoppumWindow),
    },
    { side: 'g', at: second, from: z0, to: z1, openings: passages.map(inside) },
    { side: 'g', at: third, from: z0, to: z1, openings: [...passages.map(inside), hatch(0.7)] },
    { side: 'l', at: west, from: second, to: third, openings: [hatch(19.6), { ...inside(21.9), swing: 1 }] },
    { side: 'l', at: east, from: second, to: third, openings: [] },
  ]);
  house.floor(x0, x1, z0 - 0.3, z1 + 0.3);
  house.floor(HOUSE.bayFrom, x1, z0 - bay, z1 + bay);
  furnishSkoppum(house);
  hours.hangSign(house, 18.95, z0 - 0.02, Math.PI);
  hours.hangSign(house, 18.95, z1 + 0.02, 0);
  house.finish();
}

/**
 * Puts the furniture in place.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishSkoppum(house) {
  const { bay } = HOUSE;
  const [x0, x1] = [HOUSE.x0 + 0.05, HOUSE.x1 - 0.05];
  const [z0, z1] = [HOUSE.z0 + 0.05, HOUSE.z1 - 0.05];
  const { second, third, west, east } = ROOMS;
  const [north, south, back] = [Math.PI / 2, -Math.PI / 2, Math.PI];
  const boards = { colour: '#d8d0b8', beams: '#4a2e1c', spacing: 1.45 };
  const planks = { colour: '#7a5a3e' };
  layFloorAndCeiling(house, [x0, second, z0, z1], planks, boards);
  layFloorAndCeiling(house, [second, third, z0, west], { map: tiledFloor() }, { colour: '#d8d0b8' });
  layFloorAndCeiling(house, [second, third, east, z1], { map: tiledFloor() }, { colour: '#d8d0b8' });
  layFloorAndCeiling(house, [second, third, west, east], planks, { colour: '#d8d0b8' });
  layFloorAndCeiling(house, [third, x1, z0 - bay, z1 + bay], planks, boards);
  // the passages
  fitTicketWindow(house, 19.6, west, back);
  hangRoomSign(house, 21.9, west - 0.07, back, 'Adgang forbudt', 2.2);
  hangNotices(house, 19.6, east + 0.07, 0);
  hangClock(house, 21.6, east + 0.07, 0, 2.6);
  for (const side of [-1, 1]) {
    const Z = side < 0 ? (z0 + west) / 2 : (east + z1) / 2;
    hangRoomSign(house, second + 0.07, Z, north, 'Venterom 2. kl.', 2.25);
    hangRoomSign(house, third - 0.07, Z, south, 'Venterom 3. kl.', 2.25);
    hangLamp(house, 20.3, Z, { drop: 0.55, radius: 0.14 });
  }
  // 2nd class
  const middle = (x0 + second) / 2;
  placeStove(house, x0 + 0.7, 0.7);
  placeBench(house, x0 + 0.5, 3, north, 2.4, { hasBack: true });
  placeTable(house, middle + 0.3, 1.9, 0, [0.8, 0.8, 0.74]);
  placeChair(house, middle + 0.3, 1.25, 0);
  placeChair(house, middle + 0.3, 2.55, back);
  hangPoster(house, second - 0.07, 0.2, south, 2);
  hangPoster(house, second - 0.07, 1.3, south, 0);
  hangLamp(house, middle, -1.2);
  hangLamp(house, middle, 2.6);
  // 3rd class
  fitTicketWindow(house, third, 0.7, north);
  placeStove(house, x1 - 0.8, 0.7);
  placeBench(house, x1 - 0.5, -3.7, south, 2.6, { hasBack: true });
  placeBench(house, x1 - 0.5, 5.1, south, 2.6, { hasBack: true });
  placeBench(house, 25.6, 2.6, back, 2.2, { hasBack: true });
  hangBasin(house, third + 0.07, 2.25, north);
  hangPoster(house, third + 0.07, -1, north, 1);
  hangClock(house, x1 - 0.22, 0.7, south, 2.55);
  hangLamp(house, 25.9, -2);
  hangLamp(house, 25.9, 3.4);
  // the office
  furnishOffice(house, 19.7, -0.45, back);
  hangTicketRack(house, second + 0.07, 0.4, north);
  placeShelves(house, 20.4, east - 0.07, back, [2.2, 2.1, 0.32], { columns: 7, rows: 7 });
  placeTable(house, 22.75, 0.7, south, [1.3, 0.6, 0.78], { hasDrawers: true });
  hangLamp(house, 20.3, 0.7, { drop: 0.8 });
}

/**
 * @file Furniture in the town hall. The use of each room is from the drawings of 1958 and the newspapers of 1959 and
 * 1960. Counters, waiting sofas, light walls and dark curtains are described there. Where things stand is assumed.
 */
import { furnishBasement } from './basement-furniture.js';
import { furnishChamber } from './council-chamber.js';
import { hangBasin, hangClock, placeChair, placeShelves, placeTable } from './furniture.js';
import {
  hangCurtains,
  placeCabinet,
  placeCounter,
  placeDesk,
  placeMachine,
  placeOpalLamp,
  placeSofa,
  placeToilet,
} from './office-furniture.js';
import { hangDoorSign } from './town-hall-pictures.js';

/** Offices by storey: number of the room, how many work there, and what else stands there. */
const OFFICES = [
  [],
  [
    ['103', 2, 'typewriter'],
    ['104', 2, 'machine'],
    ['108', 1, 'large'],
    ['109', 1, 'large'],
    ['110', 1, 'typewriter'],
    ['111', 1, 'typewriter'],
    ['114', 3, 'typewriter'],
    ['117', 1, 'machine'],
    ['120', 3, 'typewriter'],
    ['122', 1, 'large'],
    ['124', 1, 'nurse'],
  ],
  [
    ['203', 1, 'large'],
    ['205', 1, 'large'],
    ['209', 2, 'typewriter'],
    ['211', 1, 'large'],
    ['216', 1, 'typewriter'],
  ],
];

/** Signs beside the doors: storey, X, Z, direction the sign looks (1 to the back, -1 to the front), and text. */
const SIGNS = [
  [1, 9.3, -2.6, 1, 'Herredskasserer'],
  [1, -0.65, -1.35, 1, 'Ligningssjef'],
  [1, -4.45, -1.35, 1, 'Ligningskontor'],
  [1, -1.95, 1.28, -1, 'Helsesøster'],
  [1, -5.05, 1.28, -1, 'Trygdekasse'],
  [1, -14.1, -1.35, 1, 'Folkeregister'],
  [2, 9.4, -2.05, 1, 'Ordfører'],
  [2, -9.05, 0.95, -1, 'Kommunestyresal'],
  [2, -2.35, -1, 1, 'Kommuneingeniør'],
  [2, -10.5, -1, 1, 'Tegnekontor'],
  [2, -0.6, 0.95, -1, 'Herrer'],
  [2, -2.5, 0.95, -1, 'Damer'],
];

/**
 * Finds room along the side wall of an office, away from its doors.
 *
 * @param {Object[]} walls - walls of the storey
 * @param {number} X - the side wall
 * @param {number[]} range - from and to across the house
 * @param {number} length - what it needs in metres
 * @param {number[][]} used - what is taken on that wall, which is added to
 * @returns {number|undefined}
 */
function freeSpot(walls, X, [from, to], length, used) {
  const doors = walls
    .filter((wall) => wall.side == 'g' && Math.abs(wall.at - X) < 0.35)
    .flatMap((wall) => wall.openings ?? [])
    .map(({ at, width }) => [at - width / 2 - 0.15, at + width / 2 + 0.15]);
  for (let Z = from + length / 2; Z <= to - length / 2; Z += 0.1) {
    const [a, b] = [Z - length / 2, Z + length / 2];
    if ([...doors, ...used].some(([c, d]) => a < d && b > c)) continue;
    used.push([a, b]);
    return Z;
  }
  return undefined;
}

/**
 * Furnishes an office: desks by the windows, and shelves and cabinets along the side walls.
 *
 * @param {Object} house - the storey
 * @param {Object[]} walls - walls of the storey
 * @param {number[]} area - X0, X1, Z0 and Z1 of the room
 * @param {number} desks - number of desks
 * @param {string} kind - what is on the desks
 */
function furnishRoom(house, walls, [X0, X1, Z0, Z1], desks, kind) {
  const isBack = Z1 > 6.8;
  const Z = isBack ? Z1 - 1.75 : Z0 + 1.75;
  const isLarge = kind == 'large';
  for (let i = 0; i < desks; i++) {
    const X = X0 + ((X1 - X0) * (i + 0.5)) / desks;
    placeDesk(house, X, Z, isBack ? Math.PI : 0, {
      width: isLarge ? 1.9 : 1.45,
      depth: isLarge ? 0.95 : 0.75,
      colour: isLarge ? '#5f3a22' : undefined,
      hasTypewriter: kind == 'typewriter' && i % 2 == 0,
    });
    if (kind == 'machine') placeMachine(house, X + 0.35, Z, isBack ? 0 : Math.PI, 0.75);
    placeOpalLamp(house, X, Z);
  }
  if (isLarge)
    for (const e of [-0.45, 0.45])
      placeChair(house, (X0 + X1) / 2 + e, Z + (isBack ? -1.15 : 1.15), isBack ? 0 : Math.PI, {
        seat: '#4c5a52',
      });
  // a metre is left free by the inner wall, where the doors are
  const range = isBack ? [Z0 + 1, Z1 - 0.3] : [Z0 + 0.3, Z1 - 1];
  for (const [X, turn] of [
    [X0, Math.PI / 2],
    [X1, -Math.PI / 2],
  ]) {
    const used = [];
    const e = Math.sign(turn);
    const shelf = freeSpot(walls, X, range, 1.25, used);
    if (shelf !== undefined)
      placeShelves(house, X + e * 0.02, shelf, turn, [1.15, 2, 0.32], {
        columns: 2,
        rows: 6,
        colour: '#8b5e3a',
        papers: ['#39414a', '#6b3a30', '#d6cfb8', '#55634f'],
      });
    const cabinet = freeSpot(walls, X, range, 0.55, used);
    if (cabinet !== undefined) placeCabinet(house, X, cabinet, turn);
  }
}

/**
 * The corridors: counters, sofas for those who wait, clocks and lamps.
 *
 * @param {Object[]} storeys - the open houses
 */
function furnishPublicRooms([, first, second]) {
  const [north, south, back] = [Math.PI / 2, -Math.PI / 2, Math.PI];
  // the treasury, with the machine at the counter that was in the newspaper
  placeCounter(first, [10.75, 11.2, -1.33, 1.33]);
  placeMachine(first, 10.98, -0.6, north, 1.05);
  placeDesk(first, 13.6, 0.4, south, { hasTypewriter: true });
  placeDesk(first, 13.6, -2.2, south);
  placeDesk(first, 13.6, -5, south);
  placeShelves(first, 16.4, -5.6, south, [1.5, 2, 0.35], { columns: 3, rows: 6, colour: '#8b5e3a' });
  hangClock(first, 9, -2.6, 0, 2.4);
  // health insurance, tax office and population register
  placeCounter(first, [-12.55, -7.75, 1.75, 2.2]);
  placeCounter(first, [-12.55, -9.45, -2.4, -1.95]);
  placeMachine(first, -9.6, 1.98, 0, 1.05);
  placeSofa(first, 0.9, -1.35, 0, 1.9);
  placeSofa(first, 1, 1.28, back, 0.6, '#4f6a63');
  placeSofa(first, -16.35, 0, north, 1.7, '#4f6a63');
  hangClock(first, 1.9, -1.35, 0, 2.25);
  for (const X of [9, 4.25, 0, -3.5, -8, -12, -15]) placeOpalLamp(first, X, 0);
  // upstairs: the counter of the main office, and the switchboard behind it
  placeCounter(second, [10.75, 11.2, -1.33, 1.33]);
  placeDesk(second, 13.7, 5, back, { hasTypewriter: true });
  placeDesk(second, 13.7, 2.2, south, { hasTypewriter: true });
  placeDesk(second, 13.7, -0.6, south);
  placeCabinet(second, 11.05, 5.6, north);
  placeCabinet(second, 11.05, 5.05, north);
  placeSofa(second, 8.6, -2.05, 0, 1.8);
  placeSofa(second, 4.25, -1.45, 0, 1.8, '#4f6a63');
  placeSofa(second, -16.35, 0, north, 1.7);
  hangClock(second, 2.9, -1.45, 0, 2.25);
  for (const X of [13.7, 9, 4.25, 0, -4, -8, -12, -15]) placeOpalLamp(second, X, 0);
  for (const [storey, X, Z, side, text] of SIGNS)
    hangDoorSign([null, first, second][storey], X, Z + side * 0.005, side > 0 ? 0 : back, text);
}

/**
 * The room of the mayor, where the executive committee met: a long table, and a panel of wood below the windows.
 *
 * @param {Object} house - the upper storey
 */
function furnishBoardRoom(house) {
  const [X, Z] = [6.4, -4.7];
  for (const u of [-1.2, 1.2]) placeTable(house, X + u, Z, 0, [2.38, 1.1, 0.75], { colour: '#5f3a22' });
  const seat = { colour: '#5f3a22', seat: '#7a3b2c' };
  for (let i = 0; i < 5; i++)
    for (const e of [-1, 1]) placeChair(house, X - 1.9 + i * 0.95, Z + e * 0.8, e > 0 ? Math.PI : 0, seat);
  placeChair(house, X + 2.75, Z, -Math.PI / 2, { ...seat, hasArms: true });
  const wood = house.look.trim;
  for (let u = 2.8; u < 10.8; u += 0.25)
    house.inner.box(0.248, 0.78, 0.04, house.paint(wood), u + 0.12, house.look.floor, -6.93);
  for (const u of [-2, 0, 2]) placeOpalLamp(house, X + u, Z, 0.5);
}

/**
 * Drawing office, archive and toilets on the upper floor, and the toilet and the nurse below.
 *
 * @param {Object[]} storeys - the open houses
 */
function furnishSmallRooms([, first, second]) {
  const [north, south, back] = [Math.PI / 2, -Math.PI / 2, Math.PI];
  for (const X of [-11.4, -9]) {
    placeTable(second, X, -5.4, 0, [1.8, 0.95, 0.92], { colour: '#b08a5c' });
    placeChair(second, X, -4.55, back);
    second.inner.box(1.3, 0.01, 0.8, second.paint('#e9e6da'), X, second.look.floor + 0.925, -5.4);
  }
  for (const Z of [-6.2, -4.9, -3.4])
    placeShelves(second, -16.4, Z, north, [1.2, 2.1, 0.4], {
      columns: 2,
      rows: 6,
      papers: ['#8b7a58', '#a8996f', '#6d6a5c'],
    });
  placeTable(second, -14.2, -5.6, 0, [1.4, 0.8, 0.76]);
  for (const Z of [-3.45]) {
    hangBasin(second, -7.55, Z, north);
    hangBasin(second, -7.75, Z, south);
  }
  // perhaps the school dentist was here
  placeDesk(second, -4.6, 5.3, back);
  placeCabinet(second, -5.85, 4.4, north);
  placeToilet(second, -0.8, 2.7, north);
  placeToilet(second, -1, 2.7, south);
  hangBasin(second, -0.8, 1.7, north);
  hangBasin(second, -1, 1.7, south);
  placeToilet(first, -0.62, 1.9, north);
  hangBasin(first, -0.1, 2.88, 0);
  placeTable(first, 1.5, 3.6, 0, [1.7, 0.65, 0.72], { colour: '#d9d5c8' });
}

/**
 * Furnishes the whole house.
 *
 * @param {Object[]} storeys - the open houses, from the basement up
 * @param {Object[]} plan - the storeys in the plan
 */
export function furnishTownHall(storeys, plan) {
  storeys.forEach((house, number) => {
    const { walls, rooms } = plan[number];
    for (const [no, desks, kind] of OFFICES[number])
      furnishRoom(house, walls, rooms.find((room) => room.no == no).area, desks, kind);
    for (const wall of walls.filter(({ out }) => out))
      for (const pane of wall.openings ?? [])
        if (pane.kind == 'pane' && pane.width < 1.3 && (number || pane.y0 < 33))
          hangCurtains(house, wall, pane, ['#3f5a78', '#4d5a4b', '#6a4a38'][number]);
  });
  furnishPublicRooms(storeys);
  furnishBoardRoom(storeys[2]);
  furnishSmallRooms(storeys);
  furnishChamber(storeys[2]);
  furnishBasement(storeys[0]);
}

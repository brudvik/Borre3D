/**
 * @file Puts the furniture in the rooms of Horten sykehus, with lamps, signs and clocks in the corridors.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { hangBasin, hangClock, hangLamp, placeChair, placeTable } from '../indoors/furniture.js';
import { placeCounter, placeDesk, placeSofa, placeToilet } from '../indoors/office-furniture.js';
import { hangDoorSign } from '../indoors/town-hall-pictures.js';
import {
  furnishConsulting,
  furnishDressing,
  furnishLaboratory,
  furnishXray,
  furnishFilms,
  furnishFilmArchive,
  furnishHospitalOffice,
  furnishPharmacy,
  furnishReception,
  placeBath,
} from './clinic-rooms.js';
import {
  furnishTheatre,
  furnishSterilising,
  furnishPreparation,
  furnishPlaster,
  furnishChanging,
  furnishRecovery,
} from './operating-rooms.js';
import { furnishLounge, furnishDining, furnishKitchen, furnishNightRoom } from './top-floor-rooms.js';
import { hangLithograph } from './hospital-pictures.js';
import {
  HOSPITAL_ROOMS,
  MAIN_BLOCK,
  NORTH_EAST_ROOMS,
  NORTH_PASSAGE,
  NORTH_WING,
  WARD_CORRIDOR,
  WEST_WING,
  WINDOW_COLUMNS,
} from './hospital-plan.js';
import { OUTER, doorWidth } from './hospital-walls.js';
import {
  furnishBoilers,
  furnishLaundry,
  furnishStores,
  furnishCloakroom,
  furnishHospitalChapel,
} from './service-rooms.js';
import {
  furnishDayRoom,
  furnishDelivery,
  furnishFiveBeds,
  furnishMothers,
  furnishParlour,
  furnishSmallWard,
  furnishSickTerrace,
} from './ward-rooms.js';
import { placeArmchair, placeBed, placeScreen, placeTrolley } from './ward-furniture.js';

/** Half the thickness of the walls inside. */
const HALF_INNER_WALL = 0.07;

/** Colours of what lies on the shelves with linen and with stores. */
const ON_SHELVES = {
  linen: ['#f4f2ea', '#e6e9ea', '#dfe6e0'],
  stores: ['#b99b62', '#8c9a8f', '#d9cfb0', '#7a5b43'],
};

/** What stands in each kind of room, and the sign beside its door. */
const ROOM_KINDS = {
  laundry: ['Vaskeri', furnishLaundry],
  linen: ['Linlager', (room) => furnishStores(room, ON_SHELVES.linen)],
  stores: ['Lager', (room) => furnishStores(room, ON_SHELVES.stores)],
  chapel: ['Kapell', furnishHospitalChapel],
  cloakroom: ['Garderobe', furnishCloakroom],
  entrance: [null, furnishEntrance],
  boilers: ['Fyrrom', furnishBoilers],
  bedHall: ['Røntgen, venterom', furnishBedHall],
  xray: ['Røntgen', furnishXray],
  films: ['Granskning', furnishFilms],
  laboratory: ['Laboratorium', furnishLaboratory],
  dressing: ['Skiftestue', furnishDressing],
  consulting: ['Undersøkelse', furnishConsulting],
  waiting: [null, furnishWaiting],
  archive: ['Røntgenarkiv', furnishFilmArchive],
  fiveBeds: ['Sykestue', furnishFiveBeds],
  threeBeds: ['Sykestue', (room) => furnishSmallWard(room, 3)],
  twoBeds: ['Sykestue', (room) => furnishSmallWard(room, 2)],
  oneBed: ['Enerom', (room) => furnishSmallWard(room, 1)],
  dayRoom: [null, furnishDayRoom],
  office: ['Kontor', furnishHospitalOffice],
  headOffice: ['Forvalter', furnishHospitalOffice],
  bath: ['Bad', furnishBathroom],
  glassOffice: ['Vaktrom', furnishGlassOffice],
  reception: ['Mottagelse', furnishReception],
  pharmacy: ['Apotek', furnishPharmacy],
  plaster: ['Gipserom', furnishPlaster],
  changing: ['Garderobe', furnishChanging],
  recovery: ['Oppvåkning', furnishRecovery],
  preparation: ['Forberedelse', furnishPreparation],
  largeTheatre: ['Operasjon 1', (room) => furnishTheatre(room, true)],
  smallTheatre: ['Operasjon 2', (room) => furnishTheatre(room, false)],
  sterilising: ['Sterilisering', furnishSterilising],
  lounge: ['Oppholdsrom', furnishLounge],
  dining: ['Spisesal', furnishDining],
  kitchen: ['Kjøkken', furnishKitchen],
  nightRoom: ['Vaktværelse', furnishNightRoom],
  parlour: ['Dagligstue', furnishParlour],
  library: ['Bibliotek', furnishParlour],
  delivery: ['Fødestue', furnishDelivery],
  mothers: ['Barsel', (room) => furnishMothers(room, 2)],
};

/**
 * The entrance hall in the basement, with a counter for the porter.
 *
 * @param {Object} room - from describeRoom
 */
function furnishEntrance({ house, x0 }) {
  placeCounter(house, [x0 + 0.9, x0 + 3, -4.4, -3.7]);
  placeChair(house, x0 + 1.9, -5, 0);
  placeSofa(house, x0 + 7.9, -3, -Math.PI / 2, 2);
  hangClock(house, x0 + HALF_INNER_WALL, -2, Math.PI / 2, 2.2);
  hangLithograph(house, 30.3 - OUTER, -3, -Math.PI / 2, 0);
}

/**
 * The hall where patients waited in their beds for the X-ray.
 *
 * @param {Object} room - from describeRoom
 */
function furnishBedHall({ house, x0, wallZ, inward }) {
  for (const X of [x0 + 2, x0 + 4.6])
    placeBed(house, X, wallZ + inward * 1.4, Math.PI, { blanket: '#d8d3c3' });
  placeScreen(house, x0 + 3.3, wallZ + inward * 1.5, Math.PI / 2);
  for (let i = 0; i < 5; i++)
    placeChair(house, x0 + 7.4 + i * 0.62, wallZ + inward * 0.45, Math.PI, { colour: '#c9a577' });
  hangLithograph(house, x0 + OUTER, -3, Math.PI / 2, 2);
}

/**
 * The waiting room of the polyclinics, with plants on a low shelf below the windows, as in the photo of April 1954.
 *
 * @param {Object} room - from describeRoom
 */
function furnishWaiting({ house, x0, x1, wallZ, windows }) {
  const { floor } = house.look;
  const birch = indoorPaint(house.name, '#c9a577');
  const [pot, leaf] = [indoorPaint(house.name, '#b0603f'), indoorPaint(house.name, '#4f7342', { side: 2 })];
  house.inner.box(x1 - x0 - 1, 0.04, 0.34, birch, (x0 + x1) / 2, floor + 0.62, wallZ - 0.2);
  for (const at of windows)
    for (const e of [-0.45, 0.4]) {
      house.inner.add(
        new THREE.CylinderGeometry(0.09, 0.065, 0.15, 14),
        pot,
        at + e,
        floor + 0.735,
        wallZ - 0.2,
      );
      for (let i = 0; i < 7; i++)
        house.inner.box(0.05, 0.3, 0.008, leaf, at + e, floor + 0.78, wallZ - 0.2, 0.35, i * 0.9, 0.3);
    }
  placeTable(house, x0 + 3.4, -2.6, 0, [0.95, 0.95, 0.6], { colour: '#8b5e3a' });
  placeArmchair(house, x0 + 2.3, -2.6, Math.PI / 2, '#a5543f');
  placeArmchair(house, x0 + 4.5, -2.6, -Math.PI / 2, '#8a9a6a');
  placeArmchair(house, x0 + 3.4, -3.7, 0, '#6d8088');
  for (let i = 0; i < 6; i++)
    placeChair(house, x1 - OUTER - 0.35, -1 - i * 0.65, -Math.PI / 2, { colour: '#c9a577' });
  hangClock(house, x0 + HALF_INNER_WALL, -3, Math.PI / 2, 2.2);
}

/**
 * A bathroom for patients.
 *
 * @param {Object} room - from describeRoom
 */
function furnishBathroom({ house, x0, x1, wallZ, inward }) {
  placeBath(house, x1 - 0.55, wallZ + inward * 1.2);
  placeToilet(house, x0 + HALF_INNER_WALL, wallZ + inward * 0.6, Math.PI / 2);
  hangBasin(house, x0 + HALF_INNER_WALL, wallZ + inward * 1.9, Math.PI / 2);
}

/**
 * The office with walls of glass, where the nurses saw the whole corridor.
 *
 * @param {Object} room - from describeRoom
 */
function furnishGlassOffice({ house, x0, wallZ, inward, nearZ }) {
  placeDesk(house, x0 + 1.4, nearZ - inward * 0.75, 0, { width: 1.9, colour: '#c9a577' });
  placeChair(house, x0 + 1.4, nearZ - inward * 1.45, 0, { colour: '#c9a577', hasArms: true });
  placeTrolley(house, x0 + 0.4, wallZ + inward * 1.2, Math.PI / 2);
  hangClock(house, x0 + HALF_INNER_WALL, wallZ + inward * 2.6, Math.PI / 2, 2.2);
}

/**
 * Everything the furniture needs to know about a room beside the corridor.
 *
 * @param {Object} house - the storey
 * @param {Object} room - from HOSPITAL_ROOMS
 * @param {boolean} isSouth - is it on the south side?
 */
function describeRoom(house, room, isSouth) {
  const { x0, x1 } = room;
  const north = x0 < 0 ? WEST_WING.z0 : MAIN_BLOCK.z0;
  const columns = [...WINDOW_COLUMNS.west, ...WINDOW_COLUMNS.main];
  return {
    ...room,
    house,
    wallZ: isSouth ? -OUTER : north + OUTER,
    nearZ: isSouth ? WARD_CORRIDOR.z1 + HALF_INNER_WALL : WARD_CORRIDOR.z0 - HALF_INNER_WALL,
    inward: isSouth ? -1 : 1,
    inTurn: isSouth ? Math.PI : 0,
    outTurn: isSouth ? 0 : Math.PI,
    windows: columns.filter((at) => at > x0 && at < x1),
  };
}

/**
 * Lamps in a room, one for about every four metres.
 *
 * @param {Object} house - the storey
 * @param {number[]} area - X0, X1, Z0 and Z1
 */
function lightRoom(house, [X0, X1, Z0, Z1]) {
  const count = Math.max(1, Math.round((X1 - X0) / 4.2));
  for (let i = 0; i < count; i++)
    hangLamp(house, X0 + ((X1 - X0) * (i + 0.5)) / count, (Z0 + Z1) / 2, { drop: 0.42, radius: 0.15 });
}

/**
 * Lamps along the corridors, and a clock.
 *
 * @param {Object} house - the storey
 * @param {number} number - the floor
 */
function lightCorridors(house, number) {
  const Z = (WARD_CORRIDOR.z0 + WARD_CORRIDOR.z1) / 2;
  const start = number == 4 ? 2 : -30.5;
  for (let X = start; X < MAIN_BLOCK.x1; X += 5.2) hangLamp(house, X, Z, { drop: 0.32, radius: 0.13 });
  hangClock(house, 1.4, WARD_CORRIDOR.z1 - HALF_INNER_WALL, Math.PI, 2.2);
  if (number % 4 == 0) return;
  for (const at of [-12, -17, -22])
    hangLamp(house, (NORTH_PASSAGE.x0 + NORTH_PASSAGE.x1) / 2, at, { drop: 0.32, radius: 0.13 });
}

/**
 * Furnishes all floors.
 *
 * @param {Object[]} storeys - the open houses, from the basement up
 */
export function furnishHospital(storeys) {
  storeys.forEach((house, number) => {
    const { south, north, wing = [] } = HOSPITAL_ROOMS[number];
    lightCorridors(house, number);
    for (const [rooms, isSouth] of [
      [south, true],
      [north, false],
    ])
      for (const plan of rooms) {
        const room = describeRoom(house, plan, isSouth);
        const { x0, x1, use, wallZ, nearZ, door } = room;
        const [sign, furnish] = ROOM_KINDS[use] ?? [];
        const face = isSouth
          ? [WARD_CORRIDOR.z1 - HALF_INNER_WALL, Math.PI]
          : [WARD_CORRIDOR.z0 + HALF_INNER_WALL, 0];
        const beside = door + (door + 1.5 > x1 ? -1 : 1) * (doorWidth(room) / 2 + 0.42);
        if (sign && !room.isGlazed) hangDoorSign(house, beside, ...face, sign);
        if (!furnish) continue;
        furnish(room);
        if (use != 'lounge' && use != 'dining')
          lightRoom(house, [x0, x1, ...[wallZ, nearZ].sort((a, b) => a - b)]);
      }
    const west = { house, x0: NORTH_WING.x0 + OUTER, x1: NORTH_PASSAGE.x0 - HALF_INNER_WALL };
    const east = { house, x0: NORTH_PASSAGE.x1 + HALF_INNER_WALL, x1: NORTH_WING.x1 - OUTER };
    for (const { z0, z1, use, door } of wing) {
      const [sign, furnish] = ROOM_KINDS[use];
      furnish({ ...west, z0: Math.max(z0, NORTH_WING.z0 + OUTER), z1 });
      lightRoom(house, [west.x0, west.x1, z0, z1]);
      hangDoorSign(house, NORTH_PASSAGE.x0 + HALF_INNER_WALL, door + 0.97, Math.PI / 2, sign);
    }
    if (number == 3)
      for (const { z0, z1, door } of NORTH_EAST_ROOMS) {
        furnishMothers({ ...east, z0: Math.max(z0, NORTH_WING.z0 + OUTER), z1 }, 1);
        lightRoom(house, [east.x0, east.x1, z0, z1]);
        hangDoorSign(house, NORTH_PASSAGE.x1 - HALF_INNER_WALL, door + 0.97, -Math.PI / 2, 'Barsel');
      }
    if (number == 2 || number == 3) furnishSickTerrace(house, number);
  });
}

/**
 * @file The rooms of Borre station that are open: the waiting room and the office.
 *
 * NSB's register of station buildings (1990, pp. 338-339) has the plan. It shows the platform door in the middle, but
 * the postcard shows two doors, so the rooms are moved to fit the front. The rear and the north end were
 * the home of the station master, and are closed.
 */
import {
  hangClock,
  hangBasin,
  hangLamp,
  layFloorAndCeiling,
  placeBench,
  placeShelves,
  placeStove,
  placeTable,
} from './furniture.js';
import { createOpenHouse } from './open-house.js';
import {
  fitTicketWindow,
  furnishOffice,
  hangNotices,
  hangPoster,
  hangRoomSign,
  hangTicketRack,
  openingHours,
  STATION_LOOK,
} from './station-things.js';

/** Where the inner walls stand: between the office and the waiting room, north of that, and behind both. */
const BORRE_WALLS = { office: -4.05, home: 2.4, rear: -0.35 };

/** A window of the ground floor. */
const borreWindow = (at) => ({ at, width: 1, y0: 1, y1: 2.95, kind: 'window' });

/** A window of the home of the station master, which is closed. */
const homeWindow = (at) => ({ ...borreWindow(at), isClosed: true });

/** A door towards the outside. */
const borreDoor = (at, kind) => ({
  at,
  width: 0.98,
  y0: 0,
  y1: 2.35,
  kind,
  isGlazed: kind == 'door',
  colour: '#4b3128',
});

/**
 * Builds the walls of the ground floor, the rooms and the furniture.
 *
 * @param {number[]} place - of the house, for createOpenHouse
 * @param {number[]} half - half length and half width of the house
 * @param {{wall: THREE.Material, frame: THREE.Material}} materials - of the outside
 */
export function openBorreRooms(place, [halfLength, halfWidth], materials) {
  const hours = openingHours(5 + 50 / 60, 22 + 35 / 60);
  const house = createOpenHouse('borre-station', place, { ...STATION_LOOK, ...materials }, hours.isOpen);
  house.closedMessage = hours.message;
  const { office, home, rear } = BORRE_WALLS;
  const [X, Z] = [halfLength - 0.11, halfWidth - 0.11];
  const along = { side: 'l', from: -X, to: X };
  const across = { side: 'g', from: -Z, to: Z };
  house.walls([
    {
      ...along,
      at: -Z,
      out: -1,
      openings: [
        borreWindow(-5.1),
        borreDoor(-3.4, 'door'),
        borreWindow(-1.7),
        borreWindow(1.7),
        borreDoor(3.4, 'shut'),
        homeWindow(5.1),
      ],
    },
    {
      ...along,
      at: Z,
      out: 1,
      openings: [...[-4.6, -1.3, 4.6].map(homeWindow), borreDoor(1.8, 'shut')],
    },
    { ...across, at: -X, out: -1, openings: [] },
    { ...across, at: X, out: 1, openings: [-3.05, 2.6].map(homeWindow) },
    {
      side: 'g',
      at: office,
      from: -Z,
      to: rear,
      openings: [
        { at: -2.55, width: 1.25, y0: 1.08, y1: 1.98, kind: 'hatch' },
        { at: -1.15, width: 0.85, y0: 0, y1: 2.1, kind: 'door' },
      ],
    },
    { side: 'g', at: home, from: -Z, to: rear, openings: [] },
    {
      side: 'l',
      at: rear,
      from: -X,
      to: X,
      openings: [
        { at: -5.4, width: 0.85, y0: 0, y1: 2.1, kind: 'shut' },
        { at: 1.6, width: 0.85, y0: 0, y1: 2.1, kind: 'shut' },
      ],
    },
  ]);
  house.floor(-X, home, -halfWidth - 0.25, rear);
  furnishBorre(house, X, Z);
  hours.hangSign(house, -2.62, -halfWidth - 0.02, Math.PI);
  house.finish();
}

/**
 * Puts the furniture in place.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - half length to the middle of the outer walls
 * @param {number} Z - half width to the middle of the outer walls
 */
function furnishBorre(house, X, Z) {
  const { office, home, rear } = BORRE_WALLS;
  const [north, south] = [Math.PI / 2, -Math.PI / 2];
  const planks = { colour: '#7a5a3e' };
  layFloorAndCeiling(house, [office, home, -Z, rear], planks, {
    colour: '#d8d0b8',
    beams: '#4a2e1c',
    spacing: 1.3,
  });
  layFloorAndCeiling(house, [-X, office, -Z, rear], planks, { colour: '#d8d0b8' });
  fitTicketWindow(house, office, -2.55, north);
  hangRoomSign(house, office + 0.07, -1.15, north, 'Adgang forbudt', 2.25);
  placeBench(house, -1.4, rear - 0.38, Math.PI, 2.6, { hasBack: true });
  placeBench(house, home - 0.33, -2.9, south, 1.9);
  placeStove(house, home - 0.5, rear - 0.52);
  hangNotices(house, -1.7, rear - 0.07, Math.PI);
  hangPoster(house, home - 0.07, -2.4, south, 0);
  hangPoster(house, home - 0.07, -3.3, south, 1);
  hangClock(house, 0.2, rear - 0.07, Math.PI);
  hangBasin(house, -3.2, rear - 0.07, Math.PI);
  hangLamp(house, -0.8, -2.3);
  // the office
  furnishOffice(house, -5, -2.55, north);
  hangTicketRack(house, -5.4, rear - 0.07, Math.PI);
  placeShelves(house, -X + 0.11, -1.4, north, [1.3, 2.1, 0.3], { columns: 4, rows: 7 });
  placeTable(house, -6.1, -3.6, north, [0.9, 0.5, 0.78]);
  hangLamp(house, -5.3, -2.2, { drop: 0.9 });
}

/**
 * @file What stands in the rooms of Horten station. The rooms are from the plan, and the things are assumed.
 *
 * The 2nd class waiting room is shown with tables, because the station had a café; which room it used is not known.
 */
import {
  hangClock,
  hangBasin,
  hangLamp,
  layFloorAndCeiling,
  placeBench,
  placeChair,
  placeShelves,
  placeStove,
  placeTable,
} from './furniture.js';
import {
  fitTicketWindow,
  furnishOffice,
  hangNotices,
  hangPoster,
  hangRoomSign,
  hangTicketRack,
  tiledFloor,
} from './station-things.js';

/** The ceiling in the public rooms: pale boards between dark beams. */
const BOARDED = { colour: '#d8d0b8', beams: '#4a2e1c', spacing: 1.35 };

/**
 * Furnishes the rooms.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishHorten(house) {
  const [north, south, east, west] = [Math.PI / 2, -Math.PI / 2, 0, Math.PI];
  layFloorAndCeiling(house, [-5.9, -0.37, -4.6, 4.6], { map: tiledFloor() }, BOARDED);
  layFloorAndCeiling(house, [-10.75, -5.9, -4.6, 4.6], { colour: '#7a5a3e' }, BOARDED);
  layFloorAndCeiling(house, [-0.37, 10.8, -4.6, 4.6], { colour: '#7a5a3e' }, { colour: '#d8d0b8' });
  // the vestibule, which was also the 3rd class waiting room
  fitTicketWindow(house, -0.37, 1.45, south);
  placeBench(house, -5.55, 0.6, north, 2.6, { hasBack: true });
  placeBench(house, -0.72, -1.15, south, 1.9);
  placeStove(house, -5.3, -1.75);
  hangNotices(house, -5.83, 0.6, north);
  hangPoster(house, -0.44, -0.75, south, 0);
  hangPoster(house, -0.44, -1.6, south, 1);
  hangClock(house, -1.75, -2.21, east, 2.85);
  hangBasin(house, -4.85, -2.2, east);
  hangRoomSign(house, -5.83, 3.3, north, 'Venterom 2. kl.', 2.4);
  hangRoomSign(house, -0.44, 3.35, south, 'Adgang forbudt', 2.3);
  for (const Z of [-0.6, 2.7]) hangLamp(house, -3.1, Z);
  hangLamp(house, -3.1, -3.4, { drop: 0.6, radius: 0.13 });
  // 2nd class
  placeStove(house, -10.3, -0.8);
  placeBench(house, -10.45, 2.4, north, 2.4, { hasBack: true });
  for (const [X, Z] of [
    [-8.6, 0.6],
    [-8.4, 2.9],
  ]) {
    placeTable(house, X, Z, 0, [0.8, 0.8, 0.74]);
    placeChair(house, X - 0.62, Z, south);
    placeChair(house, X + 0.62, Z, south + Math.PI);
  }
  hangPoster(house, -5.97, 1.2, south, 2);
  hangPoster(house, -9.6, -1.23, east, 0);
  hangRoomSign(house, -8.2, -1.23, east, 'Dameværelse', 2.35);
  hangLamp(house, -8.3, 1.7);
  // the ladies' room
  placeBench(house, -9.2, -4.2, east, 2.4, { hasBack: true });
  placeTable(house, -6.6, -2.2, 0, [0.7, 0.5, 0.74]);
  hangBasin(house, -10.68, -2.6, north);
  hangLamp(house, -8.3, -3);
  // the office
  furnishOffice(house, 1.1, 1.55, south);
  placeTable(house, 2.6, 4.1, west, [1.5, 0.65, 0.78], { hasDrawers: true });
  hangTicketRack(house, 1.2, 0.1, east);
  placeShelves(house, 3, 0.1, east, [1.5, 2.1, 0.32], { columns: 5, rows: 7 });
  hangClock(house, 4.22, 2.4, south, 2.6);
  hangLamp(house, 1.9, 2.3, { drop: 0.9 });
}

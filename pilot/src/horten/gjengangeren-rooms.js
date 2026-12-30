/**
 * @file The rooms of Gjengangeren at C. Andersens gate 1: the office with its counter, the editor, the editorial room,
 * the workshops with type of lead, and the room with the newspaper press.
 *
 * Which rooms there were, and most of what was in them, is told in the jubilee issue of 14 April 1951. Photos from the
 * first half of the 1940s (printed on 16 February 1971) show the counter, the door of the editorial room and the wall
 * with pictures. Where each room was, and all colours, are assumed.
 */
import {
  hangClock,
  hangPicture,
  layFloorAndCeiling,
  placeBench,
  placeChair,
  placeShelves,
  placeTable,
  standHere,
} from '../indoors/furniture.js';
import {
  hangCurtains,
  placeCabinet,
  placeCounter,
  placeDesk,
  placeMachine,
  placeOpalLamp,
} from '../indoors/office-furniture.js';
import { hangRoomSign } from '../indoors/station-things.js';
import { OFFICE_FRONT, OFFICE_WALLS } from './gjengangeren-plan.js';
import { furnishWorkshops } from './gjengangeren-workshops.js';
import { boardedSurface, frontPage, wallPortrait } from './newspaper-pages.js';
import {
  hangCheckedCurtains,
  hangTinLamp,
  lineBoards,
  pilePapers,
  placeTelegramMachine,
  placeTelephone,
  placeVolumes,
} from './press-furniture.js';

/** A quarter of a turn. */
const QUARTER = Math.PI / 2;

/**
 * The office towards the street: the counter, the window with prizes, and today's paper in the window.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishOfficeRoom(house) {
  const { inner } = house;
  const [shop, wide] = OFFICE_FRONT.shop;
  placeCounter(house, [-8.3, -2.5, -4.95, -4.25]);
  const top = 1.05;
  placeTelephone(house, -3.1, -4.7, Math.PI, top);
  placeMachine(house, -6.9, -4.6, Math.PI, top);
  pilePapers(house, -4.2, -4.5, 0.1, top, 0.18);
  pilePapers(house, -5, -4.55, -0.15, top, 0.06);
  // the cards of the subscribers in long, flat drawers, and the book where advertisements are pasted
  const { box } = standHere(house, -7.85, -4.6, 0);
  for (let i = 0; i < 4; i++) box(0.4, 0.05, 0.5, house.paint('#5d6a63'), 0, top + i * 0.06, 0);
  const book = standHere(house, -5.9, -4.6, 0.12);
  book.box(0.62, 0.03, 0.42, house.paint('#4c2c24'), 0, top, 0);
  for (const u of [-0.15, 0.15]) book.box(0.28, 0.03, 0.38, house.paint('#e3dccb'), u, top + 0.02, 0);
  placeDesk(house, -7.55, -6.05, -QUARTER, { colour: '#6a4428', hasTypewriter: true });
  placeShelves(house, -4.6, -7.12, 0, [2.2, 2.1, 0.32], { columns: 5, rows: 5, colour: '#5a3a24' });
  placeCabinet(house, -2.75, -7.12, 0);
  hangClock(house, -8.45, -4.45, QUARTER, 2.3);
  for (const Z of [-5.7, -3.2]) hangCheckedCurtains(house, -8.45, Z, QUARTER, [1.1, 0.65, 2.3]);
  hangCheckedCurtains(house, OFFICE_FRONT.window, -1.9, Math.PI, [1, 0.55, 2.25]);
  placeBench(house, -8.05, -3.15, QUARTER, 1.5, { hasBack: true });
  placeOpalLamp(house, -5.2, -5.7, 0.7);
  placeOpalLamp(house, -4.1, -3, 0.7);
  // the paper of the day, for people in the street, and prizes behind it
  const page = frontPage();
  for (const u of [-0.72, -0.24, 0.24, 0.72])
    hangPicture(house, shop + u, -1.89, 0, page, { width: 0.42, height: 0.59, y: 0.95 });
  inner.box(wide + 0.1, 0.42, 0.62, house.paint('#7a5b3f'), shop, 0, -2.25);
  house.block(shop, -2.25, wide / 2 + 0.2, 0.5);
  const vase = new THREE.CylinderGeometry(0.09, 0.06, 0.24, 14);
  for (const [u, colour] of [
    [-0.85, '#3f5f78'],
    [-0.55, '#a5523c'],
    [0.62, '#d8c9a0'],
  ])
    inner.add(vase.clone(), house.paint(colour, { roughness: 0.35 }), shop + u, 0.54, -2.2);
  inner.box(0.44, 0.28, 0.16, house.paint('#7c4a3a'), shop + 0.05, 0.42, -2.25);
  inner.box(0.16, 0.03, 0.03, house.paint('#3a241a'), shop + 0.05, 0.74, -2.25);
  inner.box(0.34, 0.1, 0.24, house.paint('#a08458'), shop + 0.9, 0.42, -2.2);
}

/**
 * The corridor and the office of the editor.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishEditor(house) {
  const [window] = OFFICE_WALLS[1].openings.filter(({ at }) => at == -9);
  hangCurtains(house, OFFICE_WALLS[1], window, '#6b7a5c');
  house.inner.box(2.9, 0.012, 2, house.paint('#6d3a32', { roughness: 1 }), -5.8, 0, -9);
  placeDesk(house, -6.5, -9, QUARTER, { width: 1.7, depth: 0.85, colour: '#5a3822' });
  placeChair(house, -4.9, -9.1, -QUARTER, { seat: '#6b4a35', hasArms: true });
  placeVolumes(house, -5.3, -7.28, Math.PI, 2.85);
  placeCabinet(house, -7.9, -10.7, 0);
  hangPicture(house, -5.2, -10.7, 0, frontPage(), { width: 0.5, height: 0.7, y: 1.35, frame: '#2b211a' });
  placeOpalLamp(house, -5.6, -9, 0.7);
  hangRoomSign(house, -1.15, -10.71, 0, 'REDAKSJONEN', 1.5);
  hangRoomSign(house, -2.12, -8.2, QUARTER, 'Redaktør', 2.15);
  placeOpalLamp(house, -1.15, -8.8, 0.5);
  placeBench(house, -0.45, -8.6, -QUARTER, 1.4);
}

/**
 * The editorial room, with four typewriters, the telegrams and the wall with pictures.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishEditorial(house) {
  const desk = { width: 1.4, depth: 0.72, colour: '#76563a', hasTypewriter: true };
  for (const [X, Z, turn] of [
    [-6.9, -12.2, 0],
    [-6.9, -13, Math.PI],
    [-4.4, -12.2, 0],
    [-4.4, -13, Math.PI],
  ])
    placeDesk(house, X, Z, turn, desk);
  for (const [X, Z] of [
    [-6.35, -12.95],
    [-3.85, -12.25],
    [-5, -13.05],
  ])
    placeTelephone(house, X, Z, 0, 0.76);
  pilePapers(house, -7.35, -12.9, 0.2, 0.76, 0.2);
  placeTelegramMachine(house, -1.35, -14.35, 0);
  // the other newspapers of the country, on a table and on the floor
  placeTable(house, -0.55, -12.25, -QUARTER, [0.9, 0.6, 0.74]);
  for (const [X, Z, height, thick] of [
    [-0.52, -12.45, 0.74, 0.36],
    [-0.56, -12.05, 0.74, 0.24],
    [-0.55, -12.98, 0, 0.42],
    [-8.1, -14.4, 0, 0.6],
  ])
    pilePapers(house, X, Z, QUARTER, height, thick);
  // portraits as in the photo, but of nobody
  lineBoards(house, [-5.9, -14.82], 5.6, 0, '#8d7a5b');
  for (const [i, [X, y, width, height, frame]] of [
    [-4.9, 1.75, 0.24, 0.32, ''],
    [-4.45, 1.62, 0.34, 0.46, '#1c1917'],
    [-4, 1.78, 0.24, 0.32, ''],
    [-4.88, 1.32, 0.26, 0.3, ''],
    [-4.45, 1.28, 0.22, 0.27, '#1c1917'],
    [-4.02, 1.3, 0.25, 0.32, ''],
  ].entries())
    hangPicture(house, X, -14.83, 0, wallPortrait(i), { width, height, y, frame });
  placeChair(house, -2.6, -14.4, 0, { colour: '#3f2a1b' });
  hangClock(house, -3, -14.85, 0, 2.45);
  // lunch
  const bottle = new THREE.CylinderGeometry(0.035, 0.04, 0.2, 12);
  house.inner.add(bottle, house.paint('#e9e7de', { roughness: 0.2 }), -7.4, 0.86, -12.05);
  house.inner.box(0.16, 0.05, 0.11, house.paint('#b98f5a'), -7.2, 0.76, -12.0);
  for (const X of [-6.9, -4.4]) hangTinLamp(house, X, -12.6, 1.05);
  placeOpalLamp(house, -1.6, -12.8, 0.6);
}

/**
 * Bound volumes of the paper along both walls of the narrow room by the gateway.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishArchive(house) {
  placeVolumes(house, 2.92, -6, -QUARTER, 6.65);
  placeVolumes(house, -0.07, -7.4, QUARTER, 3.8);
  placeTable(house, 1.6, -0.95, 0, [1.3, 0.7, 0.76]);
  pilePapers(house, 1.3, -0.95, 0.1, 0.76, 0.06);
  placeChair(house, 1.6, -1.6, 0);
  for (const Z of [-2, -6]) hangTinLamp(house, 1.4, Z, 0.7);
}

/**
 * Lays the floors and the ceilings, and puts everything in its place.
 *
 * @param {{office: Object, setting: Object, press: Object}} houses - from createOpenHouse
 */
export function furnishGjengangeren({ office, setting, press }) {
  const planks = { map: boardedSurface('#8b7455', 'rgba(40,28,18,.6)') };
  const lino = { colour: '#6f6a52' };
  const ceiling = { colour: '#ddd7c6' };
  layFloorAndCeiling(office, [-8.5, -0.1, -14.9, -1.7], lino, ceiling);
  layFloorAndCeiling(office, [-0.1, 3, -9.6, -1.75], planks, ceiling);
  layFloorAndCeiling(office, [0.1, 3, -1.75, -0.1], planks, ceiling);
  layFloorAndCeiling(setting, [5.5, 23.9, -9.6, -0.1], planks, {
    ...ceiling,
    beams: '#cfc8b6',
    spacing: 1.6,
  });
  layFloorAndCeiling(press, [19.1, 25.4, -22.9, -9.8], { colour: '#77756e' }, ceiling, {
    floor: press.look.floor,
    height: press.look.height,
  });
  furnishOfficeRoom(office);
  furnishEditor(office);
  furnishEditorial(office);
  furnishArchive(office);
  furnishWorkshops({ setting, press });
}

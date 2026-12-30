/**
 * @file The workshops of Gjengangeren: the hall, the machines that cast lines, the hand setters, the printers of forms,
 * and the room with the newspaper press, called «Rotasjonen».
 *
 * The jubilee issue of 14 April 1951 tells of all of them, and of the boys who fetched the bundles in the morning.
 * Where each room was in the house is assumed.
 */
import { hangBasin, hangClock, placeShelves, placeTable } from '../indoors/furniture.js';
import { placeOpalLamp } from '../indoors/office-furniture.js';
import { hangRoomSign } from '../indoors/station-things.js';
import { hangTinLamp, pilePapers, placeMakeUpTable, placeTypeStand } from './press-furniture.js';
import {
  placeCylinderPress,
  placeDuplexPress,
  placeGuillotine,
  placeLineCaster,
  placePaperRoll,
  placePlatenPress,
} from './press-machines.js';

/** A quarter of a turn. */
const TURN = Math.PI / 2;

/**
 * The hall, with the stairs up to the rooms of the merchants, which are not built.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishHall(house) {
  const { inner } = house;
  const wood = house.paint('#6b4a31', { roughness: 0.6 });
  const wall = house.paint('#dcd6c4');
  for (let i = 0; i < 15; i++) inner.box(1.05, 0.21 * (i + 1), 0.27, wood, 6.13, 0, -0.7 - i * 0.262);
  for (let i = 0; i < 6; i++) inner.box(0.04, 0.9, 0.04, wood, 6.68, 0.21 * (i * 2 + 1), -0.75 - i * 0.524);
  const rail = new THREE.BoxGeometry(0.06, 0.05, 3.6).rotateX(Math.atan(0.21 / 0.262));
  inner.add(rail, wood, 6.68, 2.2, -2.2);
  inner.box(0.06, 1.2, 4, wall, 5.62, 3.15, -2.6);
  house.block(6.13, -2.5, 0.7, 2.1);
  hangRoomSign(house, 7.6, -4.52, 0, 'Handelsstanden  2. etg.', 1.9);
  hangRoomSign(house, 10.02, -2.3, -TURN, 'Setteriet', 1.9);
  hangRoomSign(house, 9.75, -4.52, 0, 'Trykkeriet', 1.9);
  placeOpalLamp(house, 8.4, -2.4, 0.5);
}

/**
 * Three machines that cast lines, by the windows.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishMachineRoom(house) {
  for (const X of [11, 12.35, 13.7]) placeLineCaster(house, X, -1.1, Math.PI);
  for (const X of [11, 12.35, 13.7]) hangTinLamp(house, X, -1.75, 0.85);
  placeTable(house, 12.4, -4.15, 0, [1.7, 0.55, 0.85], { colour: '#5d452d' });
  const lead = house.paint('#8b8f92', { metalness: 0.5, roughness: 0.4 });
  for (let i = 0; i < 8; i++)
    house.inner.box(0.07, 0.05, 0.4, lead, 11.8 + (i % 4) * 0.09, 0.85 + (i > 3) * 0.05, -4.15);
  pilePapers(house, 12.9, -4.15, 0, 0.85, 0.03);
}

/**
 * The hand setters: rows of stands by the windows, tables for the pages, and shelves with blank material.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishSetting(house) {
  for (const X of [16.7, 19, 21.3])
    for (const Z of [-0.85, -1.85, -2.85]) {
      placeTypeStand(house, X - 0.3, Z, -TURN);
      placeTypeStand(house, X + 0.3, Z, TURN);
    }
  placeMakeUpTable(house, 17.2, -6.3, 4);
  placeMakeUpTable(house, 20.9, -6.3, 2);
  for (const X of [15.4, 17.9, 20.2, 22.6]) hangTinLamp(house, X, -1.9, 0.9);
  for (const X of [16.3, 18.1, 20.9]) hangTinLamp(house, X, -6.3, 1);
  placeShelves(house, 23.85, -3.6, -TURN, [3.2, 1.9, 0.34], {
    ...{ columns: 8, rows: 8, colour: '#5d452d' },
    papers: ['#7d8183', '#8f9395', '#66696b'],
  });
  hangClock(house, 23.86, -7.2, -TURN, 2.35);
  hangBasin(house, 23.86, -8.6, -TURN);
  placeTable(house, 17.8, -9.15, 0, [1.8, 0.6, 0.86], { colour: '#5d452d' });
  pilePapers(house, 17.4, -9.15, 0.1, 0.86, 0.06);
  hangRoomSign(house, 21, -9.52, 0, 'Rotasjonen', 2.5);
}

/**
 * The printers of forms, books and visiting cards.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishJobPrinting(house) {
  placeCylinderPress(house, 6.75, -7);
  placePlatenPress(house, 11.7, -5.6, Math.PI);
  placeGuillotine(house, 12.9, -8.7, Math.PI);
  placeTable(house, 10.95, -8.95, 0, [1.5, 0.75, 0.86], { colour: '#5d452d' });
  const paper = house.paint('#ded8c8');
  for (const [X, colour, tall] of [
    [10.5, '#ded8c8', 0.16],
    [10.95, '#c8d2c4', 0.1],
    [11.35, '#dccfa8', 0.22],
  ])
    house.inner.box(0.34, tall, 0.46, house.paint(colour), X, 0.86, -8.95);
  for (const [Z, tall] of [
    [-5.35, 0.7],
    [-8.5, 0.5],
  ]) {
    house.inner.box(0.75, 0.1, 0.9, house.paint('#6b563c'), 13.9, 0, Z);
    house.inner.box(0.64, tall, 0.8, paper, 13.9, 0.1, Z);
    house.block(13.9, Z, 0.5, 0.6);
  }
  for (const X of [6.9, 9.2, 11.7]) hangTinLamp(house, X, -7, 0.95);
}

/**
 * The room with the newspaper press, its rolls, and a table where the papers are counted into bundles.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishPressRoom(house) {
  placeDuplexPress(house, 22.7, -16.2);
  placePaperRoll(house, 24.3, -21.9, true);
  placePaperRoll(house, 24.3, -20.8, true);
  placePaperRoll(house, 24.85, -11, false);
  placeTable(house, 19.6, -11.6, TURN, [2.2, 0.75, 0.86], { colour: '#5d452d' });
  for (let i = 0; i < 4; i++) pilePapers(house, 19.6, -10.8 - i * 0.5, TURN, 0.86, 0.12 + (i % 3) * 0.12);
  // bundles with string, ready for the boys who fetch them
  const string = house.paint('#a58a5c');
  for (const [X, Z, thick] of [
    [19.55, -14.1, 0.36],
    [19.55, -14.55, 0.3],
    [19.95, -14.3, 0.3],
    [19.6, -22.3, 0.36],
    [20.1, -22.35, 0.3],
  ]) {
    pilePapers(house, X, Z, TURN, 0, thick);
    house.inner.box(0.31, thick + 0.012, 0.012, string, X, 0, Z);
    house.inner.box(0.012, thick + 0.012, 0.43, string, X, 0, Z);
  }
  for (const Z of [-11.6, -14.6, -17.8, -21]) for (const X of [20.4, 23.6]) hangTinLamp(house, X, Z, 0.75);
}

/**
 * Puts the machines and the furniture in the workshops.
 *
 * @param {{setting: Object, press: Object}} houses - from createOpenHouse
 */
export function furnishWorkshops({ setting, press }) {
  furnishHall(setting);
  furnishMachineRoom(setting);
  furnishSetting(setting);
  furnishJobPrinting(setting);
  furnishPressRoom(press);
}

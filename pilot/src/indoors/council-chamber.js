/**
 * @file The council chamber in the town hall, first used on 29 March 1960.
 *
 * The papers called it beautiful, and the 23 members sat in a horseshoe in front of the mayor (Tønsbergs Blad, 30
 * March 1960). No photo has been found. Which room it was follows from what the chief clerk said in 1970, and the
 * furniture is assumed after the council chambers in Vang, 1954, and Moelv, 1955.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { hangPicture, placeChair, placeTable, standHere } from './furniture.js';
import { placeOpalLamp } from './office-furniture.js';
import { chamberPicture } from './town-hall-pictures.js';

/** The horseshoe: the ends of the long tables along the house, their middles across it, and the closing table. */
const HORSESHOE = { from: -14.85, to: -8.55, window: 5.7, corridor: 2.9, end: -8.85 };

/** Metres between two seats. */
const SEAT = 0.63;

/** Colours: light table tops, dark legs, and the cloth on the chairs. */
const CHAMBER = { table: '#b08a5c', chair: '#6b4a30', cloth: '#58695c' };

/**
 * Furnishes the council chamber.
 *
 * @param {Object} house - the upper storey
 */
export function furnishChamber(house) {
  const { from, to, window: byWindow, corridor, end } = HORSESHOE;
  const table = { colour: CHAMBER.table };
  const [north, south, back] = [Math.PI / 2, -Math.PI / 2, Math.PI];
  const chair = (X, Z, turn, hasArms = false) =>
    placeChair(house, X, Z, turn, { colour: CHAMBER.chair, seat: CHAMBER.cloth, hasArms });
  const paper = indoorPaint(house.name, '#ece7d8');
  for (const [Z, turn, out] of [
    [byWindow, back, 1],
    [corridor, 0, -1],
  ]) {
    for (const part of [0, 1, 2]) {
      const length = (to - from) / 3;
      placeTable(house, from + (part + 0.5) * length, Z, 0, [length - 0.01, 0.6, 0.74], table);
    }
    for (let i = 0; i < 9; i++) {
      const X = -9.45 - i * SEAT;
      chair(X, Z + out * 0.52, turn);
      house.inner.box(0.21, 0.012, 0.3, paper, X, house.look.floor + 0.745, Z + out * 0.08);
    }
  }
  placeTable(house, end, (byWindow + corridor) / 2, north, [2.18, 0.6, 0.74], table);
  for (let i = 0; i < 5; i++) chair(end + 0.6, 5.5 - i * 0.6, south);
  // the mayor, with the deputy and the secretary, in front of a wall of wood
  placeTable(house, -15.38, 4.3, north, [2.5, 0.68, 0.76], { colour: '#8b5e3a' });
  for (const Z of [3.5, 4.3, 5.1]) chair(-16, Z, north, true);
  const { box } = standHere(house, -16.43, 4.3, north);
  const wood = indoorPaint(house.name, '#9a6d45', { roughness: 0.5 });
  for (let u = -2.4; u < 2.45; u += 0.2) box(0.188, 2.5, 0.03, wood, u, 0.14, 0.015);
  hangPicture(house, -16.39, 4.3, north, chamberPicture(), {
    width: 0.72,
    height: 0.95,
    y: 1.4,
    frame: '#7b5b34',
  });
  // the gavel, the carafe and the glasses
  box(0.05, 0.05, 0.12, wood, 0.2, 0.78, 1.0);
  const water = indoorPaint(house.name, '#dfe8e6', { roughness: 0.1, transparent: true, opacity: 0.55 });
  for (const [u, r, h] of [
    [-0.45, 0.05, 0.22],
    [-0.6, 0.03, 0.1],
    [-0.32, 0.03, 0.1],
  ])
    standHere(house, -15.3, 4.3, north).add(
      new THREE.CylinderGeometry(r, r, h, 12),
      water,
      u,
      0.76 + h / 2,
      0.1,
    );
  // the press, and chairs for those who listen
  placeTable(house, -6.75, 3.6, north, [0.9, 0.7, 0.74], table);
  chair(-6.35, 3.6, south);
  for (let i = 0; i < 4; i++) chair(-6.4, 4.7 + i * 0.6, south);
  for (const X of [-8.2, -10.8, -13.4]) for (const Z of [2.9, 5.6]) placeOpalLamp(house, X, Z, 0.45);
}

/**
 * @file The operating department on the third floor of Horten sykehus: two theatres with a room for boiling the
 * instruments between them, and the rooms around. What stood in each room is assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { hangBasin, placeChair, placeTable } from '../indoors/furniture.js';
import { placeCouch, placeGlassCabinet, placeStool } from './clinic-furniture.js';
import { tileTheatre } from './hospital-fittings.js';
import {
  hangScrubBasins,
  hangTheatreLamp,
  placeAnaesthesia,
  placeDrip,
  placeOperatingTable,
  placeSteriliser,
} from './theatre-furniture.js';
import { placeBed, placeNightTable, placeTrolley } from './ward-furniture.js';

/** Turns of things that stand against the west and the east wall of a room. */
const [TO_EAST, TO_WEST] = [Math.PI / 2, -Math.PI / 2];

/** Light wood, and grey-green cloth on the chairs. */
const LIGHT_WOOD = { colour: '#c9a577', seat: '#6f8b8f' };

/**
 * An operating theatre. The walls have green tiles that do not reflect the light.
 *
 * @param {Object} room - from hospital-rooms.js
 * @param {boolean} isLarge - is it the large one?
 */
export function furnishTheatre(room, isLarge) {
  const { house, x0, x1, wallZ, inward, inTurn } = room;
  tileTheatre(room);
  const X = (x0 + x1) / 2;
  const Z = wallZ + inward * 2.4;
  placeOperatingTable(house, X, Z, TO_EAST);
  hangTheatreLamp(house, X + 0.1, Z, isLarge ? 0.5 : 0.38);
  placeAnaesthesia(house, X - 1.75, Z + 0.55, TO_EAST);
  placeStool(house, X - 1.55, Z - 0.35);
  placeTrolley(house, X + 0.4, Z - 1.2, 0, { length: 1.1 });
  placeDrip(house, X - 0.6, Z + 0.9);
  placeGlassCabinet(house, x1 - 0.08, wallZ + inward * 1.3, TO_WEST, { width: isLarge ? 1.5 : 1 });
  if (isLarge) placeTrolley(house, x0 + 0.5, wallZ + inward * 0.8, inTurn);
}

/**
 * The room between the two theatres, where instruments were boiled and the surgeons washed.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishSterilising({ house, x0, x1, wallZ, inward, inTurn }) {
  placeSteriliser(house, x0 + 0.85, wallZ, inTurn);
  placeSteriliser(house, x0 + 1.85, wallZ, inTurn);
  hangScrubBasins(house, x1 - 0.08, wallZ + inward * 2.2, TO_WEST, 2);
  placeTrolley(house, x0 + 0.4, wallZ + inward * 2.4, TO_EAST, { load: 'linen' });
}

/**
 * The room where the patient was made ready.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishPreparation({ house, x0, x1, wallZ, nearZ, inward, inTurn }) {
  placeBed(house, x1 - 0.7, wallZ + inward * 1.4, 0, { blanket: '#e9e6db' });
  placeGlassCabinet(house, x0 + 0.08, wallZ + inward * 1.2, TO_EAST);
  hangScrubBasins(house, x1 - 0.08, nearZ - inward * 1.1, TO_WEST, 1);
  placeTrolley(house, x0 + 0.95, wallZ + inward * 0.35, inTurn);
}

/**
 * The room for plaster casts.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishPlaster({ house, x0, x1, wallZ, nearZ, inward, inTurn }) {
  const plaster = indoorPaint(house.name, '#ece8dc', { roughness: 0.95 });
  const { floor } = house.look;
  placeCouch(house, (x0 + x1) / 2 + 0.3, wallZ + inward * 1.9, inTurn);
  placeTable(house, x0 + 0.42, wallZ + inward * 1.3, TO_EAST, [1.6, 0.6, 0.82], LIGHT_WOOD);
  for (const v of [0.8, 1.15, 1.5]) {
    const roll = new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12);
    house.inner.add(roll, plaster, x0 + 0.4, floor + 0.9, wallZ + inward * v);
  }
  house.inner.add(
    new THREE.CylinderGeometry(0.17, 0.13, 0.26, 18),
    plaster,
    x0 + 0.4,
    floor + 0.13,
    wallZ + inward * 2.6,
  );
  hangBasin(house, x1 - 0.08, nearZ - inward * 1.6, TO_WEST);
}

/**
 * The room where the surgeons changed: a small table and four chairs, as told in 1954, and cupboards.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishChanging({ house, x0, x1, wallZ, nearZ, inward }) {
  const [X, Z] = [(x0 + x1) / 2, wallZ + inward * 1.6];
  placeTable(house, X, Z, 0, [0.8, 0.8, 0.72], LIGHT_WOOD);
  placeChair(house, X, Z - 0.7, 0, LIGHT_WOOD);
  placeChair(house, X, Z + 0.7, Math.PI, LIGHT_WOOD);
  placeChair(house, X - 0.7, Z, TO_EAST, LIGHT_WOOD);
  placeChair(house, X + 0.7, Z, TO_WEST, LIGHT_WOOD);
  for (let i = 0; i < 3; i++) placeLocker(house, x1 - 0.08, nearZ - inward * (0.7 + i * 0.5), TO_WEST);
}

/**
 * A narrow cupboard of steel for clothes.
 *
 * @param {Object} house - the storey
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 */
export function placeLocker(house, X, Z, turn) {
  const { floor } = house.look;
  const grey = indoorPaint(house.name, '#93a09a', { roughness: 0.5 });
  const dark = indoorPaint(house.name, '#4b5450', { metalness: 0.3 });
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  const box = (w, h, d, material, y, v) =>
    house.inner.box(w, h, d, material, X + sin * v, floor + y, Z + cos * v, 0, turn);
  box(0.48, 1.8, 0.46, grey, 0.08, 0.24);
  for (const y of [1.5, 1.57, 1.64]) box(0.2, 0.015, 0.01, dark, y, 0.475);
  box(0.02, 0.1, 0.02, dark, 1, 0.48);
  house.block(X + sin * 0.24, Z + cos * 0.24, 0.36, 0.36, floor);
}

/**
 * The room where patients woke up after an operation.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishRecovery({ house, x0, x1, wallZ, inward, inTurn }) {
  const count = Math.floor((x1 - x0 - 0.6) / 1.9);
  for (let i = 0; i < count; i++) {
    const X = x0 + 0.9 + i * 1.95;
    placeBed(house, X, wallZ + inward * 1.25, inTurn, { blanket: '#d8d3c3' });
    placeNightTable(house, X + 0.8, wallZ + inward * 0.4, inTurn, i);
    if (i % 2) placeDrip(house, X + 0.7, wallZ + inward * 1.2);
  }
}

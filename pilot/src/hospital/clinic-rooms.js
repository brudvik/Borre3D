/**
 * @file The rooms of the doctors in Horten sykehus: polyclinics, X-ray and laboratory on the first floor,
 * offices on the second, and the operating department on the third. What stood in each room is assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { hangBasin, placeBench, placeChair, placeShelves, placeTable } from '../indoors/furniture.js';
import { placeCabinet, placeDesk } from '../indoors/office-furniture.js';
import {
  hangEyeChart,
  hangFilmViewer,
  placeCouch,
  placeGlassCabinet,
  placeLabBench,
  placeScales,
  placeStool,
  placeXrayDesk,
  placeXrayTable,
} from './clinic-furniture.js';
import { hangLithograph } from './hospital-pictures.js';
import { placeArmchair, placeScreen, placeTrolley, wardPaint } from './ward-furniture.js';

/** Turns of things that stand against the west and the east wall of a room. */
const [FROM_WEST, FROM_EAST] = [Math.PI / 2, -Math.PI / 2];

/** Light wood, and grey-green cloth on the chairs. */
const BIRCH = { colour: '#c9a577', seat: '#6f8b8f' };

/**
 * The room of a doctor, with a desk by the window and a couch.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishConsulting({ house, x0, x1, wallZ, nearZ, inward, outTurn, inTurn }) {
  placeDesk(house, x0 + 0.95, wallZ + inward * 1.25, outTurn, { width: 1.3, colour: BIRCH.colour });
  placeChair(house, x0 + 0.95, wallZ + inward * 0.55, inTurn, { ...BIRCH, hasArms: true });
  placeChair(house, x0 + 0.6, wallZ + inward * 2.1, outTurn, BIRCH);
  placeCouch(house, x1 - 0.45, wallZ + inward * 1.6, inTurn);
  placeGlassCabinet(house, x1 - 0.08, nearZ - inward * 1.45, FROM_EAST);
  hangBasin(house, x0 + 0.08, nearZ - inward * 1.9, FROM_WEST);
}

/**
 * A room where patients undressed or had bandages changed.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishDressing({ house, x0, x1, wallZ, nearZ, inward, inTurn }) {
  placeCouch(house, x1 - 0.45, wallZ + inward * 1.5, inTurn);
  placeScreen(house, (x0 + x1) / 2 - 0.35, wallZ + inward * 2.5, 0);
  placeBench(house, x0 + 0.3, wallZ + inward * 1.2, FROM_WEST, 1.6);
  placeTrolley(house, x1 - 0.4, nearZ - inward * 1.5, FROM_EAST);
  hangEyeChart(house, x0 + 0.08, nearZ - inward * 1.8, FROM_WEST);
}

/**
 * The laboratory, with the shower that was opened by pulling a bar if clothes caught fire.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishLaboratory({ house, x0, x1, wallZ, nearZ, inward, inTurn }) {
  const { steel } = wardPaint(house);
  const { floor } = house.look;
  placeLabBench(house, (x0 + x1) / 2, wallZ + inward * 0.02, inTurn, x1 - x0 - 0.6);
  placeLabBench(house, x0 + 0.08, (wallZ + nearZ) / 2 + 0.1, FROM_WEST, 3);
  for (const X of [x0 + 2, x1 - 2]) placeStool(house, X, wallZ + inward * 1.05);
  placeGlassCabinet(house, x1 - 0.08, wallZ + inward * 2.6, FROM_EAST, { width: 1.3, load: 'bottles' });
  const [X, Z] = [x0 + 1.6, nearZ - inward * 0.4];
  house.inner.box(0.035, 0.7, 0.035, steel, X, floor + 2.15, Z);
  house.inner.add(new THREE.CylinderGeometry(0.05, 0.14, 0.1, 18), steel, X, floor + 2.12, Z);
  house.inner.box(0.01, 0.55, 0.01, steel, X + 0.22, floor + 1.6, Z);
  house.inner.box(0.24, 0.02, 0.02, steel, X + 0.22, floor + 1.6, Z);
}

/**
 * The X-ray room.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishXray({ house, x0, x1, nearZ, inward }) {
  placeXrayTable(house, x0 + 2.4, -3, 0);
  placeXrayDesk(house, x1 - 1.4, -1.7, FROM_WEST);
  placeScreen(house, x0 + 1.1, nearZ - inward * 0.7, 0);
  placeStool(house, x0 + 4.4, -4.6);
}

/**
 * The room where the doctors looked at the X-ray pictures.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishFilms({ house, x0, x1, wallZ, nearZ, inward, inTurn, outTurn }) {
  for (const X of [x0 + 1.6, x0 + 3]) hangFilmViewer(house, X, nearZ, outTurn);
  placeTable(house, x0 + 2.3, nearZ - inward * 0.55, 0, [2.8, 0.65, 0.78], BIRCH);
  for (const X of [x0 + 1.6, x0 + 3]) placeStool(house, X, nearZ - inward * 1.3);
  placeDesk(house, x1 - 2, wallZ + inward * 1.2, outTurn, { colour: BIRCH.colour, hasTypewriter: true });
  placeChair(house, x1 - 2, wallZ + inward * 0.5, inTurn, BIRCH);
  furnishFolders(house, x0 + 0.08, -2.2, FROM_WEST, 2.4);
}

/**
 * Shelves with folders from the floor up.
 *
 * @param {Object} house - the storey
 * @param {number} X - the middle of the back
 * @param {number} Z - the middle of the back
 * @param {number} turn - radians
 * @param {number} length - metres
 */
function furnishFolders(house, X, Z, turn, length) {
  placeShelves(house, X, Z, turn, [length, 2, 0.34], {
    columns: Math.round(length * 5),
    rows: 6,
    colour: '#c9a577',
    papers: ['#b99b62', '#8c7a55', '#a5543f', '#5f7469'],
  });
}

/**
 * The archive with the X-ray pictures.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishFilmArchive({ house, x0, x1, wallZ, inward, inTurn }) {
  for (const X of [x0 + 2.2, x0 + 5.4]) furnishFolders(house, X, wallZ + inward * 0.02, inTurn, 2.8);
  furnishFolders(house, x0 + 0.08, wallZ + inward * 2.6, FROM_WEST, 2.4);
  placeTable(house, x1 - 2.6, wallZ + inward * 2.4, 0, [1.4, 0.8, 0.76], BIRCH);
}

/**
 * An office, with a desk, a cabinet and a picture.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishHospitalOffice({ house, x0, x1, wallZ, nearZ, inward, inTurn, outTurn }) {
  const X = Math.min((x0 + x1) / 2, x0 + 2);
  placeDesk(house, X, wallZ + inward * 1.5, outTurn, { colour: BIRCH.colour, hasTypewriter: x0 > 5 });
  placeChair(house, X, wallZ + inward * 0.75, inTurn, { ...BIRCH, hasArms: true });
  placeChair(house, X + 0.2, wallZ + inward * 2.35, outTurn, BIRCH);
  placeCabinet(house, x1 - 0.08, wallZ + inward * 3, FROM_EAST);
  placeCabinet(house, x1 - 0.08, wallZ + inward * 3.5, FROM_EAST);
  hangLithograph(house, x0 + 0.09, nearZ - inward * 2.4, FROM_WEST, Math.round(x0));
  if (x1 - x0 < 5) return;
  placeArmchair(house, x1 - 2, wallZ + inward * 1.4, FROM_EAST, '#a5543f');
  placeArmchair(house, x1 - 1, wallZ + inward * 2.4, Math.PI + 0.5, '#8a9a6a');
}

/**
 * The pharmacy, with bottles in glass cabinets.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishPharmacy({ house, x0, x1, wallZ, inward, inTurn }) {
  for (const Z of [1.2, 2.7])
    placeGlassCabinet(house, x1 - 0.08, wallZ + inward * Z, FROM_EAST, { width: 1.3, load: 'bottles' });
  placeGlassCabinet(house, x0 + 0.08, wallZ + inward * 1.6, FROM_WEST, { width: 1.5, load: 'bottles' });
  placeLabBench(house, (x0 + x1) / 2, wallZ + inward * 0.02, inTurn, 2);
}

/**
 * The room where patients were received, with a bath.
 *
 * @param {Object} room - from hospital-rooms.js
 */
export function furnishReception({ house, x0, x1, wallZ, nearZ, inward, inTurn }) {
  placeBath(house, x1 - 0.55, wallZ + inward * 1.2, 0);
  placeScales(house, x0 + 0.45, wallZ + inward * 0.6, inTurn);
  placeScreen(house, x1 - 1.6, wallZ + inward * 2.6, 0);
  placeTrolley(house, x0 + 0.4, wallZ + inward * 2.2, FROM_WEST, { load: 'linen' });
  hangBasin(house, x1 - 0.08, nearZ - inward * 1.2, FROM_EAST);
}

/**
 * A bathtub on feet, along Z.
 *
 * @param {Object} house - the storey
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function placeBath(house, X, Z) {
  const { enamel, steel } = wardPaint(house);
  const { floor } = house.look;
  for (const e of [-1, 1]) {
    house.inner.box(0.05, 0.42, 1.7, enamel, X + e * 0.34, floor + 0.14, Z);
    house.inner.box(0.09, 0.04, 1.78, enamel, X + e * 0.35, floor + 0.55, Z);
    house.inner.box(0.7, 0.42, 0.05, enamel, X, floor + 0.14, Z + e * 0.85);
    house.inner.box(0.74, 0.04, 0.09, enamel, X, floor + 0.55, Z + e * 0.86);
    for (const v of [-0.65, 0.65]) house.inner.box(0.06, 0.15, 0.06, steel, X + e * 0.28, floor, Z + v);
    house.inner.box(0.03, 0.1, 0.12, steel, X + e * 0.08, floor + 0.62, Z - 0.8);
  }
  house.inner.box(0.68, 0.05, 1.7, enamel, X, floor + 0.13, Z);
  house.inner.box(
    0.6,
    0.01,
    1.62,
    indoorPaint(house.name, '#b8cdd0', { roughness: 0.08 }),
    X,
    floor + 0.38,
    Z,
  );
  house.block(X, Z, 0.55, 1.05, floor);
}

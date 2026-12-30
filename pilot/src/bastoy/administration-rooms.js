/**
 * @file The dining hall of the school on Bastøy: a floor of grey squares, square columns, long tables for the boys, and
 * the hatch to the kitchen. The room follows a photo in Statsbygg's protection plan, and the furniture is assumed.
 */
import { lampGlobe } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { hangClock, layFloorAndCeiling, placeTable, standHere } from '../indoors/furniture.js';
import { DINING_HALL, SOUTH_BAY, STAIR_DOOR, WINDOW_PLACES, WINDOW_ROWS } from './administration-plan.js';

/** Where the long tables stand, and their size. */
const LONG_TABLES = { X: [-4.95, -0.6], Z: [1.6, 4.7, 7.8, 10.9], size: [2.6, 0.78, 0.75] };

/**
 * Two squares by two of grey linoleum, repeated for each metre.
 */
function squaredFloor() {
  const map = canvasTexture(128, 128, (c) => {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = (i + (i >> 1)) % 2 ? '#9a9588' : '#57534b';
      c.fillRect((i % 2) * 64, (i >> 1) * 64, 64, 64);
    }
    c.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 0; i < 260; i++) c.fillRect((i * 37) % 128, (i * 61) % 128, 2, 1);
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

/**
 * A long bench without a back.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} length - metres
 */
function placeLongBench(house, X, Z, length) {
  const wood = house.paint('#8a6238', { roughness: 0.6 });
  const { box } = standHere(house, X, Z, 0);
  box(length, 0.04, 0.28, wood, 0, 0.42, 0);
  for (const e of [-1, 1]) box(0.05, 0.42, 0.24, wood, e * (length / 2 - 0.25), 0, 0);
  box(length - 0.5, 0.08, 0.03, wood, 0, 0.2, 0);
}

/**
 * Plates, mugs, a jug of milk and a basket of bread on a table.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of the table
 * @param {number} Z - the middle of the table
 */
function layTable(house, X, Z) {
  const [length, , height] = LONG_TABLES.size;
  const { box, add } = standHere(house, X, Z, 0);
  const china = house.paint('#e9e7dd', { roughness: 0.35 });
  const steel = house.paint('#a9adab', { metalness: 0.6, roughness: 0.35 });
  const mug = new THREE.CylinderGeometry(0.038, 0.034, 0.085, 12);
  const plate = new THREE.CylinderGeometry(0.105, 0.07, 0.016, 18);
  for (let i = 0; i < 4; i++)
    for (const e of [-1, 1]) {
      const u = -length / 2 + 0.4 + (i * (length - 0.8)) / 3;
      add(plate.clone(), china, u, height + 0.009, e * 0.23);
      add(mug.clone(), china, u + 0.15, height + 0.043, e * 0.13);
      box(0.016, 0.004, 0.17, steel, u - 0.14, height, e * 0.23);
    }
  add(new THREE.CylinderGeometry(0.06, 0.085, 0.22, 14), steel, 0.18, height + 0.11, 0);
  box(0.3, 0.07, 0.17, house.paint('#a98552'), -0.35, height, 0);
  for (let i = 0; i < 5; i++)
    box(0.025, 0.09, 0.12, house.paint('#9a6a3c'), -0.45 + i * 0.05, height + 0.03, 0);
}

/**
 * A square column, painted like the walls.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
function placeColumn(house, X, Z) {
  const { inner } = house;
  const { height } = DINING_HALL;
  inner.box(0.4, 0.14, 0.4, house.paint('#3d3a36'), X, 0, Z);
  inner.box(0.36, 2.2, 0.36, house.paint('#d9b9a0'), X, 0.1, Z);
  inner.box(0.42, 0.09, 0.42, house.paint('#8f8b7e'), X, 2.3, Z);
  inner.box(0.34, height - 2.39, 0.34, house.paint('#b9b8ab'), X, 2.39, Z);
  house.block(X, Z, 0.32, 0.32);
}

/**
 * The hatch to the kitchen, with a shelf, a pot and a pile of plates.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishHatch(house) {
  const { inner } = house;
  const { x1 } = DINING_HALL;
  const steel = house.paint('#a3a8a6', { metalness: 0.65, roughness: 0.35 });
  inner.box(0.62, 0.05, 2.7, steel, x1 - 0.12, 1, 6);
  // the kitchen is not built: a white tiled wall close behind the hatch
  inner.box(0.04, 1.2, 2.7, house.paint('#dcdcd2', { kind: 5 }), x1 + 0.75, 1, 6);
  for (const Z of [4.64, 7.36]) inner.box(0.75, 1.2, 0.04, house.paint('#cfcabb'), x1 + 0.4, 1, Z);
  inner.box(0.75, 0.04, 2.7, steel, x1 + 0.4, 1, 6);
  inner.box(0.75, 0.04, 2.7, house.paint('#cfcabb'), x1 + 0.4, 2.16, 6);
  inner.add(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 20), steel, x1 + 0.3, 1.22, 5.3);
  inner.add(new THREE.CylinderGeometry(0.17, 0.16, 0.26, 20), steel, x1 + 0.35, 1.18, 5.95);
  const china = house.paint('#e9e7dd', { roughness: 0.35 });
  for (const Z of [6.5, 6.78])
    inner.add(new THREE.CylinderGeometry(0.11, 0.1, 0.2, 18), china, x1 - 0.1, 1.15, Z);
}

/**
 * Curtains on both sides of a window in the west wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} Z - the middle of the window
 */
function hangHallCurtains(house, Z) {
  const { inner } = house;
  const cloth = house.paint('#b9675a', { roughness: 1 });
  const X = DINING_HALL.x0 + 0.17;
  for (const e of [-1, 1])
    for (let i = 0; i < 4; i++)
      inner.box(i % 2 ? 0.05 : 0.08, 1.75, 0.085, cloth, X, 0.85, Z + e * (0.42 + i * 0.08));
  inner.box(0.03, 0.03, 1.5, house.paint('#7b6a4a', { metalness: 0.5 }), X, 2.61, Z);
  inner.box(0.16, 0.04, 1.4, house.paint('#d8d3c4'), X - 0.02, WINDOW_ROWS.ground[0] - 0.04, Z);
}

/**
 * Furnishes the hall and the lobby.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishDiningHall(house) {
  const { x0, x1, z0, z1, height, columns } = DINING_HALL;
  layFloorAndCeiling(house, [x0, x1, z0, z1], { map: squaredFloor() }, { colour: '#dedbd0' });
  const lobby = [SOUTH_BAY.x0 + 0.4, SOUTH_BAY.x1, z1, SOUTH_BAY.z];
  layFloorAndCeiling(house, lobby, { colour: '#6f4a38' }, { colour: '#dedbd0' });
  for (const Z of columns) placeColumn(house, (x0 + x1) / 2, Z);
  const [length, depth] = LONG_TABLES.size;
  for (const X of LONG_TABLES.X)
    for (const Z of LONG_TABLES.Z) {
      placeTable(house, X, Z, 0, LONG_TABLES.size, { colour: '#9a7448' });
      layTable(house, X, Z);
      for (const e of [-1, 1]) placeLongBench(house, X, Z + e * (depth / 2 + 0.24), length);
    }
  for (const Z of WINDOW_PLACES.main) hangHallCurtains(house, Z);
  furnishHatch(house);
  hangClock(house, -4.6, z0 + 0.08, 0, 2.9);
  const metal = house.paint('#8b8a80', { metalness: 0.5 });
  const shade = new THREE.SphereGeometry(0.27, 20, 8, 0, 2 * Math.PI, Math.PI / 2, Math.PI / 2);
  for (const X of LONG_TABLES.X)
    for (const Z of [2.9, 9.2]) {
      house.inner.add(shade.clone(), lampGlobe(house.name), X, height - 0.95, Z);
      house.inner.box(0.02, 1.05, 0.02, metal, X, height - 1.1, Z);
    }
  // pegs in the lobby
  const wood = house.paint('#5a3822');
  house.inner.box(0.03, 0.12, 2, wood, SOUTH_BAY.x1 - 0.24, 1.55, 15.8);
  for (let i = 0; i < 9; i++)
    house.inner.box(0.1, 0.03, 0.03, metal, SOUTH_BAY.x1 - 0.29, 1.58, 14.95 + i * 0.21);
  house.inner.box(1.2, 0.02, 0.7, house.paint('#54493c', { roughness: 1 }), STAIR_DOOR.u, 0.005, 16.6);
}

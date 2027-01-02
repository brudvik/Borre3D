/**
 * @file The tools and the stands in the hangars: benches under the windows, platforms with stairs, drums, bottles and a
 * small tractor. Everything here is assumed, after what an aircraft works needs.
 */
import { hangClock, hangPicture, standHere } from '../../indoors/furniture.js';
import { canvasTexture } from '../../core/materials.js';
import { indoorPicture } from '../../core/indoor-light.js';
import { HANGAR_WITHIN } from './hangar-plan.js';
import { standWheel } from './aircraft-shapes.js';

/**
 * A work bench with a vice, drawers and a board of tools above it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn in radians, at its back
 * @param {boolean} hasBoard - is there a board of tools above it?
 */
function placeWorkBench(house, [X, Z, turn], hasBoard) {
  const stand = standHere(house, X, Z, turn);
  const wood = house.paint('#9a7448');
  const steel = house.paint('#5d6b66', { roughness: 0.6 });
  const iron = house.paint('#3b3f42', { roughness: 0.5 });
  stand.box(3.4, 0.07, 0.8, wood, 0, 0.85, 0.45);
  for (const u of [-1.5, 1.5]) for (const v of [0.12, 0.78]) stand.box(0.08, 0.85, 0.08, steel, u, 0, v);
  stand.box(3, 0.04, 0.6, wood, 0, 0.25, 0.42);
  for (let i = 0; i < 3; i++) {
    stand.box(0.8, 0.17, 0.04, steel, 0.9, 0.3 + i * 0.18, 0.8);
    stand.box(0.14, 0.03, 0.03, iron, 0.9, 0.37 + i * 0.18, 0.83);
  }
  stand.box(0.14, 0.2, 0.3, iron, -1.2, 0.92, 0.7);
  stand.box(0.05, 0.04, 0.35, iron, -1.2, 1.02, 0.86);
  for (let i = 0; i < 5; i++)
    stand.box(0.22 - i * 0.03, 0.05, 0.12, i % 2 ? iron : steel, -0.5 + i * 0.35, 0.92, 0.35);
  if (hasBoard) {
    stand.box(2.6, 0.9, 0.04, house.paint('#b9ad8f'), 0, 1.25 + 0.15, 0.03);
    for (let i = 0; i < 11; i++) {
      const long = 0.2 + ((i * 7) % 5) * 0.07;
      stand.box(0.035, long, 0.02, iron, -1.15 + i * 0.23, 2.15 - long, 0.07);
      stand.box(0.075, 0.07, 0.025, i % 3 ? iron : wood, -1.15 + i * 0.23, 2.15 - long - 0.03, 0.07);
    }
  }
  stand.block(1.75, 0.45, 0, 0.45);
}

/**
 * A platform on wheels for work high up, with a stair and a rail.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn in radians
 * @param {number} high - height of the deck
 */
function rollPlatform(house, [X, Z, turn], high) {
  const stand = standHere(house, X, Z, turn);
  const yellow = house.paint('#c39a35', { roughness: 0.6 });
  const wood = house.paint('#9c8157');
  const looks = { tyre: house.paint('#25272a'), hub: yellow };
  for (const u of [-0.9, 0.9])
    for (const v of [-0.55, 0.55]) {
      stand.box(0.06, high + 1, 0.06, yellow, u, 0.15, v);
      standWheel(stand, [u, v * 1.1, 0.12, 0.06], looks);
    }
  stand.box(1.95, 0.06, 1.25, wood, 0, high, 0);
  for (const y of [high * 0.45, high + 0.5, high + 1.08])
    for (const v of [-0.55, 0.55]) stand.box(1.85, 0.045, 0.045, yellow, 0, y, v);
  for (const y of [high + 0.5, high + 1.08]) stand.box(0.045, 0.045, 1.1, yellow, 0.9, y, 0);
  // the stair leans on the end
  const steps = Math.round(high / 0.26);
  const reach = high * 0.62;
  for (let i = 1; i <= steps; i++)
    stand.box(0.2, 0.035, 0.7, wood, -0.95 - reach * (1 - i / steps), (i * high) / steps - 0.02, 0);
  const rail = new THREE.BoxGeometry(Math.hypot(high, reach), 0.1, 0.04).rotateZ(Math.atan2(high, reach));
  for (const v of [-0.36, 0.36]) stand.add(rail.clone(), yellow, -0.95 - reach / 2, high / 2, v);
  stand.block(1 + reach / 2, 0.68, -reach / 2, 0);
}

/**
 * A round drum for oil.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {string} colour - of the drum
 */
function standDrum(house, X, Z, colour) {
  const paintOf = house.paint(colour, { roughness: 0.6 });
  house.inner.add(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 22), paintOf, X, 0.44, Z);
  for (const y of [0.02, 0.3, 0.58, 0.86])
    house.inner.add(new THREE.TorusGeometry(0.29, 0.015, 6, 22).rotateX(Math.PI / 2), paintOf, X, y, Z);
  house.block(X, Z, 0.3, 0.3, 0, 0.9);
}

/**
 * A rack with bottles of gas.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
function rackBottles(house, X, Z) {
  ['#5c7a8c', '#5c7a8c', '#8c4b3d', '#6d6f6a'].forEach((colour, i) => {
    const at = Z + (i - 1.5) * 0.3;
    house.inner.add(
      new THREE.CylinderGeometry(0.115, 0.115, 1.35, 16),
      house.paint(colour, { roughness: 0.5 }),
      X,
      0.68,
      at,
    );
    house.inner.add(
      new THREE.SphereGeometry(0.115, 14, 8),
      house.paint(colour, { roughness: 0.5 }),
      X,
      1.35,
      at,
    );
    house.inner.box(0.06, 0.14, 0.06, house.paint('#b08f45', { roughness: 0.4 }), X, 1.44, at);
  });
  house.inner.box(0.03, 0.05, 1.3, house.paint('#3b3f42'), X - 0.14, 1, Z);
  house.block(X, Z, 0.18, 0.65);
}

/**
 * A small grey tractor that pulls the aeroplanes, with its bar.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn in radians
 */
function parkTug(house, [X, Z, turn]) {
  const stand = standHere(house, X, Z, turn);
  const body = house.paint('#8f948c', { roughness: 0.5 });
  const dark = house.paint('#33373a', { roughness: 0.6 });
  const looks = { tyre: house.paint('#25272a'), hub: house.paint('#b5483a', { roughness: 0.6 }) };
  stand.box(1.5, 0.5, 0.62, body, 0.55, 0.62, 0);
  stand.box(0.05, 0.42, 0.5, dark, 1.32, 0.65, 0);
  stand.box(1.1, 0.14, 0.9, dark, -0.6, 0.55, 0);
  stand.box(0.45, 0.1, 0.45, dark, -0.75, 0.95, 0);
  stand.box(0.08, 0.4, 0.45, dark, -1, 1, 0);
  stand.add(new THREE.TorusGeometry(0.2, 0.02, 8, 22).rotateY(Math.PI / 2).rotateZ(0.5), dark, -0.1, 1.35, 0);
  stand.box(0.04, 0.4, 0.04, dark, 0, 1, 0);
  for (const v of [-0.58, 0.58]) {
    standWheel(stand, [-0.8, v, 0.52, 0.26], looks);
    standWheel(stand, [0.95, v * 0.9, 0.3, 0.16], looks);
    stand.box(0.85, 0.06, 0.26, body, -0.8, 1.08, v);
  }
  stand.box(2.6, 0.08, 0.08, house.paint('#c39a35'), -2.5, 0.35, 0);
  stand.block(1.5, 0.75);
}

/**
 * A sign with black letters.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn in radians
 * @param {string} text - what it says
 */
function hangHangarSign(house, [X, Z, turn], text) {
  const map = canvasTexture(512, 128, (c, w, h) => {
    c.fillStyle = '#e9e2c8';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8f2f28';
    c.lineWidth = 10;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#8f2f28';
    c.font = '700 58px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, w / 2, h / 2 + 3, w - 60);
  });
  indoorPicture(house.name, map);
  hangPicture(house, X, Z, turn, map, { width: 1.9, height: 0.48, y: 2.7 });
}

/**
 * Puts the tools along the walls and the stands around the aeroplanes.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} deep - half the way from the doors to the back wall
 * @param {{platforms: number[][], tug: number[]}} layout - platforms as X, Z, turn and height, and the tractor
 */
export function furnishHangar(house, deep, { platforms, tug }) {
  const back = deep - 0.45;
  [-15, -10, -5, 5, 10, 15].forEach((X) => placeWorkBench(house, [X, back, Math.PI], false));
  const wall = HANGAR_WITHIN - 0.08;
  for (const Z of [-3, 2, 7]) placeWorkBench(house, [-wall, Z, Math.PI / 2], true);
  for (const [X, Z, turn, high] of platforms) rollPlatform(house, [X, Z, turn], high);
  ['#3f6a58', '#3f6a58', '#8c4b3d', '#4b5a72'].forEach((colour, i) =>
    standDrum(house, wall - 0.5, -deep + 3 + i * 0.72, colour),
  );
  rackBottles(house, wall - 0.4, 0);
  parkTug(house, tug);
  // extinguishers by the doors
  const red = house.paint('#a5332b', { roughness: 0.45 });
  for (const X of [-wall + 0.12, wall - 0.12]) {
    house.inner.add(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 16), red, X, 1.1, -deep + 1.9);
    house.inner.box(0.06, 0.1, 0.06, house.paint('#33373a'), X, 1.38, -deep + 1.9);
  }
  hangClock(house, 0, back + 0.02, Math.PI, 6.6);
  // in the middle between two ribs of steel, which are a sixth of the hall apart
  const middle = (bay) => -deep + 0.9 + ((bay + 0.5) * (2 * deep - 2.2)) / 6;
  hangHangarSign(house, [-wall + 0.02, middle(0), Math.PI / 2], 'RØYKING FORBUDT');
  hangHangarSign(house, [wall - 0.02, middle(4), -Math.PI / 2], 'RØYKING FORBUDT');
}

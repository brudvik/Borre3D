/**
 * @file The FINA station of Ryes Auto Service at Apenes: the wide openings towards the upper yard, the two rows of
 * pumps with their tall lamps, and the round sign. The walls are in `data/horten/384.json`.
 *
 * The looks are from Widerøe's colour photo of 19 July 1960 (002408), and the places from the aerial photo of 18 May
 * 1964. The outer row of pumps is only in the newer one. That it had two pumps, that they were blue as well, and what
 * the sign said, is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { startHouse } from './drawn-house.js';

/** The blue of the pumps. */
const FINA_BLUE = paint('#3d6d9c', { roughness: 0.4 });

/** The angle of the station and its rows of pumps, in radians. */
const APENES_ANGLE = -0.82;

/** The rows: the middle in metres east and north, the length, and where pumps and lamps stand along it. */
const PUMP_ROWS = [
  { at: [161.3, 4962], length: 5, pumps: [-1.1, 0, 1.1], lamps: [-2.2, 2.2], sign: -2.2 },
  { at: [166, 4965.2], length: 7.6, pumps: [-0.8, 0.9], lamps: [-3.4, 3.4] },
];

/** Openings in the wall towards the upper yard: from, to, and whether the door is closed. Z is negative at the road. */
const YARD_OPENINGS = [
  [-4.7, -0.9, true],
  [-0.2, 4.4, false],
];

/** The small, round things on the upper yard, drawn as oil drums: metres east and north. */
const OIL_DRUMS = [
  [165.7, 4939.3],
  [167.7, 4939.9],
  [169.3, 4938.4],
  [163.2, 4935.3],
];

/** The openings of the upper storey, in white frames, towards the yard where cars were standing in 1960. */
function openWorkshop() {
  const { build, length } = startHouse('HORTEN-384');
  const [floor, high, face] = [3.65, 3, length / 2];
  const [closed, dark] = [paint('#cfc6ae', { kind: 1 }), paint('#1d2023')];
  for (const [from, to, isClosed] of YARD_OPENINGS) {
    const [middle, wide] = [(from + to) / 2, to - from];
    build.box(0.1, high, wide, isClosed ? closed : dark, face, floor, middle);
    build.box(0.24, 0.25, wide + 0.5, whitePaint, face, floor + high, middle);
    for (const Z of [from - 0.12, to + 0.12]) build.box(0.24, high, 0.25, whitePaint, face, floor, Z);
  }
}

/**
 * A blue pump with a white dial on both sides, and a hose.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the row
 */
function placeApenesPump(build, X) {
  build.box(0.52, 1.55, 0.4, FINA_BLUE, X, 0.12, 0);
  for (const side of [-1, 1]) build.box(0.36, 0.3, 0.03, whitePaint, X, 1.2, side * 0.205);
  build.box(0.05, 1, 0.06, paint('#1d1e20'), X + 0.3, 0.4, 0);
}

/**
 * A tall, white lamp post that bends at the top, along the row.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the row
 */
function raiseApenesLamp(build, X) {
  build.add(new THREE.CylinderGeometry(0.06, 0.085, 4.9, 10), whitePaint, X, 2.55, 0);
  const bend = new THREE.TorusGeometry(1.5, 0.055, 8, 10, Math.PI / 3).rotateY(Math.PI);
  build.add(bend, whitePaint, X + 1.5, 5, 0);
  const arm = new THREE.BoxGeometry(0.9, 0.12, 0.26).rotateZ(Math.PI / 6);
  build.add(arm, whitePaint, X + 1.12, 6.52, 0);
}

/**
 * The round, white sign on one of the lamps.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the row
 */
function hangApenesSign(build, X) {
  const map = canvasTexture(256, 256, (c) => {
    c.fillStyle = '#f2f0e8';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#27508a';
    c.font = '800 84px Arial,sans-serif';
    c.textAlign = 'center';
    c.fillText('FINA', 128, 158);
  });
  const face = standardMaterial({ map, roughness: 0.45 });
  build.add(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 28).rotateX(Math.PI / 2), whitePaint, X, 4.7, 0.16);
  for (const side of [-1, 1])
    build.add(new THREE.CircleGeometry(0.6, 28), face, X, 4.7, 0.16 + side * 0.07, 0, side < 0 ? Math.PI : 0);
}

/** Builds what the file of the house cannot tell. */
export function buildApenesStation() {
  openWorkshop();
  for (const { at, length, pumps, lamps, sign } of PUMP_ROWS) {
    const build = createBuilder(...at, groundHeight(...at), APENES_ANGLE, sharedTile(...at));
    build.box(length, 0.42, 0.9, foundationStone, 0, -0.3, 0);
    for (const X of pumps) placeApenesPump(build, X);
    for (const X of lamps) raiseApenesLamp(build, X);
    if (sign) hangApenesSign(build, sign);
    build.obstruct(0, 0, length / 2, 0.5);
  }
  const steel = paint('#7b7a70', { roughness: 0.6 });
  for (const at of OIL_DRUMS) {
    const build = createBuilder(...at, groundHeight(...at), 0, sharedTile(...at));
    build.add(new THREE.CylinderGeometry(0.29, 0.29, 0.86, 20), steel, 0, 0.42, 0);
    for (const high of [0.02, 0.3, 0.56, 0.84])
      build.add(new THREE.CylinderGeometry(0.305, 0.305, 0.025, 20), steel, 0, high, 0);
    build.obstruct(0, 0, 0.4, 0.4);
  }
}

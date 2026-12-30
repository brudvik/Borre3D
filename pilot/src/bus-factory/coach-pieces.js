/**
 * @file Pieces of buses that are made beside the line: roofs and sides on trestles, fronts of glass fibre with their
 * moulds, seats and window panes.
 *
 * Roofs on trestles lay in the yard on Widerøe's photo of 17 September 1956. Borreminne 1996, page 45, tells of the
 * department for plastic, which made fronts, backs and steps from 1957, and page 48 of the one for seats. How it
 * looked in them is assumed.
 */
import { bendPanel, endCurve } from '../bus/bus-shapes.js';
import { createBuilder } from '../core/builder.js';
import { standHere } from '../indoors/furniture.js';
import { barBetween, COACH } from './coach-chassis.js';
import { addRoofRibs } from './coach-frame.js';
import { sheetRoof } from './coach-skin.js';

/**
 * A roof on low trestles, with some of its sheets riveted on.
 *
 * @param {Map} parts - materials and geometries that the buses share
 * @param {Function} paint - makes the paint, indoors or outdoors
 * @param {number[]} place - metres east and north, height of the floor, and direction in radians
 * @param {{sheeted: number[], reach: number[]}} [look] - X from and to of the sheets, and of the arches
 */
export function placeRoofOnTrestles(parts, paint, [x, y, z, angle], { sheeted, reach = [-4.72, 4.5] } = {}) {
  const lift = 0.78;
  const build = createBuilder(x, y, z + lift - COACH.eaves, angle, parts);
  addRoofRibs({ build, paint }, reach);
  if (sheeted) {
    const bare = paint('#b4b9ba', { metalness: 0.55, roughness: 0.4, side: 2 });
    sheetRoof(build, bare, sheeted, 0.02);
  }
  const wood = paint('#84704f', { roughness: 0.85 });
  const floor = COACH.eaves - lift;
  const count = Math.max(2, Math.round((reach[1] - reach[0]) / 3));
  for (let i = 0; i < count; i++) {
    const X = reach[0] + 0.7 + (i / (count - 1)) * (reach[1] - reach[0] - 1.4);
    build.box(0.1, 0.1, 2.7, wood, X, COACH.eaves - 0.16, 0);
    for (const e of [-1, 1])
      for (const u of [-0.24, 0.24])
        barBetween(build, wood, [X, COACH.eaves - 0.12, e], [X + u, floor, e * 1.08], 0.06);
  }
}

/**
 * The frame of one side, lying on trestles while it is put together.
 *
 * @param {Map} parts - materials and geometries that the buses share
 * @param {Function} paint - makes the paint, indoors or outdoors
 * @param {number[]} place - metres east and north, height of the floor, and direction in radians
 */
export function placeSideFrame(parts, paint, [x, y, z, angle]) {
  const build = createBuilder(x, y, z, angle, parts);
  const metal = paint('#b9bfc0', { metalness: 0.5, roughness: 0.42 });
  const wood = paint('#84704f', { roughness: 0.85 });
  const high = 0.86;
  for (const v of [-0.95, -0.02, 0.06, 0.9]) build.box(9.3, 0.045, 0.045, metal, 0, high, v);
  for (let i = 0; i < 8; i++) {
    const X = -4.2 + i * 1.2;
    build.box(0.045, 0.045, 1.9, metal, X, high + 0.03, 0);
    if (i)
      barBetween(
        build,
        metal,
        [X - 1.2, high + 0.03, i % 2 ? -0.02 : -0.95],
        [X, high + 0.03, i % 2 ? -0.95 : -0.02],
      );
  }
  for (const X of [-3.6, -1.2, 1.2, 3.6]) {
    build.box(0.1, 0.09, 2.1, wood, X, high - 0.09, 0);
    for (const e of [-1, 1])
      for (const u of [-0.22, 0.22])
        barBetween(build, wood, [X, high - 0.05, e * 0.8], [X + u, 0, e * 0.92], 0.06);
  }
}

/**
 * A front of glass fibre on a stand, or the mould that it was laid up in.
 *
 * @param {Map} parts - materials and geometries that the buses share
 * @param {Function} paint - makes the paint, indoors or outdoors
 * @param {number[]} place - metres east and north, height of the floor, and direction in radians
 * @param {boolean} [isMould] - dark and polished, with a frame of wood
 */
export function placeFibreFront(parts, paint, [x, y, z, angle], isMould = false) {
  const build = createBuilder(x, y, z, angle, parts);
  const skin = isMould
    ? paint('#4d3a2c', { roughness: 0.25, side: 2 })
    : paint('#c9c4a4', { roughness: 0.5, side: 2 });
  const wood = paint('#84704f', { roughness: 0.85 });
  const curve = endCurve(1, 0, COACH).map(([X, Z]) => [X - COACH.half + 0.3, Z]);
  bendPanel(build, curve, 0.4, 1.4, skin);
  bendPanel(build, curve, 2.05, 2.3, skin);
  for (const part of [curve.slice(0, 5), curve.slice(-5), curve.slice(13, 16)])
    bendPanel(build, part, 1.4, 2.05, skin);
  for (const Z of [-1.05, 0, 1.05]) {
    build.box(0.07, isMould ? 2.3 : 0.42, 0.07, wood, 0.1, 0, Z);
    build.box(0.8, 0.07, 0.07, wood, -0.1, 0, Z);
  }
  build.box(0.07, 0.07, 2.3, wood, 0.1, 0.38, 0);
}

/**
 * Seats for two in rows, some with bare frames and some covered.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the first of them
 * @param {number} Z - the first of them
 * @param {number} turn - radians
 * @param {number} count - how many
 */
export function placeSeatRow(house, X, Z, turn, count) {
  const { box, block } = standHere(house, X, Z, turn);
  const metal = house.paint('#b5b7b0', { metalness: 0.5, roughness: 0.35 });
  const ply = house.paint('#a98a5c', { roughness: 0.8 });
  const hides = ['#7b2f2a', '#7b2f2a', '#2f4a6b'].map((colour) => house.paint(colour, { roughness: 0.5 }));
  for (let i = 0; i < count; i++) {
    const v = i * 0.72;
    const skin = i % 4 == 3 ? ply : hides[Math.floor(i / 4) % 3];
    const thick = skin == ply ? 0.03 : 0.12;
    box(0.9, thick, 0.44, skin, 0, 0.36, v);
    box(0.9, 0.52, skin == ply ? 0.03 : 0.09, skin, 0, 0.46, v - 0.24);
    for (const u of [-0.4, 0.4]) {
      box(0.03, 0.36, 0.03, metal, u, 0, v + 0.16);
      box(0.03, 1, 0.03, metal, u, 0, v - 0.2);
    }
  }
  block(0.55, count * 0.36 + 0.1, 0, ((count - 1) * 0.72) / 2);
}

/**
 * A sewing machine on its table, with a roll of leather cloth beside it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeSewingTable(house, X, Z, turn) {
  const { box, add, block } = standHere(house, X, Z, turn);
  const wood = house.paint('#8a6a42', { roughness: 0.7 });
  const iron = house.paint('#1f2121', { roughness: 0.35 });
  box(1.5, 0.05, 0.75, wood, 0, 0.72, 0);
  for (const u of [-0.65, 0.65]) for (const v of [-0.3, 0.3]) box(0.05, 0.72, 0.05, iron, u, 0, v);
  box(0.46, 0.06, 0.18, iron, 0.1, 0.77, 0);
  box(0.09, 0.24, 0.12, iron, 0.28, 0.83, 0);
  box(0.4, 0.09, 0.09, iron, 0.1, 1.02, 0);
  box(0.06, 0.2, 0.06, iron, -0.08, 0.84, 0);
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16), iron, 0.36, 1, 0);
  box(0.5, 0.03, 0.4, house.paint('#7b2f2a', { roughness: 0.5 }), -0.42, 0.77, 0.05);
  block(0.85, 0.5);
}

/**
 * Panes for the windows, on edge in a rack of wood.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeGlassRack(house, X, Z, turn) {
  const { box, block } = standHere(house, X, Z, turn);
  const wood = house.paint('#84704f', { roughness: 0.85 });
  const glass = house.paint('#a9c0bd', {
    transparent: true,
    opacity: 0.35,
    roughness: 0.05,
    depthWrite: false,
  });
  for (const u of [-0.9, 0.9]) {
    box(0.08, 1.3, 0.08, wood, u, 0, -0.4);
    box(0.08, 0.08, 1.1, wood, u, 0.1, 0);
    box(0.08, 1.3, 0.08, wood, u, 0, 0.45);
  }
  for (const v of [-0.4, 0.45]) box(1.9, 0.08, 0.06, wood, 0, 1.1, v);
  for (let i = 0; i < 8; i++) box(1.1, 0.8, 0.008, glass, (i % 3) * 0.08 - 0.08, 0.19, -0.32 + i * 0.09);
  block(1.05, 0.65);
}

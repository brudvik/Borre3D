/**
 * @file What stands out from the front of the administration building of 1920 at Karljohansvern, number 016: the
 * pilasters with joints, the string courses, the two pediments, the doorway of stone and the steps. The house itself is
 * in `data/karljohansvern/016.json`. Drawn after a photo by Jensens from 2008 (Wikimedia Commons, public domain).
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { roofPiece } from './gothic-walls.js';
import { STONE } from '../shading/masonry.js';

/** The place of the house and its ground floor above the sea. */
const OFFICE_AT = [2075.1, 4572.3, 5.3, (88.2 * Math.PI) / 180];

/** Half the length and half the width, the eaves and the top of the plinth. */
const OFFICE = { half: 12.65, side: 6.4, eaves: 9.2, plinth: 1.55 };

/** Width of the two bays with a pediment. */
const BAY = 4.3;

/** Plaster, its joints, tiles, and the grey stone of the doorway and the steps. */
const OFFICE_LOOKS = {
  plaster: paint('#f1efe8', { kind: 5 }),
  joint: paint('#c9c5ba', { kind: 5 }),
  field: paint('#c6c5bb', { kind: 5 }),
  tile: paint('#a5573a', { kind: 3 }),
  stone: paint('#968d80', { kind: STONE.granite }),
  wood: paint('#77492b', { kind: 1 }),
  iron: paint('#2e2c2a', { metalness: 0.4 }),
};

/**
 * A pilaster with joints like ashlar, on the front or on an end.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - its middle along the front
 * @param {number} wide - metres
 */
function joinedPilaster(build, X, wide) {
  const { plaster, joint } = OFFICE_LOOKS;
  const [low, high] = [OFFICE.plinth, OFFICE.eaves - 0.75];
  build.box(wide, high - low, 0.1, plaster, X, low, OFFICE.side + 0.03);
  for (let y = low + 0.55; y < high - 0.2; y += 0.55)
    build.box(wide + 0.01, 0.035, 0.1, joint, X, y, OFFICE.side + 0.035);
}

/**
 * The little gable above a bay, which runs back into the roof.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - the middle of the bay
 */
function buildPediment(build, X) {
  const { plaster, tile, field } = OFFICE_LOOKS;
  const [half, rise, low, front] = [BAY / 2 + 0.3, 1.35, OFFICE.eaves - 0.02, OFFICE.side + 0.42];
  const back = front - 4.4;
  const face = (out, wide, high, from, material) =>
    build.face(
      material,
      [X - wide, from, out],
      [X + wide, from, out],
      [X + wide * 0.01, from + high, out],
      [X - wide * 0.01, from + high, out],
    );
  face(OFFICE.side + 0.12, half, rise, low, plaster);
  face(OFFICE.side + 0.14, half * 0.66, rise * 0.62, low + 0.14, field);
  for (const side of [-1, 1]) {
    const slope = Math.atan2(rise, half);
    const long = Math.hypot(rise, half) + 0.1;
    build.box(
      long,
      0.2,
      0.42,
      plaster,
      X + (side * half) / 2,
      low + rise / 2 - 0.1,
      OFFICE.side + 0.22,
      0,
      0,
      -side * slope,
    );
    roofPiece(build, tile, [
      [X + side * (half + 0.14), low + 0.06, front],
      [X, low + rise + 0.16, front],
      [X, low + rise + 0.16, back],
      [X + side * (half + 0.14), low + 0.06, back],
    ]);
  }
}

/**
 * The doorway of stone: pillars with volutes, a curved pediment and a cartouche over an arched door.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - its middle
 */
function buildStoneDoorway(build, X) {
  const { stone, wood, iron } = OFFICE_LOOKS;
  const [front, floor] = [OFFICE.side, 0.95];
  for (const side of [-1, 1]) {
    build.box(0.5, 3, 0.45, stone, X + side * 1.05, floor, front + 0.2);
    build.box(0.62, 0.3, 0.58, stone, X + side * 1.05, floor, front + 0.22);
    build.box(0.66, 0.24, 0.6, stone, X + side * 1.05, floor + 3, front + 0.22);
    const scroll = new THREE.CylinderGeometry(0.24, 0.24, 0.5, 18);
    build.add(scroll, stone, X + side * 1.02, floor + 3.42, front + 0.22, Math.PI / 2);
    const sweep = new THREE.TorusGeometry(1.05, 0.13, 8, 14, 1);
    build.add(sweep, stone, X, floor + 3.05, front + 0.28, 0, 0, side < 0 ? Math.PI - 1.15 : 0.15);
  }
  const arch = new THREE.TorusGeometry(0.72, 0.15, 10, 20, Math.PI);
  build.add(arch, stone, X, floor + 2.35, front + 0.24);
  build.box(1.9, 0.5, 0.3, stone, X, floor + 3.02, front + 0.14);
  const shield = new THREE.SphereGeometry(0.42, 18, 12).scale(0.85, 1.15, 0.4);
  build.add(shield, stone, X, floor + 3.95, front + 0.26);
  const crown = new THREE.SphereGeometry(0.17, 12, 8);
  build.add(crown, stone, X, floor + 4.5, front + 0.24);
  build.box(1.4, 2.4, 0.08, wood, X, floor, front + 0.05);
  build.add(new THREE.CircleGeometry(0.68, 18, 0, Math.PI), iron, X, floor + 2.38, front + 0.09);
  for (const at of [-0.5, 0, 0.5])
    build.box(0.04, 0.64, 0.03, wood, X + at * 0.6, floor + 2.38, front + 0.1, 0, 0, -at * 0.9);
  for (const side of [-1, 1])
    for (const y of [0.2, 1.3]) build.box(0.48, 0.9, 0.04, wood, X + side * 0.34, floor + y, front + 0.1);
  build.box(0.03, 2.4, 0.03, iron, X, floor, front + 0.1);
}

/**
 * The plain arched door of the right bay, with a fanlight above and round steps.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - its middle
 */
function buildSideDoorway(build, X) {
  const { plaster, stone, wood, iron } = OFFICE_LOOKS;
  const [front, floor] = [OFFICE.side, 0.8];
  build.box(1.75, 2.75, 0.08, plaster, X, floor - 0.1, front + 0.03);
  build.box(1.4, 2.45, 0.08, wood, X, floor, front + 0.06);
  for (const side of [-1, 1]) {
    for (const y of [0.18, 0.75]) build.box(0.46, 0.46, 0.03, wood, X + side * 0.34, floor + y, front + 0.1);
    build.box(0.4, 0.95, 0.03, iron, X + side * 0.34, floor + 1.35, front + 0.1);
  }
  build.box(1.9, 0.12, 0.16, plaster, X, floor + 2.95, front + 0.06);
  build.add(new THREE.CircleGeometry(0.72, 20, 0, Math.PI), plaster, X, floor + 3.1, front + 0.07);
  build.add(new THREE.CircleGeometry(0.58, 20, 0, Math.PI), iron, X, floor + 3.16, front + 0.09);
  for (const turn of [0.6, 1.57, 2.54])
    build.box(
      0.56,
      0.035,
      0.02,
      plaster,
      X + Math.cos(turn) * 0.29,
      floor + 3.16 + Math.sin(turn) * 0.29,
      front + 0.1,
      0,
      0,
      turn,
    );
  for (const [i, half] of [1.75, 1.45, 1.15].entries()) {
    const step = new THREE.CylinderGeometry(half, half, 0.27, 28, 1, false, -Math.PI / 2, Math.PI);
    build.add(step.scale(1, 1, 0.62), stone, X, 0.13 + i * 0.27 - 0.06, front + 0.05);
  }
}

/**
 * Builds the front of the administration building.
 *
 * @param {Map} parts - materials and geometries of the naval base
 */
export function buildNavyOffices(parts) {
  const [x, y, z, angle] = OFFICE_AT;
  const build = createBuilder(x, y, z, angle, parts);
  const { plaster, stone } = OFFICE_LOOKS;
  const { half, side, eaves, plinth } = OFFICE;
  const bayEdge = half - BAY;
  for (const end of [-1, 1]) {
    joinedPilaster(build, end * (half - 0.45), 0.95);
    joinedPilaster(build, end * (bayEdge + 0.35), 1);
    buildPediment(build, end * (half - BAY / 2));
  }
  for (const X of [-2.69, 2.69]) joinedPilaster(build, X, 0.9);
  // string courses and the frieze, all around
  for (const [low, high, out] of [
    [plinth - 0.06, 0.16, 0.14],
    [5.15, 0.26, 0.14],
    [eaves - 0.85, 0.62, 0.1],
    [eaves - 0.28, 0.24, 0.3],
  ]) {
    for (const way of [-1, 1]) {
      // the lowest course stops on both sides of the two doors in the front
      const runs =
        way > 0 && low < plinth
          ? [
              [-half - out, -7.9],
              [-5.2, 9.4],
              [11.3, half + out],
            ]
          : [[-half - out, half + out]];
      for (const [from, to] of runs)
        build.box(to - from, high, out, plaster, (from + to) / 2, low, way * (side + out / 2));
      build.box(out, high, side * 2, plaster, way * (half + out / 2), low, 0);
    }
  }
  buildStoneDoorway(build, -6.55);
  for (let i = 0; i < 4; i++)
    build.box(3.3 - i * 0.2, 0.24, 1.6 - i * 0.32, stone, -6.55, i * 0.24 - 0.02, side + 0.8 - i * 0.16);
  buildSideDoorway(build, half - BAY / 2 - 0.15);
}

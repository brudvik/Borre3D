/**
 * @file The gate of Borreparken, and the narrow opening with a ladder beside it.
 *
 * Shape and size follow Dagbladet's photos from the early 1960s and photos from 2021. The place of the pillars is
 * measured in Kartverket's laser heights. Which opening the ladder stood in is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { buildPillar } from './park-stones.js';

/** Middle of the gate, and the direction from the southern to the northern pillar. */
const PARK_GATE = { x: 637.7, y: 176.5, angle: 1.17 };

/** Middle of the narrow opening, and the direction of the wall there. */
const LADDER_OPENING = { x: 625.95, y: 169.55, angle: 0.21 };

/**
 * One half of the gate: a tight wall of boards that lie flat, with an iron ring.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 for the northern half and -1 for the southern
 * @param {number} opened - how far it stands open, in radians
 */
function buildGateLeaf(build, side, opened) {
  const wood = paint('#7d7265'),
    dark = paint('#51463b', { kind: 1 }),
    iron = paint('#26241f'),
    length = 1.98,
    [along, inwards] = [-side * Math.cos(opened), Math.sin(opened)],
    turn = Math.atan2(-inwards, along);
  // `out` is the distance towards the road when the gate is closed
  const part = (long, tall, thick, material, distance, height, out = 0) =>
    build.box(
      long,
      tall,
      thick,
      material,
      side * 1.98 + along * distance - side * inwards * out,
      height,
      inwards * distance - Math.cos(opened) * out,
      0,
      turn,
    );
  for (let i = 0; i < 9; i++) part(length, 0.105, 0.035, wood, length / 2, 0.1 + i * 0.12, i % 2 ? 0.006 : 0);
  part(length, 1.08, 0.02, dark, length / 2, 0.1, -0.02);
  for (const distance of [0.05, length - 0.05]) part(0.1, 1.12, 0.07, dark, distance, 0.08);
  part(length + 0.04, 0.05, 0.13, dark, length / 2, 1.19);
  part(0.24, 0.3, 0.03, iron, length * 0.55, 0.62, 0.035);
  const ring = new THREE.TorusGeometry(0.1, 0.022, 6, 16),
    distance = length * 0.55;
  build.add(
    ring,
    iron,
    side * 1.98 + along * distance - side * inwards * 0.075,
    0.74,
    inwards * distance - Math.cos(opened) * 0.075,
    0,
    turn,
  );
  build.obstruct(side * 1.98 + (along * length) / 2, (inwards * length) / 2, 0.12, length / 2);
}

/**
 * The gate: two wide pillars, each with a boulder on top, and two halves that stand open into the park.
 */
export function buildParkGate() {
  const { x, y, angle } = PARK_GATE,
    z = groundHeight(x, y),
    build = createBuilder(x, y, z, angle),
    post = paint('#51463b', { kind: 1 });
  for (const side of [-1, 1]) {
    const [px, py] = [x + Math.cos(angle) * side * 3.25, y + Math.sin(angle) * side * 3.25];
    buildPillar(
      { x: px, y: py, z: groundHeight(px, py), angle, length: 2.3, thickness: 1.05, height: 1.4 },
      side > 0 ? [1.15, 0.85, 0.9] : [1.1, 0.95, 1],
    );
    build.obstruct(side * 3.25, 0, 1.2, 0.6);
    build.box(0.12, 1.5, 0.12, post, side * 2.05, -0.2, 0);
    buildGateLeaf(build, side, side > 0 ? 1.5 : 1.42);
  }
  build.finish();
}

/**
 * The narrow opening south of the gate: a ladder in it, and a thick pole across, which kept the sheep inside.
 */
export function buildLadderOpening() {
  const { x, y, angle } = LADDER_OPENING,
    z = groundHeight(x, y),
    build = createBuilder(x, y, z, angle),
    wood = paint('#85786a', { kind: 1 }),
    lean = 0.33;
  for (const side of [-1, 1]) {
    const [px, py] = [x + Math.cos(angle) * side * 1.05, y + Math.sin(angle) * side * 1.05];
    buildPillar(
      { x: px, y: py, z: groundHeight(px, py), angle, length: 0.95, thickness: 0.9, height: 1.45 },
      [0.75, 0.5, 0.65],
    );
    // the sides of the ladder lean towards the western pillar
    build.box(0.05, 1.75, 0.13, wood, side * 0.24 - 0.02, -0.03, side * 0.04, 0, 0, lean);
  }
  for (let i = 0; i < 5; i++) build.box(0.5, 0.035, 0.17, wood, 0.24 - i * 0.105, 0.24 + i * 0.3, 0);
  build.add(new THREE.CylinderGeometry(0.075, 0.1, 4.3, 9), wood, 0.1, 1.15, -0.62, 0, 0, 1.02);
  build.finish();
  build.obstruct(0, 0, 1.6, 0.6);
}

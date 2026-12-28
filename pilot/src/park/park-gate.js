/**
 * @file The gate of Borreparken, and the narrow opening beside it.
 *
 * Shape and size follow Dagbladet's photos from the early 1960s and photos from 2021. The place of the pillars is
 * measured in Kartverket's laser heights. The sign has been there since the park opened, as remembered.
 */
import { createBuilder } from '../core/builder.js';
import { placeSign } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { buildPillar } from './park-stones.js';

/** Middle of the gate, and the direction from the southern to the northern pillar. */
const PARK_GATE = { x: 637.7, y: 176.5, angle: 1.17 };

/** Middle of the narrow opening, and the direction of the wall there. */
const NARROW_OPENING = { x: 625.95, y: 169.55, angle: 0.21 };

/** How far inside the middle of the wall the boards hang, in metres. */
const GATE_LINE = 0.42;

/**
 * The bronze sign on the southern pillar.
 *
 * @param {Object} build - builder from createBuilder
 */
function hangSign(build) {
  const { x, y, angle } = PARK_GATE,
    [width, height] = [0.52, 0.28],
    [X, Y, Z] = [-3.05, 1.16, -0.6],
    map = canvasTexture(520, 280, (c, W, H) => {
      c.fillStyle = '#39433f';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#74807a';
      c.lineWidth = 6;
      c.strokeRect(12, 12, W - 24, H - 24);
      c.fillStyle = '#93a099';
      c.font = '66px Georgia, serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      ['NASJONAL', 'PARKEN i', 'BORRE'].forEach((line, i) =>
        c.fillText(line, W / 2, H * (0.24 + i * 0.27), W * 0.86),
      );
    });
  build.box(width + 0.03, height + 0.03, 0.1, paint('#2f3834'), X, Y - height / 2 - 0.015, Z + 0.055);
  const plane = new THREE.PlaneGeometry(width, height),
    material = standardMaterial({ map, metalness: 0.35, roughness: 0.6 });
  placeSign(plane, material, x, y, groundHeight(x, y), angle, X, Y, Z, Math.PI);
}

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
      GATE_LINE + inwards * distance - Math.cos(opened) * out,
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
    GATE_LINE + inwards * distance - Math.cos(opened) * 0.075,
    0,
    turn,
  );
  build.obstruct(side * 1.98 + (along * length) / 2, GATE_LINE + (inwards * length) / 2, 0.12, length / 2);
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
    build.box(0.12, 1.5, 0.12, post, side * 2.05, -0.2, GATE_LINE);
    buildGateLeaf(build, side, side > 0 ? 1.5 : 1.42);
  }
  hangSign(build);
  build.finish();
}

/**
 * The narrow opening south of the gate, for those on foot: two pillars with a boulder on each.
 */
export function buildNarrowOpening() {
  const { x, y, angle } = NARROW_OPENING,
    build = createBuilder(x, y, groundHeight(x, y), angle);
  for (const side of [-1, 1]) {
    const [px, py] = [x + Math.cos(angle) * side * 1.05, y + Math.sin(angle) * side * 1.05];
    buildPillar(
      { x: px, y: py, z: groundHeight(px, py), angle, length: 0.95, thickness: 0.9, height: 1.45 },
      [0.75, 0.5, 0.65],
    );
    build.obstruct(side * 1.05, 0, 0.48, 0.45);
  }
}

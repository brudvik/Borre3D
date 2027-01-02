/**
 * @file What stands by the northern ferry berth in Horten: the white shed with stairs up to a terrace on its roof, the
 * dolphin in the basin, and the board by the street.
 *
 * Places from the aerial photo of 18 May 1964. The shed looks as in a colour photo from the air of 30 September 1964
 * (National Library) and a photo of the 1960s from the pier. The words on the board are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { signTexture, whitePaint } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { QUAY_HEIGHT } from './berths.js';
import { GREY_TIMBER, PIPE_RAIL, TARRED_TIMBER } from './quay-parts.js';
import { addPipeRailing } from './ramp.js';

/** The shed with the terrace: middle, direction, half length and width, and the height of its roof above the quay. */
const TERRACE_SHED = { at: [1973.5, 3378], angle: -0.654, half: [3.6, 2], roof: 3 };

/** Black paint at the foot of the towers and on the railings. */
export const BERTH_BLACK = paint('#262524', { roughness: 0.8 });

/**
 * The dolphin in the basin: thick posts bound together, one half taller than the other.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function driveBasinDolphin(parts) {
  const [x, y] = [1958.6, 3355];
  const build = createBuilder(x, y, 0, TERRACE_SHED.angle, parts);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const top = (i < 2 ? 2.3 : 3.7) + ((i * 3 + j * 5) % 4) * 0.07;
      const post = new THREE.CylinderGeometry(0.2, 0.23, top + 2.6, 8);
      build.add(post, GREY_TIMBER, (i - 2) * 0.41, top / 2 - 1.3, (j - 1.5) * 0.41);
    }
  for (const side of [-1, 1]) build.box(2.2, 0.28, 0.14, TARRED_TIMBER, 0, 1.5, side * 0.88);
}

/**
 * The white shed with a terrace on its roof, and the stairs up from the west.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildTerraceShed(parts) {
  const { at, angle, half, roof } = TERRACE_SHED;
  const [a, b] = half;
  const build = createBuilder(...at, QUAY_HEIGHT, angle, parts);
  const boards = paint('#e9e7de', { kind: 1 });
  build.box(2 * a, roof - 0.12, 2 * b, boards, 0, 0, 0);
  build.box(2 * a + 0.3, 0.2, 2 * b + 0.3, BERTH_BLACK, 0, roof - 0.2, 0);
  build.box(2 * a + 0.26, 0.03, 2 * b + 0.26, GREY_TIMBER, 0, roof - 0.02, 0);
  // the green door in the eastern end, and one towards the warehouses
  const green = paint('#4f7a5e', { kind: 1 });
  build.box(0.06, 2.05, 1, green, a + 0.02, 0.05, 0.5);
  build.box(1.9, 2.1, 0.06, green, 1.2, 0.05, -b - 0.02);
  // the steps lie along the side towards the land
  const [steps, long] = [15, 5];
  const [Z, wide] = [-b + 0.75, 1.3];
  for (let i = 0; i < steps; i++)
    build.box(
      long / steps + 0.05,
      0.05,
      wide,
      GREY_TIMBER,
      -a - long + (long * (i + 0.5)) / steps,
      (roof * (i + 1)) / steps - 0.05,
      Z,
    );
  for (const e of [-1, 1]) {
    const side = Z + (e * wide) / 2;
    const tilt = Math.atan2(roof, long);
    build.box(
      Math.hypot(long, roof),
      0.24,
      0.07,
      BERTH_BLACK,
      -a - long / 2,
      roof / 2 - 0.2,
      side,
      0,
      0,
      tilt,
    );
    addPipeRailing(build, [-a - long + 0.2, 0.1, side], [-a - 0.05, roof, side], BERTH_BLACK);
  }
  const rail = (from, to) => addPipeRailing(build, from, to, BERTH_BLACK, [0.35, 0.7, 1.05]);
  const edge = [a + 0.05, b + 0.05];
  for (const e of [-1, 1]) rail([-edge[0], roof, e * edge[1]], [edge[0], roof, e * edge[1]]);
  rail([edge[0], roof, -edge[1]], [edge[0], roof, edge[1]]);
  rail([-edge[0], roof, Z + wide / 2], [-edge[0], roof, edge[1]]);
  // tall posts for lamps and lines along the side towards the sea
  for (const X of [-3.1, -1.2, 1.6, 3.2]) {
    build.box(0.08, 2.3, 0.08, BERTH_BLACK, X, roof, edge[1] - 0.06);
    build.box(0.16, 0.12, 0.16, BERTH_BLACK, X, roof + 2.3, edge[1] - 0.06);
  }
  build.obstruct(0, 0, a + 0.1, b + 0.1, QUAY_HEIGHT - 1, QUAY_HEIGHT + roof - 0.5);
  const place = (X, side) => [
    at[0] + Math.cos(angle) * X + Math.sin(angle) * side,
    at[1] + Math.sin(angle) * X - Math.cos(angle) * side,
  ];
  const [ground, top] = [QUAY_HEIGHT, QUAY_HEIGHT + roof];
  addFloor({ at, angle, half: [a + 0.1, b + 0.1], heights: [top, top], along: 'x' });
  addFloor({
    at: place(-a - long / 2, Z),
    angle,
    half: [long / 2 + 0.05, wide / 2],
    heights: [ground, top],
    along: 'x',
  });
  const block = (X, side, along, across, low = top - 0.5) =>
    obstacles.push([...place(X, side), angle, along, across, low, top + 1.2]);
  for (const e of [-1, 1]) {
    block(0, e * (b + 0.15), a + 0.2, 0.12);
    block(-a - long / 2 + 0.1, Z + (e * wide) / 2, long / 2 - 0.05, 0.08, ground - 0.5);
  }
  block(a + 0.15, 0, 0.12, b + 0.2);
  block(-a - 0.15, (Z + wide / 2 + b) / 2, 0.12, (b - Z - wide / 2) / 2 + 0.1);
}

/**
 * The white board by the street that showed the way to the ferry.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function placeFerryBoard(parts) {
  const [x, y] = [1932.9, 3404.4];
  const build = createBuilder(x, y, groundHeight(x, y), 2.5, parts);
  build.box(0.09, 3.1, 0.09, PIPE_RAIL, 0, -0.1, 0);
  build.box(1.34, 0.74, 0.05, whitePaint, 0, 2.2, 0.08);
  const text = signTexture(
    'FERGE MOSS',
    '#f1efe6',
    '#1d1d1b',
    512,
    280,
    '700 74px Arial,sans-serif',
    '#1d1d1b',
  );
  const face = standardMaterial({ map: text, roughness: 0.6 });
  face.userData.isGlass = 1;
  build.add(new THREE.PlaneGeometry(1.28, 0.7), face, 0, 2.57, 0.115);
  obstacles.push([x, y, 0, 0.2, 0.2]);
}

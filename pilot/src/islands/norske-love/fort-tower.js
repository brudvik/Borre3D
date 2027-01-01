/**
 * @file The round tower of Norske Løve with its winding stair. One can climb to the platform with the white rail.
 *
 * It is drawn after a photo by Jan Ingar Hansen in Hortenleksikon. The stair of the 1850s led to the guns on the roof.
 */
import { addFloor } from '../../core/storeys.js';
import { FORT_AT, LOVE_LEVELS, FORT_PAINT, LOVE_TOWER, blockAlong } from './fort-plan.js';

/** How many pieces the round tower is made of. */
const TOWER_SIDES = 24;

/** How much one tread of the winding stair turns and rises. */
const LOVE_STAIR = { turn: Math.PI / 9, rise: 0.235 };

/**
 * The round tower with its winding stair, the cornice and the white rail on top.
 *
 * @param {Object} build - builder from createBuilder
 */
export function raiseFortTower(build) {
  const { X, Z, outer, inner, top } = LOVE_TOWER;
  const { yard } = LOVE_LEVELS;
  const { brick, brickInside, white, iron, concrete, dark } = FORT_PAINT;
  const piece = (2 * Math.PI) / TOWER_SIDES;
  const ring = (radius, long, [foot, high], deep, material, i) => {
    const turn = i * piece;
    build.box(
      long,
      high - foot,
      deep,
      material,
      X + Math.cos(turn) * radius,
      foot,
      Z - Math.sin(turn) * radius,
      0,
      turn + Math.PI / 2,
    );
  };
  const wide = 2 * outer * Math.tan(piece / 2) + 0.01;
  for (let i = 0; i < TOWER_SIDES; i++) {
    const turn = i * piece;
    // the door from the barracks is in the north
    const isDoor = Math.abs(turn - Math.PI / 2) < piece * 1.2;
    const foot = isDoor ? yard + 2.3 : yard - 0.4;
    ring(outer - 0.11, wide, [foot, top - 0.5], 0.22, brick, i);
    ring(inner + 0.08, 2 * inner * Math.tan(piece / 2) + 0.07, [foot, top - 0.15], 0.18, brickInside, i);
    ring(outer + 0.06, wide * 1.06, [top - 0.5, top - 0.15], 0.3, i % 2 ? brick : dark, i);
    ring(outer + 0.1, wide * 1.1, [top - 0.15, top + 0.02], 0.5, iron, i);
    for (const u of [-0.17, 0.17]) {
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      build.box(
        0.2,
        0.85,
        0.05,
        white,
        X + cos * (outer + 0.05) - sin * u,
        top,
        Z - sin * (outer + 0.05) - cos * u,
        0,
        turn + Math.PI / 2,
      );
    }
    ring(outer + 0.05, wide * 1.06, [top + 0.85, top + 0.93], 0.16, white, i);
    const reach = [X + Math.cos(turn) * (inner + 0.2), Z - Math.sin(turn) * (inner + 0.2)];
    blockAlong(reach, turn, 0.2, wide / 2, [isDoor ? yard + 2.3 : yard - 0.5, top + 1.2]);
  }
  climbTower(build);
  // the small arched windows
  for (const [turn, sill] of [
    [-1.57, 18.8],
    [-0.4, 15.6],
    [-2.6, 20],
  ]) {
    const put = (w, h, d, material, y, out) =>
      build.box(
        w,
        h,
        d,
        material,
        X + Math.cos(turn) * out,
        y,
        Z - Math.sin(turn) * out,
        0,
        turn + Math.PI / 2,
      );
    put(0.75, 1.2, 0.06, white, sill, outer + 0.01);
    put(0.5, 1, 0.06, dark, sill + 0.1, outer + 0.03);
    const arch = new THREE.CylinderGeometry(0.37, 0.37, 0.06, 16, 1, false, 0, Math.PI)
      .rotateX(Math.PI / 2)
      .rotateZ(Math.PI / 2);
    build.add(
      arch,
      white,
      X + Math.cos(turn) * (outer + 0.01),
      sill + 1.2,
      Z - Math.sin(turn) * (outer + 0.01),
      0,
      turn + Math.PI / 2,
      0,
    );
  }
  for (const turn of [-1.1, -2.1])
    build.box(0.03, 1.5, 0.03, concrete, X + Math.cos(turn) * outer, top + 0.9, Z - Math.sin(turn) * outer);
}

/**
 * The treads of the winding stair, and the platform with the hole where it comes up.
 *
 * @param {Object} build - builder from createBuilder
 */
function climbTower(build) {
  const { X, Z, inner, top } = LOVE_TOWER;
  const { yard } = LOVE_LEVELS;
  const { concrete, iron, felt } = FORT_PAINT;
  const count = Math.round((top - yard) / LOVE_STAIR.rise);
  const rise = (top - yard) / count;
  const start = Math.PI / 2 + 0.75;
  const middle = (inner + 0.2) / 2;
  build.add(new THREE.CylinderGeometry(0.2, 0.2, top - yard, 14), concrete, X, (top + yard) / 2, Z);
  build.obstruct(X, Z, 0.16, 0.16, yard, top - 0.5);
  for (let i = 1; i <= count; i++) {
    const turn = start + i * LOVE_STAIR.turn;
    const [px, pz] = [X + Math.cos(turn) * middle, Z - Math.sin(turn) * middle];
    const high = yard + i * rise;
    build.box(inner - 0.2, 0.07, 0.62, concrete, px, high - 0.07, pz, 0, turn);
    build.box(
      0.03,
      0.9,
      0.03,
      iron,
      X + Math.cos(turn) * (inner - 0.1),
      high,
      Z - Math.sin(turn) * (inner - 0.1),
    );
    addFloor({
      at: [FORT_AT[0] + px, FORT_AT[1] - pz],
      angle: turn,
      along: 'x',
      half: [(inner - 0.1) / 2, 0.38],
      heights: [high, high],
    });
  }
  // the platform is a fan of boards, except over the last half turn of the stair
  const last = start + count * LOVE_STAIR.turn;
  for (let i = 1; i <= 11; i++) {
    const turn = last + (i * Math.PI) / 9 - 0.05;
    const [px, pz] = [X + Math.cos(turn) * middle, Z - Math.sin(turn) * middle];
    build.box(inner + 0.1, 0.1, 0.78, felt, px, top - 0.1, pz, 0, turn);
    addFloor({
      at: [FORT_AT[0] + px, FORT_AT[1] - pz],
      angle: turn,
      along: 'x',
      half: [(inner + 0.1) / 2, 0.4],
      heights: [top, top],
    });
  }
}

/**
 * @file What stands west of Sande mølle: the tower of the corn dryer with its chimney, the casing of the elevator, the
 * narrow gable with the hatch over the loading platform, and the shed by the dam.
 *
 * The dryer came in 1953: a silo of eight metres with two chambers, an oil burner and a fan (Gjengangeren, 18 September
 * 1953). The outside is from Widerøe's photo of 1956.
 */
import { chimney } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';
import { MILL_HOIST, MILL_LOW, MILL_SHED, MILL_TOWER, MILL_YARD } from './mill-plan.js';

/** Grey boards that were never painted, red boards, white paint, dark roofs, and stone below. */
const DRYER_SKIN = {
  grey: paint('#a39c8e', { kind: 2, side: 2 }),
  red: paint('#5e2f2b', { kind: 2, side: 2 }),
  white: paint('#ece8dc'),
  roof: paint('#85817a', { kind: 3, side: 2 }),
  light: paint('#aaa69c', { side: 2 }),
  stone: paint('#8f8a80', { kind: STONE.limedRubble }),
  casing: paint('#b5a98f', { kind: 1, side: 2 }),
};

/**
 * Four walls with a gable at both ends of Z, and a roof.
 *
 * @param {Object} build - builder in the coordinates of the mill
 * @param {Object} part - x0, x1, z0, z1, eaves and ridge
 * @param {{wall: THREE.Material, bottom: number, over: number}} look - material, lower edge, and how far the roof goes
 */
function raiseMillGable(build, { x0, x1, z0, z1, eaves, ridge }, { wall, bottom, over }) {
  const [middle, half] = [(x0 + x1) / 2, (x1 - x0) / 2];
  build.box(x1 - x0, eaves - bottom, z1 - z0, wall, middle, bottom, (z0 + z1) / 2);
  for (const Z of [z0, z1]) build.face(wall, [x0, eaves, Z], [x1, eaves, Z], [middle, ridge, Z]);
  const fall = (ridge - eaves) / half;
  const [low, high] = [eaves - over * fall + 0.1, ridge + 0.1];
  const [from, to] = [z0 - over * 0.6, z1 + over * 0.6];
  for (const e of [-1, 1]) {
    const X = middle + e * (half + over);
    build.face(DRYER_SKIN.roof, [X, low, from], [X, low, to], [middle, high, to], [middle, high, from]);
    const tilt = -e * Math.atan(fall);
    const reach = Math.hypot(half + over, (half + over) * fall);
    for (const Z of [from, to])
      build.box(
        reach + 0.04,
        0.2,
        0.05,
        DRYER_SKIN.white,
        (X + middle) / 2,
        (low + high) / 2 - 0.2,
        Z,
        0,
        0,
        tilt,
      );
    build.box(0.05, 0.14, to - from, DRYER_SKIN.white, X, low - 0.12, (from + to) / 2);
  }
}

/**
 * The elevator that lifts the corn up into the tower: a casing of boards with a hood.
 *
 * @param {Object} build - builder in the coordinates of the mill
 */
function raiseElevator(build) {
  const { casing, white, roof } = DRYER_SKIN;
  const { z1 } = MILL_TOWER;
  const X = -11.3;
  const top = 10.7;
  build.box(1.1, top - 5.4, 0.8, casing, X, 5.4, z1 + 0.42);
  build.face(
    roof,
    [X - 0.75, top, z1 + 1.1],
    [X + 0.75, top, z1 + 1.1],
    [X + 0.75, top + 0.55, z1],
    [X - 0.75, top + 0.55, z1],
  );
  for (const e of [-1, 1])
    build.face(
      casing,
      [X + e * 0.55, top, z1],
      [X + e * 0.55, top, z1 + 0.82],
      [X + e * 0.55, top + 0.45, z1],
    );
  build.box(1.54, 0.14, 0.05, white, X, top - 0.1, z1 + 1.1);
}

/**
 * The shed between the tower and the dam.
 *
 * @param {Object} build - builder in the coordinates of the mill
 */
function raiseDamShed(build) {
  const { red, stone, light, white } = DRYER_SKIN;
  const { x0, x1, z0, z1, low, high } = MILL_SHED;
  const [middle, wide] = [(x0 + x1) / 2, x1 - x0];
  build.box(wide, MILL_YARD + 0.3 - MILL_LOW.foot, z1 - z0, stone, middle, MILL_LOW.foot, (z0 + z1) / 2);
  const bottom = MILL_YARD + 0.3;
  for (const Z of [z0, z1]) build.face(red, [x0, bottom, Z], [x1, bottom, Z], [x1, high, Z], [x0, low, Z]);
  build.box(0.1, low - bottom, z1 - z0, red, x0 + 0.05, bottom, (z0 + z1) / 2);
  const over = 0.35;
  const fall = (high - low) / wide;
  const [west, y] = [x0 - over, low - over * fall];
  build.face(
    light,
    [west, y + 0.1, z1 + over],
    [x1, high + 0.1, z1 + over],
    [x1, high + 0.1, z0 - over],
    [west, y + 0.1, z0 - over],
  );
  for (const Z of [z0 - over, z1 + over])
    build.box(
      Math.hypot(wide + over, high - y),
      0.16,
      0.05,
      white,
      (west + x1) / 2,
      (y + high) / 2 - 0.06,
      Z,
      0,
      0,
      Math.atan(fall),
    );
  const frame = { trim: white, columns: 2, crossBars: 1 };
  for (const X of [-20.2, -17.6]) build.window('l', X, 0.5, 1.5, 0.9, z1, frame);
  // a door of boards
  build.box(1.1, 2.1, 0.06, white, -15, MILL_YARD + 0.25, z1 + 0.02);
  build.box(0.95, 2, 0.08, paint('#4a2925', { kind: 1 }), -15, MILL_YARD + 0.25, z1 + 0.03);
  build.obstruct(middle, (z0 + z1) / 2, wide / 2 + 0.3, (z1 - z0) / 2 + 0.35);
}

/**
 * Builds the tower and what belongs to it.
 *
 * @param {Object} house - from createOpenHouse
 */
export function raiseMillTower({ outer: build }) {
  const { grey, red, white, stone } = DRYER_SKIN;
  const tower = MILL_TOWER;
  const [middle, deep] = [(tower.x0 + tower.x1) / 2, (tower.z0 + tower.z1) / 2];
  build.box(
    tower.x1 - tower.x0 - 0.1,
    MILL_LOW.floor - MILL_LOW.foot,
    tower.z1 - tower.z0 - 0.1,
    stone,
    middle,
    MILL_LOW.foot,
    deep,
  );
  raiseMillGable(build, tower, { wall: grey, bottom: MILL_LOW.floor, over: 0.3 });
  const small = { trim: white, columns: 1, glass: paint('#23211f') };
  build.window('g', 1.7, 11, 12, 0.95, tower.x1, { ...small, sill: false });
  const frame = { trim: white, columns: 2, crossBars: 1 };
  build.window('l', middle, 6, 7.1, 0.9, tower.z0, frame);
  build.window('l', middle, 1.4, 2.7, 1, tower.z0, frame);
  chimney(build, middle + 0.7, -0.6, tower.ridge - 1.2, 2.3, 0.85, paint('#dedad0', { kind: 5 }));

  const hoist = MILL_HOIST;
  raiseMillGable(build, hoist, { wall: red, bottom: -4, over: 0.3 });
  const X = (hoist.x0 + hoist.x1) / 2;
  // the hatch where sacks were swung in over the roof of the platform, and the beam for the tackle
  build.box(1.3, 1.5, 0.06, white, X, 4.15, hoist.z1 + 0.02);
  build.box(1.12, 1.38, 0.08, paint('#4a2925', { kind: 1 }), X, 4.18, hoist.z1 + 0.03);
  build.box(0.14, 0.16, 1, paint('#6b5d4a', { kind: 1 }), X, 6, hoist.z1 + 0.35);
  build.window('l', hoist.x0 + 1, 0.6, 1.8, 0.9, hoist.z1, frame);
  raiseElevator(build);
  raiseDamShed(build);
  build.obstruct(
    middle,
    (tower.z0 + hoist.z1) / 2,
    (tower.x1 - tower.x0) / 2 + 0.3,
    (hoist.z1 - tower.z0) / 2 + 0.35,
  );
}

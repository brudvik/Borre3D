/**
 * @file The square tower of the church on Bastøy: grey plaster with white corners, a row of small arched windows, and a
 * spire of slate in three steps. The bells hang behind white boards in the middle step.
 */
import { paint } from '../core/materials.js';
import { rectangle } from '../church/rooms/church-shapes.js';
import { BRICKWORK, brickArch, brickAround, createFront, glazeWindow, toothedEdge } from './brickwork.js';
import { BELL_TOWER, LONG_HOUSE } from './school-church-plan.js';
import { SCHOOL_SKIN, schoolFoundation } from './school-church-walls.js';

/** The spire: half its width at each height, from below. */
const SPIRE_STEPS = {
  skirt: [
    [3.5, 11.95],
    [3.05, 12.55],
    [2.62, 13.35],
    [2.32, 14.4],
  ],
  bell: [
    [2.45, 15.85],
    [2.38, 16.1],
    [2.05, 16.5],
    [1.72, 17],
    [1.5, 17.7],
  ],
  point: [
    [1.5, 17.7],
    [0.04, 25],
  ],
};

/**
 * Four sides of a roof that is square at every height.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - material
 * @param {number[][]} steps - half the width and the height, from below
 */
function squareRoof(build, material, steps) {
  const { x, z } = BELL_TOWER;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let i = 1; i < steps.length; i++) {
    const [[a, low], [b, high]] = [steps[i - 1], steps[i]];
    corners.forEach(([ex, ez], k) => {
      const [fx, fz] = corners[(k + 1) % 4];
      build.face(
        material,
        [x + ex * a, low, z + ez * a],
        [x + fx * a, low, z + fz * a],
        [x + fx * b, high, z + fz * b],
        [x + ex * b, high, z + ez * b],
      );
    });
  }
}

/**
 * One wall of the tower.
 *
 * @param {Object} front - from createFront
 * @param {number} middle - its middle along the wall
 * @param {number} from - height where it starts, above the roofs next to it
 * @param {boolean} hasTwo - two large windows at the top, and not four small ones
 */
function raiseTowerWall(front, middle, from, hasTwo) {
  const { half, top } = BELL_TOWER;
  const { rough, white } = SCHOOL_SKIN;
  front.plate(
    rough,
    [
      [middle - half, from],
      [middle + half, from],
      [middle + half, top],
      [middle - half, top],
    ],
    // the way from the stairs to the church
    hasTwo ? [rectangle(2.27, 3.43, LONG_HOUSE.storey, LONG_HOUSE.storey + 2.15)] : [],
  );
  for (const e of [-1, 1])
    toothedEdge(front, middle + e * half, -e, [from, 10.9], {
      ...{ short: 0.32, long: 0.5, course: 0.36, depth: 0.05, material: white },
    });
  // white frieze with bricks under the eaves
  front.box(white, middle, 11, 2 * half + 0.16, 0.95, 0.08);
  front.box(BRICKWORK.brick, middle, 10.88, 2 * half + 0.24, 0.14, 0.12);
  for (let i = 0; i < 12; i++)
    front.box(BRICKWORK.brick, middle - half + ((i + 0.5) * half) / 6, 11.35, 0.16, 0.6, 0.18);
  const small = hasTwo
    ? { places: [-1.25, 1.25], width: 0.85 }
    : { places: [-1.1, -0.37, 0.37, 1.1], width: 0.46 };
  for (const v of small.places) {
    const opening = { u: middle + v, y0: 8.6, y1: 9.75, width: small.width };
    front.box(paint('#2a2d2e'), opening.u, 8.6, small.width, 1.15 + small.width / 2, 0.02);
    glazeWindow(front, opening, { wood: BRICKWORK.green, transom: 0, small: 2, columns: hasTwo ? 2 : 1 });
    brickArch(front, opening.u, small.width / 2, 9.75, small.width / 2, { thick: 0.13, depth: 0.07 });
  }
  front.box(BRICKWORK.brick, middle, 8.48, hasTwo ? 3.9 : 2.9, 0.12, 0.12);
}

/**
 * Raises the tower with its spire.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} slate - slate of the spire
 * @param {THREE.Material} clear - glass of the stairs
 */
export function raiseBellTower(build, slate, clear) {
  const { x, z, half } = BELL_TOWER;
  const { white } = SCHOOL_SKIN;
  const south = createFront(build, 'g', x - half, -1);
  raiseTowerWall(south, z, 4, true);
  const east = createFront(build, 'l', z + half, 1);
  raiseTowerWall(east, x, 3.6, false);
  const north = createFront(build, 'g', x + half, 1);
  raiseTowerWall(north, z, -0.1, false);
  const west = createFront(build, 'l', z - half, -1);
  raiseTowerWall(west, x, -0.1, false);
  schoolFoundation(north, z - half, z + half);
  schoolFoundation(west, LONG_HOUSE.x1, x + half);
  // the windows of the stairs
  for (const v of [-1.35, 1.35]) {
    const opening = { u: z + v, y0: 3.5, y1: 5.8, width: 1.2 };
    brickAround(north, opening);
    glazeWindow(north, opening, { wood: BRICKWORK.green, glass: clear });
  }
  // a small door in the west
  const door = { u: 17.1, y0: 1.95, y1: 2.5, width: 0.95 };
  brickAround(west, { ...door, y0: 0 }, { sill: false });
  west.box(BRICKWORK.green, door.u, 0, door.width, 1.95, 0.05);
  glazeWindow(west, door, { wood: BRICKWORK.green, transom: 0, small: 0 });
  for (let i = 0; i < 5; i++) west.box(SCHOOL_SKIN.stone, door.u, -1.5, 1.4, 1.5 - i * 0.22, 0.5 + i * 0.3);
  const boards = paint('#e4e0d3', { kind: 1 });
  squareRoof(build, slate, SPIRE_STEPS.skirt);
  build.box(4.3, 1.5, 4.3, boards, x, 14.35, z);
  for (const y of [14.35, 15.65]) build.box(4.6, 0.16, 4.6, white, x, y, z);
  // the shutters
  for (let i = -2; i <= 2; i++)
    for (const e of [-1, 1]) {
      build.box(0.1, 1.2, 0.06, white, x + i * 0.86, 14.5, z + e * 2.17);
      build.box(0.06, 1.2, 0.1, white, x + e * 2.17, 14.5, z + i * 0.86);
    }
  squareRoof(build, slate, SPIRE_STEPS.bell);
  squareRoof(build, slate, SPIRE_STEPS.point);
  build.face(
    boards,
    [x - 3.5, 11.95, z - 3.5],
    [x + 3.5, 11.95, z - 3.5],
    [x + 3.5, 11.95, z + 3.5],
    [x - 3.5, 11.95, z + 3.5],
  );
  build.face(
    white,
    [x - 2.45, 15.85, z - 2.45],
    [x + 2.45, 15.85, z - 2.45],
    [x + 2.45, 15.85, z + 2.45],
    [x - 2.45, 15.85, z + 2.45],
  );
  // the ball and the vane
  const iron = paint('#3a3b39', { metalness: 0.5, roughness: 0.5, side: 2 });
  build.add(new THREE.SphereGeometry(0.2, 12, 10), iron, x, 25.1, z);
  build.box(0.05, 1.3, 0.05, iron, x, 25.1, z);
  build.box(0.75, 0.34, 0.03, iron, x + 0.38, 25.85, z);
}

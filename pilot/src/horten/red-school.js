/**
 * @file What the file of the red school beside the library cannot tell: the stepped gable to the south, the gable to
 * the east with its white fields and pinnacles, the dark courses of brick, the vent on the ridge and the shed in the
 * yard. The walls and roofs are in `data/horten/385.json`.
 *
 * Everything follows Widerøe's colour photos of 1960. The side to the west is not in the photos.
 */
import { paint } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';
import { drawingBoard } from '../houses/front-board.js';
import { startHouse } from './drawn-house.js';

/** Colours of the bricks, of the caps of zinc and of the plastered fields. */
const SCHOOL_PAINTS = {
  brick: ['#92604f', { kind: 6 }],
  dark: ['#54403c', { kind: 6 }],
  zinc: ['#9fa9b0', { roughness: 0.5 }],
  plaster: ['#d8d2c4', { kind: 5, side: 2 }],
};

/**
 * A pier of brick with a cap like a small pyramid.
 *
 * @param {Object} board - from drawingBoard
 * @param {Object} paints - the materials
 * @param {number[]} place - metres from the left, how wide, and from what height to what height
 */
function raisePier(board, { brick, zinc }, [at, wide, low, high]) {
  board.box(at - wide / 2, at + wide / 2, low, high, wide, brick, wide / 2 - 0.25);
  const [X, Y, Z] = board.point(at, high + 0.3, wide / 2 - 0.25);
  const cap = new THREE.ConeGeometry(wide * 0.85, 0.65, 4).rotateY(Math.PI / 4);
  board.house.build.add(cap, zinc, X, Y, Z, 0, board.turn, 0);
}

/**
 * The gable to the east: two white fields with a round hole each, a tall window, and three piers.
 *
 * @param {Object} house - the wing, from startHouse
 * @param {Object} paints - the materials
 */
function adornEastGable(house, paints) {
  const board = drawingBoard(house, 'g1');
  const { width, eaves, ridge, build } = house;
  const middle = width / 2;
  const slope = (ridge - eaves) / middle;
  const face = (mat, out, ...points) => build.face(mat, ...points.map(([at, Y]) => board.point(at, Y, out)));
  for (const side of [-1, 1]) {
    const [near, far] = [1.25, 3.9];
    const low = eaves + 0.35;
    face(
      paints.plaster,
      0.06,
      [middle + side * near, low],
      [middle + side * far, low],
      [middle + side * far, low + 0.45],
      [middle + side * near, ridge - near * slope - 0.75],
    );
    const [X, Y, Z] = board.point(middle + side * 2.25, low + 1.15, 0.09);
    const ring = new THREE.CylinderGeometry(0.48, 0.48, 0.12, 24).rotateX(Math.PI / 2);
    build.add(ring, paints.brick, X, Y, Z, 0, board.turn, 0);
    const [U, V, W] = board.point(middle + side * 2.25, low + 1.15, 0.16);
    build.add(new THREE.CircleGeometry(0.3, 24), paints.dark, U, V, W, 0, board.turn, 0);
    raisePier(board, paints, [middle + side * (middle - 0.45), 0.95, 0, eaves + 1.5]);
    // brick along the edge of the gable, above the roof
    const long = Math.hypot(middle - 0.9, ridge - eaves);
    const edge = new THREE.BoxGeometry(long, 0.45, 0.5).rotateZ(-side * Math.atan(slope));
    const [E, F, G] = board.point(middle + (side * (middle - 0.4)) / 2, (eaves + ridge) / 2 + 0.35, -0.12);
    build.add(edge, paints.brick, E, F, G, 0, board.turn, 0);
  }
  const [low, high] = [eaves + 0.6, eaves + 2.7];
  board.box(middle - 0.62, middle + 0.62, low, high, 0.1, windowMaterial(), 0.05);
  const [X, Y, Z] = board.point(middle, high, 0.06);
  build.add(new THREE.CircleGeometry(0.75, 24, 0, Math.PI), paints.plaster, X, Y, Z, 0, board.turn, 0);
  raisePier(board, paints, [middle, 1.05, ridge - 1.6, ridge + 2.3]);
}

/**
 * The steps on top of the gable to the south, and the piers at its corners.
 *
 * @param {Object} house - the main part, from startHouse
 * @param {Object} paints - the materials
 */
function adornSouthGable(house, paints) {
  const board = drawingBoard(house, 'g-1');
  const { width, eaves, ridge, build } = house;
  const middle = width / 2;
  board.box(middle - 2.5, middle + 2.5, ridge - 1.9, ridge + 0.5, 0.5, paints.brick, -0.1);
  for (const side of [-1, 1]) {
    raisePier(board, paints, [middle + side * 2.1, 0.8, ridge - 1, ridge + 1.1]);
    raisePier(board, paints, [middle + side * (middle - 0.4), 0.85, 0, eaves + 1.2]);
    const run = middle - 2.4;
    const rise = (run * (ridge - eaves)) / middle;
    const edge = new THREE.BoxGeometry(Math.hypot(run, rise), 0.35, 0.5);
    const [X, Y, Z] = board.point(middle + side * (2.4 + run / 2), eaves + rise / 2 + 0.3, -0.12);
    build.add(edge.rotateZ(-side * Math.atan2(rise, run)), paints.plaster, X, Y, Z, 0, board.turn, 0);
  }
  board.box(middle - 0.85, middle + 0.85, ridge, ridge + 1.9, 0.55, paints.brick, -0.1);
  board.box(middle - 0.35, middle + 0.35, ridge + 0.7, ridge + 1.4, 0.05, paints.dark, 0.05);
  board.box(middle - 0.95, middle + 0.95, ridge + 1.9, ridge + 2.05, 0.65, paints.zinc, -0.1);
}

/** Builds what is drawn by hand on the school. */
export function buildRedSchool() {
  const paints = Object.fromEntries(
    Object.entries(SCHOOL_PAINTS).map(([name, [colour, options]]) => [name, paint(colour, options)]),
  );
  const main = startHouse('HORTEN-385', 0);
  const wing = startHouse('HORTEN-385', 1);
  adornSouthGable(main, paints);
  adornEastGable(wing, paints);
  const east = drawingBoard(main, 'l1');
  const end = drawingBoard(wing, 'g1');
  for (const [low, high] of [
    [1.05, 1.4],
    [4.95, 5.35],
    [8.35, 8.6],
  ]) {
    east.box(0, 20, low, high, 0.08, paints.dark, 0.03);
    end.box(0.9, wing.width - 0.9, low, high, 0.08, paints.dark, 0.03);
  }
  // the shed in front of the door to the yard, with a roof of slate
  east.box(6.2, 13.4, -1, 2.35, 2.5, paint('#8b7566', { kind: 5 }), 1.25);
  east.box(6, 13.6, 2.35, 2.5, 2.8, paint('#6b7574', { kind: 3 }), 1.3);
  east.box(9.4, 10.5, 0, 2, 0.06, paint('#c79a35'), 2.52);
  const [X, Y, Z] = east.point(6.17, 0.95, 1.2);
  main.build.box(0.06, 1.95, 1.2, paint('#7c3a33'), X, Y - 0.95, Z);
  // the vent on the ridge
  const { build, ridge } = main;
  build.box(1.1, 1.5, 1.1, paints.zinc, -6.4, ridge - 0.5, 0);
  build.add(new THREE.ConeGeometry(1.05, 0.9, 4).rotateY(Math.PI / 4), paints.zinc, -6.4, ridge + 1.4, 0);
}

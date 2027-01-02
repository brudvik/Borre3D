/**
 * @file What the file of the gymnas cannot tell: the little tower for the telescope on the roof, the doors under their
 * canopies, the pilasters and the windows of the basement, and the skylights of the old wooden school. The walls, the
 * roofs and the windows are in `data/horten/386.json`.
 *
 * The tower and the side to the west follow Widerøe's photo of 30 September 1964, and the side to the street a photo
 * from the same years in Borreminne 2018.
 */
import { paint } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';
import { drawingBoard } from '../houses/front-board.js';
import { startHouse } from './drawn-house.js';
import { dressOldSchool } from './old-school-walls.js';

/** Colours of the tower, the plaster, the panels by the stairs, the doors and the glass in the old roof. */
const GYMNAS_PAINTS = {
  tower: ['#7c3438', { kind: 1 }],
  towerRoof: ['#74323c', { kind: 3, side: 2 }],
  chimney: ['#b59c8c', { kind: 5 }],
  plaster: ['#efead8', { kind: 5 }],
  grey: ['#a3b1ae', { kind: 5 }],
  door: ['#8a4f34', { kind: 1 }],
  concrete: ['#b7b4aa', { kind: 5 }],
  skylight: ['#c3ccd0', { roughness: 0.3 }],
};

/** Where the small windows of the basement are, in metres from the south. */
const CELLAR_WINDOWS = [2.8, 5.2, 7.7, 10.2, 20.7, 23.1, 25.6, 28.7, 31.4, 33.9, 37.9];

/** How far north of the middle of the house the tower for the telescope stands, in metres. */
const TELESCOPE_AT = -8.8;

/**
 * The tower for the telescope: low walls with windows all round, and a roof with four slopes.
 *
 * @param {Object} house - the brick school, from startHouse
 * @param {Object} paints - the materials
 */
function raiseTelescopeTower({ build, ridge }, paints) {
  const [half, low, high] = [2.4, ridge - 1.9, ridge + 0.75];
  build.box(half * 2, high - low, half * 2, paints.tower, TELESCOPE_AT, low, 0);
  for (const side of [-1, 1])
    for (const at of [-1.5, -0.5, 0.5, 1.5]) {
      build.box(0.8, 0.75, 0.05, windowMaterial(), TELESCOPE_AT + at, high - 0.9, side * (half + 0.01));
      build.box(0.05, 0.75, 0.8, windowMaterial(), TELESCOPE_AT + side * (half + 0.01), high - 0.9, at);
    }
  build.box(half * 2 + 1, 0.12, half * 2 + 1, paints.plaster, TELESCOPE_AT, high - 0.02, 0);
  const roof = new THREE.ConeGeometry((half + 0.55) * Math.SQRT2, 1.7, 4, 1).rotateY(Math.PI / 4);
  build.add(roof, paints.towerRoof, TELESCOPE_AT, high + 0.93, 0);
  build.add(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), paints.concrete, TELESCOPE_AT, high + 2.2, 0);
}

/**
 * One of the doors to the schoolyard, below the windows of the stairs: down at the ground, under a canopy.
 *
 * @param {Object} board - the side to the west, from drawingBoard
 * @param {Object} paints - the materials
 * @param {number} at - metres from the north
 */
function hangGymnasDoor({ box }, paints, at) {
  box(at - 0.75, at + 0.75, -1.25, 1.05, 0.08, paints.door, 0.03);
  box(at - 0.62, at + 0.62, 0.1, 0.9, 0.05, windowMaterial(), 0.09);
  box(at - 0.02, at + 0.02, -1.25, 1.05, 0.05, paints.plaster, 0.1);
  box(at - 1.3, at + 1.3, 1.2, 1.4, 1.5, paints.concrete, 0.75);
  for (const side of [-1, 1])
    box(at + side * 1.2 - 0.09, at + side * 1.2 + 0.09, -1.3, 1.2, 1.3, paints.concrete, 0.65);
  box(at - 1.5, at + 1.5, -1.5, -1.27, 1.7, paints.concrete, 0.85);
}

/**
 * The brick school from 1918, as it was after 1957.
 *
 * @param {Object} paints - the materials
 */
function adornBrickSchool(paints) {
  const house = startHouse('HORTEN-386', 0);
  const { build, length, width, ridge } = house;
  raiseTelescopeTower(house, paints);
  build.box(1.7, 2.9, 1.7, paints.tower, 9.3, ridge - 0.9, 0);
  build.box(1.8, 0.12, 1.8, paints.concrete, 9.3, ridge + 2, 0);
  build.box(1.1, 2.5, 1.1, paints.chimney, 5.4, ridge - 0.8, 0);
  build.box(1.25, 0.12, 1.25, paints.concrete, 5.4, ridge + 1.7, 0);
  const [street, yard] = [drawingBoard(house, 'l1'), drawingBoard(house, 'l-1')];
  for (const at of CELLAR_WINDOWS) {
    street.box(at - 0.5, at + 0.5, -0.95, -0.35, 0.05, windowMaterial(), 0.07);
    yard.box(length - at - 0.5, length - at + 0.5, -0.95, -0.35, 0.05, windowMaterial(), 0.07);
  }
  street.box(16.1, 17.5, -1.6, 0.3, 0.08, paints.door, 0.07);
  // the stairs: a grey strip between two white pilasters
  for (const side of [-1, 1])
    yard.box(24.2 + side * 1.75 - 0.2, 24.2 + side * 1.75 + 0.2, -1.2, 8.1, 0.3, paints.plaster, 0.15);
  for (const [low, high] of [
    [1.45, 2.85],
    [5.1, 6.5],
  ])
    yard.box(22.7, 25.7, low, high, 0.04, paints.grey, 0.02);
  for (const at of [3.1, 24.2]) hangGymnasDoor(yard, paints, at);
  // the box of concrete at the corner to the north, seen in the photo in Borreminne
  drawingBoard(house, 'g1').box(0.1, 3.4, -2, -0.1, 3, paints.concrete, 1.5);
  build.obstruct(length / 2 + 1.5, width / 2 - 1.8, 1.6, 1.8);
}

/**
 * The skylights in the roof of the old wooden school, towards the yard.
 *
 * @param {Object} paints - the materials
 */
function glazeOldRoof(paints) {
  const { build, width, eaves, ridge } = startHouse('HORTEN-386', 1);
  const slope = Math.atan2(ridge - eaves, width / 2);
  for (const [X, out] of [
    [5, 3.6],
    [1.8, 2.4],
    [0, 3.4],
    [-2.6, 4.6],
    [-6.4, 2.8],
  ])
    build.box(
      0.8,
      0.09,
      1.1,
      paints.skylight,
      X,
      ridge - (out / (width / 2)) * (ridge - eaves) + 0.13,
      -out,
      -slope,
    );
}

/** Builds what is drawn by hand on the brick school and the old wooden school. */
export function buildGymnas() {
  const paints = Object.fromEntries(
    Object.entries(GYMNAS_PAINTS).map(([name, [colour, options]]) => [name, paint(colour, options)]),
  );
  adornBrickSchool(paints);
  glazeOldRoof(paints);
  dressOldSchool();
}

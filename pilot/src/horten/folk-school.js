/**
 * @file Horten folkeskole in Falsens gate, HORTEN-481, opened on 30 October 1923: puts the parts of the school
 * together, and hangs the door towards the yard. Its measures are in folk-school-plan.js.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { bareGlass, classroomGlass } from '../core/window-glass.js';
import { sharedTile } from '../houses/house-types.js';
import { STONE } from '../shading/masonry.js';
import { buildSchoolGym, buildSchoolPassage } from './folk-school-gym.js';
import {
  CLASSROOMS_TO_THE_EAST,
  SCHOOL_EAVES,
  SCHOOL_LEVEL,
  SCHOOL_MIDDLE,
  SCHOOL_WALLS,
} from './folk-school-plan.js';
import { roofSchool } from './folk-school-roof.js';
import { raiseSchoolWall, wallBoard } from './folk-school-walls.js';
import { furnishSchoolYards } from './folk-school-yard.js';

/** Colours after the photo of 1960. */
const FOLK_SCHOOL_PAINTS = {
  cream: ['#e6dbb4', { kind: 5, side: 2 }],
  ochre: ['#d8c698', { kind: 5, side: 2 }],
  grey: ['#b3aca2', { kind: 5, side: 2 }],
  stone: ['#aba395', { kind: 5, side: 2 }],
  ledge: ['#b9b3a7', { kind: 5 }],
  frame: ['#eceae0', {}],
  shade: ['#6a645b', { kind: 5 }],
  dark: ['#33302f', {}],
  tiles: ['#9c6450', { kind: 3, side: 2 }],
  brownTiles: ['#775a50', { kind: 3, side: 2 }],
  metal: ['#6d3638', { roughness: 0.6, side: 2 }],
  gutter: ['#54413f', {}],
  pipe: ['#6d4a45', {}],
  brown: ['#4e3b37', { kind: 1, side: 2 }],
  lead: ['#767c80', { roughness: 0.6 }],
  brick: ['#8a5444', { kind: 6 }],
  orange: ['#b8733a', { kind: 1 }],
  door: ['#6b3a31', { kind: 1 }],
  concrete: ['#b5b1a6', { kind: STONE.concrete }],
  post: ['#b9b5aa', { kind: 5 }],
  wood: ['#5d4f45', { kind: 1, side: 2 }],
};

/** Where the walls stop the visitor: middle, half the length to the east and to the north. */
const SCHOOL_BLOCKS = [
  [1420.8, 3423.5, 10.5, 13.1],
  [1421.5, 3446.8, 10.5, 10.2],
  [1402.5, 3445, 8.45, 5.6],
  [1400, 3452.9, 6, 2.3],
  [1420.45, 3409, 2.65, 1.4],
];

/**
 * The door towards the yard in the north-east: brown, with glass above it, a lamp, and a low landing with three steps
 * between two piers.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
function hangSchoolDoor(build, { door, ledge, grey, dark, concrete, frame, plainGlass }) {
  const { box, add } = wallBoard(build, [1432, 3436.6], [1432, 3457]);
  const [at, sill, top] = [11.05, 1.3, 4.9];
  box(at - 1.35, at + 1.35, sill, top + 0.15, 0.08, ledge, 0.02);
  box(at - 1.15, at + 1.15, sill, top, 0.06, dark, 0.05);
  for (const side of [-0.57, 0.57]) {
    box(at + side - 0.55, at + side + 0.55, sill, sill + 2.25, 0.07, door, 0.08);
    box(at + side - 0.36, at + side + 0.36, sill + 1.1, sill + 2, 0.04, plainGlass, 0.12);
    box(at + side - 0.53, at + side + 0.53, sill + 2.45, top - 0.05, 0.04, plainGlass, 0.08);
  }
  box(at - 1.15, at + 1.15, sill + 2.27, sill + 2.42, 0.1, ledge, 0.08);
  box(at - 0.03, at + 0.03, top + 0.35, top + 0.4, 0.6, dark, 0.3);
  add(new THREE.SphereGeometry(0.17, 12, 8), frame, at, top + 0.2, 0.6);
  const ground = groundHeight(1434, 3447.6) - SCHOOL_LEVEL;
  const steps = Math.max(1, Math.round((sill - ground) / 0.16));
  for (let i = 0; i < steps; i++) {
    const high = sill - ((sill - ground) * i) / steps;
    box(at - 1.7, at + 1.7, ground - 0.5, high, 1.3 + i * 0.32, concrete, (1.3 + i * 0.32) / 2);
  }
  for (const side of [-1.95, 1.95]) {
    box(at + side - 0.2, at + side + 0.2, ground - 0.5, sill + 0.55, 1.5, grey, 0.75);
    box(at + side - 0.25, at + side + 0.25, sill + 0.55, sill + 0.65, 1.6, ledge, 0.8);
  }
}

/**
 * The way in from the yard in the west, under a small roof. Only its roof can be seen in the photo of 1960.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} paints - the materials
 */
function hangWestDoor(build, { door, metal, ledge, concrete, plainGlass }) {
  const { box } = wallBoard(build, [1410.3, 3420.5], [1410.3, 3410.4]);
  const ground = groundHeight(1409, 3415.4) - SCHOOL_LEVEL;
  const [at, sill] = [5.05, ground + 0.32];
  box(at - 1.15, at + 1.15, sill, sill + 2.5, 0.08, ledge, 0.03);
  box(at - 0.95, at + 0.95, sill, sill + 2.3, 0.08, door, 0.07);
  for (const side of [-0.47, 0.47])
    box(at + side - 0.33, at + side + 0.33, sill + 1.15, sill + 2.05, 0.04, plainGlass, 0.12);
  box(at - 1.5, at + 1.5, ground - 0.6, sill - 0.16, 1.9, concrete, 0.95);
  box(at - 1.5, at + 1.5, sill - 0.16, sill, 1.5, concrete, 0.75);
  box(at - 1.6, at + 1.6, sill + 2.75, sill + 2.92, 1.5, metal, 0.75);
}

/** Builds the school with its gymnasium and its yards. */
export function buildFolkSchool() {
  const paints = Object.fromEntries(
    Object.entries(FOLK_SCHOOL_PAINTS).map(([name, [colour, options]]) => [name, paint(colour, options)]),
  );
  const build = createBuilder(...SCHOOL_MIDDLE, SCHOOL_LEVEL, 0, sharedTile(...SCHOOL_MIDDLE));
  paints.glazing = createBuilder(...SCHOOL_MIDDLE, SCHOOL_LEVEL, 0);
  paints.plainGlass = bareGlass();
  for (const [name, plan] of Object.entries(CLASSROOMS_TO_THE_EAST)) paints[name] = classroomGlass(plan);
  for (const wall of SCHOOL_WALLS)
    raiseSchoolWall(build, wall, wall.what == 'the tower with the stairs' ? 16.95 : SCHOOL_EAVES, paints);
  // the gable of the tower stands a little above its roof
  const { face } = wallBoard(build, [1417.8, 3407.7], [1423.1, 3407.7]);
  face(paints.cream, 0, [-0.1, 16.8], [5.4, 16.8], [2.65, 19.75]);
  roofSchool(build, paints);
  hangSchoolDoor(build, paints);
  hangWestDoor(build, paints);
  buildSchoolGym(build, paints, groundHeight(1370, 3430.5) - SCHOOL_LEVEL);
  buildSchoolPassage(build, paints);
  for (const [x, y, east, north] of SCHOOL_BLOCKS)
    build.obstruct(x - SCHOOL_MIDDLE[0], SCHOOL_MIDDLE[1] - y, east + 0.15, north + 0.15);
  furnishSchoolYards(build, paints);
  paints.glazing.finish();
}

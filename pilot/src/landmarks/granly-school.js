/**
 * @file Granly skole: the school of 1897, the building of 1954 with its low wing, and the shelter that joins them.
 *
 * Sizes, places and windows were measured in Widerøe's colour photos 002589 and 002603 from May 1960. The north sides
 * follow a photo taken from the road in the late 1950s, and the south side of the old school one from the air in 1956.
 * No picture shows the west sides, so the windows there are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { bareGlass, classroomGlass, windowMaterial } from '../core/window-glass.js';

/** Middle of each building in metres, and its direction in radians. X runs along it, and Z to the right of that. */
const OLD_SCHOOL = [353.6, 1673.4, -0.14];

/** The same for the building of 1954. */
const NEW_SCHOOL = [346.3, 1713, 1.43];

/** The same for the low wing behind it. */
const LOW_WING = [332.2, 1726.3, -0.14];

/** Cream roughcast on all walls. */
const CREAM_ROUGHCAST = paint('#dedccd', { kind: 5, side: 2 });

/** The light red tiles, less weathered than on most other roofs. */
const SCHOOL_TILES = paint('#b3745a', { kind: 3, side: 2 });

/** The dark red felt on the shelter. */
const SHELTER_FELT = paint('#74393a', { side: 2 });

/** Yellowish paint on frames and posts. */
const CREAM_PAINT = paint('#dccf9f');

/** Stained boards between the windows of the wing, and doors. */
const STAINED_BOARDS = paint('#6d5a47', { kind: 1 });

/** Dark steel and soot. */
const SOOTY_STEEL = paint('#3b3734');

/** Middles of the windows along the south side of the old school. The lower storey has none at the west end. */
const OLD_SOUTH = [8.6, 6.0, 2.75, 0.35, -2.05, -5.4, -7.9];

/** Middles of the windows along the north side of the old school. The door is below the one in the middle. */
const OLD_NORTH = [7.3, 3.5, 0, -2.9, -6, -8.6];

/** Middles of the windows towards the yard in the new school: three classrooms on each floor. */
const CLASSROOMS = [-13.1, -10.55, -8, -4.9, -2.35, 0.2, 3.3, 5.85, 8.4, 10.95];

/** The classrooms on the ground floor of the old school, towards the garden and towards the yard. */
const OLD_ROOMS = [
  {
    axis: 'x',
    rooms: [
      [-10.6, -3.7],
      [-3.7, 4.4],
      [4.4, 10.6],
    ],
    floors: [0.4, 20],
    deep: 6,
  },
  {
    axis: 'x',
    rooms: [
      [-10.6, -1.4],
      [-1.4, 1.4],
      [1.4, 10.6],
    ],
    floors: [0.4, 20],
    deep: 5.4,
  },
];

/** Three classrooms on each floor of the new school, with a corridor behind them. */
const NEW_ROOMS = {
  axis: 'x',
  rooms: [
    [-14.9, -6.45],
    [-6.45, 1.75],
    [1.75, 12.6],
  ],
  floors: [0.4, 3.85],
  deep: 6.6,
};

/** Glass in corridors, halls and rooms nobody has described. */
const plainGlass = bareGlass();

/**
 * A builder that stands on the ground in the middle of a building.
 *
 * @param {number[]} place - metres east and north, and direction in radians
 */
function schoolBuilder([x, y, angle]) {
  return createBuilder(x, y, groundHeight(x, y), angle);
}

/**
 * Plinth, walls and a tiled gable roof with bargeboards.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} size - half the length and width, heights of plinth, eaves and ridge, and how far the roof reaches
 */
function addSchoolShell(build, { half, wide, plinth, eaves, ridge, over, out }) {
  build.box(2 * half + 0.08, 1.6 + plinth, 2 * wide + 0.08, foundationStone, 0, -1.6, 0);
  wallBox(build, CREAM_ROUGHCAST, -half, half, -wide, wide, eaves);
  gables(build, CREAM_ROUGHCAST, -half, half, wide, eaves, ridge);
  build.gableRoof(SCHOOL_TILES, -half, half, 0, wide, eaves, ridge, over, out);
  for (const X of [-half - out, half + out]) build.bargeboards(whitePaint, X, 0, wide, eaves, ridge, over);
  const low = eaves - (over * (ridge - eaves)) / wide;
  for (const side of [-1, 1]) {
    build.box(2 * (half + out), 0.16, 0.05, whitePaint, 0, low - 0.09, side * (wide + over - 0.03));
    build.box(2 * (half + out), 0.1, 0.12, SOOTY_STEEL, 0, low, side * (wide + over + 0.05));
  }
  build.obstruct(0, 0, half + 0.35, wide + 0.35);
}

/**
 * A window of the 1950s: a narrow casement, a wide pane, and a low row at the bottom.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` for a long wall, `g` for a gable
 * @param {number} a - middle of the window along the wall
 * @param {number[]} heights - lower and upper edge
 * @param {number} w - width
 * @param {number} wall - where the wall is
 * @param {number} narrow - side of the narrow casement, -1 or 1
 * @param {THREE.Material} glass - glass, and with it the room behind
 */
function addModernWindow(build, side, a, [low, high], w, wall, narrow, glass = plainGlass) {
  build.window(side, a, low, high, w, wall, { trim: CREAM_PAINT, glass, columns: 1 });
  const out = wall + Math.sign(wall) * 0.06;
  const bar = (wide, height, u, Y) =>
    side == 'l'
      ? build.box(wide, height, 0.09, CREAM_PAINT, a + u, Y, out)
      : build.box(0.09, height, wide, CREAM_PAINT, out, Y, a + u);
  bar(0.09, high - low, narrow * (w / 2 - w * 0.31), low);
  bar(w, 0.09, 0, low + (high - low) * 0.27);
}

/**
 * The school of 1897, as it was after the modernisation of 1950. The gable stands towards the road.
 */
function buildOldSchool() {
  const build = schoolBuilder(OLD_SCHOOL);
  const [half, wide] = [10.7, 5.95];
  addSchoolShell(build, { half, wide, plinth: 0.2, eaves: 7.35, ridge: 11.45, over: 0.65, out: 0.62 });
  // classrooms below, and the homes of the teachers above
  const [garden, yard] = OLD_ROOMS.map(classroomGlass);
  const look = (school) => ({ trim: CREAM_PAINT, glass: school ?? windowMaterial(), crossBars: 1 });
  const floors = [
    [1.05, 3],
    [4.2, 6.2],
  ];
  for (const [floor, [low, high]] of floors.entries()) {
    const below = (glass) => (floor ? undefined : glass);
    for (const X of OLD_SOUTH.slice(0, 6 + floor))
      build.window('l', X, low + 0.25, high - 0.1, 1.5, wide, { ...look(below(garden)), columns: 3 });
    for (const X of OLD_NORTH) if (floor || X) build.window('l', X, low, high, 1.1, -wide, look(below(yard)));
    for (const Z of [3.1, -0.15, -3.7]) build.window('g', Z, low, high, 1.05, half, look(below(plainGlass)));
    for (const Z of [3.1, -3.1]) build.window('g', Z, low, high, 1.05, -half, look(below(plainGlass)));
  }
  build.window('g', -0.15, 7.35, 9.1, 1, half, look(plainGlass));

  // the double door towards the yard, with a window above it and stairs of stone
  build.box(2, 2.85, 0.12, CREAM_PAINT, 0, 0.45, -wide - 0.02);
  build.box(1.75, 2.1, 0.1, STAINED_BOARDS, 0, 0.5, -wide - 0.06);
  build.box(1.75, 0.5, 0.1, plainGlass, 0, 2.68, -wide - 0.06);
  build.box(0.05, 2.1, 0.14, SOOTY_STEEL, 0, 0.5, -wide - 0.06);
  for (const e of [-1, 1]) build.box(0.42, 1.3, 0.12, plainGlass, e * 0.44, 1.15, -wide - 0.07);
  for (let i = 0; i < 3; i++)
    build.box(2.6, 0.16, 1.4 - i * 0.35, foundationStone, 0, i * 0.16, -wide - 0.7 + i * 0.17);

  build.box(0.75, 2, 0.75, SOOTY_STEEL, -2, 10.3, -0.5);
  build.box(0.09, 7.1, 0.09, whitePaint, half + 0.06, 0.2, 1.4);
  build.finish();
}

/**
 * The gables and the long sides of the new school.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} half - half the length
 * @param {number} wide - half the width
 */
function addNewWindows(build, half, wide) {
  const floors = [
    [1.2, 3.3],
    [4.6, 6.7],
  ];
  const classrooms = classroomGlass(NEW_ROOMS);
  for (const heights of floors) {
    for (const X of CLASSROOMS) addModernWindow(build, 'l', X, heights, 1.55, wide, -1, classrooms);
    for (const X of [-11, -7.5, -4, -0.5]) addModernWindow(build, 'l', X, heights, 1.55, -wide, 1);
    for (const Z of heights[0] > 2 ? [3.1, 0, -3.1] : [3.1, 0])
      addModernWindow(build, 'g', Z, heights, 1.8, half, 1);
  }
  // four small windows in the attic at both ends, and one tall and narrow by the stairs
  const look = { trim: CREAM_PAINT, glass: plainGlass, columns: 1 };
  for (const X of [-half, half])
    for (const Z of [-1.05, -0.35, 0.35, 1.05]) build.window('g', Z, 8.1, 9.1, 0.45, X, look);
  build.window('g', -3.4, 4.1, 6.7, 0.45, -half, { ...look, crossBars: 5 });
  for (const X of [-13.3, -12.6, -11.9, 7.8, 8.5, 9.2, 10.4, 11.1])
    build.box(0.42, 0.22, 0.06, plainGlass, X, 0.04, wide + 0.05);
  for (const X of [-6.45, 7.1]) build.box(0.09, 7, 0.09, whitePaint, X, 0.35, wide + 0.06);
}

/**
 * The school of 1954, with classrooms towards the yard on two floors.
 */
function buildNewSchool() {
  const build = schoolBuilder(NEW_SCHOOL);
  const [half, wide] = [15, 5.25];
  addSchoolShell(build, { half, wide, plinth: 0.32, eaves: 7.55, ridge: 10.95, over: 0.7, out: 0.25 });
  addNewWindows(build, half, wide);
  build.box(1.8, 1.9, 0.95, paint('#8a6a5c', { kind: 6 }), -6.4, 9.9, -0.6);
  build.box(1.9, 0.18, 1.05, SOOTY_STEEL, -6.4, 11.8, -0.6);
  // the hatch in the roof
  build.box(1.1, 0.12, 1, paint('#9fb0b2'), 11.6, 9.75, 2, Math.atan((10.95 - 7.55) / wide));
  // the door in the north gable stands in the shelter of the roof of the wing
  build.box(0.1, 2.35, 1.2, CREAM_PAINT, half + 0.03, 0.25, -2.65);
  build.box(0.1, 2.2, 1, STAINED_BOARDS, half + 0.07, 0.28, -2.65);
  build.box(1, 0.25, 1.8, foundationStone, half + 0.5, 0, -2.65);
  // the door from the shelter
  build.box(0.1, 2.4, 1.9, CREAM_PAINT, -half - 0.03, 0.2, 2);
  build.box(0.1, 2.25, 1.7, STAINED_BOARDS, -half - 0.07, 0.22, 2);
  for (const Z of [1.55, 2.45]) build.box(0.1, 1.3, 0.5, plainGlass, -half - 0.09, 0.95, Z);
  addShelter(build, -half);
  build.finish();
}

/**
 * The open shelter between the two schools, with a room at the end. Pupils stood here when it rained.
 *
 * @param {Object} build - builder of the new school
 * @param {number} start - where the gable of the new school is
 */
function addShelter(build, start) {
  const [end, front, back] = [start - 17.1, 4.3, -0.2];
  const [middle, length] = [(start + end) / 2, start - end];
  build.box(length, 0.16, front - back + 0.6, SHELTER_FELT, middle, 3.3, (front + back) / 2);
  build.box(length, 0.34, 0.08, whitePaint, middle, 3.04, front + 0.32);
  build.box(length, 0.5, 0.14, CREAM_ROUGHCAST, middle, 2.55, front);
  build.box(length, 3.3, 0.16, paint('#8b979b', { kind: 1 }), middle, -0.1, back);
  build.box(length, 1, front - back, foundationStone, middle, -0.93, (front + back) / 2);
  for (let X = start - 0.2; X > end; X -= 3.4) build.box(0.15, 2.7, 0.15, CREAM_PAINT, X, -0.1, front);
  build.box(length - 1, 0.06, 0.4, STAINED_BOARDS, middle - 0.5, 0.5, back + 0.35);
  build.obstruct(middle, back, length / 2, 0.3);
  // the room behind the shelter, along the gable
  const [deep, west] = [3.8, -5.25];
  const [X, Z] = [start - deep / 2, (west + back) / 2];
  build.box(deep, 4.3, back - west, CREAM_ROUGHCAST, X, -1.2, Z);
  build.box(deep + 0.35, 0.16, back - west + 0.4, SHELTER_FELT, X - 0.17, 3.3, Z - 0.2);
  build.box(0.08, 0.34, back - west + 0.4, whitePaint, start - deep - 0.36, 3.04, Z - 0.2);
  build.window('g', Z, 1.5, 2.4, 1.1, start - deep, { trim: CREAM_PAINT, glass: plainGlass });
  build.obstruct(X, Z, deep / 2 + 0.3, (back - west) / 2 + 0.3);
}

/**
 * The low wing behind the new school. What it was used for is not known.
 */
function buildLowWing() {
  const build = schoolBuilder(LOW_WING);
  const [half, wide] = [10.7, 5.3];
  addSchoolShell(build, { half, wide, plinth: 0.3, eaves: 3.45, ridge: 6.6, over: 0.6, out: 0.3 });
  const look = { trim: CREAM_PAINT, glass: plainGlass, columns: 1, crossBars: 1, sill: false };
  build.box(15.4, 1.95, 0.08, STAINED_BOARDS, -2, 1.3, -wide - 0.01);
  for (let i = 0; i < 10; i++) build.window('l', 5 - i * 1.53, 1.4, 3.15, 0.8, -wide - 0.04, look);
  // the wide door towards the south, below a little roof
  build.box(2.3, 2.4, 0.1, CREAM_PAINT, -7.4, 0.2, wide + 0.03);
  build.box(2.1, 2.25, 0.1, STAINED_BOARDS, -7.4, 0.2, wide + 0.07);
  build.box(3, 0.25, 1.4, foundationStone, -7.4, -0.05, wide + 0.7);
  for (const e of [-1, 1])
    build.box(1.75, 0.1, 1.2, SCHOOL_TILES, -7.4 + e * 0.8, 2.95, wide + 0.6, 0, 0, -e * 0.4);
  // the roof goes on in front of the door in the gable of the new school
  build.box(4, 0.14, 1.9, SCHOOL_TILES, half + 1.6, 3.35, -wide + 0.35, -Math.atan(3.15 / wide));
  build.box(4, 0.18, 0.06, whitePaint, half + 1.6, 3.02, -wide - 0.58);
  build.box(0.12, 3.1, 0.12, CREAM_PAINT, half + 3.45, -0.1, -wide - 0.4);
  build.finish();
}

/**
 * Builds the whole school.
 */
export function buildGranlySchool() {
  buildOldSchool();
  buildNewSchool();
  buildLowWing();
}

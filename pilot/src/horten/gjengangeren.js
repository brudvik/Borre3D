/**
 * @file C. Andersens gate 1: the house where the newspaper Gjengangeren was made from 1930, on the ground floor.
 *
 * Conrad Andersen had his printing works here, and the merchants of the town took over the house in 1930. The front and
 * the roofs follow Widerøe's colour photo of July 1960, two of his black and white photos and a photo in the newspaper
 * of 16 February 1971. The heights are worked out from where the camera stood in 1960.
 */
import { chimney, foundationStone } from '../core/building-parts.js';
import { clearGlass } from '../core/clear-glass.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { drawPressFront } from './gjengangeren-front.js';
import {
  ARCHWAY,
  CEILING,
  CORNER,
  REAR,
  LONG,
  OFFICE_WALLS,
  PRESS_FLOOR,
  PRESS_PLACE,
  PRESS_WALLS,
  PRESS_WING,
  SETTING_WALLS,
} from './gjengangeren-plan.js';
import { furnishGjengangeren } from './gjengangeren-rooms.js';
import { drawPressYard } from './gjengangeren-yard.js';

/** The surfaces outside: white plaster, bare cement, red tiles, and older grey ones. */
const SKIN = {
  plaster: paint('#e6e1d3', { kind: 5, side: 2 }),
  cement: paint('#8d8b87', { kind: 5, side: 2 }),
  tiles: paint('#a2634f', { kind: 3, side: 2 }),
  oldTiles: paint('#8a7467', { kind: 3, side: 2 }),
  dark: paint('#4b3a34', { kind: 6 }),
  coping: paint('#d9d5c9', { kind: 5 }),
};

/** How far below the floors the walls go. */
const DEEP = -3.4;

/**
 * A wall as a flat outline.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - its surface
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number} at - where it is, across that
 * @param {number[][]} outline - places along the wall, with their heights
 */
function standWall(build, material, side, at, outline) {
  build.face(material, ...outline.map(([u, y]) => (side == 'l' ? [u, y, at] : [at, y, u])));
}

/**
 * The walls of the corner house and of the part behind it, above the ground floor and below it.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseCorner(build) {
  const { plaster, cement } = SKIN;
  const { x0, x1, z0, z1, eaves, ridge } = CORNER;
  const middle = (x0 + x1) / 2;
  standWall(build, plaster, 'l', z1, [
    [x0, CEILING],
    [x1, CEILING],
    [x1, eaves],
    [middle, ridge],
    [x0, eaves],
  ]);
  const low = (side, at, from, to, top, material = plaster, bottom = DEEP) =>
    standWall(build, material, side, at, [
      [from, bottom],
      [to, bottom],
      [to, top],
      [from, top],
    ]);
  low('l', z1, x0, x1, 0);
  low('g', x0, REAR.z1, z1, 0);
  low('g', x0, REAR.z1, z1, eaves, plaster, CEILING);
  low('g', x0, z0, REAR.z1, eaves);
  low('g', x1, REAR.z1, LONG.z0, 0);
  low('g', x1, REAR.z1, LONG.z0, eaves, plaster, CEILING);
  // the part behind: bare cement towards the neighbours
  low('l', REAR.z1, x1, REAR.x1, REAR.low, cement);
  low('l', z0, REAR.x0, REAR.x1, REAR.high, cement);
  standWall(build, cement, 'l', z0, [
    [x0, DEEP],
    [middle, DEEP],
    [middle, ridge],
    [x0, eaves],
  ]);
  standWall(build, cement, 'g', REAR.x1, [
    [REAR.z0, DEEP],
    [REAR.z1, DEEP],
    [REAR.z1, REAR.low],
    [REAR.z0, REAR.high],
  ]);
  const rise = (REAR.high - REAR.low) / (REAR.z1 - REAR.z0);
  standWall(build, cement, 'g', REAR.x0, [
    [REAR.z0, ridge],
    [REAR.z1 - (ridge - REAR.low) / rise, ridge],
    [REAR.z0, REAR.high],
  ]);
}

/**
 * The walls of the long house and of the wing.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseLong(build) {
  const { plaster, cement } = SKIN;
  const { x0, x1, z0, z1, eaves, ridge, middle, back } = LONG;
  const front = (from, to, low, high) =>
    standWall(build, plaster, 'l', z1, [
      [from, low],
      [to, low],
      [to, high],
      [from, high],
    ]);
  front(x0, x1, CEILING, eaves);
  front(x0, ARCHWAY.x0, DEEP, 0);
  front(ARCHWAY.x1, x1, DEEP, 0);
  front(ARCHWAY.x0, ARCHWAY.x1, ARCHWAY.top, CEILING);
  standWall(build, plaster, 'g', x0, [
    [CORNER.z1, DEEP],
    [z1, DEEP],
    [z1, eaves],
    [CORNER.z1, eaves + 0.9],
  ]);
  for (const [from, to, low, high] of [
    [x0, ARCHWAY.x0, DEEP, 0],
    [ARCHWAY.x1, x1, DEEP, 0],
    [ARCHWAY.x0, ARCHWAY.x1, 2.4, CEILING],
    [-2.8, x1, CEILING, back],
  ])
    standWall(build, plaster, 'l', z0, [
      [from, low],
      [to, low],
      [to, high],
      [from, high],
    ]);
  // the end wall is bare, with a ledge where the lower part is thicker
  standWall(build, cement, 'g', x1, [
    [z0, DEEP],
    [z1, DEEP],
    [z1, eaves],
    [middle, ridge],
    [z0, back],
  ]);
  build.box(0.09, 6.5 - DEEP, z1 - z0, cement, x1 + 0.045, DEEP, (z0 + z1) / 2);
  for (const X of [ARCHWAY.x0, ARCHWAY.x1]) build.box(0.1, 6, 9.6, plaster, X, -3, -4.85);
  build.box(2.3, 0.1, 9.6, SKIN.coping, 4.25, 2.45, -4.85);
  const wing = PRESS_WING;
  // a little outside the walls of the rooms, so that they do not flicker
  standWall(build, cement, 'g', wing.x1 + 0.02, [
    [wing.z0, DEEP],
    [wing.z1, DEEP],
    [wing.z1, wing.high],
    [wing.z0, wing.high],
  ]);
  for (const [Z, from, material] of [
    [wing.z1 + 0.02, x1, plaster],
    [wing.z0 - 0.02, wing.x0, cement],
  ])
    standWall(build, material, 'l', Z, [
      [from, DEEP],
      [wing.x1, DEEP],
      [wing.x1, wing.high],
      [from, wing.low + ((from - wing.x0) / (wing.x1 - wing.x0)) * (wing.high - wing.low)],
    ]);
  standWall(build, plaster, 'g', wing.x0, [
    [wing.z0, 3.4],
    [wing.z1, 3.4],
    [wing.z1, wing.low],
    [wing.z0, wing.low],
  ]);
}

/**
 * All the roofs, with the white edges between them.
 *
 * @param {Object} build - builder from createBuilder
 */
function coverRoofs(build) {
  const { tiles, oldTiles, coping } = SKIN;
  const { x0, x1, z0, z1, eaves, ridge } = CORNER;
  const middle = (x0 + x1) / 2;
  const slope = (ridge - eaves) / (x1 - middle);
  const out = 0.32;
  for (const [X, end] of [
    [x0 - out, z0],
    [x1 + 0.1, z0],
  ]) {
    const low = ridge - Math.abs(X - middle) * slope + 0.1;
    build.face(
      tiles,
      [X, low, end - 0.1],
      [X, low, z1 + 0.22],
      [middle, ridge + 0.1, z1 + 0.22],
      [middle, ridge + 0.1, end - 0.1],
    );
  }
  build.face(
    oldTiles,
    [REAR.x0, REAR.high + 0.08, REAR.z0 - 0.1],
    [REAR.x1 + 0.1, REAR.high + 0.08, REAR.z0 - 0.1],
    [REAR.x1 + 0.1, REAR.low + 0.08, REAR.z1 + 0.1],
    [REAR.x0, REAR.low + 0.08, REAR.z1 + 0.1],
  );
  const long = LONG;
  const pitch = (long.ridge - long.eaves) / -long.middle;
  const drip = long.eaves - 0.3 * pitch + 0.1;
  // the ridge goes on until it meets that of the corner house
  build.face(
    tiles,
    [0, drip, 0.3],
    [long.x1 + 0.12, drip, 0.3],
    [long.x1 + 0.12, long.ridge + 0.1, long.middle],
    [middle, long.ridge + 0.1, long.middle],
  );
  build.face(
    tiles,
    [middle, long.ridge + 0.1, long.middle],
    [long.x1 + 0.12, long.ridge + 0.1, long.middle],
    [long.x1 + 0.12, long.back + 0.06, long.z0 - 0.15],
    [-2.8, long.back + 0.06, long.z0 - 0.15],
  );
  const run = Math.hypot(-long.middle + 0.3, long.ridge + 0.1 - drip);
  const turn = Math.atan2(long.ridge + 0.1 - drip, -long.middle + 0.3);
  for (const X of [5.55, long.x1 + 0.05])
    build.box(0.24, 0.16, run, coping, X, (drip + long.ridge + 0.1) / 2, (long.middle + 0.3) / 2, turn);
  const wing = PRESS_WING;
  build.face(
    oldTiles,
    [wing.x0 - 0.3, wing.low - 0.1, wing.z0 - 0.1],
    [wing.x0 - 0.3, wing.low - 0.1, wing.z1],
    [wing.x1, wing.high + 0.02, wing.z1],
    [wing.x1, wing.high + 0.02, wing.z0 - 0.1],
  );
  build.box(0.4, 0.14, wing.z1 - wing.z0 + 0.1, coping, wing.x1 - 0.05, wing.high, (wing.z0 + wing.z1) / 2);
  build.box(REAR.x1 - REAR.x0, 0.14, 0.35, coping, (REAR.x0 + REAR.x1) / 2, REAR.high, REAR.z0);
}

/**
 * Chimneys, the skylight and the small house over the stairs in the yard.
 *
 * @param {Object} build - builder from createBuilder
 */
function addOnRoofs(build) {
  const { plaster, tiles, dark } = SKIN;
  chimney(build, 16.5, LONG.middle - 0.2, 9.4, 3.2, 1, dark);
  chimney(build, 3.6, REAR.z1 - 0.9, 8.3, 2.3, 0.55, dark);
  chimney(build, -1.6, REAR.z0 + 1.2, 10.4, 2, 0.6, dark);
  chimney(build, CORNER.x0 / 2 + 0.3, -13, 9.6, 1.5, 0.6, plaster);
  build.box(0.7, 0.12, 0.6, dark, 14.2, 9.05, -2.5, 0.51);
  build.box(2.4, 4.6, 2.2, plaster, 20.7, 5.4, -10.8);
  build.face(tiles, [19.3, 9.95, -12.1], [22.1, 9.95, -12.1], [22.1, 10.6, -9.6], [19.3, 10.6, -9.6]);
}

/**
 * Builds the house with its rooms.
 */
export function buildGjengangeren() {
  if (!isStanding('HORTEN-333')) return;
  const clear = clearGlass(0.5);
  const always = () => true;
  const start = (name, floor, look) => {
    const [x, y, z, angle] = PRESS_PLACE;
    const settings = { wall: SKIN.plaster, frame: paint('#5f5145'), clear, height: CEILING, ...look };
    return createOpenHouse(name, [x, y, z + floor, angle], settings, always);
  };
  const boards = { panel: '#7a5b3f', paint: '#b7a27b', trim: '#4a3524', door: '#e7e1d1', dado: 1.05 };
  const workshop = { panel: '#7f8b80', paint: '#dcd6c4', trim: '#5b5145', door: '#8a8c80', dado: 1.3 };
  const office = start('gjengangeren', 0, boards);
  const setting = start('gjengangeren-setteri', 0, workshop);
  const press = start('gjengangeren-rotasjon', PRESS_FLOOR, { ...workshop, height: 3.4 });
  office.walls(OFFICE_WALLS);
  setting.walls(SETTING_WALLS);
  press.walls(PRESS_WALLS);
  office.floor(CORNER.x0, 0.05, REAR.z1, CORNER.z1);
  office.floor(-0.1, ARCHWAY.x0, LONG.z0, LONG.z1);
  setting.floor(ARCHWAY.x1, LONG.x1, LONG.z0, LONG.z1);
  press.floor(PRESS_WING.x0, PRESS_WING.x1, PRESS_WING.z0, PRESS_WING.z1);
  const build = setting.outer;
  raiseCorner(build);
  raiseLong(build);
  coverRoofs(build);
  addOnRoofs(build);
  build.obstruct(-1.7, -19.15, 6.9, 4.25);
  // a low plinth of stone along the yard, where the ground rises to the floors
  build.box(0.12, 0.5, 5.2, foundationStone, 0.05, -0.45, -12.3);
  furnishGjengangeren({ office, setting, press });
  drawPressFront({ office, setting, press }, SKIN);
  drawPressYard({ office, setting });
  for (const house of [office, setting, press]) house.finish();
}

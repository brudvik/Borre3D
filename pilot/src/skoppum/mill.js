/**
 * @file Sande mølle (SKOPPUM-091), the corn mill below the pond Sandedammen: a dark red house of wood, three storeys
 * high towards the brook, with light tiles on the roof. What it is drawn from is in `mill-plan.js`.
 */
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { TOWN } from '../houses/town-records.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { STONE } from '../shading/masonry.js';
import {
  MILL_CANOPY,
  MILL_HALF,
  MILL_LOFT,
  MILL_LOW,
  MILL_PANES,
  MILL_PLATFORM,
  MILL_YARD,
  millRoofAt,
} from './mill-plan.js';
import { furnishMill, millWalls } from './mill-rooms.js';
import { raiseMillTower } from './mill-tower.js';

/** Dark red boards, white frames, light tiles, field stone, concrete, and the felt on the roof over the platform. */
export const MILL_SKIN = {
  boards: paint('#5e2f2b', { kind: 2, side: 2 }),
  white: paint('#ece8dc'),
  tiles: paint('#aeaba3', { kind: 3, side: 2 }),
  stone: paint('#8f8a80', { kind: STONE.limedRubble }),
  concrete: paint('#b9b5aa', { kind: STONE.concrete, side: 2 }),
  felt: paint('#a9a59b', { side: 2 }),
  wood: paint('#8a7c66', { kind: 1, side: 2 }),
};

/** How far the roof reaches over the gable and over the long walls. */
const [MILL_OVER_GABLE, MILL_OVER_WALL] = [0.35, 0.45];

/**
 * The stone below, the storey by the brook, and the gables above the walls of the plan.
 *
 * @param {Object} build - builder in the coordinates of the mill
 */
function raiseMillWalls(build) {
  const { boards, white, stone } = MILL_SKIN;
  const { long, wide, eaves, ridge, bend } = MILL_HALF;
  const { floor, foot } = MILL_LOW;
  build.box(2 * long - 0.1, floor - foot, 2 * wide - 0.1, stone, 0, foot, 0);
  build.box(2 * long, -floor - 0.07, 2 * wide, boards, 0, floor, 0);
  const [side, top] = [3.5, 8];
  for (const X of [-long, long]) {
    build.face(
      boards,
      [X, top, side],
      [X, top, -side],
      [X, bend[1], -bend[0]],
      [X, ridge, 0],
      [X, bend[1], bend[0]],
    );
    for (const e of [-1, 1])
      build.face(
        boards,
        [X, MILL_LOFT, e * wide],
        [X, MILL_LOFT, e * side],
        [X, top, e * side],
        [X, eaves, e * wide],
      );
  }
  // the white board where the loft begins, and the corners
  build.box(0.05, 0.16, 2 * wide + 0.06, white, long + 0.02, MILL_LOFT - 0.06, 0);
  const frame = { trim: white, columns: 3, crossBars: 4 };
  const { across, width, low } = MILL_PANES;
  for (const Z of across) build.window('g', Z, ...low, width, long, frame);
  for (const X of [-4.6, 0, 4.6]) build.window('l', X, ...low, width, -wide, frame);
}

/**
 * The roof: two slopes with a bend, white boards along the gables, and the gutters.
 *
 * @param {Object} build - builder in the coordinates of the mill
 */
function coverMill(build) {
  const { tiles, white, boards } = MILL_SKIN;
  const { long, wide, ridge, bend } = MILL_HALF;
  const [from, to] = [-long - 0.05, long + MILL_OVER_GABLE];
  const edge = [wide + MILL_OVER_WALL, millRoofAt(wide + MILL_OVER_WALL)];
  const line = [[0, ridge], bend, edge].map(([Z, y]) => [Z, y + 0.14]);
  for (const e of [-1, 1])
    for (const [i, [Z, y]] of line.slice(1).entries()) {
      const [above, high] = line[i];
      build.face(tiles, [from, y, e * Z], [to, y, e * Z], [to, high, e * above], [from, high, e * above]);
      const [run, fall] = [Z - above, high - y];
      const tilt = e * Math.atan(fall / run);
      const middle = [(high + y) / 2, (e * (Z + above)) / 2];
      build.box(0.05, 0.24, Math.hypot(run, fall) + 0.04, white, to, middle[0] - 0.2, middle[1], tilt);
      // the boards below the tiles, where the roof reaches out
      const under = -0.07;
      const [a, b] = [y + under, high + under];
      build.face(boards, [long, a, e * Z], [to, a, e * Z], [to, b, e * above], [long, b, e * above]);
    }
  build.box(to - from, 0.1, 0.24, tiles, (from + to) / 2, ridge + 0.1, 0);
  build.box(to - from, 0.14, 0.05, white, (from + to) / 2, edge[1] - 0.03, -edge[0]);
}

/**
 * The platform where sacks were loaded, and the roof over it on round white posts.
 *
 * @param {Object} house - from createOpenHouse
 */
function layMillPlatform(house) {
  const { outer: build, angle, base } = house;
  const { concrete, felt, white, wood } = MILL_SKIN;
  const { x0, x1, z0, z1, top, steps } = MILL_PLATFORM;
  build.box(x1 - x0, top + 3.6, z1 - z0, concrete, (x0 + x1) / 2, -3.6, (z0 + z1) / 2);
  build.box(x1 - x0 + 0.06, 0.16, 0.12, wood, (x0 + x1) / 2, top - 0.2, z1 + 0.04);
  const [start, near, far] = steps;
  const rise = (top - MILL_YARD) / 6;
  for (let i = 0; i < 6; i++) {
    const tread = (x0 - start) / 6;
    build.box(
      x0 - start - i * tread,
      rise,
      far - near,
      concrete,
      (start + i * tread + x0) / 2,
      MILL_YARD + i * rise,
      (near + far) / 2,
    );
  }
  build.box(x0 - start, 1, far - near, concrete, (x0 + start) / 2, MILL_YARD - 1, (near + far) / 2);
  const level = (y) => base + y;
  const lay = (X0, X1, Z0, Z1, low, high) =>
    addFloor({
      at: house.toGround((X0 + X1) / 2, (Z0 + Z1) / 2),
      angle,
      half: [(X1 - X0) / 2, (Z1 - Z0) / 2],
      heights: [level(low), level(high)],
      along: 'x',
    });
  lay(x0 - 0.02, x1, z0 - 0.1, z1, top, top);
  lay(start, x0, near, far, MILL_YARD, top);

  const roof = MILL_CANOPY;
  const corner = (X, Z, up = 0) => [X, (Z == roof.z0 ? roof.high : roof.low) + up, Z];
  const { x0: west, x1: east } = roof;
  build.face(
    felt,
    corner(west, roof.z1, 0.16),
    corner(east, roof.z1, 0.16),
    corner(east, roof.z0, 0.16),
    corner(west, roof.z0, 0.16),
  );
  build.face(
    wood,
    corner(west, roof.z1),
    corner(east, roof.z1),
    corner(east, roof.z0),
    corner(west, roof.z0),
  );
  const wide = roof.z1 - roof.z0;
  const slope = Math.atan((roof.high - roof.low) / wide);
  const halfway = [(roof.high + roof.low) / 2, (roof.z0 + roof.z1) / 2];
  for (const X of [west, east])
    build.box(
      0.05,
      0.22,
      Math.hypot(wide, roof.high - roof.low),
      white,
      X,
      halfway[0] - 0.04,
      halfway[1],
      slope,
    );
  build.box(east - west, 0.2, 0.05, white, (east + west) / 2, roof.low - 0.02, roof.z1);
  for (const X of [-7.4, -5.2, -3, -0.8, 1.4, 3.6])
    build.box(
      0.1,
      0.16,
      Math.hypot(wide, roof.high - roof.low) - 0.2,
      wood,
      X,
      halfway[0] - 0.17,
      halfway[1],
      slope,
    );
  for (const X of [-9, -2.25, 4.5]) {
    const foot = MILL_YARD;
    build.box(0.72, 1.2, 0.72, concrete, X, foot - 0.85, 11.5);
    build.add(
      new THREE.CylinderGeometry(0.2, 0.26, roof.low - foot - 0.25, 18),
      white,
      X,
      (roof.low + foot + 0.45) / 2,
      11.5,
    );
    build.obstruct(X, 11.5, 0.6, 0.6, level(foot) - 2, level(roof.low));
  }
  build.box(east - west, 0.2, 0.18, wood, (east + west) / 2, roof.low - 0.06, 11.5);
}

/**
 * Builds the mill with the tower, the platform and the rooms.
 */
export function buildSandeMill() {
  const record = TOWN.find(({ id }) => id == 'SKOPPUM-091');
  if (!record) return;
  const [{ box, base }] = record.buildings;
  const [x, y, angle] = box;
  const look = {
    ...{ panel: '#a99d86', paint: '#b3a994', trim: '#8f8570', door: '#7c4a3a' },
    dado: 0,
    height: MILL_LOFT - 0.1,
    wall: MILL_SKIN.boards,
    frame: MILL_SKIN.white,
  };
  const house = createOpenHouse('sande-mill', [x, y, base, angle], look, () => true);
  const { outer } = house;
  raiseMillWalls(outer);
  coverMill(outer);
  house.walls(millWalls());
  layMillPlatform(house);
  raiseMillTower(house);
  furnishMill(house);
  // below the floor, nobody walks into the hillside under the house
  outer.obstruct(0, 0, MILL_HALF.long + 0.35, MILL_HALF.wide + 0.35, base - 30, base - 0.9);
  const { x0, x1, z0, z1, top } = MILL_PLATFORM;
  outer.obstruct(
    (x0 + x1) / 2,
    (z0 + z1) / 2,
    (x1 - x0) / 2,
    (z1 - z0) / 2 + 0.25,
    base - 30,
    base + top - 0.8,
  );
  house.finish();
}

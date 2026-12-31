/**
 * @file The sacristy, the easternmost room of the church, and the door to it behind the altar.
 *
 * The size is from Øverland's description of the church, and the door is in Thrap-Meyer's plan from about 1870. The
 * only daylight comes in through the glass in the door on the south side.
 */
import { hangDoor } from '../../indoors/doors.js';
import { churchBrass, churchMaterial, churchPaint, herringboneBrick, roughPlaster } from './church-paint.js';
import { shine } from './church-chandelier.js';
import { CHANCEL, SACRISTY, SACRISTY_DOOR, SACRISTY_PANE, sacristyDoorway } from './church-plan.js';
import { flatWall, levelFloor, rectangle, reveal } from './church-shapes.js';
import { furnishSacristy } from './church-sacristy-furniture.js';

/** The door to the churchyard, which stays shut: its middle, half its width, its top, and where the leaf hangs. */
const SOUTH_DOOR = { X: SACRISTY_PANE.X, half: 0.56, top: 2.25, at: 3.74 };

/**
 * A plain dark door with two panels.
 *
 * @param {Object} build - builder from createBuilder; the hinge is at its middle, and the leaf lies along X
 * @param {number} width - negative when the leaf lies the other way
 * @param {number} height - height
 */
function sacristyLeaf(build, width, height) {
  const [wood, panel] = [churchPaint('#6a4a37'), churchPaint('#583c2c')];
  const size = Math.abs(width);
  build.box(size, height, 0.045, wood, width / 2, 0, 0);
  for (const [y, h] of [
    [0.18, height * 0.36],
    [height * 0.52, height * 0.4],
  ])
    for (const e of [-1, 1]) build.box(size - 0.3, h, 0.012, panel, width / 2, y, e * 0.024);
  for (const e of [-1, 1])
    build.box(0.12, 0.025, 0.03, churchBrass(), width - Math.sign(width) * 0.1, 1.02, e * 0.055);
}

/**
 * The door to the churchyard as it looks from inside, with its panes.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildSouthDoor(build) {
  const { X, half, top, at } = SOUTH_DOOR;
  const { floor } = SACRISTY;
  const { y, width, height } = SACRISTY_PANE;
  const wood = churchPaint('#3b2b24');
  const [low, high] = [y - height / 2, y + height / 2];
  build.box(2 * half, low - floor, 0.06, wood, X, floor, at);
  build.box(2 * half, top - high, 0.06, wood, X, high, at);
  for (const e of [-1, 1])
    build.box(half - width / 2, height, 0.06, wood, X + e * (half + width / 2) * 0.5, low, at);
  const glass = churchMaterial({ color: '#000000' }, 'totalEmissiveRadiance = uPaneLight * .8;');
  build.box(width, height, 0.01, glass, X, low, at + 0.01);
  build.box(0.03, height, 0.04, wood, X, low, at - 0.01);
  for (const share of [1 / 3, 2 / 3]) build.box(width, 0.03, 0.04, wood, X, low + height * share, at - 0.01);
}

/**
 * Builds the sacristy, and the way to it through the thick wall.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildSacristy(house) {
  const build = house.inner;
  const plaster = roughPlaster();
  const wall = (...rest) => build.add(flatWall(...rest), plaster, 0, 0, 0);
  const { west, east, north, south, floor, ceiling } = SACRISTY;
  const { Z, inner, top } = SACRISTY_DOOR;
  const { X, half, top: high, at } = SOUTH_DOOR;
  const [wayOut, doorway] = [rectangle(X - half, X + half, floor, high), sacristyDoorway(west)];
  wall('g', west, rectangle(north, south, floor, ceiling), [doorway]);
  wall('g', east, rectangle(north, south, floor, ceiling));
  wall('l', north, rectangle(west, east, floor, ceiling));
  wall('l', south, rectangle(west, east, floor, ceiling), [wayOut]);
  build.add(reveal('l', south, wayOut, at, wayOut), plaster, 0, 0, 0);
  build.add(reveal('g', CHANCEL.east, sacristyDoorway(CHANCEL.east), west, doorway), plaster, 0, 0, 0);
  const [length, width] = [east - west, south - north];
  const [middleX, middleZ] = [(west + east) / 2, (north + south) / 2];
  build.box(length, 0.04, width, churchPaint('#d8d2c2'), middleX, ceiling, middleZ);
  build.add(levelFloor([CHANCEL.east, west, Z - 0.7, Z + 0.7], floor + 0.004), herringboneBrick(), 0, 0, 0);
  build.add(levelFloor([west, east, north, south], floor), herringboneBrick(), 0, 0, 0);
  house.floor(CHANCEL.east - 0.05, west + 0.05, Z - inner, Z + inner, floor);
  house.floor(west, east, north, south, floor);
  buildSouthDoor(build);
  const frame = churchPaint('#583c2c');
  for (const e of [-1, 1])
    build.box(0.1, top - floor, 0.06, frame, west - 0.1, floor, Z + e * (inner - 0.02));
  build.box(0.1, 0.06, 2 * inner, frame, west - 0.1, top - 0.06, Z);
  hangDoor(
    house,
    { side: 'g', at: west - 0.1, bottom: floor },
    {
      at: Z,
      width: 2 * inner - 0.1,
      y0: floor,
      y1: top - 0.06,
      kind: 'door',
      swing: -1,
      buildLeaf: sacristyLeaf,
    },
  );

  // a lamp with a globe above the table
  const lamp = [22.7, 2.35, 0.35];
  build.box(0.015, ceiling - lamp[1], 0.015, churchBrass(), ...lamp);
  build.box(0.1, 0.05, 0.1, churchBrass(), lamp[0], lamp[1] + 0.1, lamp[2]);
  const opal = churchMaterial({ color: '#efe9da' }, 'totalEmissiveRadiance = uLampLight * .8;');
  build.add(new THREE.SphereGeometry(0.14, 18, 12), opal, ...lamp);
  shine([lamp[0], lamp[1] - 0.18, lamp[2]], 1.1);
  furnishSacristy(house);

  const solid = (X0, X1, Z0, Z1) =>
    house.block((X0 + X1) / 2, (Z0 + Z1) / 2, (X1 - X0) / 2, (Z1 - Z0) / 2, 0, 7);
  solid(18.15, west + 0.2, -4.6, Z - inner + 0.22);
  solid(18.15, west + 0.2, Z + inner - 0.22, 5.4);
  solid(west, 27.4, -3, north + 0.22);
  solid(west, 27.4, south - 0.22, 4.4);
  solid(east - 0.22, 27.4, -3, 4.4);
}

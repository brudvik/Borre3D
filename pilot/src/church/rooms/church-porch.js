/**
 * @file The porch from 1927, the way in through the thick wall, and the stone stairs up to the gallery on both sides.
 *
 * That there was one stair on each side is known. How the steps lie, and what the porch looks like inside, is assumed.
 */
import { hangDoor } from '../../indoors/doors.js';
import { LEAF_SHARES, buildMiddleLeaf } from '../oak-door.js';
import {
  churchBrass,
  churchPaint,
  gilding,
  herringboneBrick,
  paintedMarble,
  roughPlaster,
} from './church-paint.js';
import { GALLERY, NAVE, PORCH_ROOM, PORTAL, PORTAL_NICHE, ROUND_WINDOW, STAIR_DOORS } from './church-plan.js';
import { archOutline, circleOutline, flatWall, rectangle, reveal, turned } from './church-shapes.js';
import { graniteArch, portalOutline, stairDoorOutline } from './church-shell.js';

/** The door of the porch: its middle across the church, half its width, the threshold over the step, and its top. */
export const OUTER_DOOR = { Z: -0.2, half: 0.76, low: 0.36, top: 2.82 };

/** The stairs: where they start and end along the church, half their width, and the number of steps. */
const CHURCH_STAIRS = { from: -14.2, to: -9.9, half: 0.48, steps: 14 };

/**
 * A door with two panels of painted marble, as the one from the porch.
 *
 * @param {Object} build - builder from createBuilder; the hinge is at its middle, and the leaf lies along X
 * @param {number} width - negative when the leaf lies the other way
 * @param {number} height - height
 */
function panelledLeaf(build, width, height) {
  const [red, dark] = [churchPaint('red'), churchPaint('dark')];
  const size = Math.abs(width);
  build.box(size, height, 0.05, red, width / 2, 0, 0);
  for (const [y, h] of [
    [0.2, height * 0.4],
    [height * 0.52, height * 0.4],
  ])
    for (const e of [-1, 1]) {
      build.box(size - 0.24, h, 0.02, dark, width / 2, y, e * 0.03);
      build.box(size - 0.4, h - 0.18, 0.02, paintedMarble('white'), width / 2, y + 0.09, e * 0.038);
    }
  for (const e of [-1, 1])
    build.box(0.13, 0.025, 0.03, churchBrass(), width - Math.sign(width) * 0.1, 1.02, e * 0.075);
}

/**
 * The stairs on one side, and the door at the top of them.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} Z - middle of the stairs
 */
function buildChurchStairs(house, Z) {
  const build = house.inner;
  const { from, to, half, steps } = CHURCH_STAIRS;
  const stone = churchPaint('#8d857b', { roughness: 0.85 });
  const [run, rise] = [(to - from) / steps, (GALLERY.floor - PORCH_ROOM.floor) / steps];
  for (let i = 0; i < steps; i++) {
    const top = PORCH_ROOM.floor + (i + 1) * rise;
    build.box(run + 0.02, 0.24, 2 * half, stone, from + (i + 0.5) * run, top - 0.24, Z);
  }
  house.floor(from, to, Z - half, Z + half, PORCH_ROOM.floor, GALLERY.floor);
  // the landing, and the way through the wall
  const [start, end] = [to, NAVE.west];
  build.box(end - start, 0.24, 2 * half, stone, (start + end) / 2, GALLERY.floor - 0.24, Z);
  house.floor(start - 0.02, end + 0.05, Z - half, Z + half, GALLERY.floor);
  const outline = stairDoorOutline(Z);
  build.add(reveal('g', PORCH_ROOM.east, outline, NAVE.west, outline), roughPlaster(), 0, 0, 0);
  const frame = churchPaint('dark');
  for (const e of [-1, 1]) build.box(0.12, 2.08, 0.1, frame, NAVE.west + 0.03, GALLERY.floor, Z + e * 0.5);
  build.box(0.12, 0.12, 1.1, frame, NAVE.west + 0.03, GALLERY.floor + 2, Z);
  // the side of the stairs towards the middle of the porch, with a rail
  const inward = Math.sign(-Z);
  const side = Z + inward * (half + 0.05);
  const low = PORCH_ROOM.floor;
  build.add(
    flatWall('l', side, [
      [from, low],
      [to + 0.4, low],
      [to + 0.4, GALLERY.floor],
      [to, GALLERY.floor],
      [from, low + rise],
    ]),
    roughPlaster(),
    0,
    0,
    0,
  );
  const iron = churchPaint('#1f2022', { metalness: 0.5, roughness: 0.5 });
  const slope = Math.atan2(GALLERY.floor - low, to - from);
  const length = Math.hypot(GALLERY.floor - low, to - from);
  build.box(length, 0.045, 0.045, iron, (from + to) / 2, (low + GALLERY.floor) / 2 + 0.95, side, 0, 0, slope);
  for (let i = 0; i <= 7; i++) {
    const u = i / 7;
    const foot = low + rise * 0.5 + u * (GALLERY.floor - low);
    build.box(0.03, 0.95, 0.03, iron, from + u * (to - from), foot, side);
  }
  const wide = (to - from + 0.9) / 2;
  house.block(from + 0.5 + wide, side, wide - 0.25, 0.09, low, GALLERY.floor);
}

/**
 * Builds the porch with its doors.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildChurchPorch(house) {
  const build = house.inner;
  const plaster = roughPlaster();
  const { west, east, north, south, floor, ceiling } = PORCH_ROOM;
  const wall = (...rest) => build.add(flatWall(...rest), plaster, 0, 0, 0);
  const { Z, half, low, top } = OUTER_DOOR;
  const door = rectangle(Z - half, Z + half, low, top);
  wall('g', west, rectangle(north, south, floor, ceiling), [door]);
  build.add(reveal('g', PORTAL_NICHE.back, door, west, door), plaster, 0, 0, 0);
  wall('l', north, rectangle(west, east, floor, ceiling));
  wall('l', south, rectangle(west, east, floor, ceiling), [
    circleOutline(ROUND_WINDOW.X, ROUND_WINDOW.y, ROUND_WINDOW.radius),
  ]);
  wall('g', east, rectangle(north, south, floor, ceiling), [
    portalOutline(floor),
    stairDoorOutline(STAIR_DOORS.north),
    stairDoorOutline(STAIR_DOORS.south),
  ]);
  build.add(
    reveal('g', east, portalOutline(NAVE.floor), NAVE.west, portalOutline(NAVE.floor)),
    plaster,
    0,
    0,
    0,
  );
  build.box(
    east - west,
    0.04,
    south - north,
    churchPaint('#d8d2c2'),
    (west + east) / 2,
    ceiling,
    (north + south) / 2,
  );
  const slabs = churchPaint('#7d776d', { roughness: 0.8 });
  // a step up to the threshold, which lies higher than the floor
  build.box(0.5, 0.15, 2 * half + 0.3, slabs, west + 0.1, floor, Z);
  build.box(
    east - west + 0.8,
    0.1,
    south - north,
    slabs,
    (west + east) / 2 - 0.4,
    floor - 0.1,
    (north + south) / 2,
  );
  house.floor(-16.1, east, Z - half, Z + half, floor);
  house.floor(west, east, north, south, floor);
  build.box(
    NAVE.west - east,
    0.05,
    2 * PORTAL.half,
    herringboneBrick(),
    (east + NAVE.west) / 2,
    NAVE.floor - 0.05,
    0,
  );
  house.floor(east, NAVE.west, -PORTAL.half, PORTAL.half, NAVE.floor);
  graniteArch(build, east, -1, { ...PORTAL, floor, seed: 21, size: 0.36 });
  graniteArch(build, NAVE.west, 1, { ...PORTAL, floor: NAVE.floor, seed: 27, size: 0.3 });
  buildChurchStairs(house, STAIR_DOORS.north);
  buildChurchStairs(house, STAIR_DOORS.south);

  const solid = (X0, X1, Z0, Z1) =>
    house.block((X0 + X1) / 2, (Z0 + Z1) / 2, (X1 - X0) / 2, (Z1 - Z0) / 2, floor, 6);
  solid(-16.3, east, -3.5, north + 0.2);
  solid(-16.3, east, south - 0.2, 3.1);
  solid(-16.3, west + 0.2, -3.5, Z - half + 0.2);
  solid(-16.3, west + 0.2, Z + half - 0.2, 3.1);

  hangDoor(
    house,
    { side: 'g', at: PORTAL_NICHE.back + 0.08, out: -1, bottom: floor },
    {
      at: Z,
      width: 2 * half * LEAF_SHARES.middle,
      y0: low,
      y1: top,
      kind: 'door',
      hinge: 1,
      buildLeaf: buildMiddleLeaf,
    },
  );
  const at = NAVE.west - 0.35;
  hangDoor(
    house,
    { side: 'g', at, bottom: NAVE.floor },
    {
      at: 0,
      width: 1.12,
      y0: NAVE.floor,
      y1: 2.12,
      kind: 'door',
      swing: -1,
      buildLeaf: panelledLeaf,
    },
  );
  buildDoorCase(build, at);
}

/**
 * The frame around the door to the nave, and the painted half circle above it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - where the door hangs
 */
function buildDoorCase(build, X) {
  const [dark, blue, gold] = [churchPaint('dark'), churchPaint('#27324a', { side: 2 }), gilding()];
  const { floor } = NAVE;
  for (const e of [-1, 1]) build.box(0.14, 2.26, 0.18, dark, X, floor, e * 0.65);
  build.box(0.16, 0.1, 1.48, dark, X, 2.14, 0);
  build.box(0.18, 0.05, 1.48, gold, X, 2.24, 0);
  build.add(flatWall('g', X, archOutline(0, 0.73, 2.29, 2.3, 3.03)), blue, 0, 0, 0);
  // a small gilded figure stands in the half circle
  build.add(
    turned([
      [0.07, 0],
      [0.075, 0.05],
      [0.05, 0.12],
      [0.07, 0.3],
      [0.045, 0.38],
      [0.05, 0.44],
      [0, 0.5],
    ]),
    gold,
    X + 0.09,
    2.3,
    0,
  );
}

/**
 * @file The walls of the administration building on Bastøy, one part of the house after another.
 */
import { paint } from '../core/materials.js';
import { BROWN_STONE, WHITE_PLASTER, dressWall, gableTop, gableWindows } from './administration-dress.js';
import {
  CORNER_ROOM,
  CROSS_WING,
  DINING_HALL,
  STOREY_BANDS,
  MAIN_HOUSE,
  NORTH_BAY,
  PLINTH_HEIGHT,
  SOUTH_BAY,
  STAIR_DOOR,
  STAIR_TOWER,
  WINDOW_PLACES,
} from './administration-plan.js';
import { BRICKWORK, brickAround, createFront, glazeWindow, roundBand, wallWithHoles } from './brickwork.js';

/**
 * The walls of the wing across the north end, with the low part at its corner and the part with the north door.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseCrossWing(build) {
  const { x0, x1, z0, z1, middle } = CROSS_WING;
  const both = [true, true];
  const { gable } = WINDOW_PLACES;
  const west = createFront(build, 'g', x0, -1);
  const windows = { upper: gable, corners: both, width: 1.1 };
  dressWall(west, z0, z1, { ...windows, top: gableTop(z0, z1, 15.5) });
  gableWindows(west, middle, true);
  // three windows side by side
  for (const u of [-6.7, -5.2, -3.7]) {
    const opening = { u, y0: 0.95, y1: 3.75, width: 1.15 };
    glazeWindow(west, opening);
    west.box(BRICKWORK.brick, u, 0.85, 1.5, 0.1, 0.14);
    for (const e of [-1, 1]) west.box(BRICKWORK.cream, u + e * 0.66, 0.9, 0.17, 2.9, 0.08);
  }
  const east = createFront(build, 'g', x1, 1);
  dressWall(east, z0, z1, { ...windows, ground: gable, top: gableTop(z0, z1, 15.5, 11.3) });
  gableWindows(east, middle, false);
  const north = createFront(build, 'l', z0, -1);
  dressWall(north, x0, NORTH_BAY.x0, { ground: [-4.5], upper: [-4.5], corners: [true, false] });
  dressWall(north, NORTH_BAY.x1, x1, { ground: [3.2], upper: [3.2], corners: [false, true] });
  const south = createFront(build, 'l', z1, 1);
  dressWall(south, x0, -MAIN_HOUSE.half, { ground: [-8.1], upper: [-8.1], corners: [true], width: 0.7 });
  dressWall(south, MAIN_HOUSE.half, x1, { corners: [false, true] });
  const corner = CORNER_ROOM;
  dressWall(createFront(build, 'g', corner.x0, -1), z0, corner.z1, {
    ...{ ground: [(z0 + corner.z1) / 2], corners: both, top: corner.top },
  });
  for (const [z, out] of [
    [z0, -1],
    [corner.z1, 1],
  ])
    dressWall(createFront(build, 'l', z, out), corner.x0, x0, { corners: [true], top: corner.top });
}

/**
 * The part with the north door.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseNorthBay(build) {
  const { x0, x1, z } = NORTH_BAY;
  const front = createFront(build, 'l', z, -1);
  const top = gableTop(x0, x1, 12.9, 11.6);
  dressWall(front, x0, x1, { upper: [-1.25, 0.4], corners: [true, true], top, width: 0.95 });
  for (const [x, out] of [
    [x0, -1],
    [x1, 1],
  ])
    dressWall(createFront(build, 'g', x, out), z, CROSS_WING.z0, { corners: [true, false] });
  const { wood, brick } = BRICKWORK;
  glazeWindow(front, { u: -0.45, y0: 9, y1: 10.5, width: 0.85 }, { columns: 1 });
  front.box(wood, -0.45, 8.9, 1.1, 0.1, 0.14);
  const door = paint('#2f3a45');
  brickAround(front, { u: -0.35, y0: -0.4, y1: 3, width: 1.25 }, { head: 'flat', sill: false, from: 1.9 });
  front.box(door, -0.35, -0.6, 1.2, 2.4, 0.05);
  for (const y of [-0.4, 0.75]) front.box(paint('#3d4a57'), -0.35, y, 0.8, 0.9, 0.07);
  glazeWindow(front, { u: -0.35, y0: 1.82, y1: 3, width: 1.2 }, { transom: 0, small: 1 });
  for (let i = 0; i < 4; i++) front.box(BROWN_STONE, -0.35, -1.4, 2.6, 0.75 - i * 0.18, 0.4 + i * 0.32);
}

/**
 * The part with the south door, the low room beside it, and the stairs up to the door.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseSouthBay(build) {
  const bay = SOUTH_BAY;
  const south = createFront(build, 'l', bay.z, 1);
  const { u, width, top } = STAIR_DOOR;
  const [left, right] = [u - width / 2, u + width / 2];
  const door = { u, y0: 0, y1: top + 0.75, width };
  wallWithHoles(
    south,
    WHITE_PLASTER,
    [
      [bay.x0, 0],
      [left, 0],
      [left, top],
      [right, top],
      [right, 0],
      [bay.x1, 0],
      [bay.x1, bay.top],
      [bay.x0, bay.top],
    ],
    [],
  );
  for (const [from, to] of [
    [bay.x0, left],
    [right, bay.x1],
  ]) {
    south.box(BROWN_STONE, (from + to) / 2, -2, to - from, 1.96, 0.06);
    south.box(BRICKWORK.cream, (from + to) / 2, -0.08, to - from, 0.16, 0.1);
  }
  const { teeth, crosses } = STOREY_BANDS;
  south.band('teeth', bay.x0, bay.x1, ...teeth, 0.36, 0.07);
  south.band('crosses', bay.x0, bay.x1, ...crosses, 0.52, 0.04);
  south.box(BRICKWORK.cream, (bay.x0 + bay.x1) / 2, crosses[1], bay.x1 - bay.x0, 0.09, 0.07);
  brickAround(south, door, { head: 'flat', sill: false, from: 2.4 });
  glazeWindow(south, { ...door, y0: top + 0.05 }, { transom: 0, small: 1 });
  for (const at of [-0.35, 1.1])
    glazeWindow(south, { u: at, y0: 5.62, y1: 6.75, width: 0.9 }, { small: 1, transom: 0 });
  dressWall(createFront(build, 'g', bay.x1, 1), MAIN_HOUSE.z1, bay.z, {
    corners: [false, true],
    top: bay.top,
  });
  dressWall(createFront(build, 'l', bay.lowZ, 1), bay.x1, bay.lowX, {
    corners: [false, true],
    top: bay.lowTop,
  });
  dressWall(createFront(build, 'g', bay.lowX, 1), MAIN_HOUSE.z1, bay.lowZ, {
    ...{ corners: [false, true], top: bay.lowTop },
  });
}

/**
 * The round tower, with a stair inside.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseDomeTower(build) {
  const { x, z, radius, top } = STAIR_TOWER;
  const ring = (material, r, y0, y1) => {
    const geometry = new THREE.CylinderGeometry(r, r, y1 - y0, 32, 1, true);
    const { uv } = geometry.attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r, uv.getY(i) * (y1 - y0));
    build.add(geometry, material, x, (y0 + y1) / 2, z);
  };
  ring(BROWN_STONE, radius + 0.06, -PLINTH_HEIGHT - 0.8, -0.04);
  ring(WHITE_PLASTER, radius, -0.1, top);
  const { cream, brick, wood } = BRICKWORK;
  ring(cream, radius + 0.07, -0.08, 0.08);
  ring(cream, radius + 0.05, STOREY_BANDS.crosses[1], STOREY_BANDS.crosses[1] + 0.1);
  ring(brick, radius + 0.06, 8.32, 8.46);
  roundBand(build, 'teeth', [x, z, radius + 0.06], STOREY_BANDS.teeth, 0.36);
  roundBand(build, 'crosses', [x, z, radius + 0.04], STOREY_BANDS.crosses, 0.52);
  // openings that follow the stair, and a row of small ones under the dome
  const opening = (turn, y0, y1, w, hasBricks) => {
    const place = (material, width, height, y, out) =>
      build.box(
        width,
        height,
        0.12,
        material,
        x + Math.sin(turn) * (radius + out),
        y,
        z + Math.cos(turn) * (radius + out),
        0,
        turn,
      );
    if (hasBricks) {
      place(brick, w + 0.5, (y1 - y0) * 0.4, y1 - (y1 - y0) * 0.3, -0.03);
      place(brick, w + 0.3, 0.3, y1 + 0.05, -0.03);
      place(brick, w + 0.35, 0.1, y0 - 0.12, 0.03);
    }
    place(wood, w, y1 - y0, y0, -0.01);
    const pane = paint('#2b3238', { roughness: 0.15, envMapIntensity: 1.2 });
    place(pane, w - 0.16, (y1 - y0) / 2 - 0.12, y0 + 0.08, 0.01);
    place(pane, w - 0.16, (y1 - y0) / 2 - 0.12, (y0 + y1) / 2 + 0.03, 0.01);
  };
  opening(-0.15, 5.9, 7.7, 0.85, true);
  opening(-1.35, 5.9, 7.7, 0.85, true);
  opening(-0.15, 2.3, 3.5, 0.6);
  opening(-1.1, 2.6, 3.8, 0.55);
  for (let i = 0; i < 12; i++) opening((i * Math.PI) / 6, 8.55, 9.05, 0.32);
}

/**
 * Raises all the walls.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} clear - glass in the windows of the dining hall
 */
export function raiseAdministration(build, clear) {
  const { half, z0, z1 } = MAIN_HOUSE;
  const { main } = WINDOW_PLACES;
  const west = createFront(build, 'g', -half, -1);
  dressWall(west, z0, z1, { ground: main, upper: main, clear });
  dressWall(createFront(build, 'g', half, 1), z0, z1, { ground: main, upper: main, corners: [false, true] });
  const south = createFront(build, 'l', z1, 1);
  dressWall(south, -half, STAIR_TOWER.x, { corners: [true] });
  dressWall(south, SOUTH_BAY.x1, half, { upper: [5.4], corners: [false, true] });
  raiseCrossWing(build);
  raiseNorthBay(build);
  raiseSouthBay(build);
  raiseDomeTower(build);
  // small consoles under the eaves
  for (const e of [-1, 1])
    for (let z = 0.9; z < z1; z += 1.47)
      build.box(0.4, 0.26, 0.15, BRICKWORK.cream, e * (half + 0.2), STOREY_BANDS.eaves - 0.42, z);
  // stops the visitor where there are no rooms
  const wing = CROSS_WING;
  const [middle, across] = [(wing.x0 + wing.x1) / 2, (wing.x1 - wing.x0) / 2];
  build.obstruct(middle, wing.middle, across + 0.3, 6.45);
  build.obstruct(CORNER_ROOM.x0 + 1, -11.45, 1.3, 3.1);
  build.obstruct(-0.45, -15, 2.5, 0.5);
  build.obstruct((DINING_HALL.x1 + half) / 2, 6, (half - DINING_HALL.x1) / 2 + 0.2, 8.2);
  build.obstruct(STAIR_TOWER.x, STAIR_TOWER.z + 0.2, 2.1, 1.7);
  build.obstruct(5.4, 15, 1.8, 1.3);
}

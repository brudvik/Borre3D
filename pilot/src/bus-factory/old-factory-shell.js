/**
 * @file The outside of the old halls of the bus factory, HORTEN-324: the front towards the back street with its white
 * gates, walls, roofs, skylights and the white chimney.
 *
 * Colours are from Widerøe's photos of 19 July 1960: the long hall was pink towards the street, and the old one pale
 * green (National Library of Norway, public domain). The other walls are assumed to be pale like the rest.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { openWall, openWindow } from '../core/open-walls.js';
import {
  addAirBox,
  addGlassHip,
  addLongSkylight,
  addRoofPipe,
  hangTiltingGate,
  slabWithHoles,
} from './hall-parts.js';
import { buildTimberStore } from './timber-store.js';

/** The surfaces outside. */
const OLD_HALL_LOOK = {
  pink: paint('#c39a90', { kind: 5 }),
  green: paint('#c8d1ba', { kind: 5 }),
  pale: paint('#dadfd4', { kind: 5 }),
  white: paint('#e9e7de'),
  gate: paint('#dedbd0', { kind: 1 }),
  dark: paint('#33312f'),
  paleFelt: paint('#a19f9a', { kind: 5, roughness: 1 }),
  darkFelt: paint('#62666a', { kind: 5, roughness: 1 }),
  zinc: paint('#8f999b', { roughness: 0.6, metalness: 0.2, side: 2 }),
  bars: paint('#cfd8d4', { side: 2 }),
  brown: paint('#a2926f', { transparent: true, opacity: 0.66, roughness: 0.35, side: 2, depthWrite: false }),
  teal: paint('#527a7a', { transparent: true, opacity: 0.6, roughness: 0.15, side: 2, depthWrite: false }),
  darkGlass: paint('#2f3b40', { roughness: 0.12 }),
};

/** How far below the floor the walls go. */
const WALL_FOOT = -0.8;

/**
 * The front towards the street, in the gable of the hall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} plan - LONG_HALL or REPAIR_HALL
 * @param {THREE.Material} wall - its paint
 */
function raiseGateFront(house, { long, wide, top, gate, gates, door, front }, wall) {
  const { white, gate: wood, dark, darkGlass } = OLD_HALL_LOOK;
  // seen from this builder, X runs south along the front, and the street is at -Z
  const build = createBuilder(...house.toGround(0, 0), house.base, house.angle - Math.PI / 2);
  const panes = (front?.places ?? []).map((u) => [
    u - front.width / 2,
    u + front.width / 2,
    front.y0,
    front.y1,
  ]);
  const holes = [
    ...gates.map(({ at }) => [at, gate.width, gate.height]),
    ...(door ? [[door.at, door.width, 2.1]] : []),
  ].map(([at, width, height]) => [at - width / 2, at + width / 2, 0, height]);
  const openings = [...holes, ...panes].sort(([a], [b]) => a - b);
  const line = { side: 'l', at: -long - 0.03, from: -wide, to: wide, bottom: WALL_FOOT, top };
  openWall(build, { ...line, openings }, [{ material: wall, thickness: 0.12, offset: 0 }]);
  build.box(2 * wide + 0.3, 0.32, 0.2, white, 0, top - 0.24, -long - 0.1);
  for (const { at, isOpen } of gates)
    hangTiltingGate(
      build,
      [at, -long - 0.06],
      { ...gate, out: -1, isOpen, panes: 0.5 },
      { wood, trim: white, dark, glass: darkGlass },
    );
  for (const pane of panes)
    openWindow(build, 'l', pane, -long - 0.06, -1, {
      ...{ trim: white, columns: 5, crossBars: 2, depth: 0.1, sill: false },
      glass: house.look.glass,
    });
  if (door) {
    build.box(door.width, 2.1, 0.06, wood, door.at, 0, -long - 0.03);
    build.box(door.width - 0.3, 0.7, 0.03, darkGlass, door.at, 1.15, -long - 0.07);
    for (const e of [-1, 1])
      build.box(0.1, 2.2, 0.12, white, door.at + e * (door.width / 2 + 0.05), 0, -long - 0.05);
  }
  build.finish();
}

/**
 * Three plain walls, with the windows that the plan has.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} plan - LONG_HALL or REPAIR_HALL
 */
function raiseBackWalls({ outer: build, look }, { long, wide, top, west, north }) {
  const { pale, white } = OLD_HALL_LOOK;
  const layers = [{ material: pale, thickness: 0.12, offset: 0 }];
  for (const [side, at, reach, out, row] of [
    ['g', -long - 0.03, wide, -1, west],
    ['l', -wide - 0.03, long, -1, north],
    ['l', wide + 0.03, long, 1],
  ]) {
    const holes = (row?.places ?? []).map((u) => [u - row.width / 2, u + row.width / 2, row.y0, row.y1]);
    openWall(build, { side, at, from: -reach, to: reach, bottom: WALL_FOOT, top, openings: holes }, layers);
    for (const hole of holes)
      openWindow(build, side, hole, at + out * 0.03, out, {
        ...{ trim: white, columns: 4, crossBars: 1, depth: 0.1, sill: false },
        glass: look.glass,
      });
  }
}

/**
 * The roof with its edge, skylights, pipes and vents.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} plan - LONG_HALL or REPAIR_HALL
 * @param {boolean} isLong - is it the long hall?
 */
function coverHall(build, { long, wide, top, ceiling, skylights }, isLong) {
  const { paleFelt, darkFelt, zinc, bars, brown, teal, white } = OLD_HALL_LOOK;
  slabWithHoles(
    build,
    isLong ? paleFelt : darkFelt,
    [-long - 0.1, long + 0.1, -wide - 0.1, wide + 0.1],
    [ceiling + 0.06, top + 0.04],
    skylights,
  );
  for (const e of [-1, 1]) {
    build.box(2 * long + 0.4, 0.14, 0.16, white, 0, top - 0.06, e * (wide + 0.12));
    build.box(0.16, 0.14, 2 * wide + 0.4, white, e * (long + 0.12), top - 0.06, 0);
  }
  for (const place of skylights)
    if (isLong) addLongSkylight(build, place, top, { glass: brown, frame: zinc });
    else addGlassHip(build, place, top, { glass: teal, frame: bars });
  if (isLong) {
    for (const [X, Z] of [
      [-8.8, -8.8],
      [6.6, -7.8],
      [22.7, -7.8],
      [-19.1, 8.3],
      [-2.7, 8.8],
      [13.1, 9.2],
    ])
      addRoofPipe(build, [X, Z, top], [0.2, 0.75], zinc);
    return;
  }
  for (const [X, Z] of [
    [-3.2, -9.4],
    [-0.6, -9.7],
    [7.4, -9],
    [-6.2, 7.6],
  ])
    addAirBox(build, [X, Z, top], [0.7, 0.7], zinc);
  build.box(0.95, 4.2, 0.95, paint('#e2e0d6', { kind: 5 }), -8.4, top - 0.4, -1);
  build.box(1.1, 0.14, 1.1, OLD_HALL_LOOK.dark, -8.4, top + 3.8, -1);
}

/**
 * The outside of one of the halls.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} plan - LONG_HALL or REPAIR_HALL
 * @param {boolean} isLong - is it the long hall?
 */
export function raiseOldHall(house, plan, isLong) {
  raiseGateFront(house, plan, isLong ? OLD_HALL_LOOK.pink : OLD_HALL_LOOK.green);
  raiseBackWalls(house, plan);
  coverHall(house.outer, plan, isLong);
  if (!isLong) buildTimberStore(house.outer, plan.wide, OLD_HALL_LOOK.green);
}

/**
 * The glass on the roof of the workshop behind the office. One cannot see down through it.
 *
 * @param {Object} build - builder that stands on the roof
 * @param {number[][]} places - middle along and across, length and width
 */
export function glazeWorkshop(build, places) {
  for (const place of places)
    addGlassHip(build, place, 0, {
      glass: paint('#40696b', { roughness: 0.15, side: 2 }),
      frame: OLD_HALL_LOOK.bars,
    });
}

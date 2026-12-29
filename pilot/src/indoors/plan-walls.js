/**
 * @file The walls of houses that the visitor can enter, from a plan. See open-house.js for what a wall is.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { paint } from '../core/materials.js';
import { oneWayPane, openWall, openWindow } from '../core/open-walls.js';
import { hangDoor } from './doors.js';

/** Thickness of outer and inner walls in metres. */
const THICKNESS = { outer: 0.22, inner: 0.14 };

/** How near a wall the visitor can come, and how near the edge of a door, in metres. */
const WALL_CLEARANCE = { wall: 0.24, door: 0.1 };

/**
 * Frames of wood around a door or a hatch, on both sides of the wall. Outside, the lamps of the room do not reach it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} wall - the wall
 * @param {Object} opening - the door or the hatch
 * @param {number} thickness - of the wall
 */
function frameOpening({ name, look, inner, outer }, { side, at, out = 0 }, opening, thickness) {
  const { at: middle, width, y0, y1 } = opening;
  const depth = thickness + 0.05;
  const parts = out
    ? [
        [inner, indoorPaint(name, look.trim), -out],
        [outer, paint(look.trim), out],
      ]
    : [[inner, indoorPaint(name, look.trim), 0]];
  const box = (w, h, u, y) => {
    for (const [build, material, to] of parts) {
      const [d, place] = to ? [depth / 2, at + (to * depth) / 4] : [depth, at];
      if (side == 'l') build.box(w, h, d, material, u, y, place);
      else build.box(d, h, w, material, place, y, u);
    }
  };
  for (const e of [-1, 1]) box(0.1, y1 - y0 + 0.1, middle + e * (width / 2 + 0.04), y0);
  box(width + 0.18, 0.12, middle, y1 - 0.02);
}

/**
 * The solid parts of a wall: the skin outside, and the panels, the paint and the skirting inside.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} line - the wall, as openWall takes it
 * @param {Object} wall - the wall in the plan
 * @param {number} thickness - of the wall
 */
function buildPanels(house, line, wall, thickness) {
  const { outer, inner, look, name } = house;
  const { from, to, bottom, top, openings: holes } = line;
  const { out = 0 } = wall;
  if (out && !look.hasOwnFront)
    // the skin reaches around the corners
    openWall(outer, { ...line, from: from - thickness / 2, to: to + thickness / 2 }, [
      { material: look.wall, thickness: 0.06, offset: out * (thickness / 2 - 0.03) },
    ]);
  const panel = (wall.dado ?? look.dado) + bottom;
  const faces = out ? [-out] : [-1, 1];
  for (const [low, high, colour] of [
    [bottom, panel, look.panel],
    [panel, top, wall.colour ?? look.paint],
  ]) {
    const cut = holes
      .filter(([, , y0, y1]) => y0 < high && y1 > low)
      .map(([a, b, y0, y1]) => [a, b, Math.max(low, y0), Math.min(high, y1)]);
    const layers = faces.map((face) => ({
      material: indoorPaint(name, colour),
      thickness: out ? thickness - 0.06 : thickness / 2,
      offset: out ? -out * 0.03 : (face * thickness) / 4,
    }));
    openWall(inner, { ...line, bottom: low, top: high, openings: cut }, layers);
  }
  const trim = indoorPaint(name, look.trim);
  for (const face of faces)
    for (const [y, height, depth] of [[bottom, 0.14, 0.03], ...(look.dado ? [[panel, 0.06, 0.05]] : [])]) {
      const cut = holes
        .filter(([, , y0, y1]) => y0 < y + height && y1 > y)
        .map(([a, b]) => [a, b, y, y + height]);
      const offset = face * (thickness / 2 + depth / 2);
      openWall(inner, { ...line, bottom: y, top: y + height, openings: cut }, [
        { material: trim, thickness: depth, offset },
      ]);
    }
}

/**
 * A wall of glass in a frame of wood. In an outer wall one can only look out through it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} line - the wall, as openWall takes it
 * @param {THREE.Material} wood - of the frame
 */
function buildGlassWall({ inner, outer, look }, { out, ...line }, wood) {
  const { side, at, from, to, bottom, top, openings } = line;
  const build = out ? outer : inner;
  const layers = [{ material: wood, thickness: 0.07, offset: 0 }];
  const count = Math.max(1, Math.round((to - from) / 1.05));
  const rails = openings.map(([a, b, y0, y1]) => [a, b, y0, Math.min(y1, top - 0.09)]);
  for (const [y0, y1] of [
    [bottom, bottom + 0.12],
    [top - 0.08, top],
  ])
    openWall(
      build,
      {
        side,
        at,
        from,
        to,
        bottom: y0,
        top: y1,
        openings: rails.filter((hole) => hole[2] < y1 && hole[3] > y0),
      },
      layers,
    );
  const isInDoor = (u) => openings.some(([a, b]) => u > a - 0.05 && u < b + 0.05);
  for (let i = 0; i <= count; i++) {
    const u = from + ((to - from) * i) / count;
    const start = isInDoor(u) ? Math.max(...rails.map((hole) => hole[3])) : bottom;
    openWall(build, { side, at, from: u - 0.035, to: u + 0.035, bottom: start, top, openings: [] }, layers);
  }
  if (out) {
    const reached = [from, ...openings.flatMap(([a, b]) => [a, b]), to];
    const height = top - bottom;
    for (let i = 0; i < reached.length; i += 2)
      oneWayPane(
        build,
        side,
        (reached[i] + reached[i + 1]) / 2,
        bottom,
        [reached[i + 1] - reached[i], height],
        at,
        out,
        look.glass,
      );
    for (const [a, b, , y1] of rails)
      oneWayPane(build, side, (a + b) / 2, y1, [b - a, top - y1], at, out, look.glass);
    return;
  }
  const glass = paint('#cfdedb', { transparent: true, opacity: 0.13, roughness: 0.05, depthWrite: false });
  openWall(build, { ...line, bottom: bottom + 0.12, top: top - 0.08, openings: rails }, [
    { material: glass, thickness: 0.01, offset: 0 },
  ]);
}

/**
 * Builds one wall with its openings, and what stops the visitor.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} wall - the wall, as described at the top
 */
export function buildWall(house, wall) {
  const { outer, look, name } = house;
  const { side, at, from, to, out = 0, openings = [] } = wall;
  const { bottom = look.floor ?? 0, top = look.height } = wall;
  const thickness = wall.thickness ?? (out ? THICKNESS.outer : THICKNESS.inner);
  const holes = openings.map(({ at: middle, width, y0, y1 }) => [
    middle - width / 2,
    middle + width / 2,
    y0,
    y1,
  ]);
  const line = { side, at, from, to };
  const trim = indoorPaint(name, look.trim);
  if (wall.isGlazed) buildGlassWall(house, { ...line, out, bottom, top, openings: holes }, trim);
  else buildPanels(house, { ...line, bottom, top, openings: holes }, wall, thickness);
  openings.forEach((opening, i) => {
    const { kind } = opening;
    if (kind == 'window') {
      const glass = opening.isClosed ? undefined : look.glass;
      const settings = {
        glass,
        trim: look.frame,
        columns: 2,
        crossBars: 2,
        depth: thickness,
        ...opening.look,
      };
      openWindow(outer, side, holes[i], at + (out * thickness) / 2, out, settings);
    } else if (kind != 'gap' && kind != 'pane') frameOpening(house, wall, opening, thickness);
    if (kind == 'door' || kind == 'shut') hangDoor(house, { ...wall, bottom }, opening);
  });
  blockWall(house, line, thickness, openings, [bottom, top]);
}

/**
 * Keeps the visitor out of a wall, except at its doors.
 *
 * @param {Object} house - from createOpenHouse
 * @param {{side: string, at: number, from: number, to: number}} line - where the wall is
 * @param {number} thickness - of the wall
 * @param {Object[]} openings - openings of the wall
 * @param {number[]} heights - lower and upper edge
 */
function blockWall(house, { side, at, from, to }, thickness, openings, heights) {
  const [bottom, top] = heights;
  const height = Math.min(2.15, top - bottom);
  const across = thickness / 2 + WALL_CLEARANCE.wall;
  const block = (a, b) => {
    if (b - a < 0.02) return;
    const [middle, half] = [(a + b) / 2, (b - a) / 2];
    if (side == 'l') house.block(middle, at, half, across, bottom, height);
    else house.block(at, middle, across, half, bottom, height);
  };
  let reached = from - across;
  const ways = openings.filter(({ kind }) => kind == 'door' || kind == 'gap');
  for (const { at: middle, width } of ways.sort((p, q) => p.at - q.at)) {
    block(reached, middle - width / 2 + WALL_CLEARANCE.door);
    reached = middle + width / 2 - WALL_CLEARANCE.door;
  }
  block(reached, to + across);
}

/**
 * @file The two dry docks of the naval yard. Steindokka of 1861 is of granite, with steps that the props of the ship
 * stood on. The large dock of 1962 is of concrete. Both are closed by a gate and are dry, and have stairs down.
 */
import { createBuilder } from '../core/builder.js';
import { SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { counterClockwise, growOutline } from '../core/outlines.js';
import { addFloor } from '../core/storeys.js';
import { STONE } from '../shading/masonry.js';
import { layBand } from './navy-quays.js';

/** New concrete, from 1962. */
const DOCK_CONCRETE = paint('#96918a', { kind: STONE.dryConcrete });

/** The floor is wet and dirty. */
const DOCK_FLOOR = paint('#6b675f', { kind: STONE.dryConcrete });

/** Hewn granite from 1861. */
const DOCK_GRANITE = paint('#8c877f', { kind: STONE.dryBlocks });

/** The gates, painted against rust. */
const GATE_PAINT = paint('#5b3a32', { roughness: 0.75 });

/** Rails and ladders. */
const RAIL_PAINT = paint('#a7a8a2', { roughness: 0.6 });

/** The looks of the docks: the steps in the sides as height and width, and the deck around. */
const DOCK_LOOKS = {
  stordokka: { stone: DOCK_CONCRETE, steps: [[3.4, 0.7]], deck: 8, stairs: 2 },
  gamledokka: {
    stone: DOCK_GRANITE,
    steps: [
      [1.5, 0.75],
      [1.5, 0.75],
      [1.5, 0.75],
    ],
    deck: 4,
    stairs: 1,
  },
};

/** Metres that one step of the stairs rises. */
const DOCK_STEP_RISE = 0.19;

/** Metres from one step to the next. */
const DOCK_STEP_GOING = 0.26;

/** The middle, length and direction of a side. */
function dockSide([x, y], [nextX, nextY]) {
  return {
    at: [(x + nextX) / 2, (y + nextY) / 2],
    long: Math.hypot(nextX - x, nextY - y),
    angle: Math.atan2(nextY - y, nextX - x),
  };
}

/**
 * The gate: a hollow box that floats when it is pumped empty, with a walkway on top.
 *
 * @param {number[][]} side - the two ends
 * @param {Object} dock - `floor` and `level` in metres
 * @param {Map} parts - materials and geometries of the naval base
 */
function buildGate([from, to], { floor, level }, parts) {
  const { at, long, angle } = dockSide(from, to);
  const gate = createBuilder(...at, 0, angle, parts);
  const top = level - 0.3;
  gate.box(long + 1.6, top - floor, 2.6, GATE_PAINT, 0, floor, 0.3);
  for (let X = -long / 2 + 1.5; X < long / 2; X += 3)
    gate.box(0.25, top - floor, 0.3, GATE_PAINT, X, floor, -1.1);
  for (const Z of [-0.9, 1.5]) {
    gate.box(long + 1.4, 0.06, 0.06, RAIL_PAINT, 0, top + 1, Z);
    gate.box(long + 1.4, 0.05, 0.05, RAIL_PAINT, 0, top + 0.5, Z);
    for (let X = -long / 2; X <= long / 2; X += 2.5) gate.box(0.06, 1, 0.06, RAIL_PAINT, X, top, Z);
    gate.obstruct(0, Z, long / 2, 0.1, top - 1, top + 2);
  }
  addFloor({ at, angle, half: [long / 2 + 1.5, 1.4], heights: [top, top], along: 'x' });
}

/**
 * Stairs along a side, from the deck to the floor, with a landing in the middle when there are two flights.
 *
 * @param {number[][]} side - the two ends
 * @param {Object} dock - `floor` and `level` in metres
 * @param {Object} look - with `stone`, and `stairs`, the number of flights
 * @param {Map} parts - materials and geometries of the naval base
 * @returns {number[]} where the stairs begin and how far that place reaches, in metres along the side
 */
function buildDockStairs([from, to], { floor, level }, { stone, stairs }, parts) {
  const { at, long, angle } = dockSide(from, to);
  const build = createBuilder(...at, 0, angle, parts);
  const count = Math.round((level - floor) / stairs / DOCK_STEP_RISE);
  const rise = (level - floor) / stairs / count;
  const run = count * DOCK_STEP_GOING;
  const [wide, Z] = [1.1, -0.55];
  let [X, high] = [-long / 2 + 9, level];
  const begin = X;
  const floorAlong = (X0, X1, high0, high1) => {
    const middle = (X0 + X1) / 2;
    addFloor({
      at: [
        at[0] + Math.cos(angle) * middle + Math.sin(angle) * Z,
        at[1] + Math.sin(angle) * middle - Math.cos(angle) * Z,
      ],
      angle,
      half: [(X1 - X0) / 2, wide / 2],
      heights: [high0, high1],
      along: 'x',
    });
  };
  for (let flight = 0; flight < stairs; flight++) {
    for (let i = 0; i < count; i++)
      build.box(
        DOCK_STEP_GOING + 0.02,
        0.5,
        wide,
        stone,
        X + (i + 0.5) * DOCK_STEP_GOING,
        high - (i + 1) * rise - 0.5,
        Z,
      );
    floorAlong(X, X + run, high, high - count * rise);
    [X, high] = [X + run, high - count * rise];
    if (flight + 1 == stairs) break;
    build.box(1.6, 0.5, wide, stone, X + 0.8, high - 0.5, Z);
    floorAlong(X, X + 1.6, high, high);
    X += 1.6;
  }
  return [begin, 1.4];
}

/**
 * Keeps the visitor from walking over the edge, but not from going down the stairs.
 *
 * @param {number[][]} side - the two ends
 * @param {number} level - height of the deck in metres
 * @param {number[]} [gap] - where the stairs begin and how wide the opening is
 */
function guardSide([from, to], level, gap) {
  const { at, long, angle } = dockSide(from, to);
  const spans = gap
    ? [
        [-long / 2, gap[0] - 0.2],
        [gap[0] + gap[1], long / 2],
      ]
    : [[-long / 2, long / 2]];
  for (const [start, end] of spans) {
    const middle = (start + end) / 2;
    obstacles.push([
      at[0] + Math.cos(angle) * middle,
      at[1] + Math.sin(angle) * middle,
      angle,
      (end - start) / 2,
      0.15,
      level - 12,
      level + 2,
    ]);
  }
}

/**
 * Lets the visitor walk on the floor of a dock. It reaches a little in under the deck at the rounded end.
 *
 * @param {number[][]} edge - the outline, with the gate first
 * @param {number} floor - its height in metres
 */
function layDockFloor(edge, floor) {
  const { angle } = dockSide(edge[1], edge[2]);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const along = edge.map(([x, y]) => x * cos + y * sin);
  const across = edge.map(([x, y]) => y * cos - x * sin);
  const [u, v] = [along, across].map((list) => (Math.min(...list) + Math.max(...list)) / 2);
  const half = [along, across].map((list) => (Math.max(...list) - Math.min(...list)) / 2);
  addFloor({ at: [u * cos - v * sin, u * sin + v * cos], angle, half, heights: [floor, floor], along: 'x' });
}

/**
 * Builds one dock. Its first side is the gate.
 *
 * @param {Object} dock - `name`, `outline`, `floor` and `level`
 * @param {Map} parts - materials and geometries of the naval base
 */
function buildDock({ name, outline, floor, level }, parts) {
  const look = DOCK_LOOKS[name];
  const build = createBuilder(0, 0, 0, 0, parts);
  const edge = counterClockwise(outline);
  const around = (points, z) => [...points.slice(1), points[0]].map(([x, y]) => [x, y, z]);
  const inwards = (by) => growOutline(edge, [0, ...Array(edge.length - 1).fill(-by)]);
  let [high, inset] = [level + 0.05, 0];
  for (const [down, wide] of [...look.steps, [Infinity, 0]]) {
    const low = Math.max(high - down, floor);
    layBand(build, look.stone, around(inwards(inset), high), around(inwards(inset), low));
    if (wide) layBand(build, look.stone, around(inwards(inset), low), around(inwards(inset + wide), low));
    [high, inset] = [low, inset + wide];
  }
  build.face(DOCK_FLOOR, ...inwards(inset).map(([x, y]) => [x, floor, -y]));
  layDockFloor(edge, floor);
  // the deck, which also hides where the ground was cut
  const outer = growOutline(edge, [0, ...Array(edge.length - 1).fill(look.deck)]);
  layBand(build, look.stone, around(outer, level + 0.05), around(edge, level + 0.05));
  edge.forEach((from, i) => {
    if (i == 0) return buildGate([from, edge[1]], { floor, level }, parts);
    const side = [from, edge[(i + 1) % edge.length]];
    const { at, long, angle } = dockSide(...side);
    addFloor({
      at: [at[0] + (Math.sin(angle) * look.deck) / 2, at[1] - (Math.cos(angle) * look.deck) / 2],
      angle,
      half: [long / 2 + 0.5, look.deck / 2],
      heights: [level + 0.05, level + 0.05],
      along: 'x',
    });
    guardSide(side, level, i == 1 ? buildDockStairs(side, { floor, level }, look, parts) : undefined);
  });
}

/**
 * Builds both docks.
 *
 * @param {Map} parts - materials and geometries of the naval base
 */
export function buildDryDocks(parts) {
  for (const dock of SCENE.docks) buildDock(dock, parts);
}

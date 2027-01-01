/**
 * @file Fyllingbatteriet from 1871–76, HORTEN-374: two sunken gun places with walls of split stone, the gate to the
 * powder magazine between them, and the command post of concrete that the Germans built on top in 1940–45.
 *
 * Drawn after the aerial photo of 18 May 1964, the laser heights, and two photos by Jan Ingar Hansen in
 * Hortenleksikon. The ground is dug out by the pipeline step `fyllinga`.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { STONE } from '../../shading/masonry.js';
import { ruledSurface } from '../moringa/battery-plan.js';
import { fieldStones } from '../moringa/field-stones.js';
import { bendGunWall, gunPlaceLooks, layGunFloor } from './gun-place.js';

/** The round pit: its middle, the floor above the sea, and where its wall stands, in degrees from east to north. */
const ROUND_PIT = { at: [2418.8, 3826.8], floor: 5.5, radius: 4.75, from: -167, to: 43 };

/** The profile of the wall of the round pit, above its floor: the stone, and the concrete that stands out over it. */
const PIT_PROFILE = { stone: 2.9, lip: 4.3, edge: 6.75, top: 3.9, fall: 0.3 };

/** The other pit, which is square in the ground: the middle of its floor, and the height. */
const SQUARE_PIT = { at: [2424.4, 3852.1], floor: 6.25, radius: 3.5 };

/**
 * Straight walls of stone: both ends seen from left to right by one who stands in front of them, the foot, and the
 * height of the top and of the turf behind it at both ends, all in metres.
 */
const PIT_WALLS = [
  // from the gate to the corner, and from the corner to the round wall
  { from: [2420.7, 3838.4], to: [2420.7, 3833.4], foot: 5.2, tops: [8.7, 8.7], turf: [9.45, 9.45] },
  { from: [2420.7, 3833.4], to: [2422.3, 3830], foot: 5.2, tops: [8.7, 8.7], turf: [9.45, 9.4] },
  { from: [2416.4, 3838.75], to: [2420.9, 3838.75], foot: 5.2, tops: [6, 8.85] },
  // the square pit
  { from: [2429, 3847.8], to: [2421.4, 3847.8], foot: 5.8, tops: [9.3, 9.1], turf: [9.7, 9.3] },
  { from: [2421.4, 3847.8], to: [2415.8, 3847.8], foot: 5.8, tops: [9.1, 6.7], turf: [9.25, 6.75] },
  { from: [2429, 3855.6], to: [2429, 3847.8], foot: 5.8, tops: [9.55, 9.55], turf: [9.7, 9.85] },
  { from: [2424.6, 3857.3], to: [2429, 3855.6], foot: 5.8, tops: [6.9, 9.55], turf: [7.3, 9.5] },
];

/** The thickness of those walls, and the slab of stone on top of them. */
const PIT_WALL = { thick: 0.7, slab: 0.14, over: 0.1, turf: 1 };

/** The gate to the magazine: metres from the left end of the first wall, half the width, and the heights. */
const MAGAZINE_GATE = { along: 1.05, half: 0.52, floor: 5.66, spring: 1.35, top: 1.72 };

/** The command post: west, east, south and north side, the ground in front of it, and the top. */
const COMMAND_POST = { west: 2421.3, east: 2424.8, south: 3839.1, north: 3843.1, floor: 7.5, top: 10.2 };

/** The look-out on top of it: the middle, half the size east and north, the foot and the top. */
const LOOK_OUT = { at: [2425.9, 3839.3], half: [1.9, 1.35], foot: 9.2, top: 11.1 };

/**
 * A wall of split stone with a slab on top and turf behind it.
 *
 * @param {Object} wall - one of PIT_WALLS
 * @param {Object} looks - materials
 * @param {Map} parts - what the builders share
 */
function standPitWall({ from, to, foot, tops, turf }, looks, parts) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const long = Math.hypot(dx, dy);
  const at = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  // X goes from left to right and Z towards the one who looks at it
  const build = createBuilder(...at, 0, Math.atan2(dy, dx), parts);
  const { thick, slab, over } = PIT_WALL;
  const [half, back] = [long / 2, -thick];
  const [left, right] = tops;
  const sheet = (a, b, front) =>
    build.face(looks.rubble, [a, foot, front], [b, foot, front], [b, right, front], [a, left, front]);
  sheet(-half, half, 0);
  sheet(-half, half, back);
  for (const [X, top] of [
    [-half, left],
    [half, right],
  ])
    build.face(looks.rubble, [X, foot, back], [X, foot, 0], [X, top, 0], [X, top, back]);
  const tilt = Math.atan2(right - left, long);
  const size = [long / Math.cos(tilt) + 0.06, slab, thick + 2 * over];
  build.box(...size, looks.slab, 0, (left + right) / 2, back / 2, 0, 0, tilt);
  build.obstruct(0, back / 2, half, thick / 2, foot, Math.max(left, right));
  if (!turf) return;
  const line = (Z, heights) => [-half - 0.2, half + 0.2].map((X, i) => [X, heights[i], Z]);
  const near = line(back * 0.6, [left + slab + 0.02, right + slab + 0.02]);
  build.add(ruledSurface(near, line(back - PIT_WALL.turf, turf)), looks.turf, 0, 0, 0);
}

/**
 * The round wall of the largest pit. The concrete on it stands out over the pit and slopes towards the sea.
 *
 * @param {Object} looks - materials
 * @param {Map} parts - what the builders share
 */
function bendPitWall(looks, parts) {
  const { at, floor, radius, from, to } = ROUND_PIT;
  const { stone, lip, edge, top, fall } = PIT_PROFILE;
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const build = createBuilder(...at, floor, 0, parts);
  const sweep = [radians(from + 90), radians(to - from)];
  const heights = [-0.4, stone / 2, stone];
  const wall = heights.map((y) => [radius, y]);
  bendGunWall(build, looks.round, wall, sweep, 3);
  const rim = [
    [radius + 0.1, stone],
    [lip + 0.06, stone + 0.12],
    [lip, stone + 0.2],
    [lip, top - 0.06],
    [lip + 0.08, top],
    [edge, top - fall],
    [edge, stone],
  ];
  bendGunWall(build, looks.rim, rim, sweep);
  layGunFloor(build, radius, looks);
  for (const [degrees, way] of [
    [from, 1],
    [to, -1],
  ]) {
    const end = createBuilder(...at, floor, radians(degrees), parts);
    const middle = (radius + edge) / 2;
    end.box(edge - radius, stone + 0.5, 0.5, looks.rubble, middle, -0.5, way * -0.22);
    end.box(edge - lip - 0.1, top - stone - fall, 0.5, looks.concrete, (lip + edge) / 2, stone, way * -0.22);
  }
  for (let i = 0; i < 14; i++) {
    const turn = radians(from + ((i + 0.5) * (to - from)) / 14);
    const piece = createBuilder(...at, floor, turn, parts);
    piece.obstruct(radius + 0.35, 0, 0.35, 0.68, floor - 1, floor + top);
  }
}

/**
 * The gate of bars to the magazine, below an arch of brick.
 *
 * @param {Object} looks - materials
 * @param {Map} parts - what the builders share
 */
function hangMagazineGate(looks, parts) {
  const [{ from, to }] = PIT_WALLS;
  const { along, half, floor, spring, top } = MAGAZINE_GATE;
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const place = [from[0] + Math.cos(angle) * along, from[1] + Math.sin(angle) * along];
  const build = createBuilder(...place, floor, angle, parts);
  const reach = (X) => spring + (top - spring) * Math.sqrt(1 - Math.min(1, (X / half) ** 2));
  const arch = new THREE.Shape();
  arch.moveTo(-half, 0);
  for (let i = -8; i <= 8; i++) arch.lineTo((half * i) / 8, reach((half * i) / 8));
  arch.lineTo(half, 0);
  build.add(new THREE.ShapeGeometry(arch), looks.dark, 0, 0, 0.02);
  for (let i = 0; i < 9; i++) {
    const turn = Math.PI * (0.08 + (0.84 * (i + 0.5)) / 9);
    const [X, Y] = [Math.cos(turn) * (half + 0.13), spring + Math.sin(turn) * (top - spring + 0.13)];
    build.box(0.2, 0.25, 0.06, looks.brick, X, Y - 0.12, 0.02, 0, 0, turn - Math.PI / 2);
  }
  for (const X of [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42])
    build.box(0.025, reach(X) - 0.04, 0.025, looks.bars, X, 0.02, 0.07);
  for (const Y of [0.1, 0.75, spring]) build.box(2 * half - 0.06, 0.05, 0.03, looks.bars, 0, Y, 0.07);
}

/**
 * The command post with its barred windows and door, the wall beside it, and the look-out on top.
 *
 * @param {Object} looks - materials
 * @param {Map} parts - what the builders share
 */
function castCommandPost(looks, parts) {
  const { west, east, south, north, floor, top } = COMMAND_POST;
  // X goes east and Z south
  const build = createBuilder((west + east) / 2, (south + north) / 2, 0, 0, parts);
  const [half, side] = [(east - west) / 2, (north - south) / 2];
  build.box(2 * half, top - floor + 1.4, 2 * side, looks.concrete, 0, floor - 1.4, 0);
  build.box(2 * half + 0.24, 0.3, 2 * side + 0.24, looks.concrete, 0.02, top - 0.24, 0);
  build.obstruct(0, 0, half, side, floor - 2, top);
  const opening = (Z, wide, low, high) => {
    build.box(0.04, high, wide, looks.dark, -half - 0.01, low, Z);
    for (let i = 0; i <= 5; i++)
      build.box(0.03, high, 0.025, looks.bars, -half - 0.05, low, Z - wide / 2 + (wide * i) / 5);
    for (const Y of [low + 0.03, low + high - 0.05])
      build.box(0.03, 0.04, wide, looks.bars, -half - 0.05, Y, Z);
  };
  opening(-1.3, 0.62, floor + 0.95, 0.9);
  opening(-0.4, 0.62, floor + 0.95, 0.9);
  opening(0.95, 0.92, floor + 0.05, 1.9);
  const beside = createBuilder(west - 2.2, north + 0.35, 0, 0, parts);
  for (const Z of [-0.16, 0.16])
    beside.face(looks.pale, [-2.3, 5.4, Z], [2.3, 5.4, Z], [2.3, 9.7, Z], [-2.3, 6.5, Z]);
  beside.box(5.6, 0.06, 0.32, looks.pale, 0, 8.07, 0, 0, 0, Math.atan2(3.2, 4.6));
  beside.obstruct(0.6, 0, 1.7, 0.16, 5, 9);
  const [wide, deep] = LOOK_OUT.half;
  const post = createBuilder(...LOOK_OUT.at, 0, 0, parts);
  post.box(2 * wide, LOOK_OUT.top - LOOK_OUT.foot, 2 * deep, looks.concrete, 0, LOOK_OUT.foot, 0);
  post.box(2 * wide + 0.5, 0.34, 2 * deep + 0.1, looks.pale, 0.2, LOOK_OUT.top, 0);
  post.box(0.05, 0.28, 2 * deep - 0.5, looks.dark, wide + 0.01, LOOK_OUT.top - 0.42, 0);
  for (const Z of [-deep - 0.01, deep + 0.01])
    post.box(1.5, 0.28, 0.05, looks.dark, wide - 1.1, LOOK_OUT.top - 0.42, Z);
  post.obstruct(0, 0, wide, deep, LOOK_OUT.foot - 1, LOOK_OUT.top + 0.3);
}

/** Builds the battery. */
export function buildFyllingBattery() {
  const parts = new Map();
  const shades = ['#6f6a66', '#7d7168', '#5f6063', '#84776d', '#6a6f70', '#77655c'];
  const looks = {
    ...gunPlaceLooks(),
    round: fieldStones(1876, { mortar: '#a9a49a', shades, rows: 6, wide: 5 }),
    rubble: paint('#8a7b72', { kind: STONE.rubble, side: 2 }),
    slab: paint('#8f8a81', { kind: STONE.concrete }),
    pale: paint('#c6c2b8', { kind: STONE.concrete, side: 2 }),
    rim: paint('#b4afa3', { side: 2, roughness: 0.95 }),
    bars: paint('#8f9391', { metalness: 0.3 }),
  };
  bendPitWall(looks, parts);
  for (const wall of PIT_WALLS) standPitWall(wall, looks, parts);
  hangMagazineGate(looks, parts);
  castCommandPost(looks, parts);
  const { at, floor, radius } = SQUARE_PIT;
  layGunFloor(createBuilder(...at, floor, 0, parts), radius, looks);
  createBuilder(0, 0, 0, 0, parts).finish();
}

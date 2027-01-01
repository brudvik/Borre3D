/**
 * @file The coach house of Horten Bryggeri: a long red house of wood with a pointed turret, and four arches where cars
 * stood in the photo of 1960. It was one of the few houses that the fire of 1904 spared.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { addRidgeBelfry } from '../houses/belfries.js';
import { sideWall } from './parapet-house.js';

/** Where the turret stands, the height of the floor, and the direction. X runs north along the ridge, and Z east. */
const COACH_PLACE = [1418.5, 2558.3, 11.65, 1.239];

/** The measures of the house, along X from the turret. */
const COACH_WALLS = { south: -28.6, north: 6.2, half: 4.9, eaves: 2.7, ridge: 6.1, back: -0.6 };

/** The middle of each arch along X. */
const ARCHES = [-5.2, -2.6, 0, 2.4];

/** The south and the north end of the part that was painted yellow. */
const YELLOW_PART = [-12, -9.3];

/** What the walls, the roof and the room behind the arches are made of. */
const coachLooks = () => ({
  brick: paint('#7b2f2e', { kind: 1, side: 2 }),
  edge: paint('#64282a', { kind: 1, side: 2 }),
  tiles: paint('#765748', { kind: 3, side: 2 }),
  inside: paint('#5b4a40', { kind: 1, side: 2 }),
  floor: paint('#6f6a61', { kind: 5 }),
  yellow: paint('#c79a35', { kind: 1, side: 2 }),
  doors: paint('#6a2b2b', { kind: 1, side: 2 }),
  chimney: paint('#8a5a49', { kind: 6 }),
});

/**
 * The gables, with their white boards along the roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from coachLooks
 */
function raiseCoachGables(build, looks) {
  const { south, north, half, eaves, ridge } = COACH_WALLS;
  for (const X of [south, north]) {
    const corners = [
      [X, -1.6, -half],
      [X, -1.6, half],
      [X, eaves, half],
      [X, ridge, 0],
      [X, eaves, -half],
    ];
    build.face(looks.brick, ...(X > 0 ? corners.reverse() : corners));
  }
  const slope = (ridge - eaves) / half;
  const long = Math.hypot(half + 0.45, (half + 0.45) * slope);
  for (const [X, side] of [south - 0.42, north + 0.42].flatMap((X) => [-1, 1].map((side) => [X, side]))) {
    const middle = ridge - ((half + 0.45) / 2) * slope;
    build.box(
      0.05,
      0.2,
      long,
      whitePaint,
      X,
      middle - 0.08,
      (side * (half + 0.45)) / 2,
      side * Math.atan(slope),
    );
  }
  build.gableRoof(looks.tiles, south, north, 0, half, eaves, ridge, 0.45, 0.42);
}

/**
 * The room behind the arches, which is open to the yard.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from coachLooks
 */
function fitCarRoom(build, looks) {
  const { north, half, eaves, back } = COACH_WALLS;
  const from = YELLOW_PART[1] + 1.9;
  // a little short of the gable, so that no edge shows through it
  const end = north - 0.05;
  const [long, middle] = [end - from, (end + from) / 2];
  build.box(long, 0.3, half - back, looks.floor, middle, -0.28, (half + back) / 2);
  build.box(long, eaves + 0.3, 0.1, looks.inside, middle, 0, back);
  for (const X of [from, north - 0.12])
    build.box(0.1, eaves, half - back - 0.1, looks.inside, X, 0, (half + back) / 2);
  build.box(long, 0.08, half - back, looks.inside, middle, eaves - 0.02, (half + back) / 2);
}

/** Builds the coach house. */
export function buildCoachHouse() {
  const build = createBuilder(...COACH_PLACE);
  const looks = coachLooks();
  const { south, north, half, eaves, ridge } = COACH_WALLS;
  const wall = { from: south, to: north, low: -1.6, high: eaves };
  const arches = ARCHES.map((at) => ({
    ...{ at, half: 1.05, low: -0.05, spring: 1.35, top: 2.25, deep: 0.14, kind: 'bare', steps: 10 },
  }));
  const gates = [-25, -21, -16].map((at) => ({
    ...{ at, half: 1.1, low: -0.05, top: 2.25, deep: 0.07, kind: 'niche', back: looks.doors },
  }));
  sideWall(build, 1, { ...wall, at: half }, [...arches, ...gates], looks);
  const panes = [-24, -18, -12, -6, 2].map((at) => ({
    ...{ at, half: 0.5, low: 1.1, top: 2, deep: 0.08, columns: 2, rows: 2, isPlain: true },
  }));
  sideWall(build, -1, { ...wall, at: -half }, panes, { ...looks, frame: whitePaint });
  raiseCoachGables(build, looks);
  fitCarRoom(build, looks);
  const [low, high] = YELLOW_PART;
  build.box(high - low, eaves + 0.9, 0.05, looks.yellow, (low + high) / 2, -0.9, half + 0.02);
  build.box(1.9, 2.1, 0.05, looks.yellow, (low + high) / 2, 0, half + 0.06);
  addRidgeBelfry({ build, ridge }, { at: 0, spire: 2.9 });
  for (const [X, Z] of [
    [-10.3, 1.6],
    [-24, 1.2],
  ])
    build.box(0.6, 2, 0.6, looks.chimney, X, ridge - 1.4, Z);
  build.obstruct((south + north) / 2, 0, (north - south) / 2, half);
  build.finish();
}

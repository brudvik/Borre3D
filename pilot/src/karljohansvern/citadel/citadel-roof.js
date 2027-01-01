/**
 * @file The roof of Citadellet, which is a terrace: the tower that stands, the foot of the one that fell in 1945, the
 * house of concrete, the flag, and the saluting guns.
 */
import { archOutline, flatWall, rectangle } from '../../church/rooms/church-shapes.js';
import { addFlag } from '../../landmarks/flags.js';
import { CURVE_FROM, FORT_FRONT, FORT_LEVELS, FORT_RINGS, FORT_TOWER, fortPoint } from './citadel-plan.js';
import { blockFortLine, blockFortRing, layRingFloor, turnedRing, roundWall } from './citadel-shapes.js';

/** The house of concrete on the roof: its middle and its radius, height, and number of sides. */
const ROOF_BUNKER = { X: 1.5, Z: -13, radius: 3.4, height: 3.2, sides: 10 };

/** The flagpole beside the tower: where it stands, and how high it is above the terrace. */
const FORT_FLAG = { X: -4.2, Z: 8.1, height: 15 };

/** Where the saluting guns stand, in radians from the gate. */
const SALUTE_TURNS = [1.9, 2.25, 2.6];

/**
 * The terrace over the gun rooms and over the rooms by the gate.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - from fortLooks
 */
export function buildFortTerrace(house, looks) {
  const build = house.outer;
  const { roof } = FORT_LEVELS;
  const around = [CURVE_FROM, 2 * Math.PI - CURVE_FROM];
  const level = [
    [FORT_RINGS.earth + 0.1, roof],
    [FORT_RINGS.yard - 0.05, roof],
  ];
  for (const ring of turnedRing(level, ...around)) build.add(ring, looks.roof, 0, 0, 0);
  const arc = Array.from({ length: 13 }, (_, i) =>
    fortPoint(FORT_RINGS.yard - 0.05, CURVE_FROM * (i / 6 - 1)),
  );
  const front = FORT_FRONT.slice(1, 7).map(([X, Z]) => [X * 0.985, Z - 0.3]);
  const shape = flatWall(
    'l',
    0,
    [...arc, ...front.reverse()].map(([X, Z]) => [X, -Z]),
  );
  build.add(shape, looks.roof, 0, roof, 0, -Math.PI / 2);
  layRingFloor(house, around, [FORT_RINGS.yard, FORT_RINGS.earth], roof);
  house.floor(-11.2, 11.2, FORT_RINGS.yard, 14.5, roof);
  for (const e of [-1, 1]) house.floor(Math.min(e * 5, e * 11.2), Math.max(e * 5, e * 11.2), 5.9, 9.1, roof);
  buildYardRail(house, looks);
  blockFortRing(house, FORT_RINGS.earth + 0.2, around, [roof - 0.5, roof + 2]);
  for (let i = 1; i < 6; i++)
    blockFortLine(
      house,
      ...[FORT_FRONT[i], FORT_FRONT[i + 1]].map(([X, Z]) => [X, Z - 0.4]),
      [roof - 0.5, roof + 2],
      0.8,
    );
  for (const e of [-1, 1])
    blockFortLine(
      house,
      [e * 11.5, 10],
      fortPoint(FORT_RINGS.earth, e * CURVE_FROM),
      [roof - 0.5, roof + 2],
      0.8,
    );
}

/**
 * The rail of iron around the open courtyard, with a stone edge below it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - materials by name
 */
function buildYardRail(house, looks) {
  const build = house.outer;
  const { roof } = FORT_LEVELS;
  const radius = FORT_RINGS.yard + 0.2;
  const edge = [
    [radius + 0.15, roof],
    [radius + 0.15, roof + 0.16],
    [FORT_RINGS.yard - 0.14, roof + 0.16],
    [FORT_RINGS.yard - 0.14, roof - 0.14],
  ];
  const away = 0.31;
  const { turn } = FORT_TOWER;
  const spans = [
    [turn + away, -turn - away],
    [-turn + away, 2 * Math.PI + turn - away],
  ];
  for (const span of spans) {
    for (const ring of turnedRing(edge, ...span)) build.add(ring, looks.coping, 0, 0, 0);
    for (const y of [0.5, 0.95]) {
      const bar = [
        [radius - 0.025, roof + y],
        [radius + 0.025, roof + y],
        [radius + 0.025, roof + y - 0.05],
        [radius - 0.025, roof + y - 0.05],
        [radius - 0.025, roof + y],
      ];
      for (const ring of turnedRing(bar, ...span)) build.add(ring, looks.iron, 0, 0, 0);
    }
    const count = Math.round((span[1] - span[0]) / 0.2);
    for (let i = 0; i <= count; i++) {
      const [X, Z] = fortPoint(radius, span[0] + ((span[1] - span[0]) * i) / count);
      build.box(0.05, 0.95, 0.05, looks.iron, X, roof, Z);
    }
    blockFortRing(house, radius, span, [roof - 0.5, roof + 1.2]);
  }
}

/**
 * The tower with the stair, and the cabin for the watch on top of it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - from fortLooks, with `glass`
 * @param {number[][]} door - the outline of its doors, from their sill
 */
export function buildFortTowers(house, looks, door) {
  const build = house.outer;
  const { away, turn, radius, brick, top } = FORT_TOWER;
  const { roof } = FORT_LEVELS;
  const [X, Z] = fortPoint(away, turn);
  const at = (add) => ({ add: (geometry, material) => add(geometry, material, X, 0, Z) });
  const tower = at(build.add);
  const half = 0.5;
  const sides = { wall: looks.brick, edge: looks.edge };
  // one piece towards the rooms with the doors, and the rest of the wall around
  const doors = [0, roof].map((floor) => door.map(([u, y]) => [u, y + floor + 0.05]));
  roundWall(
    tower,
    sides,
    { radius, from: turn - half, to: turn + half, low: -3.4, high: brick },
    doors,
    -0.45,
  );
  const slit = (y) => rectangle(-0.1, 0.1, y, y + 0.7);
  const pieces = 6;
  const wide = (2 * Math.PI - 2 * half) / pieces;
  for (let i = 0; i < pieces; i++) {
    const from = turn + half + wide * i;
    const holes = i % 2 ? [slit(2 + i * 0.3), slit(6.6)] : [];
    const look = { ...sides, glass: looks.glass };
    roundWall(tower, look, { radius, from, to: from + wide, low: -0.2, high: brick }, holes, -0.45);
  }
  // small arches carry the top, which is a little wider
  for (let i = 0; i < 24; i++) {
    const [a, b] = fortPoint(radius + 0.12, (i / 24) * 2 * Math.PI);
    build.box(0.2, 0.55, 0.3, looks.brick, X + a, brick - 0.4, Z + b, 0, (i / 24) * 2 * Math.PI);
  }
  const head = [
    [radius, brick + 0.05],
    [radius + 0.26, brick + 0.12],
    [radius + 0.26, top],
    [radius - 0.3, top],
    [radius - 0.3, top - 0.35],
    [0.01, top - 0.35],
  ];
  for (const ring of turnedRing(head, 0, 2 * Math.PI, 0.26)) tower.add(ring, looks.brick);
  buildWatchCabin(build, looks, [X, Z], top);
  // the other tower was hit in 1945: what is left of it ends at the terrace
  const [stumpX, stumpZ] = fortPoint(away, -turn);
  const stump = [
    [radius, -0.2],
    [radius, roof + 0.25],
    [0.01, roof + 0.25],
  ];
  const [wall, lid] = turnedRing(stump, 0, 2 * Math.PI, 0.26);
  build.add(lid, looks.concrete, stumpX, 0, stumpZ);
  build.add(wall, looks.brick, stumpX, 0, stumpZ);
  house.block(stumpX, stumpZ, 1.9, 1.9, 0, 7);
}

/** The cabin with windows all around, a hipped roof, and a red balcony towards the yard. */
function buildWatchCabin(build, looks, [X, Z], top) {
  const [low, high, half] = [top - 0.1, top + 1.95, 1.65];
  build.box(half * 2, 0.95, half * 2, looks.white, X, low, Z);
  build.box(half * 2 - 0.12, high - low - 0.95, half * 2 - 0.12, looks.glass, X, low + 0.95, Z);
  for (const e of [-1, 1])
    for (const u of [-1, -0.33, 0.33, 1]) {
      const at = half - 0.06;
      build.box(0.12, high - low, 0.12, looks.white, X + u * at, low, Z + e * at);
      build.box(0.12, high - low, 0.12, looks.white, X + e * at, low, Z + u * at);
    }
  build.box(half * 2 + 0.05, 0.2, half * 2 + 0.05, looks.white, X, high - 0.2, Z);
  const [eaves, peak, out] = [high, high + 0.8, half + 0.35];
  const corners = [
    [-out, out],
    [out, out],
    [out, -out],
    [-out, -out],
  ].map(([a, b]) => [X + a, eaves, Z + b]);
  corners.forEach((corner, i) => build.face(looks.slate, corner, corners[(i + 1) % 4], [X, peak, Z]));
  build.box(out * 2, 0.06, out * 2, looks.white, X, eaves - 0.05, Z);
  // the balcony
  const [deep, wide] = [1.5, 2.9];
  const middle = Z + half + deep / 2;
  build.box(wide, 0.14, deep, looks.red, X, low - 0.05, middle);
  build.box(wide, 1, 0.06, looks.red, X, low, Z + half + deep);
  for (const e of [-1, 1]) {
    build.box(0.06, 1, deep, looks.red, X + (e * wide) / 2, low, middle);
    build.box(0.1, 0.1, 2.1, looks.iron, X + e * 1, low - 0.85, middle - 0.15, -0.75);
  }
}

/**
 * What stands on the terrace: the house of concrete, the flag and the saluting guns.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - from fortLooks
 */
export function furnishFortTerrace(house, looks) {
  const build = house.outer;
  const { roof } = FORT_LEVELS;
  const { X, Z, radius, height, sides } = ROOF_BUNKER;
  const shell = new THREE.CylinderGeometry(radius, radius, height, sides).toNonIndexed();
  shell.computeVertexNormals();
  build.add(shell, looks.concrete, X, roof + height / 2, Z);
  const slab = new THREE.CylinderGeometry(radius + 0.25, radius + 0.25, 0.3, sides).toNonIndexed();
  slab.computeVertexNormals();
  build.add(slab, looks.concrete, X, roof + height, Z);
  const door = archOutline(0, 0.5, 0, 2, 2, 2);
  build.add(flatWall('l', 0, door), looks.iron, X, roof, Z + radius + 0.01);
  house.block(X, Z, radius, radius, roof, 4);
  const flag = FORT_FLAG;
  const pole = new THREE.CylinderGeometry(0.06, 0.12, flag.height, 10);
  build.add(pole, looks.white, flag.X, roof + flag.height / 2, flag.Z + 1.2);
  build.add(
    new THREE.SphereGeometry(0.12, 10, 8),
    looks.white,
    flag.X,
    roof + flag.height + 0.08,
    flag.Z + 1.2,
  );
  house.block(flag.X, flag.Z + 1.2, 0.15, 0.15, roof, 3);
  const [x, y] = house.toGround(flag.X, flag.Z + 1.2);
  addFlag(x, y, house.base + roof + flag.height - 7.5, 7.5);
  for (const turn of SALUTE_TURNS) buildSaluteGun(house, looks, turn);
}

/**
 * A small gun on a carriage of iron, which points out over the parapet.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - materials by name
 * @param {number} turn - its angle in radians
 */
function buildSaluteGun(house, looks, turn) {
  const { roof } = FORT_LEVELS;
  const [X, Z] = fortPoint(FORT_RINGS.earth - 1.35, turn);
  const group = (build) => (w, h, d, a, b, c) => {
    const [x, z] = [X + a * Math.cos(turn) + c * Math.sin(turn), Z - a * Math.sin(turn) + c * Math.cos(turn)];
    build.box(w, h, d, looks.iron, x, roof + b, z, 0, turn);
  };
  const box = group(house.outer);
  for (const e of [-1, 1]) box(0.08, 1.05, 0.9, e * 0.22, 0, 0);
  box(0.9, 0.08, 1.1, 0, 0, 0);
  const barrel = new THREE.CylinderGeometry(0.075, 0.13, 1.9, 14);
  barrel.rotateX(Math.PI / 2 - 0.12);
  barrel.rotateY(turn);
  const [x, z] = fortPoint(FORT_RINGS.earth - 1, turn);
  house.outer.add(barrel, looks.iron, x, roof + 1.2, z);
  house.block(X, Z, 0.5, 0.5, roof, 1.5);
}

/**
 * @file Citadellet from outside: the round wall with gun ports and loopholes, the front with the gate, and the moat.
 */
import { archOutline, flatWall, rectangle, reveal } from '../../church/rooms/church-shapes.js';
import { alongWall } from '../gothic-walls.js';
import {
  CURVE_FROM,
  FORT_FRONT,
  FORT_GATE,
  FORT_LEVELS,
  FORT_RINGS,
  GUN_ROOMS,
  ROOM_TURN,
  fortPoint,
} from './citadel-plan.js';
import { blockFortRing, turnedRing, roundWall } from './citadel-shapes.js';

/** Loopholes for muskets that are seen along the curve. One in seven is only a niche. */
const CURVE_LOOPHOLES = 89;

/** Height where the row of loopholes ends and the row of gun ports begins. */
const PORTS_FROM = -1.2;

/** A gun port, measured from its middle. */
const GUN_PORT = archOutline(0, 0.62, 0.45, 1.3, 1.55, 6);

/** Half the width of the way over the moat. */
const CAUSEWAY = 2.3;

/**
 * The wall of the curve, which starts at the two outer corners of the front.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from fortLooks, with `glass`
 */
export function buildFortCurve(build, looks) {
  const radius = FORT_RINGS.outer;
  const [X, Z] = FORT_FRONT[FORT_FRONT.length - 1];
  const from = Math.atan2(X, Z);
  const whole = 2 * Math.PI - 2 * from;
  const wall = { wall: looks.brick, edge: looks.edge, glass: looks.glass };
  for (let i = 0; i < CURVE_LOOPHOLES; i++) {
    const turn = (k) => from + (whole * k) / CURVE_LOOPHOLES;
    roundWall(
      build,
      wall,
      { radius, from: turn(i), to: turn(i + 1), low: FORT_LEVELS.moat - 0.4, high: PORTS_FROM },
      [rectangle(-0.11, 0.11, -2.35, -1.65)],
      -0.5,
    );
  }
  const upper = { radius, low: PORTS_FROM, high: FORT_LEVELS.wall };
  const ends = [
    [from, CURVE_FROM],
    [2 * Math.PI - CURVE_FROM, 2 * Math.PI - from],
  ];
  for (const [a, b] of ends) roundWall(build, wall, { ...upper, from: a, to: b }, [], -0.5);
  for (let i = 0; i < GUN_ROOMS * 3; i++) {
    const a = CURVE_FROM + (ROOM_TURN * i) / 3;
    roundWall(build, wall, { ...upper, from: a, to: a + ROOM_TURN / 3 }, i % 3 == 1 ? [GUN_PORT] : [], -1.5);
  }
  const { wall: top, earth } = FORT_LEVELS;
  const edge = [
    [radius - 0.4, top + 0.14],
    [radius + 0.1, top + 0.1],
    [radius + 0.1, top - 0.12],
    [radius, top - 0.12],
  ];
  for (const ring of turnedRing(edge, from, 2 * Math.PI - from)) build.add(ring, looks.coping, 0, 0, 0);
  // the earth over the guns, which had got a cover of roofing felt
  const slope = [
    [radius - 0.4, top + 0.12],
    [FORT_RINGS.earth + 0.35, earth],
  ];
  for (const ring of turnedRing(slope, CURVE_FROM, 2 * Math.PI - CURVE_FROM))
    build.add(ring, looks.felt, 0, 0, 0);
  const inside = [
    [FORT_RINGS.earth + 0.4, earth + 0.03],
    [FORT_RINGS.earth, earth + 0.03],
    [FORT_RINGS.earth, FORT_LEVELS.roof - 0.1],
  ];
  for (const ring of turnedRing(inside, CURVE_FROM, 2 * Math.PI - CURVE_FROM))
    build.add(ring, looks.concrete, 0, 0, 0);
  for (const e of [-1, 1]) {
    const corner = ([a, b], y) => [e * Math.abs(a), y, b];
    const [end, notch] = [FORT_FRONT[7], FORT_FRONT[6]];
    const [out, near] = [fortPoint(radius - 0.1, CURVE_FROM), fortPoint(FORT_RINGS.earth, CURVE_FROM)];
    build.face(looks.felt, corner(end, top + 0.1), corner(out, top + 0.12), corner(near, earth));
    build.face(looks.felt, corner(end, top + 0.1), corner(near, earth), corner(notch, earth - 0.05));
  }
}

/**
 * The openings of a face of the front: four loopholes, and for some a small window above them.
 *
 * @param {number} long - length of the wall in metres
 * @param {boolean} hasWindow - is there a window above?
 */
function frontOpenings(long, hasWindow) {
  const holes = [-1.5, -0.5, 0.5, 1.5].map((k) => {
    const at = long / 2 + k * Math.min(1.1, long / 5);
    return rectangle(at - 0.13, at + 0.13, 0.5, 1.1);
  });
  if (hasWindow) holes.push(rectangle(long / 2 - 0.3, long / 2 + 0.3, 2.3, 2.95));
  return holes;
}

/**
 * The parapet of brick with slits for muskets, as the upper edge of an outline.
 *
 * @param {number} long - length of the wall
 * @param {number} slits - how many
 */
function parapetEdge(long, slits) {
  const { parapet } = FORT_LEVELS;
  const points = [];
  for (let i = 0; i < slits; i++) {
    const at = (long * (i + 0.5)) / slits;
    points.push(
      [at - 0.08, parapet],
      [at - 0.08, parapet - 0.55],
      [at + 0.08, parapet - 0.55],
      [at + 0.08, parapet],
    );
  }
  return [[0, parapet], ...points, [long, parapet]].reverse();
}

/**
 * The front in zigzag, with the gate in the middle.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from fortLooks, with `glass`
 */
export function buildFortFront(build, looks) {
  const { moat, parapet, roof, wall: top } = FORT_LEVELS;
  const low = moat - 0.4;
  const slits = [0, 5, 4, 9 / 2, 4, 5, 0];
  for (let i = 0; i < 7; i++) {
    const wall = alongWall(build, FORT_FRONT[i], FORT_FRONT[i + 1]);
    const { length: long } = wall;
    const [isGate, isEnd] = [i == 3, i == 0 || i == 6];
    let edge = parapetEdge(long, Math.round(slits[i]));
    if (i == 0)
      edge = [
        [long, parapet],
        [long * 0.45, parapet],
        [0, top + 0.05],
      ];
    if (i == 6)
      edge = [
        [long, top + 0.05],
        [long * 0.55, parapet],
        [0, parapet],
      ];
    const gate = archOutline(long / 2, FORT_GATE.half, 0, FORT_GATE.spring, FORT_GATE.top, 12);
    const holes = isGate ? [gate] : frontOpenings(long, i == 1 || i == 5);
    const arch = !isGate && !isEnd && archOutline(long / 2, 1.75, moat - 0.3, -1.9, -0.35, 12);
    wall.add(
      flatWall('l', 0, [[0, low], [long, low], ...edge], arch ? [...holes, arch] : holes),
      looks.brick,
    );
    for (const hole of holes) {
      wall.add(reveal('l', 0, hole, isGate ? -1 : -0.5, hole), looks.edge);
      if (!isGate) wall.add(flatWall('l', -0.25, hole), looks.glass);
    }
    if (arch) {
      wall.add(reveal('l', 0, arch, -0.55, arch), looks.edge);
      wall.add(flatWall('l', -0.55, arch), looks.brick);
    }
    // the back of the parapet, its top, and the band of stone outside
    wall.add(flatWall('l', -0.68, [[0, roof - 0.1], [long, roof - 0.1], ...edge]), looks.brick);
    const slab = (y, z0, z1, high) => {
      const box = new THREE.BoxGeometry(long + 0.1, high, z1 - z0);
      box.translate(long / 2, y + high / 2, (z0 + z1) / 2);
      wall.add(box, looks.coping);
    };
    slab(roof - 0.05, -0.02, 0.1, 0.16);
    if (!isEnd) {
      wall.add(reveal('l', 0, edge, -0.68, edge), looks.coping);
      continue;
    }
    wall.add(reveal('l', 0.05, edge, -0.68, edge), looks.coping);
  }
  buildGateHead(build, looks);
}

/**
 * The row of small arches over the gate, where one could defend it from above.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - materials by name
 */
function buildGateHead(build, looks) {
  const { Z } = FORT_GATE;
  const holes = [-2, -1, 0, 1, 2].map((k) => archOutline(k * 0.56, 0.19, 3.35, 4, 4.2, 6));
  const edge = [
    [-1.5, 3.55],
    [1.5, 3.55],
    [1.5, 4.55],
    [-1.5, 4.55],
  ];
  const cut = holes.map((hole) => hole.map(([u, y]) => [u, Math.max(y, 3.56)]));
  build.add(flatWall('l', Z + 0.28, edge, cut), looks.brick, 0, 0, 0);
  for (const hole of cut) build.add(reveal('l', Z + 0.28, hole, Z, hole), looks.edge, 0, 0, 0);
  build.add(reveal('l', Z + 0.28, edge, Z, edge), looks.edge, 0, 0, 0);
  for (const e of [-1, 1]) build.box(0.12, 1.3, 0.04, looks.iron, e * 1.95, 1.9, Z + 0.02);
}

/**
 * The dry moat with its walls, and the way over it to the gate.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - from fortLooks
 */
export function buildDryMoat(house, looks) {
  const build = house.outer;
  const { moat: edge, outer } = FORT_RINGS;
  const { moat: floor } = FORT_LEVELS;
  const bank = [
    [edge + 0.9, -0.12],
    [edge + 0.5, 0.06],
    [edge, 0.06],
    [edge - 0.35, floor],
  ];
  for (const ring of turnedRing(bank, 0, 2 * Math.PI, 0.1)) build.add(ring, looks.stone, 0, 0, 0);
  const bottom = [
    [edge, floor],
    [8, floor],
  ];
  for (const ring of turnedRing(bottom, 0, 2 * Math.PI, 0.1)) build.add(ring, looks.earth, 0, 0, 0);
  const [near, far] = [FORT_GATE.Z, edge + 0.6];
  const long = far - near;
  build.box(CAUSEWAY * 2, -floor, long, looks.stone, 0, floor, (near + far) / 2);
  build.box(CAUSEWAY * 2 - 0.5, 0.03, long, looks.gravel, 0, 0, (near + far) / 2);
  for (const e of [-1, 1]) {
    for (const y of [0.5, 1])
      build.box(0.05, 0.05, long - 1, looks.iron, e * (CAUSEWAY - 0.1), y, (near + far) / 2);
    for (let Z = near + 0.5; Z < far; Z += 1.9)
      build.box(0.06, 1.02, 0.06, looks.iron, e * (CAUSEWAY - 0.1), 0, Z);
    house.block(e * CAUSEWAY, (near + far) / 2, 0.1, long / 2, 0, 1.2);
  }
  const gap = Math.asin(CAUSEWAY / edge);
  blockFortRing(house, edge + 0.1, [gap, 2 * Math.PI - gap], [-3, 2]);
  const corner = Math.atan2(...FORT_FRONT[7]);
  blockFortRing(house, outer, [corner, 2 * Math.PI - corner], [-5, 6], 0.6);
}

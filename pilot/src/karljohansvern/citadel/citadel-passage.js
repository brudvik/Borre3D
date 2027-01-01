/**
 * @file Below the gun rooms of Citadellet: the passage with loopholes around the curve, and the stair in the tower.
 */
import { addFloor } from '../../core/storeys.js';
import { archOutline } from '../../church/rooms/church-shapes.js';
import { FORT_LEVELS, FORT_RINGS, FORT_TOWER, fortPoint } from './citadel-plan.js';
import { ALL_ROOMS, fortRoomLooks, hangFortLamp } from './citadel-rooms.js';
import {
  blockFortLine,
  blockFortRing,
  crossWall,
  layRingFloor,
  turnedRing,
  roundWall,
} from './citadel-shapes.js';

/** Steps from the passage to the gun rooms, and from there to the terrace. Each flight goes once around. */
const TOWER_STEPS = [16, 23];

/** The doors of the tower, which are above each other, measured from their sill. */
export const TOWER_DOOR = archOutline(0, 0.48, 0, 1.75, 2.1, 8);

/**
 * The passage below the guns, where muskets could reach every part of the moat, and the way to it from the tower.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} turn - the angle of the tower
 */
export function buildMusketPassage(house, turn) {
  const build = house.inner;
  const looks = fortRoomLooks(house);
  const { cellar, cellarTop } = FORT_LEVELS;
  const { earth, inner } = FORT_RINGS;
  const middle = (earth + inner) / 2;
  const arch = Array.from({ length: 9 }, (_, i) => {
    const t = (Math.PI * i) / 8;
    return [middle + ((inner - earth) / 2) * Math.cos(t), cellarTop - 1 + Math.sin(t)];
  });
  const profile = [[earth, cellar], [inner, cellar], [inner, cellar + 0.02], ...arch];
  const [ground, , outside, ...vault] = turnedRing(profile, ...ALL_ROOMS);
  build.add(ground, looks.stone, 0, 0, 0);
  for (const part of vault) build.add(part, looks.brick, 0, 0, 0);
  outside.dispose();
  // the wall with the loopholes, each in a niche
  const count = 76;
  const wide = (ALL_ROOMS[1] - ALL_ROOMS[0]) / count;
  const niche = archOutline(0, 0.36, cellar + 0.5, cellar + 1.4, cellar + 1.65, 6);
  for (let i = 0; i < count; i++) {
    const from = ALL_ROOMS[0] + wide * i;
    const piece = { radius: inner, from, to: from + wide, low: cellar, high: cellarTop - 0.98 };
    roundWall(
      build,
      { wall: looks.brick, edge: looks.lime },
      piece,
      [niche.map(([u, y]) => [u, Math.min(y, cellarTop - 1)])],
      1,
    );
  }
  const way = 0.75 / earth;
  const last = turn + 2 * Math.PI;
  const spans = [
    [ALL_ROOMS[0], last - way],
    [last + way, ALL_ROOMS[1]],
  ];
  for (const [from, to] of spans) {
    const inside = [
      [earth, cellarTop - 0.98],
      [earth, cellar],
    ];
    for (const part of turnedRing(inside, from, to)) build.add(part, looks.brick, 0, 0, 0);
    blockFortRing(house, earth, [from, to], [-5, -1.2]);
  }
  for (const end of ALL_ROOMS) {
    crossWall(build, looks.brick, end, [earth, inner], [cellar, cellarTop], { thick: 0.2 });
    blockFortLine(house, fortPoint(earth, end), fortPoint(inner, end), [-5, -1.2]);
  }
  layRingFloor(house, ALL_ROOMS, [earth, inner], cellar);
  // from the tower to the passage
  const [near, far] = [9.3, earth + 0.5];
  const [dx, dz] = [Math.cos(turn), -Math.sin(turn)];
  const beside = ([X, Z], e) => [X + e * 0.75 * dx, Z + e * 0.75 * dz];
  for (const e of [-1, 1]) {
    const [a, b] = [near, far].map((reach) => beside(fortPoint(reach, turn), e));
    build.face(
      looks.brick,
      [a[0], cellar, a[1]],
      [b[0], cellar, b[1]],
      [b[0], cellarTop - 0.95, b[1]],
      [a[0], cellarTop - 0.95, a[1]],
    );
    blockFortLine(house, a, b, [-5, -1.2], 0.1);
  }
  const corners = [-1, 1].flatMap((e) => [near, far].map((reach) => beside(fortPoint(reach, turn), e)));
  for (const [y, material] of [
    [cellar, looks.stone],
    [cellarTop - 0.95, looks.brick],
  ])
    build.face(material, ...[0, 1, 3, 2].map((i) => [corners[i][0], y, corners[i][1]]));
  layRingFloor(house, [turn - 0.07, turn + 0.07], [near, far], cellar);
  for (let i = 0; i < 9; i++)
    hangFortLamp(
      build,
      looks.iron,
      fortPoint(middle, ALL_ROOMS[0] + ((i + 0.5) / 9) * (ALL_ROOMS[1] - ALL_ROOMS[0])),
      cellarTop,
    );
}

/**
 * The stair of stone in the tower, which winds from the passage to the gun rooms and on to the terrace.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildTowerStair(house) {
  const build = house.inner;
  const looks = fortRoomLooks(house);
  const { away, turn, shaft } = FORT_TOWER;
  const { cellar, roof } = FORT_LEVELS;
  const [X, Z] = fortPoint(away, turn);
  const tower = { add: (geometry, material) => build.add(geometry, material, X, 0, Z) };
  const top = roof + 2.7;
  const doors = [cellar, 0, roof].map((floor) => TOWER_DOOR.map(([u, y]) => [u, y + floor + 0.05]));
  const lime = { wall: looks.lime, edge: looks.lime };
  roundWall(
    tower,
    lime,
    { radius: shaft, from: turn - 0.5, to: turn + 0.5, low: cellar, high: top },
    doors,
    0.1,
  );
  const wall = [
    [shaft, cellar],
    [shaft, top],
    [0.01, top],
  ];
  for (const part of turnedRing(wall, turn + 0.5, turn - 0.5 + 2 * Math.PI, 0.25))
    tower.add(part, looks.lime);
  const ground = [
    [0.01, cellar + 0.01],
    [shaft + 0.1, cellar + 0.01],
  ];
  for (const part of turnedRing(ground, 0, 2 * Math.PI, 0.3)) tower.add(part, looks.stone);
  const newel = new THREE.CylinderGeometry(0.16, 0.16, roof + 1 - cellar, 14);
  newel.translate(0, (roof + 1 + cellar) / 2, 0);
  tower.add(newel, looks.stone);
  house.block(X, Z, 0.12, 0.12, cellar, 12);
  layTowerFloor(house, [X, Z], turn, cellar, 2);
  let low = cellar;
  for (const count of TOWER_STEPS) {
    const high = low == cellar ? 0.05 : roof;
    const wide = (2 * Math.PI) / count;
    for (let i = 1; i <= count; i++)
      buildTowerStep(
        house,
        tower,
        looks.stone,
        [X, Z],
        low + ((high - low) * i) / count,
        turn + wide * i,
        wide,
      );
    low = high;
  }
  // around the shaft, except where the doors are
  const gap = 0.3;
  const sides = 9;
  const corner = (i) => fortPoint(shaft + 0.12, turn + gap + ((2 * Math.PI - 2 * gap) * i) / sides);
  for (let i = 0; i < sides; i++) {
    const ends = [corner(i), corner(i + 1)].map(([a, b]) => [X + a, Z + b]);
    blockFortLine(house, ...ends, [cellar - 1, top], 0.3);
  }
  const open = [X, Z].map((value, i) => value + fortPoint(0.95, turn + 0.28)[i]);
  build.box(1.5, 0.05, 0.05, looks.iron, open[0], roof + 0.95, open[1], 0, turn + 0.28 - Math.PI / 2);
  hangFortLamp(build, looks.iron, [X + 0.6, Z - 0.5], top);
}

/**
 * One step: what one treads on, its front, and its underside.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} tower - builder moved to the middle of the tower
 * @param {THREE.Material} stone - material
 * @param {number[]} at - where it stands: X and Z
 * @param {number} height - height in metres
 * @param {number} turn - its angle in radians
 * @param {number} wide - the angle it takes, or its width in metres
 */
function buildTowerStep(house, tower, stone, at, height, turn, wide) {
  const { shaft } = FORT_TOWER;
  const [from, to] = [turn - wide / 2, turn + wide / 2];
  for (const y of [height, height - 0.22]) {
    const sector = [
      [0.1, y],
      [shaft + 0.02, y],
    ];
    for (const part of turnedRing(sector, from, to, 0.2)) tower.add(part, stone);
  }
  crossWall(
    { add: (geometry, material, a, b, c, rx, ry) => tower.add(geometry.rotateY(ry), material) },
    stone,
    from,
    [0.1, shaft],
    [height - 0.22, height],
    { thick: 0.01 },
  );
  layTowerFloor(house, at, turn, height, wide);
}

/** Lets the visitor stand on a step, or on the floor at the foot of the stair when it is wide. */
function layTowerFloor(house, [X, Z], turn, height, wide) {
  const { shaft } = FORT_TOWER;
  const isWhole = wide > 1;
  const middle = isWhole ? [0, 0] : fortPoint(shaft * 0.62, turn);
  const half = isWhole ? [shaft + 0.3, shaft + 0.3] : [shaft * 0.62 + 0.2, Math.tan(wide / 2) * shaft];
  addFloor({
    at: house.toGround(X + middle[0], Z + middle[1]),
    angle: house.angle + turn - Math.PI / 2,
    half,
    heights: [house.base + height, house.base + height],
    along: 'x',
  });
}

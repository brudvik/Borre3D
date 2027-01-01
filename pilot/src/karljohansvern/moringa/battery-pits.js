/**
 * @file The two pits of the battery at Møringa, where the guns sank down behind the wall when they were fired, and the
 * bank of earth that hides everything from the sea. Only the stones that the guns stood on are left.
 */
import { turned } from '../../church/rooms/church-shapes.js';
import { paint } from '../../core/materials.js';
import { obstacles } from '../../core/meshes.js';
import { createRandom } from '../../core/random.js';
import { addFloor } from '../../core/storeys.js';
import { groundHeight } from '../../core/terrain.js';
import { turfGround } from '../../park/turf-roof.js';
import { STONE } from '../../shading/masonry.js';
import { BATTERY_TOP, GALLERY_HALVES, MORINGA_PITS, galleryPoint } from './battery-plan.js';
import { fieldStones } from './field-stones.js';

/** The stones in the walls: large, grey and brown, and close together. */
const PIT_STONES = {
  mortar: '#8a8377',
  shades: ['#8b8071', '#9a8d79', '#7b746a', '#a3937b', '#857a6f', '#6f6a64'],
  rows: 5,
  wide: 4,
};

/** Degrees as radians. */
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/**
 * A point on the edge of a pit, as X and Z of the battery.
 *
 * @param {Object} pit - one of MORINGA_PITS
 * @param {number} degrees - from east
 * @param {number} [more] - metres outside its wall
 */
function pitPoint({ at, radius }, degrees, more = 0) {
  const turn = toRadians(degrees);
  return [at[0] + (radius + more) * Math.sin(turn), at[1] + (radius + more) * Math.cos(turn)];
}

/**
 * The wall of a pit: field stones, and above them a ring of granite that stands out, with concrete on top.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} pit - one of MORINGA_PITS
 * @param {Object} looks - materials
 */
function buildPitWall(house, pit, looks) {
  const { at, radius, from, to } = pit;
  const [start, length] = [toRadians(from), toRadians(to - from)];
  const top = BATTERY_TOP.wall;
  const ring = (profile, look) => {
    const points = profile.map(([r, y]) => new THREE.Vector2(radius + r, y));
    const shape = new THREE.LatheGeometry(points, 36, start, length);
    const { uv, position } = shape.attributes;
    if (look == looks.stone)
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, (uv.getX(i) * radius * length) / 3.2, position.getY(i) / 3.2);
    house.outer.add(shape, look, at[0], 0, at[1]);
  };
  const wall = [-1, -0.2, 0.6, 1.4, 2.2, top - 0.72].map((y) => [0, y]);
  ring(wall, looks.stone);
  ring(
    [
      [0, top - 0.72],
      [-0.28, top - 0.5],
      [-0.28, top - 0.02],
    ],
    looks.granite,
  );
  ring(
    [
      [-0.28, top - 0.02],
      [-0.24, top + 0.06],
      [0.5, top + 0.16],
      [1.35, top + 0.2],
      [1.6, top - 0.1],
    ],
    looks.concrete,
  );
  // the end that is open towards the yard is of hewn blocks
  const open = Math.abs(from) > Math.abs(to) ? from : to;
  const [X, Z] = pitPoint(pit, open, 0.3);
  house.outer.box(0.7, top + 1.05, 1.2, looks.blocks, X, -1, Z, 0, toRadians(open));
  for (let degrees = from + 5; degrees < to; degrees += 10) {
    const place = (more) => house.toGround(...pitPoint(pit, degrees, more));
    const wide = (radius + 1) * toRadians(5.4);
    const angle = house.angle + toRadians(degrees);
    obstacles.push([...place(0.35), angle, wide, 0.45, house.base - 1, house.base + top - 0.5]);
    const height = house.base + top + 0.16;
    addFloor({ at: place(2.2), angle, half: [wide * 1.45, 2.3], heights: [height, height], along: 'x' });
  }
}

/**
 * The bottom of a pit: slabs, a ring of iron that the carriage ran on, and the round stone in the middle.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} pit - one of MORINGA_PITS
 * @param {Object} looks - materials
 */
function buildPitFloor(house, { at: [X, Z], radius }, looks) {
  house.outer.add(new THREE.CylinderGeometry(radius, radius, 0.3, 36), looks.paving, X, -0.09, Z);
  house.outer.add(new THREE.TorusGeometry(2.25, 0.05, 6, 48).rotateX(Math.PI / 2), looks.iron, X, 0.07, Z);
  const stone = turned(
    [
      [0.98, 0],
      [0.95, 0.24],
      [0.86, 0.3],
      [0.3, 0.3],
      [0.28, 0.1],
      [0, 0.1],
    ],
    26,
  );
  house.outer.add(stone, looks.blocks, X, 0.05, Z);
  for (let i = 0; i < 8; i++) {
    const turn = (i * Math.PI) / 4;
    const bolt = new THREE.CylinderGeometry(0.035, 0.035, 0.12, 8);
    house.outer.add(bolt, looks.iron, X + 0.62 * Math.cos(turn), 0.38, Z + 0.62 * Math.sin(turn));
  }
}

/** The inner edge of the bank, from one end of the battery to the other, as X and Z. */
function innerEdge() {
  const [north, south] = MORINGA_PITS;
  const edge = [];
  for (let degrees = north.to; degrees >= north.from; degrees -= 9) edge.push(pitPoint(north, degrees, 1));
  const [first, last] = GALLERY_HALVES;
  edge.push(
    galleryPoint(first, first.to, 0.5),
    galleryPoint(first, 0, 0.5),
    galleryPoint(last, last.from, 0.5),
  );
  for (let degrees = south.to; degrees >= south.from; degrees -= 9) edge.push(pitPoint(south, degrees, 1));
  return edge;
}

/** The outer edge of the bank, where it meets the ground, as X and Z from north to south. */
const BANK_EDGE = [
  [23.5, -11],
  [28, -8.5],
  [29.5, -3],
  [27, 4],
  [19, 8.5],
  [9, 9],
  [0, 9.5],
  [-9, 8.5],
  [-18, 7.5],
  [-26, 5],
  [-29.5, -3],
  [-28, -8.5],
  [-23.5, -11.5],
];

/**
 * Lays the earth over the passage, with grass on it, and the floors to stand on up there.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - materials
 */
function layBank(house, looks) {
  const inner = innerEdge();
  const outline = [...inner, ...BANK_EDGE.slice().reverse()].map(([X, Z]) => new THREE.Vector2(X, Z));
  const shape = new THREE.ShapeGeometry(new THREE.Shape(outline)).toNonIndexed();
  const { position, uv } = shape.attributes;
  const onEdge = new Set(BANK_EDGE.map(([X, Z]) => `${X},${Z}`));
  for (let i = 0; i < position.count; i++) {
    const [X, Z] = [position.getX(i), position.getY(i)];
    const isOuter = onEdge.has(`${X},${Z}`);
    const ground = groundHeight(...house.toGround(X, Z)) - house.base;
    position.setXYZ(i, X, isOuter ? Math.min(ground - 0.2, BATTERY_TOP.earth) : BATTERY_TOP.earth, Z);
    uv.setXY(i, X, Z);
  }
  shape.computeVertexNormals();
  house.outer.add(shape, looks.turf, 0, 0, 0);
  // a low wall holds the earth at each end of the bank
  for (const [from, to] of [
    [inner[0], BANK_EDGE[0]],
    [inner[inner.length - 1], BANK_EDGE[BANK_EDGE.length - 1]],
  ]) {
    const foot = groundHeight(...house.toGround(...to)) - house.base;
    const corner = ([X, Z], y) => [X, y, Z];
    house.outer.face(
      looks.stone,
      corner(from, -1),
      corner(to, -1),
      corner(to, Math.min(foot, BATTERY_TOP.earth)),
      corner(from, BATTERY_TOP.earth),
    );
  }
  const height = house.base + BATTERY_TOP.earth;
  for (const half of GALLERY_HALVES) {
    const at = house.toGround(...galleryPoint(half, (half.from + half.to) / 2, 4.2));
    const size = [(half.to - half.from) / 2 + 0.8, 4];
    addFloor({ at, angle: house.angle + half.turn, half: size, heights: [height, height], along: 'x' });
  }
}

/**
 * Builds both pits and the bank.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildGunPits(house) {
  const looks = {
    stone: fieldStones(1870, PIT_STONES),
    granite: paint('#a39a8c', { kind: STONE.hewn, side: 2 }),
    blocks: paint('#968e84', { kind: STONE.granite, side: 2 }),
    concrete: paint('#b5b0a4', { kind: STONE.concrete, side: 2 }),
    paving: paint('#827b71', { kind: STONE.hewn }),
    iron: paint('#5b463b', { roughness: 0.8 }),
    turf: turfGround(createRandom(1874)),
  };
  // as pale as the grass around it
  looks.turf.color.setRGB(1.3, 1.48, 2);
  for (const pit of MORINGA_PITS) {
    buildPitWall(house, pit, looks);
    buildPitFloor(house, pit, looks);
  }
  // the wall between the passage and the southern pit
  const last = GALLERY_HALVES[1];
  const [[X0, Z0], [X1, Z1]] = [
    galleryPoint(last, last.from, 0),
    pitPoint(MORINGA_PITS[1], MORINGA_PITS[1].to),
  ];
  const long = Math.hypot(X1 - X0, Z1 - Z0);
  const turn = Math.atan2(Z0 - Z1, X1 - X0);
  const [X, Z] = [(X0 + X1) / 2, (Z0 + Z1) / 2 + 0.4];
  house.outer.box(long + 0.2, BATTERY_TOP.wall + 1, 0.8, looks.stone, X, -1, Z, 0, turn);
  obstacles.push([
    ...house.toGround(X, Z),
    house.angle + turn,
    long / 2,
    0.4,
    house.base - 1,
    house.base + 3,
  ]);
  layBank(house, looks);
}

/**
 * @file The nave and the chancel: walls with splayed windows, the arch, the floors, and the two ceilings.
 */
import {
  churchPaint,
  churchPicture,
  herringboneBrick,
  paintedMarble,
  roughPlaster,
  seededRandom,
} from './church-paint.js';
import {
  ARCH,
  CHANCEL,
  CHURCH_WINDOWS,
  GALLERY,
  NAVE,
  PORTAL,
  STAIR_DOORS,
  paneOutline,
  sacristyDoorway,
} from './church-plan.js';
import { archOutline, flatWall, levelFloor, rectangle, reveal } from './church-shapes.js';

/** The paintings in the ceiling of the chancel, in the order they lie in the picture. */
const PAINTINGS = ['vine', 'luke', 'mark', 'lamb', 'cross', 'rose', 'john', 'matthew'];

/** Where they are: rows from the west, and columns from the north. */
const CEILING_ROWS = [
  ['rose', 'vine', 'vine', 'vine', 'rose'],
  ['vine', 'mark', 'vine', 'luke', 'vine'],
  ['rose', 'cross', 'lamb', 'cross', 'rose'],
  ['vine', 'matthew', 'vine', 'john', 'vine'],
  ['rose', 'vine', 'rose', 'vine', 'rose'],
];

/** The outline of the arch into the chancel. */
const archway = (floor) => archOutline(0, ARCH.half, floor, ARCH.spring, ARCH.top);

/** The outline of the door to the porch, from inside. */
export const portalOutline = (floor) => archOutline(0, PORTAL.half, floor, PORTAL.spring, PORTAL.top);

/** The outline of a door from the stairs to the gallery. */
export const stairDoorOutline = (middle) => rectangle(middle - 0.46, middle + 0.46, GALLERY.floor, 4.55);

/**
 * The windows as holes in a wall, and the splay from each hole out to the glass.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object[]} windows - from CHURCH_WINDOWS
 */
function splayWindows(build, windows) {
  return windows.map((window) => {
    const { X, outer, inner, wide, low, high } = window;
    const hole = archOutline(X, wide, low, high - 0.62, high);
    build.add(reveal('l', inner, hole, outer - 0.12, paneOutline(window)), roughPlaster(), 0, 0, 0);
    build.add(
      reveal('l', outer - 0.12, paneOutline(window), outer, paneOutline(window)),
      roughPlaster(),
      0,
      0,
      0,
    );
    return hole;
  });
}

/**
 * Blocks of granite around an arch, laid in the wall so that they stand out a little.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - face of the wall
 * @param {number} out - 1 or -1: the direction the wall faces
 * @param {{half: number, spring: number, top: number, floor: number, seed: number, size: number}} arch - the opening
 */
export function graniteArch(build, X, out, { half, spring, top, floor, seed, size }) {
  const next = seededRandom(seed);
  const stone = [
    churchPaint('stone', { roughness: 0.9 }),
    churchPaint('#7a5f57', { roughness: 0.9 }),
    churchPaint('#594a47', { roughness: 0.9 }),
  ];
  const block = (corners) => {
    const middle = corners.reduce(
      ([a, b], [u, y]) => [a + u / corners.length, b + y / corners.length],
      [0, 0],
    );
    // the corners of the stones are worn round
    const outline = [];
    corners.forEach((corner, i) => {
      const [before, after] = [
        corners[(i + corners.length - 1) % corners.length],
        corners[(i + 1) % corners.length],
      ];
      for (const [other, share] of [
        [before, 0.16],
        [after, 0.16],
      ])
        outline.push(corner.map((value, k) => value + (other[k] - value) * share * (0.6 + 0.6 * next())));
    });
    const material = stone[Math.floor(next() * stone.length)];
    const shrunk = outline.map(([u, y]) => [
      middle[0] + (u - middle[0]) * 0.94,
      middle[1] + (y - middle[1]) * 0.94,
    ]);
    build.add(flatWall('g', X + out * 0.03, shrunk), stoneSides(material), 0, 0, 0);
    build.add(reveal('g', X - out * 0.01, outline, X + out * 0.03, shrunk), stoneSides(material), 0, 0, 0);
  };
  for (const e of [-1, 1]) {
    let y = floor;
    for (let i = 0; y < spring - 0.02; i++) {
      const height = Math.min(spring - y, size * (0.75 + 0.5 * next()));
      const wide = size * (i % 2 ? 1.45 : 0.85) * (0.85 + 0.35 * next());
      block(rectangle(e * half, e * (half + wide), y, y + Math.max(height, 0.12)));
      y += height;
    }
  }
  const count = Math.round((Math.PI * half) / (size * 0.72));
  for (let i = 0; i < count; i++) {
    const deep = size * (0.95 + 0.3 * next());
    const at = (turn, more) => [
      (half + more) * Math.cos(turn),
      spring + (top - spring + more) * Math.sin(turn),
    ];
    const [a, b] = [(Math.PI * i) / count, (Math.PI * (i + 1)) / count];
    block([at(a, 0), at(b, 0), at(b, deep), at(a, deep)]);
  }
}

/**
 * The same stone, seen from both sides.
 *
 * @param {THREE.Material} material - the stone
 */
function stoneSides(material) {
  material.side = THREE.DoubleSide;
  return material;
}

/**
 * The walls of the nave and of the chancel.
 *
 * @param {Object} build - builder from createBuilder
 */
export function buildChurchWalls(build) {
  const plaster = roughPlaster();
  const wall = (...rest) => build.add(flatWall(...rest), plaster, 0, 0, 0);
  const { west, east, half, floor, ceiling } = NAVE;
  const windows = splayWindows(build, CHURCH_WINDOWS);
  wall('l', half, rectangle(west, east, floor, ceiling), windows.slice(0, 2));
  wall('l', -half, rectangle(west, east, floor, ceiling));
  wall('g', east, rectangle(-half, half, floor, ceiling), [archway(floor)]);
  wall('g', west, rectangle(-half, half, floor, ceiling), [
    portalOutline(floor),
    stairDoorOutline(STAIR_DOORS.north),
    stairDoorOutline(STAIR_DOORS.south),
  ]);
  const { north, south, ceiling: high } = CHANCEL;
  const low = CHANCEL.floor;
  build.add(reveal('g', east, archway(floor), CHANCEL.west, archway(floor)), plaster, 0, 0, 0);
  wall('g', CHANCEL.west, rectangle(north, south, low, high + 0.3), [archway(low)]);
  wall('g', CHANCEL.east, rectangle(north, south, low, high + 0.3), [sacristyDoorway(CHANCEL.east)]);
  wall('l', north, rectangle(CHANCEL.west, CHANCEL.east, low, high + 0.3));
  // a door to the churchyard has been bricked up, and is a niche inside
  const niche = archOutline(11.55, 0.4, low, 1.75, 2.15);
  wall('l', south, rectangle(CHANCEL.west, CHANCEL.east, low, high + 0.3), [windows[2], niche]);
  wall('l', south + 0.45, niche);
  build.add(reveal('l', south, niche, south + 0.45, niche), plaster, 0, 0, 0);
  const arch = { ...ARCH, seed: 3, size: 0.42 };
  graniteArch(build, east, -1, { ...arch, floor });
  graniteArch(build, CHANCEL.west, 1, { ...arch, floor: low, seed: 8 });
  const stone = churchPaint('stone', { roughness: 0.9 });
  for (const e of [-1, 1]) {
    // the stone that the arch rests on
    build.box(
      CHANCEL.west - east + 0.1,
      0.13,
      0.34,
      stone,
      (CHANCEL.west + east) / 2,
      2.38,
      e * (ARCH.half + 0.08),
    );
  }
}

/**
 * The floors: brick in the aisle and in the chancel, and boards under the pews.
 *
 * @param {Object} house - from createOpenHouse
 */
export function layChurchFloors(house) {
  const build = house.inner;
  const brick = herringboneBrick();
  const boards = churchPaint('floor', { roughness: 0.6 });
  const flat = (X0, X1, Z0, Z1, y, material) => {
    build.add(levelFloor([X0, X1, Z0, Z1], y), material, 0, 0, 0);
    house.floor(X0, X1, Z0, Z1, y);
  };
  const { west, east, half, floor } = NAVE;
  flat(west, 7.55, -1.15, 1.15, floor, brick);
  for (const e of [-1, 1]) {
    const [Z0, Z1] = e < 0 ? [-half, -1.15] : [1.15, half];
    build.box(east - west, 0.08, half - 1.15, boards, (east + west) / 2, floor, (Z0 + Z1) / 2);
    house.floor(west, east, Z0, Z1, floor + 0.08);
  }
  flat(7.55, CHANCEL.west, -1.55, 1.55, CHANCEL.floor, brick);
  flat(CHANCEL.west, CHANCEL.east, CHANCEL.north, CHANCEL.south, CHANCEL.floor, brick);
  build.box(0.1, CHANCEL.floor - floor - 0.005, 2.3, churchPaint('#5a3d31'), 7.6, floor, 0);
}

/**
 * The ceiling of the nave: red beams across it, and grey boards between them.
 *
 * @param {Object} build - builder from createBuilder
 */
export function buildNaveCeiling(build) {
  const { west, east, half, beams, ceiling } = NAVE;
  const [red, edge] = [churchPaint('beam'), churchPaint('#6d2a20')];
  build.box(east - west, 0.04, 2 * half, churchPaint('#76807c'), (west + east) / 2, ceiling - 0.02, 0);
  const count = 20;
  for (let i = 0; i <= count; i++) {
    const X = west + 0.1 + ((east - west - 0.2) * i) / count;
    build.box(0.18, 0.2, 2 * half, red, X, beams, 0);
    build.box(0.26, 0.06, 2 * half, edge, X, beams + 0.2, 0);
    build.box(0.34, 0.06, 2 * half, red, X, beams + 0.26, 0);
  }
}

/**
 * The ceiling of the chancel: 25 paintings by Domenico Erdmann in deep frames.
 *
 * @param {Object} build - builder from createBuilder
 */
export function buildChancelCeiling(build) {
  const { west, east, north, south, ceiling } = CHANCEL;
  const [long, wide] = [(east - west) / 5, (south - north) / 5];
  const paintings = churchPicture('ceiling', { roughness: 0.7, side: 2 });
  const [red, dark] = [churchPaint('beam'), churchPaint('#2c2325')];
  const blue = paintedMarble('dark');
  for (let i = 0; i <= 5; i++) {
    for (const [w, y, material] of [
      [0.2, 0, red],
      [0.13, -0.035, dark],
      [0.07, -0.06, red],
    ]) {
      build.box(w, 0.26, south - north, material, west + i * long, ceiling + y, (north + south) / 2);
      build.box(east - west, 0.26, w, material, (west + east) / 2, ceiling + y, north + i * wide);
    }
  }
  CEILING_ROWS.forEach((row, i) =>
    row.forEach((name, k) => {
      const [X0, X1] = [west + i * long + 0.15, west + (i + 1) * long - 0.15];
      const [Z0, Z1] = [north + k * wide + 0.13, north + (k + 1) * wide - 0.13];
      const from = PAINTINGS.indexOf(name) / PAINTINGS.length;
      const to = from + 1 / PAINTINGS.length;
      // the top of a painting is towards the nave
      const plane = new THREE.PlaneGeometry(1, 1).toNonIndexed();
      const { position, uv } = plane.attributes;
      for (let n = 0; n < position.count; n++) {
        const [u, v] = [position.getX(n) + 0.5, position.getY(n) + 0.5];
        position.setXYZ(n, X1 - v * (X1 - X0), ceiling + 0.24, Z0 + u * (Z1 - Z0));
        uv.setXY(n, from + (0.004 + 0.992 * u) * (to - from), v);
      }
      plane.computeVertexNormals();
      build.add(plane, paintings, 0, 0, 0);
      for (const Z of [Z0 - 0.03, Z1 + 0.03])
        build.box(X1 - X0 + 0.12, 0.07, 0.07, blue, (X0 + X1) / 2, 5.46, Z);
      for (const X of [X0 - 0.03, X1 + 0.03])
        build.box(0.07, 0.07, Z1 - Z0 + 0.12, blue, X, 5.46, (Z0 + Z1) / 2);
    }),
  );
}

/**
 * What the visitor cannot walk through: the thick walls, from the inside to the outside.
 *
 * @param {Object} house - from createOpenHouse
 */
export function blockChurchWalls(house) {
  const solid = (X0, X1, Z0, Z1, floor = 0, height = 7) =>
    house.block((X0 + X1) / 2, (Z0 + Z1) / 2, (X1 - X0) / 2, (Z1 - Z0) / 2, floor, height);
  solid(-9.9, 10.6, 5.35, 7.4);
  solid(-9.9, 10.6, -7.4, -5.35);
  solid(7.9, 10, 1.3, 5.6);
  solid(7.9, 10, -5.6, -1.3);
  solid(9.8, 20.8, 2.35, 5.4);
  solid(9.8, 20.8, -4.6, -2.45);
  for (const e of [-1, 1]) {
    const [Z0, Z1] = e < 0 ? [-7.4, -0.5] : [0.5, 7.4];
    solid(-9.6, -7.1, Z0, Z1, 0, 1.5);
  }
  const { north, south } = STAIR_DOORS;
  for (const [Z0, Z1] of [
    [-7.4, north - 0.34],
    [north + 0.34, south - 0.34],
    [south + 0.34, 7.4],
  ])
    solid(-9.6, -7.1, Z0, Z1, GALLERY.floor, 4);
}

/**
 * @file The walls of Løvøy kapell of undressed stone, its steep roof of pantiles, and the two doors of planks.
 */
import { paint } from '../../core/materials.js';
import { archOutline, flatWall, rectangle, reveal } from '../../church/rooms/church-shapes.js';
import { hangDoor } from '../../indoors/doors.js';
import { pointedOutline, roofPiece } from '../../karljohansvern/gothic-walls.js';
import { STONE } from '../../shading/masonry.js';
import {
  GABLE_OPENINGS,
  LANCET_DOOR,
  SOUTH_OPENINGS,
  STONE_WALLS,
  WEST_DOOR,
  roofOver,
} from './chapel-plan.js';

/** Metres from the face of the wall to the glass and to the doors. */
const GLASS_DEEP = 0.42;

/**
 * One wall of stone with the same openings outside and inside.
 *
 * @param {Object} house - from createOpenHouse
 * @param {string} side - `l` along the chapel, and `g` across it
 * @param {{outer: number, inner: number, out: number}} at - where its faces are, and which way is out
 * @param {{outside: number[][], within: number[][]}} outlines - of the two faces
 * @param {Object[]} openings - from chapel-plan.js
 * @param {Object} looks - the materials
 */
function layStoneWall(house, side, { outer, inner, out }, { outside, within }, openings, looks) {
  const put = (build, geometry, material) => build.add(geometry, material, 0, 0, 0);
  put(
    house.outer,
    flatWall(
      side,
      outer,
      outside,
      openings.map((opening) => opening.out),
    ),
    looks.stone,
  );
  put(
    house.inner,
    flatWall(
      side,
      inner,
      within,
      openings.map((opening) => opening.within),
    ),
    looks.inside,
  );
  const glass = outer - out * GLASS_DEEP;
  for (const opening of openings) {
    put(house.outer, reveal(side, outer, opening.out, glass, opening.out), looks.stone);
    put(house.inner, reveal(side, glass, opening.out, inner, opening.within), looks.inside);
    if (opening.isDoor) continue;
    put(house.outer, flatWall(side, glass + out * 0.01, opening.out), looks.glass);
    put(house.inner, flatWall(side, glass - out * 0.01, opening.out), looks.daylight);
  }
}

/**
 * The roof: pantiles on dark boards, pale boards along the gables, and dark ones below the eaves.
 *
 * @param {Object} build - builder from createBuilder
 */
function coverChapel(build) {
  const { length, width, ridge } = STONE_WALLS;
  const tiles = paint('#b4583a', { kind: 3, side: 2, roughness: 0.85 });
  const [pale, dark] = [paint('#cfcabd'), paint('#2f2a26')];
  const [end, eaves, thick] = [length + 0.16, width + 0.27, 0.3];
  const slope = Math.atan2(ridge - roofOver(width), width);
  const long = eaves / Math.cos(slope);
  const middle = (roofOver(eaves) + ridge) / 2;
  for (const e of [-1, 1]) {
    const low = roofOver(eaves) + thick;
    roofPiece(build, tiles, [
      [-end, low, e * eaves],
      [end, low, e * eaves],
      [end, ridge + thick, 0],
      [-end, ridge + thick, 0],
    ]);
    // the boards below the tiles, seen from under the eaves
    build.box(2 * end, 0.03, long, dark, 0, middle - 0.03, (e * eaves) / 2, e * slope);
    build.box(2 * end, 0.2, 0.05, dark, 0, roofOver(eaves) + 0.02, e * eaves);
    for (const g of [-1, 1])
      build.box(0.04, 0.3, long + 0.1, pale, g * (end + 0.01), middle + 0.02, (e * eaves) / 2, e * slope);
  }
  const cap = new THREE.CylinderGeometry(0.13, 0.13, 2 * end + 0.04, 10, 1, false, 0, Math.PI);
  build.add(cap.rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), tiles, 0, ridge + thick - 0.04, 0);
}

/**
 * A door of upright planks with iron hinges across it.
 *
 * @param {number[][]} outline - of the opening, with its middle at 0 and its sill at 0
 * @param {number} half - half the width
 * @param {Object} looks - the materials
 * @returns {function(Object, number): void} `buildLeaf` for hangDoor
 */
const plankLeaf = (outline, half, looks) => (build, width) => {
  const side = Math.sign(width);
  const shape = outline.map(([u, y]) => [side * (u + half), y]);
  for (const z of [-0.03, 0.03]) build.add(flatWall('l', z, shape), looks.door, 0, 0, 0);
  const spring = Math.min(...outline.slice(2).map(([, y]) => y));
  for (let i = 1; i < 5; i++)
    for (const z of [-0.034, 0.034])
      build.box(0.012, spring, 0.006, looks.gap, (side * 2 * half * i) / 5, 0.03, z);
  for (const y of [0.35, spring - 0.15])
    for (const z of [-0.045, 0.045]) {
      build.box(half * 1.7, 0.055, 0.014, looks.iron, side * half * 0.87, y, z);
      for (const q of [-1, 1])
        build.box(0.2, 0.03, 0.014, looks.iron, side * half * 1.62, y + 0.012 + q * 0.05, z, 0, 0, q * 0.6);
    }
  const ring = new THREE.TorusGeometry(0.055, 0.009, 5, 14);
  for (const z of [-0.06, 0.06]) build.add(ring.clone(), looks.iron, side * (2 * half - 0.12), 1.05, z);
};

/**
 * Hangs the two doors, lays the steps to them, and lets the visitor in through the wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - the materials
 */
function openChapelDoors(house, looks) {
  const { length, width, within } = STONE_WALLS;
  const at = GLASS_DEEP - 0.06;
  const west = archOutline(0, WEST_DOOR.half, 0.02, WEST_DOOR.spring, WEST_DOOR.top - 0.02);
  const { half, spring, top } = LANCET_DOOR;
  const south = pointedOutline(0, half, [0.02, spring, top - 0.02]);
  hangDoor(
    house,
    { side: 'g', at: at - length, out: -1, bottom: 0 },
    {
      ...{ at: 0, width: 2 * WEST_DOOR.half, y0: 0, y1: WEST_DOOR.top, kind: 'door', hinge: 1 },
      buildLeaf: plankLeaf(west, WEST_DOOR.half, looks),
    },
  );
  hangDoor(
    house,
    { side: 'l', at: width - at, out: 1, bottom: 0 },
    {
      ...{ at: LANCET_DOOR.at, width: 2 * half, y0: 0, y1: top, kind: 'door', hinge: 1 },
      buildLeaf: plankLeaf(south, half, looks),
    },
  );
  house.floor(-length - 0.45, -within.length, -WEST_DOOR.half, WEST_DOOR.half, 0);
  const X = LANCET_DOOR.at;
  house.floor(X - half, X + half, within.width, width + 0.05, 0);
  const build = house.outer;
  build.box(0.5, 0.5, 1.5, looks.slab, -length - 0.25, -0.5, 0);
  for (const [i, wide] of [1.1, 1.3, 1.5, 1.7].entries()) {
    const Z = width + 0.19 + i * 0.3;
    build.box(wide, 0.4, 0.34, looks.slab, X, -0.55 - i * 0.16, Z);
    house.floor(X - wide / 2, X + wide / 2, Z - 0.17, Z + 0.17, -0.15 - i * 0.16);
  }
}

/**
 * Builds the walls, the roof and the doors, and stops the visitor at the stone.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildChapelShell(house) {
  const { length, width, within, low, high, ridge } = STONE_WALLS;
  const looks = {
    stone: paint('#8b857c', { kind: STONE.limedRubble, side: 2 }),
    inside: house.paint('#b09a7c', { kind: STONE.limedRubbleInside, side: 2 }),
    glass: paint('#1f2626', { side: 2, roughness: 0.15 }),
    daylight: house.paint('#dfe6e2', { side: 2, roughness: 0.3 }),
    door: paint('#4a3423', { side: 2, roughness: 0.75 }),
    gap: paint('#241a12'),
    iron: paint('#1f1e1d', { roughness: 0.6, metalness: 0.3 }),
    slab: paint('#8a867d', { kind: 11 }),
  };
  const sides = (X) => rectangle(-X, X, low, high);
  const south = { outer: width, inner: within.width, out: 1 };
  layStoneWall(
    house,
    'l',
    south,
    { outside: sides(length), within: sides(within.length) },
    SOUTH_OPENINGS,
    looks,
  );
  const north = { outer: -width, inner: -within.width, out: -1 };
  layStoneWall(house, 'l', north, { outside: sides(length), within: sides(within.length) }, [], looks);
  const gable = (Z) => [
    [-Z, low],
    [Z, low],
    [Z, roofOver(Z)],
    [0, ridge],
    [-Z, roofOver(Z)],
  ];
  for (const g of [-1, 1]) {
    const at = { outer: g * length, inner: g * within.length, out: g };
    const outlines = { outside: gable(width), within: gable(within.width) };
    layStoneWall(house, 'g', at, outlines, GABLE_OPENINGS[g], looks);
  }
  // the niche beside the west door, where nobody knows what stood
  const niche = rectangle(1.02, 1.42, 0.35, 1.85);
  house.outer.add(flatWall('g', -length - 0.012, niche), looks.gap, 0, 0, 0);
  for (const [low0, size, Z] of [
    [1.85, 0.16, 1.22],
    [0.22, 0.13, 1.22],
  ])
    house.outer.box(0.06, size, 0.62, looks.slab, -length - 0.02, low0, Z);
  coverChapel(house.outer);
  openChapelDoors(house, looks);
  stopAtStone(house);
}

/**
 * Keeps the visitor from walking through the walls.
 *
 * @param {Object} house - from createOpenHouse
 */
function stopAtStone(house) {
  const { length, width, within } = STONE_WALLS;
  const wall = (x0, x1, z0, z1) =>
    house.block((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, 5);
  const { at, half } = LANCET_DOOR;
  const gap = WEST_DOOR.half;
  wall(-length, length, -width, -within.width);
  wall(-length, at - half, within.width, width);
  wall(at + half, length, within.width, width);
  wall(within.length, length, -width, width);
  wall(-length, -within.length, -width, -gap);
  wall(-length, -within.length, gap, width);
}

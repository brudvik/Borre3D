/**
 * @file The rooms of Horten church: a hall with three aisles on ten wooden piers, and a choir under a vault of ribs.
 *
 * The form is told of in Store norske leksikon and by Baggethun, and the measures are drawn to fit the walls. What is
 * assumed is named on the card.
 */
import { flatWall, levelFloor, rectangle, reveal, tube } from '../../church/rooms/church-shapes.js';
import { foil, pointedOutline } from '../gothic-walls.js';
import { CHOIR, LONG_NAVE } from './navy-church-plan.js';

/** The nave inside: its ends, half its width, the line of the piers, the floor, and the ceiling from side to middle. */
export const NAVY_HALL = {
  west: -11.5,
  east: 11.45,
  half: 7.4,
  piers: 4.2,
  floor: 0.35,
  side: 9.95,
  spring: 11.1,
  top: 12.2,
};

/** Where the piers stand along the church. */
export const PIERS = [-1.5, -0.5, 0.5, 1.5].map((i) => i * LONG_NAVE.bay).concat(11.2);

/** The choir inside: where it starts, half its width, its floor, and the heights of its vault. */
export const CHOIR_ROOM = { west: 12.6, half: 4.15, floor: 0.83, spring: 6.9, top: 10.7 };

/** The arch from the nave to the choir. */
const CHOIR_ARCH = [3.55, [NAVY_HALL.floor, 6.3, 10.2]];

/** The room under the tower. */
export const TOWER_ROOM = { west: -18, half: 1.9, high: 4.5 };

/** The way from the room under the tower to the nave. */
export const INNER_WAY = { half: 0.95, heights: [NAVY_HALL.floor, 2.5, 3.7] };

/** The colours inside: grey wood with much gold, as it was painted in the 1930s. */
export const hallPaints = (house) => ({
  plaster: house.paint('#d5cfc0', { side: 2, roughness: 0.95 }),
  grey: house.paint('#96958d', { side: 2, roughness: 0.6 }),
  pale: house.paint('#bbb9b0', { side: 2, roughness: 0.6 }),
  dark: house.paint('#636460', { side: 2, roughness: 0.6 }),
  gold: house.paint('#b98d35', { side: 2, roughness: 0.35, metalness: 0.45 }),
  boards: house.paint('#8a7a63', { roughness: 0.7 }),
  stone: house.paint('#8f8b82', { roughness: 0.85 }),
  brick: house.paint('#8c6454', { side: 2, roughness: 0.9 }),
});

/**
 * A pier: a post with a round rod on each side, rings of gold, a foot and a head.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} paints - from hallPaints
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number[]} heights - its foot, and where the arches start
 */
export function bundlePier(build, paints, X, Z, [low, high]) {
  const { grey, pale, gold } = paints;
  build.box(0.26, high - low, 0.26, grey, X, low, Z);
  for (const [dx, dz] of [
    [0.17, 0],
    [-0.17, 0],
    [0, 0.17],
    [0, -0.17],
  ]) {
    const rod = new THREE.CylinderGeometry(0.075, 0.075, high - low, 10, 1, true);
    build.add(rod, pale, X + dx, (low + high) / 2, Z + dz);
  }
  build.box(0.62, 0.55, 0.62, grey, X, low, Z);
  build.box(0.7, 0.14, 0.7, grey, X, low, Z);
  for (const [y, size] of [
    [low + 0.55, 0.56],
    [(low + high) / 2, 0.52],
    [high - 0.34, 0.52],
    [high - 0.1, 0.62],
  ])
    build.box(size, 0.07, size, gold, X, y, Z);
  build.add(new THREE.CylinderGeometry(0.34, 0.24, 0.24, 8), grey, X, high - 0.2, Z);
}

/**
 * An arch of wood with pierced ornament above it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} paints - from hallPaints
 * @param {string} side - `l` along the church, and `g` across it
 * @param {number} at - where it is across that direction
 * @param {{middle: number, half: number, spring: number, top: number, edge: number[][]}} arch - the opening, and the
 *   upper edge of the panel from left to right
 */
function piercedArch(build, paints, side, at, { middle, half, spring, top, edge }) {
  const hole = pointedOutline(middle, half, [spring, spring + 0.02, top], 9);
  const heightAt = (u) => {
    for (let i = 1; i < edge.length; i++)
      if (u <= edge[i][0]) {
        const [[a, y0], [b, y1]] = [edge[i - 1], edge[i]];
        return y0 + ((y1 - y0) * (u - a)) / (b - a);
      }
    return edge[edge.length - 1][1];
  };
  const archAt = (u) => {
    const points = hole.slice(1).filter(([v]) => (u > middle ? v >= u : v <= u));
    return Math.max(...points.map(([, y]) => y));
  };
  const holes = [];
  for (const s of [-1, 1])
    for (const share of [0.9, 0.72, 0.52]) {
      const u = middle + s * half * share;
      const [low, high] = [archAt(u), heightAt(u)];
      const size = Math.min(0.42, (high - low) * 0.33);
      if (size > 0.1) holes.push(foil(u + s * 0.03, low + (high - low) * 0.56, size));
    }
  // the arch is the lower edge of the panel, from left to right
  const under = hole.slice(2).reverse();
  const shape = [
    [middle - half - 0.1, spring],
    ...under,
    [middle + half + 0.1, spring],
    ...[...edge].reverse(),
  ];
  for (const e of [-1, 1]) build.add(flatWall(side, at + e * 0.05, shape, holes), paints.grey, 0, 0, 0);
  for (const eye of holes) build.add(reveal(side, at - 0.05, eye, at + 0.05, eye), paints.gold, 0, 0, 0);
  const points = under.map(([u, y]) => (side == 'l' ? [u, y, at] : [at, y, u]));
  const peak = Math.floor(points.length / 2);
  for (const part of [points.slice(0, peak + 1), points.slice(peak)]) {
    build.add(tube(part, 0.09, 6, 10), paints.pale, 0, 0, 0);
    const lifted = part.map(([x, y, z]) => [x, y + 0.13, z]);
    build.add(tube(lifted, 0.03, 5, 10), paints.gold, 0, 0, 0);
  }
}

/**
 * The piers, the arches and the ceilings of the nave.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} paints - from hallPaints
 */
export function buildHallFrame(house, paints) {
  const build = house.inner;
  const { west, east, half, piers, floor, side, spring, top } = NAVY_HALL;
  const low = 8.3;
  const ends = [west, ...PIERS];
  for (const e of [-1, 1]) {
    for (const X of PIERS) {
      bundlePier(build, paints, X, e * piers, [floor, low]);
      house.block(X, e * piers, 0.34, 0.34, 0, 2.2);
      // half a pier by the outer wall
      if (X < 11) bundlePier(build, paints, X, e * (half - 0.05), [5.05, low]);
    }
    for (let i = 0; i < ends.length - 1; i++) {
      const [a, b] = [ends[i], ends[i + 1]];
      const arch = { middle: (a + b) / 2, half: (b - a) / 2 - 0.15, spring: low, top: 10.55 };
      const edge = [
        [a, spring],
        [b, spring],
      ];
      piercedArch(build, paints, 'l', e * piers, { ...arch, edge });
    }
  }
  for (const X of PIERS.slice(0, 4)) {
    const edge = [
      [-piers, spring],
      [0, top],
      [piers, spring],
    ];
    piercedArch(build, paints, 'g', X, { middle: 0, half: piers - 0.15, spring: low, top: 11.45, edge });
    for (const e of [-1, 1]) {
      const outer = [
        [e > 0 ? piers : -half, e > 0 ? spring : side],
        [e > 0 ? half : -piers, e > 0 ? side : spring],
      ];
      const middle = (e * (piers + half)) / 2;
      const arch = { middle, half: (half - piers) / 2 - 0.15, spring: low, top: 9.8, edge: outer };
      piercedArch(build, paints, 'g', X, arch);
    }
  }
  const planes = [
    [-half, side, -piers, spring],
    [-piers, spring, 0, top],
    [0, top, piers, spring],
    [piers, spring, half, side],
  ];
  for (const [z0, y0, z1, y1] of planes) {
    build.face(paints.pale, [west, y0, z0], [east, y0, z0], [east, y1, z1], [west, y1, z1]);
    const slope = Math.atan2(y1 - y0, z1 - z0);
    const length = Math.hypot(y1 - y0, z1 - z0);
    for (let X = west + 1.15; X < east; X += 1.15)
      build.box(0.1, 0.1, length, paints.grey, X, (y0 + y1) / 2 - 0.11, (z0 + z1) / 2, -slope);
    for (const u of [0.02, 0.5, 0.98])
      build.box(east - west, 0.06, 0.07, paints.gold, 0, y0 + (y1 - y0) * u - 0.1, z0 + (z1 - z0) * u);
  }
}

/**
 * The walls at both ends of the nave, the floors, and the room under the tower.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} paints - from hallPaints
 */
export function buildHallEnds(house, paints) {
  const build = house.inner;
  const { west, east, half, floor, side, top, spring, piers } = NAVY_HALL;
  const put = (geometry, material) => build.add(geometry, material, 0, 0, 0);
  const end = [
    [-half, 0],
    [half, 0],
    [half, side],
    [piers, spring],
    [0, top],
    [-piers, spring],
    [-half, side],
  ];
  const way = pointedOutline(0, INNER_WAY.half, INNER_WAY.heights);
  put(flatWall('g', west, end, [way]), paints.plaster);
  put(reveal('g', west, way, west - 0.9, way), paints.plaster);
  const arch = pointedOutline(CHOIR.middle, ...CHOIR_ARCH, 12);
  put(flatWall('g', east, end, [arch]), paints.plaster);
  put(reveal('g', east, arch, CHOIR_ROOM.west, arch), paints.plaster);
  const within = rectangle(CHOIR.middle - 4.3, CHOIR.middle + 4.3, 0, 10.9);
  put(flatWall('g', CHOIR_ROOM.west, within, [arch]), paints.plaster);
  const rim = arch.slice(2).map(([z, y]) => [east - 0.03, y, z]);
  const peak = Math.floor(rim.length / 2);
  for (const part of [rim.slice(0, peak + 1), rim.slice(peak)])
    build.add(tube(part, 0.1, 6, 14), paints.gold, 0, 0, 0);
  // floors: boards under the pews, stone in the aisle, and steps to the choir
  put(levelFloor([west, east, -half, half], floor), paints.boards);
  put(levelFloor([west - 0.9, east, -0.85, 0.85], floor + 0.006), paints.stone);
  house.floor(west - 0.9, east + 0.1, -half, half, floor);
  const edge = 21.9;
  for (let i = 1; i <= 3; i++) {
    const X = 10.9 + i * 0.34;
    const y = floor + i * 0.16;
    const Z = CHOIR.middle;
    build.box(0.36, 0.16, 7, paints.stone, X + 0.18, y - 0.16, Z);
    house.floor(X, i == 3 ? edge : X + 0.36, Z - 4.1, Z + 4.1, y);
  }
  put(levelFloor([11.9, edge, CHOIR.middle - 4.2, CHOIR.middle + 4.2], CHOIR_ROOM.floor), paints.stone);
  buildTowerRoom(house, paints, put);
}

/**
 * The room under the tower, with doors to the stairs on both sides.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} paints - from hallPaints
 * @param {function(THREE.BufferGeometry, THREE.Material): void} put - adds a part where it is
 */
function buildTowerRoom(house, paints, put) {
  const { west, half, high } = TOWER_ROOM;
  const build = house.inner;
  const { floor } = NAVY_HALL;
  const east = NAVY_HALL.west - 0.9;
  put(levelFloor([west - 0.4, east, -half, half], floor), paints.stone);
  house.floor(west - 1, east + 0.1, -half, half, floor);
  build.box(east - west + 0.3, 0.1, 2 * half, paints.pale, (west + east) / 2, high, 0);
  const way = pointedOutline(0, INNER_WAY.half, INNER_WAY.heights);
  put(flatWall('g', east, rectangle(-half, half, 0, high), [way]), paints.plaster);
  for (const e of [-1, 1]) {
    put(flatWall('l', e * half, rectangle(west - 0.1, east, 0, high)), paints.plaster);
    const door = pointedOutline(-15.2, 0.5, [floor, 2.1, 2.9]);
    put(flatWall('l', e * (half - 0.03), pointedOutline(-15.2, 0.62, [floor, 2.1, 3.05])), paints.pale);
    put(flatWall('l', e * (half - 0.05), door), paints.grey);
    for (const y of [0.9, 2]) build.box(0.8, 0.06, 0.03, paints.dark, -15.25, y, e * (half - 0.06));
  }
}

/**
 * @file The nave, the choir, the sacristies and the houses for the stairs of Horten church, outside.
 */
import { buttress, gothicWall, roofPiece } from '../gothic-walls.js';
import { CHOIR, LONG_NAVE, STAIR_HOUSE, VESTRY, mirroredCorners } from './navy-church-plan.js';

/** A window in the nave: three lights with a quatrefoil above. */
export const NAVE_WINDOW = { half: 0.78, low: 3.75, spring: 7.25, top: 8.75, lights: 3, deep: 0.35 };

/** A window in the choir. */
const CHOIR_WINDOW = { half: 0.85, low: 4, spring: 7.5, top: 9.1, lights: 2, deep: 0.35 };

/** The door in the south wall, made after the earthquake of 1904. Its bay is assumed. */
export const NAVY_SOUTH_DOOR = { X: -9.2, half: 0.8, low: 0.3, spring: 2.1, top: 3.1 };

/** The middle of each bay in the nave. */
export const NAVY_BAYS = [-2, -1, 0, 1, 2].map((i) => i * LONG_NAVE.bay);

/**
 * The long walls of the nave with their windows and buttresses, and its roof.
 *
 * @param {Object} builds - `outer` and `inner`, from createBuilder
 * @param {Object} looks - from navyChurchLooks, with `plaster`
 */
export function buildLongNave(builds, looks) {
  const { west, east, half, eaves, ridge } = LONG_NAVE;
  const { outer } = builds;
  const windows = NAVY_BAYS.map((X) => ({ ...NAVE_WINDOW, at: X - west }));
  const door = { ...NAVY_SOUTH_DOOR, at: NAVY_SOUTH_DOOR.X - west, deep: 0.5, isBare: true };
  const size = { high: eaves };
  gothicWall(
    builds,
    [
      [west, half],
      [east, half],
    ],
    size,
    [...windows, door],
    looks,
  );
  const north = [
    [east, -half],
    [west, -half],
  ];
  gothicWall(builds, north, size, windows, looks);
  for (const e of [-1, 1]) {
    for (let i = -2; i <= 3; i++) {
      const X = (i - 0.5) * LONG_NAVE.bay;
      const isCorner = i == -2 || i == 3;
      if (isCorner) continue;
      buttress(outer, looks, [X, e * half, (e * Math.PI) / 2], 0.72, [
        [0.85, 3.2],
        [0.5, 8.7],
      ]);
    }
    outer.box(east - west, 0.75, 0.12, looks.base, 0, -0.1, e * (half + 0.05));
    // the bricks under the eaves stand out in two rows
    for (const [y, out] of [
      [eaves - 0.45, 0.07],
      [eaves - 0.2, 0.14],
    ])
      outer.box(east - west, 0.2, 0.2, looks.brick, 0, y, e * (half + out - 0.1));
    outer.box(east - west, 0.1, 0.13, looks.lead, 0, eaves - 0.02, e * (half + 0.42));
    for (const X of [west + 0.9, east - 0.9])
      outer.box(0.09, eaves, 0.09, looks.lead, X, 0, e * (half + 0.1));
  }
  const drop = ((ridge - eaves) / half) * 0.42;
  for (const e of [-1, 1])
    roofPiece(outer, looks.tiles, [
      [west + 0.2, eaves - drop + 0.1, e * (half + 0.42)],
      [east - 0.2, eaves - drop + 0.1, e * (half + 0.42)],
      [east - 0.2, ridge + 0.1, 0],
      [west + 0.2, ridge + 0.1, 0],
    ]);
  outer.box(east - west - 0.6, 0.14, 0.34, looks.tiles, 0, ridge + 0.05, 0);
}

/**
 * The choir, with three sides at its end.
 *
 * @param {Object} builds - `outer` and `inner`
 * @param {Object} looks - materials
 */
export function buildNavyChoir(builds, looks) {
  const { corners, middle, eaves, ridge, hip } = CHOIR;
  const { outer } = builds;
  for (let i = 0; i < corners.length - 1; i++) {
    const [a, b] = [corners[i], corners[i + 1]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // on the long sides the sacristies take the half next to the nave
    const at = i == 0 ? length - 1.9 : i == 4 ? 1.9 : length / 2;
    gothicWall(builds, [a, b], { high: eaves }, [{ ...CHOIR_WINDOW, at }], looks);
    const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const out = Math.atan2(dx, -dz);
    for (const [y, far] of [
      [eaves - 0.45, 0.06],
      [eaves - 0.2, 0.13],
    ])
      outer.box(
        length + 0.1,
        0.2,
        0.2,
        looks.brick,
        (a[0] + b[0]) / 2 + Math.cos(out) * (far - 0.1),
        y,
        (a[1] + b[1]) / 2 + Math.sin(out) * (far - 0.1),
        0,
        Math.atan2(-dz, dx),
      );
  }
  const steps = [
    [0.8, 3.3],
    [0.45, 9.4],
  ];
  const cut = Math.PI / 8;
  for (const [i, out] of [
    [1, Math.PI / 2 - cut],
    [2, cut],
    [3, -cut],
    [4, cut - Math.PI / 2],
  ])
    buttress(outer, looks, [...corners[i], out], 0.75, steps);
  for (const [Z, out] of [
    [corners[0][1], Math.PI / 2],
    [corners[5][1], -Math.PI / 2],
  ])
    buttress(outer, looks, [16.35, Z, out], 0.75, steps);
  const wide = corners.map(([X, Z]) => {
    const [dx, dz] = [X > 13 ? X - 17.5 : 0, Z - middle];
    const far = Math.hypot(dx, dz);
    return [X + (dx / far) * 0.5, eaves - 0.38, Z + (dz / far) * 0.5];
  });
  const [start, end] = [
    [12.5, ridge, middle],
    [hip, ridge, middle],
  ];
  roofPiece(outer, looks.tiles, [wide[0], wide[1], end, start]);
  for (const i of [1, 2, 3]) roofPiece(outer, looks.tiles, [wide[i], wide[i + 1], end]);
  roofPiece(outer, looks.tiles, [wide[4], wide[5], start, end]);
  outer.box(0.07, 1.5, 0.07, looks.copper, hip, ridge - 0.1, middle);
  outer.box(0.07, 0.07, 0.6, looks.copper, hip, ridge + 0.9, middle);
  outer.box(0.24, 0.24, 0.24, looks.copper, hip, ridge + 0.1, middle);
}

/**
 * A low house with many sides against the church, with a roof of copper.
 *
 * @param {Object} builds - `outer` only
 * @param {number[][]} corners - with the outside on the right
 * @param {{eaves: number, peak: number[], openings: function(number, number): Object[]}} form - heights, and what is in
 *   each wall, from its number and its length
 * @param {Object} looks - materials
 */
function sidedHouse({ outer }, corners, { eaves, peak, openings }, looks) {
  const [X, Z, top] = peak;
  const wide = corners.map(([x, z]) => {
    const far = Math.hypot(x - X, z - Z) || 1;
    return [x + ((x - X) / far) * 0.3, eaves - 0.05, z + ((z - Z) / far) * 0.3];
  });
  for (let i = 0; i < corners.length - 1; i++) {
    const [a, b] = [corners[i], corners[i + 1]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    gothicWall({ outer }, [a, b], { high: eaves }, openings(i, length), looks);
    roofPiece(outer, looks.copper, [wide[i], wide[i + 1], [X, top, Z]]);
    const under = [wide[i], wide[i + 1]].map(([x, y, z]) => [x, y - 0.14, z]);
    outer.face(looks.copper, under[0], under[1], wide[i + 1], wide[i]);
  }
  for (const [x, z] of corners.slice(1, -1))
    buttress(outer, looks, [x, z, Math.atan2(z - Z, x - X)], 0.5, [[0.3, eaves - 1.1]]);
}

/**
 * The two sacristies by the choir, and the two houses for the stairs by the tower.
 *
 * @param {Object} builds - `outer`
 * @param {Object} looks - materials
 * @param {THREE.Material} door - of the doors
 */
export function buildSideHouses(builds, looks, door) {
  const narrow = { half: 0.38, low: 1.5, spring: 3.3, top: 4, lights: 1, rose: 0, deep: 0.25 };
  const doorway = { half: 0.5, low: 0.35, spring: 2, top: 2.9, deep: 0.3, isNiche: true, back: door };
  const blind = { half: 0.62, low: 1.2, spring: 5.3, top: 6.4, deep: 0.12, isNiche: true };
  for (const e of [-1, 1]) {
    const turn = (corners) => (e > 0 ? [...corners] : mirroredCorners(corners));
    const place = ([X, Z, top]) => [X, e * Z, top];
    // the sacristy has its door in the wall that faces the end of the choir
    const isLast = (i) => (e > 0 ? i == 3 : i == 1);
    sidedHouse(
      builds,
      turn(VESTRY.corners),
      {
        eaves: VESTRY.eaves,
        peak: place(VESTRY.peak),
        openings: (i, length) =>
          length < 1.5 ? [] : [{ ...(isLast(i) ? doorway : narrow), at: length / 2 }],
      },
      looks,
    );
    const [X, Z, top] = place(VESTRY.peak);
    builds.outer.box(0.09, 0.95, 0.09, looks.copper, X, top - 0.1, Z);
    builds.outer.box(0.09, 0.09, 0.5, looks.copper, X, top + 0.5, Z);
    const isFront = (i) => (e > 0 ? i == 0 : i == 3);
    const isSide = (i) => (e > 0 ? i == 2 : i == 1);
    sidedHouse(
      builds,
      turn(STAIR_HOUSE.corners),
      {
        eaves: STAIR_HOUSE.eaves,
        peak: place(STAIR_HOUSE.peak),
        openings: (i, length) =>
          isFront(i)
            ? [{ ...doorway, at: length / 2 }]
            : isSide(i)
              ? [{ ...narrow, low: 3.7, spring: 5.2, top: 5.9, at: length / 2 }]
              : [{ ...blind, at: length / 2 }],
      },
      looks,
    );
  }
}

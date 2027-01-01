/**
 * @file The barracks in the middle of Norske Løve, with its round ends, the tower, and the part that joins it to the
 * ring.
 *
 * It was built in the 1850s with cannons on its roof. The Germans raised it to two storeys with a tiled roof in the
 * war. The south side is drawn after a photo by Jan Ingar Hansen in Hortenleksikon. The north side is assumed to be
 * alike.
 */
import { paint } from '../../core/materials.js';
import {
  BARRACKS_DOORS,
  FORT_BARRACKS,
  LOVE_LEVELS,
  FORT_PAINT,
  LOVE_TOWER,
  wallAlong,
  wallWithDoors,
} from './fort-plan.js';
import { raiseFortTower } from './fort-tower.js';

/**
 * The windows of the upper storey, and those of the lower.
 *
 * @param {Object} build - builder from createBuilder
 */
function fitBarracksWindows(build) {
  const { x, z } = FORT_BARRACKS;
  const trim = FORT_PAINT.white;
  for (const Z of z)
    for (let i = 0; i < 11; i++) {
      const X = x[0] + 1.7 + i * 2.95;
      const isBySouth = Z > 0;
      if (isBySouth && Math.abs(X - LOVE_TOWER.X) < 2.7) continue;
      build.window('l', X, 14.7, 16.05, 1.2, Z, { trim, columns: 3, crossBars: 3 });
      const isBehindLink = isBySouth && X > -7.5 && X < 12.6;
      const isDoor = Math.abs(X - (isBySouth ? BARRACKS_DOORS.south : BARRACKS_DOORS.north)) < 1.5;
      if (!isBehindLink && !isDoor)
        build.window('l', X, 8.5, 9.9, 1.2, Z, { trim, columns: 3, crossBars: 3 });
    }
}

/**
 * One of the round ends with its flat roof and a rail round it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 in the east and -1 in the west
 * @param {number} top - height of the roof
 */
function roundBarracksEnd(build, side, top) {
  const { x, z, ends } = FORT_BARRACKS;
  const { brick, felt, white, iron } = FORT_PAINT;
  const middle = (z[0] + z[1]) / 2;
  const half = (z[1] - z[0]) / 2;
  const from = side > 0 ? x[1] : x[0];
  const at = (i, less = 0) => {
    const turn = -Math.PI / 2 + (Math.PI * i) / 12;
    return [
      from + side * Math.cos(turn) * (ends.deep - less),
      middle - side * Math.sin(turn) * (half - less),
    ];
  };
  const line = Array.from({ length: 13 }, (_, i) => at(i));
  wallAlong(build, brick, line, [LOVE_LEVELS.yard - 0.4, top], 0.5);
  const outline = line.map(([X, Z]) => new THREE.Vector2(X, -Z));
  const slab = new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: 0.2, bevelEnabled: false });
  build.add(slab.rotateX(-Math.PI / 2), felt, 0, top - 0.05, 0);
  for (let i = 0; i < 12; i++) {
    const [a, b] = [at(i, 0.25), at(i + 1, 0.25)];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const up of [0.5, 0.95])
      build.box(
        long,
        0.05,
        0.05,
        white,
        (a[0] + b[0]) / 2,
        top + 0.1 + up,
        (a[1] + b[1]) / 2,
        0,
        -Math.atan2(b[1] - a[1], b[0] - a[0]),
      );
    build.box(0.05, 1, 0.05, iron, a[0], top + 0.1, a[1]);
  }
  for (const i of [3, 6, 9]) {
    const turn = -Math.PI / 2 + (Math.PI * i) / 12;
    const [X, Z] = at(i, -0.02);
    const facing = Math.atan2(side * Math.cos(turn) * half, -side * Math.sin(turn) * ends.deep);
    for (const sill of top > 15 ? [8.5, 14.3] : [8.5, 11.9]) {
      build.box(1.2, 1.4, 0.07, white, X, sill, Z, 0, facing);
      build.box(1.02, 1.22, 0.1, FORT_PAINT.dark, X, sill + 0.09, Z, 0, facing);
      for (const u of [-0.17, 0.17])
        build.box(
          0.05,
          1.22,
          0.13,
          white,
          X + Math.cos(facing) * u,
          sill + 0.09,
          Z - Math.sin(facing) * u,
          0,
          facing,
        );
      for (const y of [0.4, 0.8]) build.box(1.02, 0.05, 0.13, white, X, sill + 0.09 + y, Z, 0, facing);
    }
  }
}

/**
 * The long middle of the barracks with its tiled roof.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseBarracksWalls(build) {
  const { x, z, eaves, ridge, ends } = FORT_BARRACKS;
  const { yard } = LOVE_LEVELS;
  const { brick, tiles, white, dressed } = FORT_PAINT;
  const head = yard + 2.3;
  const foot = yard - 0.4;
  const { south, north, tower } = BARRACKS_DOORS;
  const heights = [foot, eaves];
  wallWithDoors(build, brick, x, z[1] - 0.25, heights, 0.5, [
    [south, 1.3, head],
    [tower, 1.1, head],
  ]);
  wallWithDoors(build, brick, x, z[0] + 0.25, heights, 0.5, [[north, 1.3, head]]);
  build.box(
    x[1] - x[0] + 0.1,
    0.3,
    z[1] - z[0] + 0.1,
    dressed,
    (x[0] + x[1]) / 2,
    LOVE_LEVELS.deck + 0.9,
    (z[0] + z[1]) / 2,
  );
  const middle = (z[0] + z[1]) / 2;
  const half = (z[1] - z[0]) / 2;
  for (const X of x) {
    const inward = X > 0 ? -1 : 1;
    build.box(0.5, eaves - foot, z[1] - z[0], brick, X + inward * 0.25, foot, middle);
    build.obstruct(X + inward * 0.25, middle, 0.35, half);
    for (const e of [-1, 1]) {
      const corners = [
        [X, eaves, middle - half],
        [X, eaves, middle + half],
        [X, ridge, middle],
      ];
      build.face(brick, ...(e > 0 ? corners : corners.reverse()));
    }
  }
  build.gableRoof(tiles, x[0], x[1], middle, half, eaves, ridge, 0.5, 0.25);
  for (const X of [x[0] - 0.28, x[1] + 0.28]) build.bargeboards(white, X, middle, half, eaves, ridge, 0.5);
  build.box(x[1] - x[0] + 0.5, 0.16, 0.24, tiles, (x[0] + x[1]) / 2, ridge + 0.02, middle);
  for (const e of [-1, 1])
    build.box(
      x[1] - x[0] + 0.4,
      0.12,
      0.14,
      FORT_PAINT.iron,
      (x[0] + x[1]) / 2,
      eaves - 0.35,
      middle + e * (half + 0.55),
    );
  build.box(1, 2, 0.8, FORT_PAINT.dark, -6.4, ridge - 0.9, middle + 0.5);
  build.box(1.1, 0.12, 0.9, FORT_PAINT.iron, -6.4, ridge + 1.1, middle + 0.5);
  roundBarracksEnd(build, -1, ends.west);
  roundBarracksEnd(build, 1, ends.east);
  // frames and open leaves of the doors
  for (const [X, Z, out] of [
    [south, z[1], 1],
    [north, z[0], -1],
  ]) {
    for (const e of [-1, 1]) build.box(0.14, 2.4, 0.56, white, X + e * 0.71, yard, Z - out * 0.25);
    build.box(1.56, 0.14, 0.56, white, X, yard + 2.3, Z - out * 0.25);
    build.box(0.07, 2.2, 1.2, FORT_PAINT.green, X - 0.72, yard + 0.04, Z + out * 0.64);
  }
}

/**
 * The low part between the barracks and the ring, with the yard for coal beside it.
 *
 * @param {Object} build - builder from createBuilder
 */
function joinBarracksAndRing(build) {
  const { link, deck, yard } = LOVE_LEVELS;
  const { brick, felt } = FORT_PAINT;
  const near = FORT_BARRACKS.z[1];
  const far = 13.8;
  const { X, Z, outer } = LOVE_TOWER;
  const block = (a, b, c, d, top) => {
    build.box(b - a, top - yard + 0.4, d - c, brick, (a + b) / 2, yard - 0.4, (c + d) / 2);
    build.box(b - a + 0.2, 0.2, d - c + 0.2, felt, (a + b) / 2, top, (c + d) / 2);
    build.obstruct((a + b) / 2, (c + d) / 2, (b - a) / 2, (d - c) / 2);
  };
  // the tower stands free within it
  block(-6.8, X - outer - 0.05, near, far, link);
  block(X - outer - 0.05, X + outer + 0.05, Z + outer + 0.05, far, link);
  block(X + outer + 0.05, 12, near, far, deck + 0.3);
  for (const e of [-1, 1]) build.box(outer, 0.2, 2 * outer + 0.5, felt, X + e * (outer + 0.9), link - 0.1, Z);
}

/**
 * Builds the barracks and the tower.
 *
 * @param {Object} build - builder in the middle of the fort
 */
export function buildFortBarracks(build) {
  raiseBarracksWalls(build);
  fitBarracksWindows(build);
  raiseFortTower(build);
  joinBarracksAndRing(build);
  // a storm lamp by the door of the canteen
  build.add(
    new THREE.SphereGeometry(0.14, 12, 10),
    paint('#f2e9c9', { roughness: 0.3 }),
    BARRACKS_DOORS.south + 1.1,
    9.9,
    FORT_BARRACKS.z[1] + 0.2,
  );
}

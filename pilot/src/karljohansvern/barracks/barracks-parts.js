/**
 * @file What stands out from the walls of the barracks: doors with steps, closets and porches to the yards, and the
 * plates with the years.
 */
import { canvasTexture, standardMaterial } from '../../core/materials.js';
import { openWall } from '../../core/open-walls.js';
import { BARRACK_SIDES, BARRACK_HEIGHTS, wallAround } from './barracks-plan.js';
import { WING_OPENINGS } from './flat-plan.js';

/**
 * A door of two leaves with steps to both sides and a rail of iron.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from barracksLooks
 * @param {number} X - where it is along the house
 */
export function buildStreetDoor(build, looks, X) {
  const Z = BARRACK_SIDES.street;
  const { floor } = BARRACK_HEIGHTS;
  build.box(1.5, 2.75, 0.08, looks.frame, X, floor, Z + 0.02);
  build.box(1.26, 2.1, 0.08, looks.door, X, floor, Z + 0.05);
  build.box(0.03, 2.1, 0.03, looks.iron, X, floor, Z + 0.095);
  for (const e of [-1, 1])
    for (const y of [0.25, 1.1]) build.box(0.42, 0.65, 0.03, looks.door, X + e * 0.31, floor + y, Z + 0.1);
  build.window('l', X, floor + 2.2, floor + 2.62, 1.2, Z + 0.03, {
    trim: looks.frame,
    columns: 4,
    sill: false,
  });
  const deep = 1.15;
  build.box(1.9, floor + 0.5, deep, looks.stone, X, -0.5, Z + deep / 2);
  const steps = 4;
  for (const e of [-1, 1])
    for (let i = 0; i < steps; i++) {
      const high = (floor * (steps - i)) / (steps + 1);
      build.box(0.32, high + 0.5, deep, looks.stone, X + e * (1.11 + i * 0.32), -0.5, Z + deep / 2);
    }
  const rail = Z + deep - 0.06;
  for (const y of [0.45, 0.9]) {
    build.box(1.9, 0.04, 0.04, looks.iron, X, floor + y, rail);
    for (const e of [-1, 1])
      build.box(1.62, 0.04, 0.04, looks.iron, X + e * 1.66, floor + y - 0.44, rail, 0, 0, -e * 0.55);
  }
  for (const u of [-2.4, -0.95, 0.95, 2.4])
    build.box(0.05, 0.95, 0.05, looks.iron, X + u, Math.abs(u) > 1 ? 0 : floor, rail);
  build.obstruct(X, Z + deep / 2, 2.35, deep / 2, -1, 1.5);
}

/**
 * The wing with closets from 1949, which the roof goes on over, with a door to the yard.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from barracksLooks
 * @param {number} X - where it is along the house
 * @param {number} [openAt] - height of the ground when the visitor can go in here
 */
export function buildClosetWing(build, looks, X, openAt) {
  const isOpen = openAt !== undefined;
  const { yard, street } = BARRACK_SIDES;
  const { eaves, ridge } = BARRACK_HEIGHTS;
  const [half, deep] = [2, 1.85];
  const slope = (ridge - eaves) / ((street - yard) / 2);
  const high = eaves - deep * slope;
  const [back, front] = [yard, yard - deep];
  if (isOpen) {
    const openings = WING_OPENINGS.map(({ at, width, y0, y1 }) => [at - width / 2, at + width / 2, y0, y1]);
    const line = { side: 'l', at: front, from: X - half, to: X + half, bottom: -0.6, top: high + 0.05 };
    openWall(build, { ...line, openings }, [{ material: looks.yard, thickness: 0.06, offset: 0.03 }]);
  } else {
    const ends = [X + half, X - half].map((at) => [at, front]);
    wallAround(build, looks.yard, ends, -0.6, high + 0.05);
  }
  for (const e of [-1, 1]) {
    const edge = [
      [X + e * half, -0.6, back],
      [X + e * half, -0.6, front],
      [X + e * half, high + 0.05, front],
      [X + e * half, eaves, back],
    ];
    build.face(looks.yard, ...(e > 0 ? edge : edge.reverse()));
  }
  const over = 0.3;
  const low = high - over * slope + 0.16;
  const [a, b] = [half + 0.25, eaves + 0.16];
  build.face(
    looks.roof,
    [X + a, low, front - over],
    [X - a, low, front - over],
    [X - a, b, back],
    [X + a, b, back],
  );
  build.box(2 * a, 0.18, 0.06, looks.cornice, X, low - 0.16, front - over + 0.02);
  const door = X + (isOpen ? -0.9 : 0.9);
  if (!isOpen) {
    build.box(1.05, 2.15, 0.08, looks.frame, door, 0.05, front - 0.02);
    build.box(0.86, 2.02, 0.08, looks.door, door, 0.05, front - 0.05);
  }
  build.box(1.5, 0.35, 1, looks.stone, door, -0.33, front - 0.5);
  for (const [u, y] of [
    [isOpen ? 1 : -1, 1.8],
    [-1, 5.05],
    [1, 5.05],
  ]) {
    if (isOpen && u > 0 && y > 4) continue; // the closet has a real window
    build.window('l', X + u, y, y + 0.7, 0.6, front - 0.01, { trim: looks.frame, columns: 2 });
  }
  const [Z, reach] = [(front + back) / 2, deep / 2];
  if (!isOpen) build.obstruct(X, Z, half, reach, -1, 6);
  else {
    build.obstruct(X + 1.05, Z, 0.95, reach, openAt - 1, openAt + 4.2);
    build.obstruct(X - 1, Z, 1, reach, openAt + 4.2, openAt + 6);
  }
}

/**
 * The low porch at the end of a house, with a small roof of its own.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from barracksLooks
 * @param {number} X - its middle along the house
 */
export function buildYardPorch(build, looks, X) {
  const { yard } = BARRACK_SIDES;
  const [half, deep] = [2.6, 2.95];
  const middle = yard - deep / 2;
  build.box(half * 2, 3.4, deep, looks.band, X, -0.6, middle);
  for (const e of [-1, 1])
    build.face(
      looks.slate,
      ...[
        [X + e * (half + 0.2), 2.72, yard],
        [X + e * (half + 0.2), 2.72, yard - deep - 0.25],
        [X, 4.1, yard - deep - 0.25],
        [X, 4.1, yard],
      ],
    );
  build.face(looks.band, [X + half, 2.8, yard - deep], [X - half, 2.8, yard - deep], [X, 4, yard - deep]);
  build.box(1, 2.1, 0.08, looks.door, X - Math.sign(X) * 0.9, 0.1, yard - deep - 0.02);
  build.window('l', X + Math.sign(X) * 1.1, 1.2, 2.2, 0.9, yard - deep, {
    trim: looks.frame,
    columns: 2,
    crossBars: 2,
  });
  build.obstruct(X, middle, half, deep / 2, -1, 3);
}

/**
 * The plates on the walls: a long one of iron on B, and the mark of King Carl Johan over the middle door of D.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} which - `B` or `D`
 */
export function hangPlate(build, which) {
  const Z = BARRACK_SIDES.street + 0.05;
  const isLong = which == 'B';
  const [wide, high] = isLong ? [7.2, 0.42] : [0.72, 1.2];
  const map = canvasTexture(isLong ? 1024 : 256, isLong ? 60 : 427, (c) => {
    c.fillStyle = isLong ? '#1f1f1f' : '#8e2b28';
    c.fillRect(0, 0, 1024, 427);
    c.fillStyle = isLong ? '#8d8a80' : '#cfc7b0';
    c.textAlign = 'center';
    if (isLong) {
      c.font = 'bold 34px Georgia, serif';
      c.fillText('Opført under Kong CARL XIV JOHANS Regjering Aar 1829', 512, 42, 940);
      return;
    }
    c.font = 'bold 190px Georgia, serif';
    c.fillText('CJ', 128, 260, 210);
    c.font = 'bold 56px Georgia, serif';
    c.fillText('XIV', 128, 210);
    c.fillText('1841', 128, 390);
    c.fillRect(78, 72, 100, 14);
    for (const x of [84, 106, 128, 150, 172]) c.fillRect(x - 5, 44, 10, 34);
  });
  const face = new THREE.PlaneGeometry(wide, high);
  build.add(face, standardMaterial({ map, roughness: 0.6 }), 0, isLong ? 4.72 : 4.35, Z);
}

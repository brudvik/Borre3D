/**
 * @file The white tower house by the northern pier in Åsgårdstrand: a square storey with a flat roof and a railing, and
 * a smaller room with windows all round on top of it.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { TOWN } from '../houses/town-records.js';

/** White boards of the walls. */
const HARBOUR_WALLS = paint('#e2e0d6', { kind: 1 });

/** Felt on the flat roofs. */
const HARBOUR_ROOF = paint('#a9a89f', { kind: 5 });

/** The door towards the south. */
const HARBOUR_DOOR = paint('#8d8a7e', { kind: 1 });

/** The small windows have one pane. */
const HARBOUR_PANES = { columns: 1, sill: false };

/**
 * Builds the tower house. X runs from west to east along the pier, and Z towards the south.
 */
export function buildHarbourHouse() {
  const house = TOWN.find(({ id }) => id == 'AASGAARDSTRAND-004');
  const [lower, upper] = house.buildings;
  const [x, y, angle, long, wide, high] = lower.box;
  const [, , , upperLong, upperWide, top] = upper.box;
  const [a, b, c, d] = [long / 2, wide / 2, upperLong / 2, upperWide / 2];
  const build = createBuilder(x, y, lower.base, angle);
  const back = -0.2;
  build.box(long + 0.1, lower.deep, wide + 0.1, foundationStone, 0, -lower.deep, 0);
  build.box(long, high, wide, HARBOUR_WALLS, 0, 0, 0);
  build.box(long + 0.5, 0.2, wide + 0.5, whitePaint, 0, high, 0);
  build.box(long + 0.3, 0.04, wide + 0.3, HARBOUR_ROOF, 0, high + 0.2, 0);
  build.box(upperLong, top - high, upperWide, HARBOUR_WALLS, back, high + 0.2, 0);
  build.box(upperLong + 0.9, 0.2, upperWide + 0.9, whitePaint, back, top, 0);
  build.box(upperLong + 0.8, 0.05, upperWide + 0.8, HARBOUR_ROOF, back, top + 0.2, 0);
  for (const X of [-2.1, -0.7, 0.7, 2.1]) build.window('l', X * (a / 3), 1.5, 2.2, 0.42, b, HARBOUR_PANES);
  for (const Z of [-1.7, 1.7])
    for (const e of [-1, 1]) build.window('g', Z, 1.5, 2.2, 0.42, e * a, HARBOUR_PANES);
  build.box(0.08, 2.05, 0.95, whitePaint, -a - 0.02, 0.05, 0);
  build.box(0.09, 1.95, 0.8, HARBOUR_DOOR, -a - 0.04, 0.05, 0);
  for (const e of [-1, 1]) {
    for (const X of [-c + 0.6, -c + 1.35, c - 1.35, c - 0.6])
      build.window('l', X + back, high + 1.1, high + 1.95, 0.55, e * d, HARBOUR_PANES);
    for (const Z of [-0.8, 0.8])
      build.window('g', Z, high + 1.1, high + 1.95, 0.55, back + e * c, HARBOUR_PANES);
  }
  // the railing round the roof
  for (const at of [0.45, 0.9]) {
    for (const e of [-1, 1]) {
      build.box(long + 0.4, 0.06, 0.05, whitePaint, 0, high + 0.2 + at, e * (b + 0.17));
      build.box(0.05, 0.06, wide + 0.4, whitePaint, e * (a + 0.17), high + 0.2 + at, 0);
    }
  }
  for (const e of [-1, 1]) {
    for (let i = 0; i <= 4; i++) {
      build.box(
        0.06,
        0.95,
        0.06,
        whitePaint,
        -a - 0.17 + (i * (long + 0.34)) / 4,
        high + 0.2,
        e * (b + 0.17),
      );
      build.box(
        0.06,
        0.95,
        0.06,
        whitePaint,
        e * (a + 0.17),
        high + 0.2,
        -b - 0.17 + (i * (wide + 0.34)) / 4,
      );
    }
  }
  build.add(new THREE.CylinderGeometry(0.03, 0.06, 7.4, 8), whitePaint, 1.2, high + 3.7, d + 0.12);
  build.finish();
  obstacles.push([x, y, angle, a + 0.35, b + 0.35]);
}

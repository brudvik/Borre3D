/**
 * @file The town hall, from the working drawings of 1958.
 */
import { createBuilder } from '../core/builder.js';
import { chimneyBrick, specialBox } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { openWall, openWindow } from '../core/open-walls.js';
import { random, randomBetween } from '../core/random.js';
import { clearGlass } from '../core/clear-glass.js';
import { GLASS_OPTIONS } from '../shading/glass.js';
import { openTownHall } from '../indoors/town-hall-rooms.js';
import { buildStartMemorial } from './start-memorial.js';
import { STONE } from '../shading/masonry.js';

/** Half the length and half the width of the house. */
const HALF = [16.75, 7.25];

/** Heights: the lower edge of the plinth, of the plaster, and of the upper storey, and the eaves. */
const [PLINTH, PLASTER, UPPER, EAVES] = [30.8, 33.9, 37.5, 40.36];

/**
 * Main entrance facing the square: steps, landing, side walls and a roof.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
function addTownHallEntrance({ build, whiteMat, concrete, br }) {
  const X = 4.25,
    Z = -HALF[1];
  build.box(3.6, 0.16, 1.7, whiteMat, X, 36.85, Z - 0.85);
  build.box(3.4, 1.9, 1.15, concrete, X, 32.02, Z - 0.55);
  for (let i = 0; i < 5; i++)
    build.box(3.5 + i * 0.1, 1.72 - i * 0.176, 0.32, concrete, X, 32.02, Z - 1.27 - i * 0.3);
  // black granite around the door
  const granite = paint('#262626', { roughness: 0.25 });
  for (const e of [-1, 1]) build.box(0.12, 2.9, 0.62, granite, X + e * 1.52, 33.92, Z + 0.32);
  build.box(3.1, 0.14, 0.62, granite, X, 36.72, Z + 0.32);
  for (const e of [-1.66, 1.66]) {
    build.box(0.05, 0.95, 0.05, br, X + e, 33.9, Z - 1.05);
    build.box(0.05, 0.05, 1.05, br, X + e, 34.82, Z - 0.55);
    build.box(0.05, 0.05, 1.85, br, X + e, 34.3, Z - 1.9, -0.53);
    build.box(0.05, 1, 0.05, br, X + e, 32.85, Z - 2.7);
    build.obstruct(X + e * 1.06, Z - 1.35, 0.12, 1.35);
  }
}

/**
 * Balcony and the library entrance in the gable towards Raveien.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
function addTownHallBalcony({ build, concrete, br, whiteMat }) {
  const Z = -5.45,
    halfLength = HALF[0];
  build.box(1.3, 0.18, 3, concrete, halfLength + 0.65, 37.5, Z);
  for (let i = 0; i <= 14; i++)
    build.box(0.03, 0.95, 0.03, br, halfLength + 1.26, 37.68, Z - 1.46 + (i * 2.92) / 14);
  for (const q of [-1.46, 1.46]) {
    for (let i = 0; i < 6; i++) build.box(0.03, 0.95, 0.03, br, halfLength + 0.1 + i * 0.22, 37.68, Z + q);
    build.box(1.3, 0.06, 0.06, br, halfLength + 0.65, 38.6, Z + q);
  }
  build.box(0.06, 0.06, 3, br, halfLength + 1.26, 38.6, Z);
  build.box(1.4, 0.14, 3.4, whiteMat, halfLength + 0.7, 34.02, Z);
  build.box(1.6, 0.5, 3.2, concrete, halfLength + 0.8, 31.08, Z);
}

/**
 * The four fronts, with an opening for every window and door in the drawings. The lamps inside are off in the evening.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material[]} materials - of the plinth and of the plaster
 * @param {THREE.Material} trim - of the frames
 * @param {THREE.Material} glass - of the windows
 */
function buildFronts(build, [plinth, plaster], trim, glass) {
  const openings = DATA['town-hall'].storeys.flatMap(({ walls }) => walls.filter(({ out }) => out));
  for (const [side, out] of [
    ['l', -1],
    ['l', 1],
    ['g', -1],
    ['g', 1],
  ]) {
    const [half, face] = side == 'l' ? HALF : [...HALF].reverse();
    const all = openings
      .filter((wall) => wall.side == side && wall.out == out)
      .flatMap((wall) => wall.openings)
      .map((hole) => ({ ...hole, span: [hole.at - hole.width / 2, hole.at + hole.width / 2] }));
    for (const [bottom, top, material, inset] of [
      [PLINTH, PLASTER, plinth, 0.06],
      [PLASTER, UPPER, plaster, 0],
      [UPPER, EAVES, plaster, 0],
    ]) {
      const holes = joinHoles(
        all.map(({ span, y0, y1 }) => [...span, Math.max(y0, bottom), Math.min(y1, top)]),
      );
      openWall(
        build,
        {
          side,
          at: out * (face - 0.05 - inset),
          from: -half + inset,
          to: half - inset,
          bottom,
          top,
          openings: holes,
        },
        [{ material, thickness: 0.1, offset: 0 }],
      );
    }
    const look = { trim, sill: false, glass, depth: 0.3 };
    for (const [a, b, y0, y1] of joinHoles(
      all.filter(({ kind }) => kind == 'pane').map(({ span, y0, y1 }) => [...span, y0, y1]),
    )) {
      const isTall = y1 - y0 > 3;
      const columns = isTall ? 3 : y1 - y0 < 0.45 ? 1 : 2;
      openWindow(build, side, [a, b, y0, y1], out * face, out, {
        ...look,
        columns,
        crossBars: isTall ? 6 : 0,
      });
    }
  }
}

/**
 * Leaves out empty holes, and joins those that are parts of one tall window.
 *
 * @param {number[][]} holes - from, to, lower and upper edge
 */
function joinHoles(holes) {
  const joined = [];
  for (const hole of holes.filter(([, , y0, y1]) => y1 - y0 > 0.05)) {
    const same = joined.find((other) => Math.abs(other[0] - hole[0]) < 0.01 && hole[2] - other[3] < 0.3);
    if (same) same[3] = Math.max(same[3], hole[3]);
    else joined.push([...hole]);
  }
  return joined;
}

/**
 * The town hall: from the working drawings by Kristofer Lange and Eirik Nustad, 31 March 1958.
 * Heights are the elevations given in the drawings.
 */
export function buildTownHall() {
  const [x, y, t] = specialBox('herredshuset'),
    [L, B] = HALF.map((half) => 2 * half),
    build = createBuilder(x, y, 0, t),
    br = paint('#3d2f28'),
    basementMat = paint('#5d5c59', { kind: 4 }),
    roofMat = paint('#3d434b', { kind: 3, side: 2 }),
    concrete = paint('#a5a39b', { kind: STONE.concrete }),
    whiteMat = paint('#e9e7df');
  const pl = canvasTexture(256, 256, (c, w) => {
    c.fillStyle = '#e6e3d8';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 1200; i++) {
      c.fillStyle = `rgba(${random() < 0.5 ? '120,115,100' : '255,255,250'},${random() * 0.06})`;
      c.fillRect(random() * w, random() * w, randomBetween(2, 12), randomBetween(2, 12));
    }
    c.fillStyle = '#aeaba0';
    c.fillRect(0, 0, 3, w);
    c.fillRect(0, 0, w, 3);
    c.fillStyle = '#f4f2ea';
    c.fillRect(3, 3, 2, w);
  });
  pl.wrapS = pl.wrapT = 1000;
  // the joints are in the middle between two windows
  pl.repeat.set(1 / 1.7, 1 / 1.05);
  pl.offset.set(0.5, 0);
  const wallMat = standardMaterial({ map: pl });
  const clear = clearGlass(0.02, GLASS_OPTIONS);
  buildFronts(build, [basementMat, wallMat], br, clear.material);
  const e = 0.5,
    roofX = L / 2 + e,
    roofZ = B / 2 + e,
    y0 = 40.46,
    yr = 43.4,
    r = (L - B) / 2;
  build.box(L + 2 * e, 0.2, B + 2 * e, whiteMat, 0, 40.3, 0);
  for (const q of [-1, 1]) {
    build.face(roofMat, [-roofX, y0, q * roofZ], [roofX, y0, q * roofZ], [r, yr, 0], [-r, yr, 0]);
    build.face(roofMat, [q * roofX, y0, -roofZ], [q * roofX, y0, roofZ], [q * r, yr, 0]);
  }
  build.box(L + 2 * e + 0.12, 0.1, 0.12, br, 0, 40.42, roofZ + 0.06);
  build.box(L + 2 * e + 0.12, 0.1, 0.12, br, 0, 40.42, -roofZ - 0.06);
  build.box(0.75, 1.5, 0.75, chimneyBrick, -L / 2 + 4.6, 41.5, -0.6);
  build.box(1.1, 0.7, 0.8, paint('#6d7276'), 1.2, 43.15, 0);
  addTownHallEntrance({ build, whiteMat, concrete, br });
  addTownHallBalcony({ build, concrete, br, whiteMat });
  for (const X of [-L / 2 + 0.25, -3, 8.2, L / 2 - 0.25])
    for (const q of [-1, 1]) build.box(0.1, 6.9, 0.1, br, X, 33.5, q * (B / 2 + 0.08));
  build.finish();
  openTownHall([x, y, 0, t], { wall: wallMat, frame: br, clear });
  buildStartMemorial();
}

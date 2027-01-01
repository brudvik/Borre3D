/**
 * @file The outside of a hangar at Møringa: the arched roof, the glazed arch over the doors, the leaves of the doors,
 * and the wings of brick beside the hall. The back is assumed, for no picture shows it.
 */
import { flatWall } from '../../church/rooms/church-shapes.js';
import { brickWall } from '../brick-walls.js';
import { roofPiece } from '../gothic-walls.js';
import {
  HANGAR_ARCH,
  HANGAR_DOORS,
  HANGAR_WITHIN,
  hangarRoofAt,
  hangarArch,
  doorGap,
} from './hangar-plan.js';

/** How many straight pieces the arch is made of. */
const HANGAR_PIECES = 36;

/** The windows in the back wall: half the width, the lower edge and the top. */
export const BACK_WINDOW = { half: 1.3, low: 1.7, spring: 5.6, top: 5.6 };

/** The middle of each window in the back wall, along X. */
export const hangarBackWindows = () => [-17.5, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 17.5];

/**
 * Lays the roof, with its rim at both ends.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} hangar - from HANGARS
 * @param {Object} looks - from hangarLooks
 */
function layArchedRoof(build, { deep }, looks) {
  const points = hangarArch(HANGAR_PIECES, HANGAR_ARCH.half + 0.35);
  const edge = deep + 0.3;
  for (let i = 0; i < HANGAR_PIECES; i++) {
    const [[a, ya], [b, yb]] = [points[i], points[i + 1]];
    roofPiece(build, looks.roof, [
      [a, ya, edge],
      [b, yb, edge],
      [b, yb, -edge],
      [a, ya, -edge],
    ]);
    const [long, tilt] = [Math.hypot(b - a, yb - ya) + 0.05, Math.atan2(yb - ya, b - a)];
    for (const e of [-1, 1])
      build.box(long, 0.75, 0.5, looks.rim, (a + b) / 2, (ya + yb) / 2 - 0.78, e * (deep + 0.02), 0, 0, tilt);
    // the seams of the felt
    if (i % 2) build.box(0.05, 0.04, 2 * edge, looks.iron, a, ya - 0.01, 0, 0, 0, tilt);
  }
  for (const s of [-1, 1]) build.box(0.16, 0.14, 2 * edge, looks.iron, s * (HANGAR_ARCH.half + 0.42), 8.3, 0);
}

/**
 * Glazes the arch over the doors.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} hangar - from HANGARS
 * @param {Object} looks - from hangarLooks, with the glass `clear`
 */
function glazeArch(build, { deep }, looks) {
  const low = HANGAR_ARCH.spring;
  const points = hangarArch(HANGAR_PIECES, HANGAR_ARCH.half - 1.9, 0.7);
  const Z = -deep + 0.1;
  const [from, to] = [points[0][0], points[HANGAR_PIECES][0]];
  build.add(flatWall('l', Z, [[from, low], [to, low], ...[...points].reverse()]), looks.clear, 0, 0, 0);
  for (let X = -18.9; X <= 18.91; X += 1.05) {
    const high = hangarRoofAt(X, 0.7) - low;
    build.box(0.09, high, 0.1, looks.frame, X, low, Z);
  }
  for (const y of [low + 1.55, low + 3.1, low + 4.65]) {
    let half = HANGAR_ARCH.half - 2;
    while (hangarRoofAt(half, 0.7) < y) half -= 0.1;
    build.box(2 * half, 0.07, 0.11, looks.frame, 0, y, Z);
  }
  // the last, low corners are closed
  for (const s of [-1, 1]) build.box(2.2, 0.75, 0.3, looks.rim, s * 19.9, low - 0.1, Z);
}

/**
 * Hangs one leaf of the doors: white, with a tall window of many panes.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from hangarLooks, with the glass `clear`
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
function hangLeaf(build, looks, X, Z) {
  const { wide, high } = HANGAR_DOORS;
  const [half, low, top] = [1.3, 1.75, 6.5];
  const side = wide / 2 - half;
  const thick = 0.14;
  for (const s of [-1, 1])
    build.box(side - 0.02, high - 0.1, thick, looks.white, X + s * (half + side / 2), 0.1, Z);
  build.box(2 * half, low - 0.1, thick, looks.white, X, 0.1, Z);
  build.box(2 * half, high - top, thick, looks.white, X, top, Z);
  build.add(new THREE.PlaneGeometry(2 * half, top - low), looks.clear, X, (low + top) / 2, Z, 0, Math.PI);
  for (let i = 0; i <= 4; i++)
    build.box(i % 4 ? 0.05 : 0.1, top - low, 0.06, looks.bar, X - half + (i * half) / 2, low, Z);
  for (let i = 0; i <= 7; i++)
    build.box(2 * half, i % 7 ? 0.045 : 0.09, 0.06, looks.bar, X, low - 0.03 + (i * (top - low)) / 7, Z);
  // the frame of the leaf stands out a little, and it runs on a rail
  for (const s of [-1, 1])
    build.box(0.14, high - 0.1, 0.07, looks.sill, X + s * (wide / 2 - 0.09), 0.1, Z - 0.1);
  for (const y of [0.1, 1.5, high - 0.2]) build.box(wide - 0.1, 0.12, 0.05, looks.sill, X, y, Z - 0.09);
}

/**
 * The front: the leaves, the white beam that carries them, and the rails in the ground.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} hangar - from HANGARS
 * @param {Object} looks - from hangarLooks, with the glass `clear`
 */
function buildDoorFront(build, { deep, beam: [from, to] }, looks) {
  const { count, wide, high, open, aside } = HANGAR_DOORS;
  for (let i = 0; i < count; i++) {
    const X = (count * wide) / 2 - (i + 0.5) * wide;
    const isOpen = i == open;
    hangLeaf(build, looks, X + (isOpen ? aside : 0), -deep - 0.55 + (i % 2 ? 0.24 : 0));
  }
  const middle = (from + to) / 2;
  build.box(to - from, HANGAR_ARCH.spring - high + 0.1, 1.5, looks.white, middle, high - 0.05, -deep - 0.55);
  build.box(to - from + 0.2, 0.08, 1.75, looks.flat, middle, HANGAR_ARCH.spring + 0.05, -deep - 0.55);
  for (const Z of [-0.55, -0.31]) build.box(to - from, 0.05, 0.07, looks.iron, middle, 0.01, -deep + Z);
  // the beam has a post outside the hall
  const post = Math.abs(from) > Math.abs(to) ? from + 0.3 : null;
  if (post) build.box(0.35, high, 0.35, looks.white, post, 0, -deep - 0.55);
  const [south, north] = doorGap();
  const half = HANGAR_ARCH.half;
  build.obstruct((south - half) / 2, -deep - 0.43, (south + half) / 2, 0.24, -1, 15);
  build.obstruct((north + half) / 2, -deep - 0.43, (half - north) / 2, 0.24, -1, 15);
}

/**
 * Builds a wing beside the hall, in two storeys with a flat roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} hangar - from HANGARS
 * @param {Object} looks - from hangarLooks
 * @param {number[]} wing - from and to along X
 */
function buildHangarWing(build, { deep }, looks, [from, to]) {
  const [long, middle] = [to - from, (from + to) / 2];
  const high = HANGAR_ARCH.spring;
  build.box(long, high + 0.7, 2 * deep, looks.brick, middle, -0.8, 0);
  build.box(long + 0.3, 0.42, 2 * deep + 0.3, looks.white, middle, high - 0.15, 0);
  build.box(long - 0.3, 0.08, 2 * deep - 0.3, looks.flat, middle, high + 0.24, 0);
  const outer = from > 0 ? to : from;
  const inner = from > 0 ? from : to;
  const u = (share) => inner + (outer - inner) * share;
  for (const y of [1.1, 4.9]) {
    for (const share of [0.3, 0.58, 0.86])
      build.window('l', u(share), y, y + 1.7, 1.25, -deep, { columns: 3, crossBars: 2 });
    for (const share of [0.25, 0.5, 0.75])
      build.window('l', u(share), y, y + 1.7, 1.25, deep, { columns: 3, crossBars: 2 });
    for (let i = 0; i < 9; i++)
      build.window('g', -deep + 2 + (i * (2 * deep - 4)) / 8, y, y + 1.5, 1.2, outer, {
        columns: 3,
        crossBars: 2,
      });
  }
  // a door by the hall, and the pipe from the roof
  build.box(1, 2.2, 0.1, looks.iron, u(0.1), 0.05, -deep - 0.02);
  build.box(1.2, 0.12, 0.5, looks.sill, u(0.1), -0.08, -deep - 0.2);
  build.box(0.11, high - 0.2, 0.11, looks.iron, u(0.19), 0, -deep - 0.07);
  build.obstruct(middle, 0, long / 2, deep, -1, 15);
}

/**
 * The skylight on the crown of the southern hangar: a small, glazed roof between two gables.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{long: number, wide: number, high: number}} lantern - its size
 * @param {Object} looks - from hangarLooks, with the glass `clear`
 */
function raiseSkylight(build, { long, wide, high }, looks) {
  const base = hangarRoofAt(0);
  const [half, end] = [wide / 2, long / 2];
  for (const s of [-1, 1]) {
    build.add(
      flatWall('l', s * end, [
        [-half, base - 0.4],
        [half, base - 0.4],
        [half, base + 0.3],
        [0, base + high],
        [-half, base + 0.3],
      ]),
      looks.rim,
    );
    const slope = [
      [s * (half + 0.1), base + 0.25, end],
      [s * (half + 0.1), base + 0.25, -end],
      [0, base + high, -end],
      [0, base + high, end],
    ];
    roofPiece(build, looks.clear, slope);
    build.box(0.08, 0.5, long, looks.rim, s * half, base - 0.2, 0);
    const [reach, tilt] = [Math.hypot(half, high - 0.3), Math.atan((high - 0.3) / half)];
    for (let i = 0; i <= 10; i++)
      build.box(
        reach,
        0.07,
        0.07,
        looks.frame,
        (s * half) / 2,
        base + high / 2 + 0.12,
        -end + (i * long) / 10,
        0,
        0,
        -s * tilt,
      );
  }
  build.box(0.2, 0.1, long + 0.1, looks.frame, 0, base + high - 0.02, 0);
}

/**
 * Builds everything outside.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} hangar - from HANGARS
 * @param {Object} looks - from hangarLooks, with the glass `clear`
 */
export function buildHangarShell(build, hangar, looks) {
  const { deep, wings, lantern } = hangar;
  const { half, spring } = HANGAR_ARCH;
  layArchedRoof(build, hangar, looks);
  glazeArch(build, hangar, looks);
  buildDoorFront(build, hangar, looks);
  for (const wing of wings) buildHangarWing(build, hangar, looks, wing);
  // the sides without a wing, and the back
  for (const s of [-1, 1]) {
    build.obstruct(s * (half - 0.2), 0, 0.22, deep, -1, 15);
    if (wings.some(([from]) => Math.sign(from) == s)) continue;
    build.box(0.4, spring + 0.5, 2 * deep, looks.brick, s * half, -0.8, 0);
    for (let i = 0; i < 7; i++)
      build.box(
        0.3,
        spring - 0.2,
        0.6,
        looks.brick,
        s * (half + 0.1),
        -0.3,
        -deep + 1 + (i * (2 * deep - 2)) / 6,
      );
  }
  const arch = hangarArch(HANGAR_PIECES, half, 0.3).map(([X, y]) => [half + X, y]);
  const outline = [[0, -0.8], [2 * half, -0.8], ...arch.reverse()];
  const openings = hangarBackWindows().map((X) => ({
    ...BACK_WINDOW,
    at: half + X,
    glass: looks.clear,
    deep: 0.25,
    columns: 4,
    rows: 6,
  }));
  brickWall(
    build,
    [
      [-half, deep],
      [half, deep],
    ],
    { outline },
    openings,
    looks,
  );
  build.obstruct(0, deep - 0.2, HANGAR_WITHIN, 0.22, -1, 15);
  if (lantern) raiseSkylight(build, lantern, looks);
}

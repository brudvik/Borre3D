/**
 * @file The roofs of the magazines, and the low store that stood where a third of Magasin B was lost in 1945.
 */
import { outhouseGlass } from '../../core/window-glass.js';
import { brickWall } from '../brick-walls.js';
import { roofPiece } from '../gothic-walls.js';
import { MAGAZINE, MAGAZINE_HEIGHTS, magazineLength } from './magazine-plan.js';

/** From the end of a magazine to where its ridge begins. */
const MAGAZINE_HIP = 8;

/** How far the roof goes outside the walls. */
const ROOF_OUT = 0.75;

/** Chimneys: metres from the south-west end, and across the ridge. */
const MAGAZINE_CHIMNEYS = {
  a: [
    [15, 2.2],
    [43, 2.2],
    [64, 2.2],
    [92, 2.2],
    [118, 2.2],
    [144, 0.4],
  ],
  b: [
    [9, -1.5],
    [37, -2.5],
    [70, -2.5],
  ],
};

/**
 * The roof of a magazine, with a hip at each end that is not cut off.
 *
 * @param {Object} build - builder from createBuilder, with X from the south-west end
 * @param {Object} looks - from magazineLooks
 * @param {string} name - `a` or `b`
 * @param {Object} plan - from MAGAZINES
 */
export function buildMagazineRoof(build, looks, name, plan) {
  const long = magazineLength(plan);
  const { eaves, ridge } = MAGAZINE_HEIGHTS;
  const isCut = name == 'b';
  const edge = MAGAZINE.half + ROOF_OUT;
  const low = eaves - 0.02;
  const [first, last] = [MAGAZINE_HIP, isCut ? long + 0.2 : long - MAGAZINE_HIP];
  const end = isCut ? long + 0.2 : long + ROOF_OUT;
  // the south-western half of Magasin B had been given a roof of metal
  const middle = isCut ? 58 : long / 2;
  const [south, north] = isCut ? [looks.metal, looks.slate] : [looks.slate, looks.slate];
  for (const e of [-1, 1]) {
    roofPiece(build, south, [
      [-ROOF_OUT, low, e * edge],
      [middle, low, e * edge],
      [middle, ridge, 0],
      [first, ridge, 0],
    ]);
    roofPiece(build, north, [
      [middle, low, e * edge],
      [end, low, e * edge],
      [last, ridge, 0],
      [middle, ridge, 0],
    ]);
    build.box(long + 1.4, 0.16, 0.16, looks.iron, long / 2, low - 0.12, e * (edge + 0.05));
  }
  for (const [X, peak] of isCut
    ? [[-ROOF_OUT, first]]
    : [
        [-ROOF_OUT, first],
        [end, last],
      ])
    roofPiece(build, south, [
      [X, low, -edge],
      [X, low, edge],
      [peak, ridge, 0],
    ]);
  build.box(last - first, 0.12, 0.3, looks.iron, (first + last) / 2, ridge - 0.03, 0);
  const slope = (ridge - eaves) / edge;
  for (const [X, Z] of MAGAZINE_CHIMNEYS[name]) {
    const foot = ridge - Math.abs(Z) * slope;
    build.box(0.95, 2.3, 0.75, looks.corbel, X, foot - 0.5, Z);
    build.box(1.1, 0.12, 0.9, looks.band, X, foot + 1.8, Z);
  }
}

/**
 * The low store behind Magasin B, with a row of windows under the eaves and a curved roof.
 *
 * @param {Object} build - builder from createBuilder, with X from the south-west end of the magazine
 * @param {Object} looks - from magazineLooks
 * @param {number} from - where it begins
 * @param {number} long - its length
 */
export function buildLowStore(build, looks, from, long) {
  const half = 8.1;
  const [eaves, top] = [5.4, 8.6];
  const to = from + long;
  const concrete = { ...looks, brick: looks.concrete, edge: looks.concrete, sill: looks.band };
  const curve = Array.from({ length: 11 }, (_, i) => {
    const Z = half - (2 * half * i) / 10;
    return [Z, eaves + (top - eaves) * (1 - (Z / half) ** 2)];
  });
  for (const e of [-1, 1]) {
    const corners = [
      [e > 0 ? from : to, e * half],
      [e > 0 ? to : from, e * half],
    ];
    const count = 9;
    const panes = Array.from({ length: count }, (_, i) => ({
      at: (long * (i + 0.5)) / count,
      half: long / count / 2 - 0.25,
      low: 4,
      top: 5.1,
      columns: 7,
      rows: 1,
      edge: 0.06,
      isPlain: true,
      glass: outhouseGlass(),
    }));
    brickWall(build, corners, { low: -1, high: eaves }, panes, concrete);
  }
  const outline = [[0, -1], [half * 2, -1], ...curve.map(([Z, y]) => [Z + half, y])];
  const door = { at: half, half: 1.9, low: 0, top: 3.6, kind: 'niche', deep: 0.2, back: looks.gate };
  const end = [
    [to, half],
    [to, -half],
  ];
  brickWall(build, end, { outline }, [door], concrete);
  for (let i = 1; i < curve.length; i++) {
    const [[a, b], [c, d]] = [curve[i - 1], curve[i]];
    const over = (Z) => (Math.abs(Z) == half ? Z * 1.04 : Z);
    roofPiece(build, looks.shed, [
      [from - 0.05, b + 0.06, over(a)],
      [to + 0.35, b + 0.06, over(a)],
      [to + 0.35, d + 0.06, over(c)],
      [from - 0.05, d + 0.06, over(c)],
    ]);
  }
  build.obstruct((from + to) / 2, 0, long / 2, half, -2, eaves);
}

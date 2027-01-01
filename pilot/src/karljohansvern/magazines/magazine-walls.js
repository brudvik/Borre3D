/**
 * @file The long walls and the ends of the magazines, with their many small windows, hatches with cranes and
 * doorways.
 */
import { outhouseGlass } from '../../core/window-glass.js';
import { brickWall } from '../brick-walls.js';
import {
  MAGAZINE,
  MAGAZINE_DOOR,
  MAGAZINE_HEIGHTS,
  MUSEUM_BAY,
  STOREY_WINDOWS,
  bayAt,
  magazineLength,
} from './magazine-plan.js';

/** What all windows in a magazine share. */
const storeWindow = () => ({
  half: 0.52,
  steps: 4,
  columns: 4,
  rows: 4,
  edge: 0.05,
  deep: 0.2,
  isPlain: true,
  glass: outhouseGlass(),
});

/**
 * The openings in one bay.
 *
 * @param {string} name - `a` or `b`
 * @param {Object} looks - from magazineLooks, with `clear` for the glass of the museum
 * @param {{bay: number, group: number, place: number, count: number}} where - its number, its group, its place in the
 *   group from the south-west, and how many the group has
 * @param {boolean} isCanal - on the side of the basin
 */
function bayOpenings(name, looks, { bay, group, place, count }, isCanal) {
  const at = bayAt(bay);
  const openings = [];
  const door = { at, ...MAGAZINE_DOOR, low: 0.1, kind: 'niche', deep: 0.35, back: looks.gate };
  const isLast = name == 'a' && group == 4;
  const isFirst = name == 'a' && group == 0;
  const isHatch = isCanal || name == 'b' ? count > 3 && (place == 2 || place == 6) : false;
  const isDoorway = name == 'a' && count == 9 && (place == 1 || place == 7);
  const isOpen = name == 'a' && !isCanal && bay == MUSEUM_BAY;
  STOREY_WINDOWS.forEach(([low, spring, top], i) => {
    const window = { at, ...storeWindow(), low, spring, top };
    if (i == 0) {
      const isMuseum = name == 'a' && bay > 21 && bay < 28;
      if (isOpen) openings.push({ ...door, kind: 'bare', deep: 0.4 });
      else if (isHatch || (isDoorway && !isCanal)) openings.push(door);
      else if (isLast && place == 1 && !isCanal) openings.push({ ...door, spring: 2.9, top: 2.9 });
      else openings.push(isMuseum ? { ...window, glass: looks.clear } : window);
    } else if (isLast || isFirst) {
      // the ends of Magasin A have tall blind arches, and windows only at the top
      if (i == 3) openings.push(window);
    } else if (name == 'b' && i == 3)
      openings.push({ ...window, low: 14.25, spring: 15.05, top: 15.2, rows: 2 });
    else if (isHatch)
      openings.push({
        at,
        half: 0.95,
        low: low - 0.9,
        spring: top - 0.1,
        top: top + 0.25,
        kind: 'niche',
        back: looks.dark,
      });
    else openings.push(window);
  });
  if (isLast || isFirst)
    openings.push({
      at,
      half: 1.55,
      low: 4.4,
      spring: 9.7,
      top: 10.9,
      kind: 'niche',
      deep: 0.16,
      back: looks.brick,
    });
  return openings;
}

/**
 * One of the long walls.
 *
 * @param {Object} build - builder from createBuilder, with X from the south-west end
 * @param {Object} looks - from magazineLooks
 * @param {string} name - `a` or `b`
 * @param {Object} plan - from MAGAZINES
 * @param {number} e - 1 for the south-east and -1 for the side to the north-west
 */
export function buildLongWall(build, looks, name, plan, e) {
  const long = magazineLength(plan);
  const Z = e * MAGAZINE.half;
  const { band, cornice, eaves } = MAGAZINE_HEIGHTS;
  const isCanal = name == 'a' ? e < 0 : e > 0;
  let bay = 0;
  plan.groups.forEach((count, group) => {
    const from = group ? MAGAZINE.end + MAGAZINE.bay * bay : 0;
    const isEnd = group == plan.groups.length - 1;
    const to = isEnd ? long : MAGAZINE.end + MAGAZINE.bay * (bay + count);
    const openings = [];
    for (let place = 0; place < count; place++)
      openings.push(...bayOpenings(name, looks, { bay: bay + place, group, place, count }, isCanal));
    bay += count;
    const where = ({ at, ...opening }) => ({ ...opening, at: e > 0 ? at - from : to - at });
    const corners = e > 0 ? [from, to] : [to, from];
    const wall = corners.map((X) => [X, Z]);
    brickWall(build, wall, { low: -1.2, high: eaves }, openings.map(where), { ...looks, sill: looks.band });
    const pillar = name == 'b' ? looks.quoin : looks.pale;
    for (const X of group ? [from] : []) build.box(1, eaves + 1, 0.24, pillar, X, -1, Z);
  });
  for (const X of [0.55, long - 0.55])
    build.box(1.1, eaves + 1, 0.24, name == 'b' ? looks.quoin : looks.pale, X, -1, Z);
  build.box(long + 0.2, 0.32, 0.34, looks.band, long / 2, band, Z);
  if (name == 'b') {
    build.box(long + 0.2, 0.2, 0.3, looks.quoin, long / 2, 13.75, Z);
    build.box(long + 0.5, 0.3, 0.5, looks.quoin, long / 2, eaves - 0.3, Z);
  } else buildCorbels(build, looks, [0, long], Z, 'l');
  // pipes for the rain, and the cranes over the hatches
  for (let i = 0, X = 0; i < plan.groups.length; i++) {
    X += plan.groups[i] * MAGAZINE.bay;
    if (i < plan.groups.length - 1) build.box(0.13, eaves, 0.13, looks.iron, X + 2.9, 0, Z + e * 0.1);
  }
  if (!isCanal && name == 'a') return;
  let first = 0;
  for (const count of plan.groups) {
    for (const place of count > 3 ? [2, 6] : []) {
      if (place >= count) continue;
      const X = bayAt(first + place);
      build.box(0.18, 0.22, 1.9, looks.iron, X, 12.5, Z + e * 0.9);
      build.box(0.1, 0.1, 1.9, looks.iron, X, 11.75, Z + e * 0.8, e * 0.55);
      build.box(0.05, 1.6, 0.05, looks.iron, X, 10.9, Z + e * 1.75);
    }
    first += count;
  }
}

/**
 * The cornice of Magasin A: small arches on corbels below the eaves.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from magazineLooks
 * @param {number[]} reach - from and to along the wall
 * @param {number} at - where the wall is across that
 * @param {string} side - `l` along X, or `g` along Z
 */
function buildCorbels(build, looks, [from, to], at, side) {
  const { cornice, eaves } = MAGAZINE_HEIGHTS;
  const long = to - from;
  const out = Math.sign(at) || -1;
  const box = (wide, high, deep, material, u, y) => {
    const place = at + (out * deep) / 2;
    if (side == 'l') build.box(wide, high, deep, material, u, y, place);
    else build.box(deep, high, wide, material, place, y, u);
  };
  const count = Math.round(long / 0.96);
  const step = long / count;
  for (let i = 0; i <= count; i++) box(0.3, 0.75, 0.3, looks.corbel, from + step * i, cornice + 0.2);
  box(long + 0.6, eaves - cornice - 0.8, 0.36, looks.corbel, (from + to) / 2, cornice + 0.8);
  box(long + 0.9, 0.3, 0.52, looks.corbel, (from + to) / 2, eaves - 0.3);
}

/**
 * The end of a magazine, with three windows on each storey.
 *
 * @param {Object} build - builder from createBuilder, with X from the south-west end
 * @param {Object} looks - from magazineLooks
 * @param {string} name - `a` or `b`
 * @param {number} X - where the end is
 * @param {number} e - 1 for the north-east and -1 for the south-west
 */
export function buildMagazineEnd(build, looks, name, X, e) {
  const { half } = MAGAZINE;
  const { band, eaves, ridge } = MAGAZINE_HEIGHTS;
  const corners = [
    [X, e * half],
    [X, -e * half],
  ];
  if (name == 'b' && e > 0) {
    // the wall that closes what was left after the bombs of 1945
    const gable = [
      [0, -1.2],
      [half * 2, -1.2],
      [half * 2, eaves],
      [half, ridge],
      [0, eaves],
    ];
    const pair = [-3.6, 3.6].map((u) => ({
      at: half + u,
      ...storeWindow(),
      low: 11.2,
      spring: 12.6,
      top: 12.6,
    }));
    brickWall(build, corners, { outline: gable }, pair, {
      ...looks,
      brick: looks.concrete,
      edge: looks.concrete,
    });
    return;
  }
  const openings = [];
  for (const u of [-4.2, 0, 4.2]) {
    const at = half + u;
    STOREY_WINDOWS.forEach(([low, spring, top], i) => {
      const heights =
        name == 'b' && i == 3 ? { low: 14.25, spring: 15.05, top: 15.2, rows: 2 } : { low, spring, top };
      if (i || u) openings.push({ at, ...storeWindow(), ...heights });
    });
    if (u) continue;
    const door = { at, ...MAGAZINE_DOOR, low: name == 'a' ? 0.9 : 0.1, kind: 'niche', deep: 0.35 };
    openings.push({ ...door, back: looks.gate });
  }
  brickWall(build, corners, { low: -3.5, high: eaves }, openings, { ...looks, sill: looks.band });
  for (const Z of [-half + 0.5, half - 0.5])
    build.box(0.24, eaves + 1, 1, name == 'b' ? looks.quoin : looks.pale, X, -1, Z);
  build.box(0.34, 0.32, half * 2 + 0.2, looks.band, X, band, 0);
  if (name == 'b') {
    build.box(0.3, 0.2, half * 2 + 0.2, looks.quoin, X, 13.75, 0);
    build.box(0.5, 0.3, half * 2 + 0.5, looks.quoin, X, eaves - 0.3, 0);
  } else {
    const shifted = {
      ...build,
      box: (w, h, d, material, x, y, z) => build.box(w, h, d, material, x + X, y, z),
    };
    buildCorbels(shifted, looks, [-half, half], e * 0.001, 'g');
  }
}

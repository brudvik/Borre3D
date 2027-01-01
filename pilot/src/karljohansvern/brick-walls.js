/**
 * @file Brick walls with round or flat arches, white windows with small panes, niches and stepped gables, for the many
 * brick houses at Karljohansvern.
 *
 * A wall goes from one corner to the next with the outside on the right, seen from above with X to the east and Z to
 * the south. Places along it are in metres from its first corner.
 */
import { archOutline, flatWall, rectangle, reveal } from '../church/rooms/church-shapes.js';
import { windowMaterial } from '../core/window-glass.js';
import { alongWall } from './gothic-walls.js';

/**
 * The outline of an opening, flat above when its arch has no height.
 *
 * @param {Object} opening - `at`, `half`, `low`, `spring` and `top`
 * @param {number} [less] - how much smaller all around
 */
export function openingOutline({ at, half, low, spring, top, steps = 12 }, less = 0) {
  if (!spring || spring >= top) return rectangle(at - half + less, at + half - less, low + less, top - less);
  return archOutline(at, half - less, low + less, spring, top - less, steps);
}

/**
 * The frame, the bars and the glass of a window.
 *
 * @param {Object} along - from alongWall
 * @param {Object} opening - as in brickWall
 * @param {Object} looks - with `frame`
 */
function glazeBrickOpening(along, opening, looks) {
  const {
    at,
    half,
    low,
    spring,
    top,
    deep = 0.18,
    columns = 2,
    rows = 4,
    glass = windowMaterial(),
  } = opening;
  const edge = opening.edge ?? 0.08;
  const outside = openingOutline(opening);
  along.add(flatWall('l', -deep, outside, [openingOutline(opening, edge)]), looks.frame);
  along.add(flatWall('l', -deep - 0.05, outside), glass);
  const bar = (u, y, width, height, thick = 0.04) => {
    const geometry = opening.isPlain
      ? new THREE.PlaneGeometry(width, height)
      : new THREE.BoxGeometry(width, height, thick);
    geometry.translate(u, y + height / 2, opening.isPlain ? 0.01 - deep : -deep - 0.01);
    along.add(geometry, looks.frame);
  };
  const isArched = spring && spring < top;
  const head = isArched ? spring : top;
  for (let i = 1; i < columns; i++) {
    const u = at - half + (2 * half * i) / columns;
    const share = (u - at) / half;
    const reach = isArched ? spring + (top - spring) * Math.sqrt(1 - share * share) : top;
    const isMiddle = columns % 2 == 0 && i == columns / 2 && !opening.isPlain;
    bar(u, low, isMiddle ? 0.09 : 0.035, reach - low);
  }
  for (let i = 1; i < rows; i++) bar(at, low + ((head - low) * i) / rows, 2 * half, 0.035);
  if (isArched) bar(at, head - 0.04, 2 * half, 0.08);
}

/**
 * Builds a brick wall with its openings.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[][]} corners - from one corner to the next: X and Z
 * @param {{low: number, high: number, outline: number[][]}} size - its heights, or its whole outline
 * @param {Object[]} openings - each with `at`, `half`, `low`, `spring`, `top` and `deep`. `kind` is `niche` for one
 *   with a wall behind, `bare` for a hole, and otherwise it is a window with `columns` and `rows` of panes.
 *   `isPlain` makes flat bars, for houses with very many windows
 * @param {Object} looks - materials `brick`, `edge` and `frame`
 */
export function brickWall(build, [from, to], size, openings, looks) {
  const along = alongWall(build, from, to);
  const outline = size.outline ?? rectangle(0, along.length, size.low ?? -0.8, size.high);
  const holes = openings.map((opening) => openingOutline(opening));
  along.add(flatWall('l', 0, outline, holes), looks.brick);
  openings.forEach((opening, i) => {
    const { kind = 'window', deep = 0.18 } = opening;
    along.add(reveal('l', 0, holes[i], -deep, holes[i]), looks.edge);
    if (kind == 'niche') along.add(flatWall('l', -deep, holes[i]), opening.back ?? looks.brick);
    if (kind == 'window') {
      glazeBrickOpening(along, opening, looks);
      const sill = new THREE.BoxGeometry(opening.half * 2 + 0.16, 0.07, 0.2);
      sill.translate(opening.at, opening.low - 0.05, 0);
      along.add(sill, looks.sill ?? looks.frame);
    }
  });
}

/**
 * A ring of bricks that stands out around an arch.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[][]} corners - of the wall, as in brickWall
 * @param {Object} opening - the arch
 * @param {number} wide - width of the ring
 * @param {number} out - how far it stands out
 * @param {THREE.Material} material - of the ring
 */
export function archRing(build, [from, to], opening, wide, out, material) {
  const along = alongWall(build, from, to);
  const inner = openingOutline(opening);
  const outer = openingOutline(opening, -wide).map(([u, y]) => [u, Math.max(y, opening.low)]);
  along.add(flatWall('l', out, outer, [inner]), material);
  along.add(reveal('l', out, outer, 0, outer, 1), material);
}

/**
 * The outline of a gable with steps.
 *
 * @param {number} middle - its middle along the wall
 * @param {number} low - lower edge of the wall
 * @param {number[][]} steps - from the outside to the middle: distance from the middle to the outer edge of a step, and
 *   the height of its top
 */
export function steppedOutline(middle, low, steps) {
  const left = [[middle - steps[0][0], low]];
  steps.forEach(([reach, top], i) => {
    left.push([middle - reach, top]);
    const next = steps[i + 1]?.[0];
    if (next) left.push([middle - next, top]);
  });
  const right = left.map(([u, y]) => [2 * middle - u, y]).reverse();
  return [...left, ...right].filter(
    ([u, y], i, all) => !i || Math.hypot(u - all[i - 1][0], y - all[i - 1][1]) > 0.001,
  );
}

/**
 * The back of a gable with steps, and its covers of zinc.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[][]} corners - of the wall, as in brickWall
 * @param {{middle: number, steps: number[][], from: number, thick: number}} gable - as in steppedOutline, with the
 *   height where its back is seen from, and how thick it is
 * @param {{brick: THREE.Material, cap: THREE.Material}} looks - materials
 */
export function backStepped(build, [from, to], { middle, steps, from: low, thick }, looks) {
  const along = alongWall(build, from, to);
  const back = steppedOutline(middle, low, steps).map(([u, y]) => [-u, y]);
  const turned = flatWall('l', thick, back);
  turned.rotateY(Math.PI);
  along.add(turned, looks.brick);
  const box = (u, y, width, height, deep, material) => {
    const geometry = new THREE.BoxGeometry(width, height, deep);
    geometry.translate(u, y + height / 2, -thick / 2);
    along.add(geometry, material);
  };
  steps.forEach(([reach, top], i) => {
    const next = steps[i + 1]?.[0];
    const below = i ? steps[i - 1][1] : low;
    for (const e of [-1, 1]) {
      box(middle + e * (reach - 0.01), below, 0.02, top - below, thick, looks.brick);
      if (next)
        box(middle + (e * (reach + next)) / 2, top, reach - next + 0.08, 0.09, thick + 0.16, looks.cap);
    }
    if (!next) box(middle, top, reach * 2 + 0.12, 0.09, thick + 0.16, looks.cap);
  });
}

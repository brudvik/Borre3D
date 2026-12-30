/**
 * @file The windows of the main house at Semb: two casements below a bar, all with small panes. The wide one in the
 * front has narrow windows on both sides, as in Palladio's houses.
 */
import { paint } from '../core/materials.js';

/** The frames, which look a little darker than the walls in the photos. That they were grey is assumed. */
export const MANOR_FRAME = paint('#c9c5b6');

/** The part of the height that is below the bar. */
const BELOW_BAR = 0.66;

/** Thickness of the bars between the small panes, in metres. */
const THIN_BAR = 0.022;

/**
 * The widths of the lights beside each other, and how many small panes there are across each.
 *
 * @param {Object} opening - from the plan
 */
function manorLights({ width, isTriple, panes }) {
  if (panes) return [[width, panes[0]]];
  if (isTriple)
    return [
      [width * 0.2, 1],
      [width * 0.6, 3],
      [width * 0.2, 1],
    ];
  if (width < 0.8) return [[width, 2]];
  const across = width > 1.45 ? 3 : 2;
  return [
    [width / 2, across],
    [width / 2, across],
  ];
}

/**
 * Puts the bars in all windows of a storey.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object[]} walls - from the plan
 */
export function barManorWindows({ outer }, walls) {
  for (const { side, at: middle, out, thickness, openings = [] } of walls) {
    if (!out) continue;
    const face = middle + (out * thickness) / 2;
    for (const opening of openings) {
      if (opening.kind != 'window') continue;
      const { at, width, y0, y1, isTriple, panes } = opening;
      const bar = (w, h, d, u, y) =>
        side == 'l'
          ? outer.box(w, h, d, MANOR_FRAME, u, y, face + out * 0.012)
          : outer.box(d, h, w, MANOR_FRAME, face + out * 0.012, y, u);
      const split = panes ? y1 : y0 + (y1 - y0) * BELOW_BAR;
      if (!panes) bar(width, 0.07, 0.07, at, split - 0.035);
      const rows = panes ? panes[1] : 4;
      let from = at - width / 2;
      manorLights(opening).forEach(([wide, across], i) => {
        if (i) bar(0.075, y1 - y0, 0.07, from, y0);
        const isPlain = isTriple && i == 1;
        const low = isPlain ? split : y0;
        for (let k = 1; k < across; k++) bar(THIN_BAR, y1 - low, 0.035, from + (wide * k) / across, low);
        if (!isPlain)
          for (let k = 1; k < rows; k++)
            bar(wide, THIN_BAR, 0.035, from + wide / 2, y0 + ((split - y0) * k) / rows);
        if (!panes) bar(wide, THIN_BAR, 0.035, from + wide / 2, (split + y1) / 2);
        from += wide;
      });
    }
  }
}

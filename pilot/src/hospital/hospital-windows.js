/**
 * @file What makes the windows of Horten sykehus look lived in: the bar below the narrow pane, blinds, and
 * sashes that stand ajar.
 *
 * Widerøe's photo of 19 July 1960 shows it all: a pale bar in each window, white blinds in many of them, most
 * on the first floor, and lower sashes that were hinged at the top. The blinds hung between the panes. Which
 * ones were drawn is assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { paint } from '../core/materials.js';
import { HOSPITAL_SKIN } from './hospital-shell.js';

/** Height of the bar, as a part of the window. */
const BAR = 0.77;

/** How far a sash stands open, in radians. */
const AJAR = 0.24;

/**
 * A number from 0 to 1 that is always the same for a window.
 *
 * @param {number} at - where the window is
 * @param {number} floor - height of the floor
 */
function windowLuck(at, floor) {
  const value = Math.sin(at * 12.9898 + floor * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * Bars, blinds and open sashes for all windows in the outer walls of a storey.
 *
 * @param {Object} house - the storey
 * @param {Object[]} walls - from hospitalWalls
 */
export function dressWindows({ name, outer, inner, look }, walls) {
  const pale = paint('#c9c2ad');
  const blind = paint('#e9e4d4', { roughness: 0.9 });
  const slats = indoorPaint(name, '#e6e0cf', { roughness: 0.9 });
  const glass = paint('#71808a', { roughness: 0.08, metalness: 0.2 });
  const { brown } = HOSPITAL_SKIN;
  for (const { side, at: middle, out, thickness, openings = [] } of walls) {
    if (!out) continue;
    const face = middle + (out * thickness) / 2;
    for (const { kind, at, width, y0, y1 } of openings) {
      if (kind != 'window') continue;
      const box = (w, h, d, material, y, o) =>
        side == 'l'
          ? outer.box(w, h, d, material, at, y, face + out * o)
          : outer.box(d, h, w, material, face + out * o, y, at);
      const [height, luck] = [y1 - y0, windowLuck(at, look.floor)];
      const isTall = height > 1.8;
      const bar = y0 + height * BAR;
      if (isTall) {
        box(width, 0.05, 0.05, brown, bar - 0.05, 0.01);
        box(width, 0.07, 0.045, pale, bar, 0.01);
        // half of the blinds are drawn on the first floor, and few elsewhere
        const isDrawn = luck < (look.number == 1 ? 0.6 : 0.24);
        const drop = isDrawn ? (luck * 40) % 1 : 0;
        const low = isDrawn ? y0 + (drop > 0.55 ? 0 : height * 0.35) : bar;
        if (isDrawn) box(width - 0.02, bar - low - 0.05, 0.006, blind, low, 0.018);
        // seen from inside, it has the light of the room
        if (isDrawn && side == 'l')
          inner.box(width - 0.05, bar - low - 0.05, 0.006, slats, at, low, face - out * 0.02);
      }
      if (side != 'l' || luck < (isTall ? 0.82 : 0.6)) continue;
      const [low, high] = [y0, isTall ? bar - 0.05 : y1];
      const long = high - low;
      const lean = out * AJAR;
      const [Y, Z] = [high - long * Math.cos(AJAR), face + out * (0.03 + (long * Math.sin(AJAR)) / 2)];
      const middleY = (Y + high) / 2;
      const slanted = (w, h, d, material, u, along) =>
        outer.box(
          w,
          h,
          d,
          material,
          at + u,
          middleY + along * Math.cos(AJAR) - h / 2,
          Z - out * along * Math.sin(AJAR),
          -lean,
        );
      slanted(width - 0.1, long - 0.1, 0.012, glass, 0, 0);
      for (const u of [-1, 1]) slanted(0.06, long, 0.04, brown, (u * (width - 0.06)) / 2, 0);
      for (const e of [-1, 1]) slanted(width, 0.06, 0.04, brown, 0, (e * (long - 0.06)) / 2);
    }
  }
}

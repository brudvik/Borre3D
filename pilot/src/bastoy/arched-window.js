/**
 * @file Windows with a round top: glass, a frame that follows the arch, and bars that end at it.
 */
import { oneWayPane } from '../core/open-walls.js';
import { windowMaterial } from '../core/window-glass.js';
import { archOutline, flatWall } from '../church/rooms/church-shapes.js';
import { BRICKWORK } from './brickwork.js';

/**
 * Glass with its frame and bars. The corners outside the arch must be hidden by the wall.
 *
 * @param {Object} front - from createFront
 * @param {{u: number, half: number, low: number, spring: number, top: number}} opening - middle, half the width, the
 *   lower edge, where the arch starts, and its top
 * @param {{glass: THREE.Material, wood: THREE.Material, posts: number[], bars: number, at: number}} [look] - places of
 *   the thick posts from the middle, metres between the thin bars, and how far outside the wall it is
 */
export function archedGlass(front, { u, half, low, spring, top }, look = {}) {
  const { glass = windowMaterial(), wood = BRICKWORK.green, posts = [], bars = 0.45, at = 0 } = look;
  const { build, side, out } = front;
  oneWayPane(build, side, u, low, [2 * half, top - low], front.at + out * at, out, glass);
  const height = (v) =>
    spring + (top - spring) * Math.sqrt(Math.max(0, 1 - (Math.min(Math.abs(v), half) / half) ** 2));
  const reach = (y) =>
    y <= spring ? half : half * Math.sqrt(Math.max(0, 1 - ((y - spring) / (top - spring)) ** 2));
  const outer = archOutline(u, half, low, spring, top);
  const inner = archOutline(u, half - 0.08, low + 0.08, spring, top - 0.08);
  build.add(flatWall(side, front.at + out * (at + 0.03), outer, [inner]), wood, 0, 0, 0);
  for (const v of posts) front.box(wood, u + v, low, 0.09, height(v) - low, 0.06, at);
  front.box(wood, u, spring - 0.06, 2 * half, 0.1, 0.06, at);
  const columns = Math.max(2, Math.round((2 * half) / bars));
  for (let i = 1; i < columns; i++) {
    const v = -half + (2 * half * i) / columns;
    front.box(wood, u + v, low, 0.026, height(v) - low, 0.03, at);
  }
  const rows = Math.max(2, Math.round((top - low) / bars));
  for (let i = 1; i < rows; i++) {
    const y = low + ((top - low) * i) / rows;
    front.box(wood, u, y, 2 * reach(y), 0.026, 0.03, at);
  }
}

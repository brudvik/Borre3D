/**
 * @file The saloons of the ferry: tables and benches by the windows, a counter where coffee is sold, and lamps.
 *
 * No picture of the rooms from this time was found. They are drawn as such saloons usually were.
 */
import { signTexture } from '../core/building-parts.js';
import { indoorPaint, indoorPicture, lampGlobe } from '../core/indoor-light.js';
import { COUNTER, DECKS, HULL_HALF, SHIP_ROOMS, TABLES, TABLE_GROUP, windowWallParts } from './ship-plan.js';

/** The lamps of the ferry. */
export const SHIP_LAMPS = 'ferga';

/**
 * A table by the window with a bench on both sides.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - place along the ship
 * @param {number} side - 1 for the right side and -1 for the left
 */
function addTableGroup(build, X, side) {
  const Y = DECKS.passengers;
  const wood = indoorPaint(SHIP_LAMPS, '#9a6331', { roughness: 0.45 });
  const hide = indoorPaint(SHIP_LAMPS, '#7a2f2a', { roughness: 0.5 });
  const top = indoorPaint(SHIP_LAMPS, '#c9b27c', { roughness: 0.4 });
  const steel = indoorPaint(SHIP_LAMPS, '#a9a9a2', { metalness: 0.5, roughness: 0.4 });
  const [near, far] = [TABLE_GROUP.inner, HULL_HALF.beam - 0.25];
  const [middle, wide] = [(side * (near + far)) / 2, far - near];
  build.box(0.72, 0.05, wide - 0.15, top, X, Y + 0.72, middle);
  build.box(0.76, 0.03, wide - 0.11, steel, X, Y + 0.71, middle);
  for (const e of [-1, 1]) build.box(0.07, 0.7, 0.07, steel, X, Y, middle + e * (wide / 2 - 0.4));
  for (const e of [-1, 1]) {
    build.box(0.48, 0.12, wide, hide, X + e * 0.85, Y + 0.34, middle);
    build.box(0.46, 0.34, wide - 0.1, wood, X + e * 0.87, Y, middle);
    build.box(0.09, 0.62, wide, hide, X + e * 1.13, Y + 0.46, middle, 0, 0, e * -0.1);
    build.box(0.06, 1.12, wide + 0.02, wood, X + e * 1.22, Y, middle);
  }
}

/**
 * The counter with an urn, cups and shelves behind it.
 *
 * @param {Object} build - from createBuilder
 */
function addCounter(build) {
  const Y = DECKS.passengers;
  const { from, to, front } = COUNTER;
  const wood = indoorPaint(SHIP_LAMPS, '#9a6331', { roughness: 0.45 });
  const cream = indoorPaint(SHIP_LAMPS, '#e9e1c8', { roughness: 0.6 });
  const chrome = indoorPaint(SHIP_LAMPS, '#c4c5c1', { metalness: 0.7, roughness: 0.25 });
  const cup = indoorPaint(SHIP_LAMPS, '#f1efe8', { roughness: 0.3 });
  const [middle, long] = [(from + to) / 2, to - from];
  build.box(long, 1, 0.55, cream, middle, Y, front + 0.3);
  build.box(long + 0.1, 0.05, 0.7, wood, middle, Y + 1, front + 0.3);
  for (const up of [0.25, 0.6]) build.box(long + 0.02, 0.04, 0.02, chrome, middle, Y + up, front + 0.01);
  for (const up of [1.05, 1.45, 1.85]) build.box(long - 0.6, 0.03, 0.26, wood, middle, Y + up, 4.42);
  build.add(new THREE.CylinderGeometry(0.17, 0.19, 0.5, 18), chrome, from + 0.8, Y + 1.3, front + 0.35);
  build.add(
    new THREE.SphereGeometry(0.17, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    chrome,
    from + 0.8,
    Y + 1.55,
    front + 0.35,
  );
  for (let i = 0; i < 12; i++)
    build.add(
      new THREE.CylinderGeometry(0.045, 0.03, 0.07, 10),
      cup,
      from + 1.4 + (i % 6) * 0.13,
      Y + 1.09,
      front + 0.25 + (i > 5 ? 0.15 : 0),
    );
  // bottles of lemonade and packets on the shelves
  const colours = ['#c8862c', '#7a2f2a', '#2f5a3a', '#d7c48c', '#38507a'];
  for (let i = 0; i < 42; i++) {
    const goods = indoorPaint(SHIP_LAMPS, colours[(i * 3) % 5], { roughness: 0.4 });
    const [X, up] = [from + 0.55 + (i % 14) * 0.36, 1.08 + Math.floor(i / 14) * 0.4];
    if (i % 3) build.add(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 8), goods, X, Y + up + 0.12, 4.4);
    else build.box(0.2, 0.15, 0.12, goods, X, Y + up, 4.4);
  }
  const map = signTexture(
    'KAFFE   BRUS   SMØRBRØD',
    '#f3efe2',
    '#7a2f2a',
    1024,
    96,
    '600 60px Arial,sans-serif',
  );
  build.add(
    new THREE.PlaneGeometry(3, 0.28),
    indoorPicture(SHIP_LAMPS, map),
    middle,
    Y + 2.38,
    front + 0.28,
    0,
    Math.PI,
  );
}

/**
 * Panels on the inside of the outer walls and the bulkheads, around the windows and the doors.
 *
 * @param {Object} build - from createBuilder
 * @param {THREE.Material} panel - paint
 */
function lineSaloons(build, panel) {
  const [low, high] = [DECKS.passengers, DECKS.upper - 0.3];
  const beam = HULL_HALF.beam - 0.06;
  for (const [from, to] of [SHIP_ROOMS.aft, SHIP_ROOMS.fore]) {
    for (const side of [-1, 1])
      for (const part of windowWallParts(from, to, high - low))
        build.box(part.long, part.high, 0.012, panel, part.middle, low + part.low, side * (beam - 0.054));
    for (const [X, inwards] of [
      [from, 1],
      [to, -1],
    ]) {
      const half = Math.abs(X) > 10 ? 0.75 : 0.95;
      const right = X == SHIP_ROOMS.aft[1] ? 4.6 : beam;
      const place = X + inwards * 0.054;
      build.box(0.012, high - low, beam - half, panel, place, low, -(beam + half) / 2);
      build.box(0.012, high - low, right - half, panel, place, low, (right + half) / 2);
      build.box(0.012, high - low - 2.15, 2 * half, panel, place, low + 2.15, 0);
    }
  }
}

/**
 * Builds what is inside the saloons.
 *
 * @param {Object} build - from createBuilder
 */
export function furnishSaloons(build) {
  const Y = DECKS.passengers;
  const panel = indoorPaint(SHIP_LAMPS, '#e4dcc3', { roughness: 0.6 });
  const wood = indoorPaint(SHIP_LAMPS, '#9a6331', { roughness: 0.45 });
  const lino = indoorPaint(SHIP_LAMPS, '#6d4334', { roughness: 0.5 });
  const lamp = lampGlobe(SHIP_LAMPS);
  for (const X of TABLES.left) addTableGroup(build, X, -1);
  for (const X of TABLES.right) addTableGroup(build, X, 1);
  addCounter(build);
  lineSaloons(build, panel);
  for (const [from, to] of [SHIP_ROOMS.aft, SHIP_ROOMS.fore]) {
    const [middle, long] = [(from + to) / 2, to - from - 0.1];
    build.box(long, 0.015, 9, lino, middle, Y + 0.005, -1.95 + (from > 0 ? 1.95 : 0));
    if (from > 0)
      for (const side of [-1, 1]) build.box(long, 0.014, 2.1, lino, middle, Y + 0.004, side * 5.5);
    build.box(long, 0.03, 2 * HULL_HALF.beam - 0.3, panel, middle, DECKS.upper - 0.32, 0);
    for (const side of [-1, 1]) {
      const isOpen = side > 0 && from < 0;
      const [a, b] = isOpen ? [from, -12.5] : [from, to];
      build.box(b - a - 0.1, 0.9, 0.03, wood, (a + b) / 2, Y, side * (HULL_HALF.beam - 0.14));
    }
    for (let X = from + 2; X < to; X += 3.6)
      for (const Z of [-3.4, 0, 3.4])
        build.add(new THREE.CylinderGeometry(0.2, 0.15, 0.12, 14), lamp, X, DECKS.upper - 0.4, Z);
  }
  // the wall beside the stairs from the car deck
  build.box(8.3, DECKS.upper - Y - 0.3, 0.06, panel, -8.25, Y, 4.62);
  build.box(0.06, DECKS.upper - Y - 0.3, 2, panel, -12.42, Y, 5.6);
  for (const X of [-2.4, 2.4])
    build.add(new THREE.CylinderGeometry(0.2, 0.15, 0.12, 14), lamp, X, DECKS.upper - 0.3, 0);
}

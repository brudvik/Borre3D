/**
 * @file The cafeteria of the ferry, with a rail for the trays and a hatch to the kitchen, and the kiosk.
 *
 * The counter, the hatch and the dark board above are drawn from a photo in Moss Avis, 29 May 1961. The article tells
 * of the kiosk, which sold mineral water, chocolate and tobacco. Where it stood, what it looked like, and what stands
 * on the shelves is assumed, and so are the letters on both.
 */
import { signTexture } from '../core/building-parts.js';
import { indoorPicture } from '../core/indoor-light.js';
import { COUNTER, DECKS, HULL_HALF, KIOSK } from './ship-plan.js';
import { SHIP_LAMPS, kitchenPaint, shipGlass, shipPaint } from './ship-paint.js';

/** Colours of bottles and packets. */
const SHIP_GOODS = ['orange', 'brown', 'leaf', 'yellow', 'blue', 'red'];

/**
 * A round thing that stands on something.
 *
 * @param {Object} build - from createBuilder
 * @param {string} name - colour from ship-paint.js
 * @param {number[]} radii - at the top and at the foot
 * @param {number} high - height
 * @param {number[]} place - X, Y of the foot and Z
 */
function standRound(build, name, radii, high, [X, Y, Z]) {
  build.add(new THREE.CylinderGeometry(...radii, high, 14), shipPaint(name), X, Y + high / 2, Z);
}

/**
 * A bottle with a label and a crown cork.
 *
 * @param {Object} build - from createBuilder
 * @param {number} number - gives the colour
 * @param {number[]} place - X, Y of the foot and Z
 */
function standBottle(build, number, [X, Y, Z]) {
  standRound(build, SHIP_GOODS[number % 3], [0.03, 0.03], 0.15, [X, Y, Z]);
  standRound(build, 'china', [0.031, 0.031], 0.05, [X, Y + 0.05, Z]);
  standRound(build, SHIP_GOODS[number % 3], [0.012, 0.028], 0.07, [X, Y + 0.15, Z]);
  standRound(build, 'edge', [0.014, 0.014], 0.012, [X, Y + 0.22, Z]);
}

/**
 * Letters on a dark board.
 *
 * @param {Object} build - from createBuilder
 * @param {string} text - what it says
 * @param {number[]} size - width and height
 * @param {number[]} place - X, Y and Z of the middle
 * @param {number} turn - radians around the vertical axis
 */
function addLetters(build, text, [wide, high], [X, Y, Z], turn) {
  const width = Math.round((96 * wide) / high);
  const map = signTexture(text, '#1c1f21', '#e9e6da', width, 96, '500 58px Arial,sans-serif');
  build.add(new THREE.PlaneGeometry(wide, high), indoorPicture(SHIP_LAMPS, map), X, Y, Z, 0, turn);
}

/**
 * The counter itself: light, with a rail of steel bars where one pushes the tray along.
 *
 * @param {Object} build - from createBuilder
 */
function addTrayCounter(build) {
  const Y = DECKS.passengers;
  const { from, to, front } = COUNTER;
  const [panel, joint, edge, tube] = ['panel', 'joint', 'edge', 'tube'].map(shipPaint);
  const [middle, long] = [(from + to) / 2, to - from];
  build.box(long, 0.82, 0.62, panel, middle, Y + 0.08, front - 0.35);
  build.box(long - 0.1, 0.08, 0.5, shipPaint('black'), middle, Y, front - 0.38);
  build.box(long + 0.04, 0.035, 0.74, panel, middle, Y + 0.9, front - 0.35);
  build.box(long + 0.05, 0.03, 0.015, edge, middle, Y + 0.902, front + 0.025);
  for (let X = from + 0.875; X < to - 0.1; X += 0.875)
    build.box(0.012, 0.8, 0.01, joint, X, Y + 0.09, front - 0.04);
  for (const out of [0.06, 0.14, 0.22, 0.3])
    build.box(long - 0.2, 0.022, 0.022, tube, middle, Y + 0.83, front + out);
  for (let X = from + 0.5; X < to; X += 1.2) {
    build.box(0.025, 0.025, 0.34, tube, X, Y + 0.805, front + 0.15);
    build.box(0.025, 0.2, 0.025, tube, X, Y + 0.62, front + 0.02, 0.6);
  }
}

/**
 * What stands on the counter: trays, a glass case with open sandwiches and cakes, coffee, cups and the till.
 *
 * @param {Object} build - from createBuilder
 */
function layCounter(build) {
  const Y = DECKS.passengers + 0.935;
  const { from, to, front } = COUNTER;
  const Z = front - 0.35;
  const [black, edge, glass] = [shipPaint('black'), shipPaint('edge'), shipGlass()];
  for (let i = 0; i < 9; i++)
    build.box(0.34, 0.012, 0.46, black, from + 0.35, Y + i * 0.018, Z, 0, (i % 3) * 0.03);
  const [left, wide] = [from + 0.9, 2.3];
  const middle = left + wide / 2;
  for (const up of [0.2, 0.4]) build.box(wide, 0.008, 0.36, glass, middle, Y + up, Z - 0.05);
  build.box(wide, 0.42, 0.008, glass, middle, Y, Z + 0.14);
  for (const X of [left, left + wide / 2, left + wide]) build.box(0.02, 0.42, 0.38, edge, X, Y, Z - 0.05);
  for (let i = 0; i < 16; i++) {
    const [X, up] = [left + 0.16 + (i % 8) * 0.28, i < 8 ? 0 : 0.21];
    standRound(build, 'china', [0.1, 0.07], 0.015, [X, Y + up, Z - 0.05]);
    const isCake = i % 8 > 4;
    build.box(
      0.11,
      isCake ? 0.06 : 0.02,
      0.09,
      shipPaint(isCake ? 'brown' : 'yellow'),
      X,
      Y + up + 0.015,
      Z - 0.05,
    );
    build.box(
      0.08,
      0.012,
      0.07,
      shipPaint(['red', 'china', 'orange'][i % 3]),
      X,
      Y + up + (isCake ? 0.075 : 0.035),
      Z - 0.05,
    );
  }
  for (const X of [left + wide + 0.45, left + wide + 0.95]) {
    standRound(build, 'edge', [0.16, 0.17], 0.46, [X, Y + 0.06, Z - 0.05]);
    standRound(build, 'black', [0.18, 0.18], 0.06, [X, Y, Z - 0.05]);
    standRound(build, 'edge', [0.03, 0.17], 0.09, [X, Y + 0.52, Z - 0.05]);
    build.box(0.025, 0.03, 0.12, black, X, Y + 0.14, Z + 0.17);
  }
  for (let i = 0; i < 24; i++) {
    const [column, row] = [i % 6, Math.floor(i / 6) % 2];
    const place = [left + wide + 1.4 + column * 0.1, Y + (i > 11 ? 0.065 : 0), Z - 0.12 + row * 0.13];
    standRound(build, 'china', [0.042, 0.028], 0.065, place);
  }
  const till = to - 0.5;
  build.box(0.42, 0.2, 0.4, shipPaint('grey'), till, Y, Z - 0.05);
  build.box(0.38, 0.2, 0.2, shipPaint('grey'), till, Y + 0.18, Z - 0.12, -0.35);
  build.box(0.24, 0.09, 0.05, black, till, Y + 0.38, Z - 0.16);
  for (let i = 0; i < 12; i++)
    build.box(
      0.03,
      0.02,
      0.03,
      shipPaint('china'),
      till - 0.12 + (i % 4) * 0.08,
      Y + 0.22 + Math.floor(i / 4) * 0.05,
      Z + 0.07 - Math.floor(i / 4) * 0.05,
    );
}

/**
 * The wall behind the counter with a wide hatch, and the kitchen one sees through it.
 *
 * @param {Object} build - from createBuilder
 */
function addKitchenHatch(build) {
  const Y = DECKS.passengers;
  const { from, to, back, wall, hatch } = COUNTER;
  const [grey, edge] = ['grey', 'edge'].map(shipPaint);
  const high = DECKS.upper - 0.32 - Y;
  const [low, top] = [0.98, 1.95];
  const [middle, long] = [(hatch[0] + hatch[1]) / 2, hatch[1] - hatch[0]];
  build.box(long, low, 0.05, grey, middle, Y, wall);
  build.box(long, high - top, 0.05, grey, middle, Y + top, wall);
  for (const [a, b] of [
    [from, hatch[0]],
    [hatch[1], to],
  ])
    build.box(b - a, high, 0.05, grey, (a + b) / 2, Y, wall);
  for (const up of [low, top - 0.03]) build.box(long, 0.03, 0.1, edge, middle, Y + up, wall);
  for (const X of hatch) build.box(0.03, top - low, 0.1, edge, X, Y + low, wall);
  build.box(long + 0.6, high, 0.02, kitchenPaint('#f0ead8', 0.9), middle, Y, back + 0.02);
  build.box(long - 0.4, 0.05, 0.12, kitchenPaint('#fff3d8', 1.6), middle, Y + 1.88, back + 0.12);
  for (const up of [1.12, 1.5]) build.box(long, 0.025, 0.24, edge, middle, Y + up, back + 0.15);
  for (let i = 0; i < 20; i++) {
    const X = hatch[0] + 0.25 + i * ((long - 0.5) / 19);
    if (i % 5 == 2) standRound(build, 'edge', [0.09, 0.09], 0.15, [X, Y + 1.145, back + 0.15]);
    else if (i % 5 != 3)
      standRound(build, 'china', [0.085, 0.06], 0.02 + (i % 4) * 0.03, [X, Y + 1.145, back + 0.15]);
    standRound(build, 'china', [0.04, 0.035], 0.1, [X, Y + 1.525, back + 0.14]);
  }
  // shelves with bottles on both sides of the hatch
  for (const [a, b] of [
    [from + 0.15, hatch[0] - 0.15],
    [hatch[1] + 0.15, to - 0.15],
  ])
    for (const up of [1.15, 1.55, 1.95]) {
      build.box(b - a, 0.02, 0.16, edge, (a + b) / 2, Y + up, wall + 0.1);
      for (let X = a + 0.08, i = 0; X < b - 0.04; X += 0.115, i++)
        standBottle(build, i + Math.round(up * 5), [X, Y + up + 0.02, wall + 0.1]);
    }
}

/**
 * The cafeteria in the aft saloon.
 *
 * @param {Object} build - from createBuilder
 */
export function addCafeteria(build) {
  const Y = DECKS.passengers;
  const { from, to, front, back } = COUNTER;
  const [black, edge, panel] = ['black', 'edge', 'panel'].map(shipPaint);
  const high = DECKS.upper - 0.32 - Y;
  const [middle, long] = [(from + to) / 2, to - from];
  addTrayCounter(build);
  layCounter(build);
  addKitchenHatch(build);
  for (const X of [from - 0.03, to + 0.03]) {
    build.box(0.06, high, front - back, panel, X, Y, (front + back) / 2);
    build.box(0.07, high, 0.02, edge, X, Y, front + 0.005);
  }
  build.box(long, high - 2.02, 0.12, black, middle, Y + 2.02, front - 0.08);
  build.box(long, 0.035, 0.15, edge, middle, Y + 2, front - 0.08);
  build.box(long - 0.6, 0.04, 0.16, kitchenPaint('#fff3d8', 1.2), middle, Y + 2.05, front - 0.3);
  addLetters(build, 'K A F E T E R I A', [2.6, 0.26], [middle, Y + 2.25, front - 0.012], 0);
}

/**
 * The kiosk in the corner of the fore saloon.
 *
 * @param {Object} build - from createBuilder
 */
export function addKiosk(build) {
  const Y = DECKS.passengers;
  const { from, front, inner } = KIOSK;
  const outer = HULL_HALF.beam - 0.16;
  const [black, edge, panel, glass] = [...['black', 'edge', 'panel'].map(shipPaint), shipGlass()];
  const [middle, wide] = [(inner + outer) / 2, outer - inner];
  const X = front - 0.26;
  build.box(0.5, 0.88, wide, black, X, Y, middle);
  build.box(0.56, 0.035, wide + 0.04, panel, X, Y + 0.88, middle);
  build.box(0.015, 0.035, wide + 0.05, edge, front + 0.025, Y + 0.88, middle);
  for (const up of [0.1, 0.8]) build.box(0.012, 0.02, wide, edge, front - 0.004, Y + up, middle);
  build.box(front - from - 0.5, 0.86, 0.04, black, (from + front - 0.5) / 2, Y, inner + 0.02);
  build.box(front - from - 0.46, 0.03, 0.07, edge, (from + front - 0.5) / 2, Y + 0.86, inner + 0.02);
  // the case with chocolate
  build.box(0.36, 0.008, 1.3, glass, X, Y + 1.2, middle + 0.4);
  build.box(0.008, 0.28, 1.3, glass, front - 0.09, Y + 0.915, middle + 0.4);
  for (const e of [-0.65, 0, 0.65]) build.box(0.37, 0.29, 0.015, edge, X, Y + 0.915, middle + 0.4 + e);
  for (let i = 0; i < 24; i++) {
    const place = [
      X - 0.1 + (i % 2) * 0.17,
      Y + 0.915 + (i > 11 ? 0.03 : 0),
      middle - 0.17 + (Math.floor(i / 2) % 6) * 0.2,
    ];
    build.box(0.14, 0.025, 0.12, shipPaint(SHIP_GOODS[(i * 5) % 6]), ...place);
  }
  // shelves on the wall: tobacco above, and bottles below
  for (const up of [0.95, 1.3, 1.65, 2]) build.box(0.2, 0.02, wide - 0.1, edge, from + 0.16, Y + up, middle);
  const count = Math.floor((wide - 0.3) / 0.12);
  for (let i = 0; i < count; i++) {
    const Z = inner + 0.2 + i * 0.12;
    for (const up of [0.97, 1.32]) standBottle(build, i + Math.round(up), [from + 0.16, Y + up, Z]);
    for (const up of [1.67, 2.02])
      build.box(
        0.1,
        0.09 + (i % 3) * 0.035,
        0.1,
        shipPaint(SHIP_GOODS[(i * 7 + (up > 2 ? 2 : 0)) % 6]),
        from + 0.16,
        Y + up,
        Z,
      );
  }
  build.box(0.1, 0.3, wide, black, front - 0.2, Y + 2.18, middle);
  build.box(0.12, 0.03, wide, edge, front - 0.2, Y + 2.16, middle);
  addLetters(build, 'K I O S K', [1.2, 0.2], [front - 0.145, Y + 2.33, middle], Math.PI / 2);
}

/**
 * @file What hangs on the walls across the ferry: wooden panels, a chart of the fjord, the timetable, a clock, and
 * lockers for life belts.
 *
 * The chart is drawn from the terrain of this model, and the times are those of the printed timetable. That such things
 * hung here is assumed.
 */
import { indoorPaint, indoorPicture } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { wholeRoute } from './ferry-route.js';
import { CROSSINGS } from './ferry-timetable.js';
import { DECKS, HULL_HALF, SHIP_ROOMS } from './ship-plan.js';
import { SHIP_LAMPS } from './ship-rooms.js';

/** The part of the fjord on the chart in metres: west, south, east and north. */
const CHART_AREA = [-1500, -2400, 14700, 9000];

/** Names on the chart, and where they are written. */
const CHART_NAMES = [
  ['HORTEN', 1000, 3700],
  ['MOSS', 12600, 4500],
  ['JELØYA', 9700, 5200],
  ['BORRE', 100, 100],
  ['BASTØY', 5300, -1500],
  ['OSLOFJORDEN', 5600, 1300],
];

/**
 * Draws the chart: land from the heights of the model, names, and the way of the ferry.
 *
 * @param {CanvasRenderingContext2D} ctx - drawing surface
 * @param {number} w - width
 * @param {number} h - height
 */
function drawChart(ctx, w, h) {
  const [west, south, east, north] = CHART_AREA;
  const place = (x, y) => [((x - west) / (east - west)) * w, ((north - y) / (north - south)) * h];
  ctx.fillStyle = '#d5e2e3';
  ctx.fillRect(0, 0, w, h);
  const dot = 3;
  for (const [level, colour] of [
    [0.4, '#dfca93'],
    [60, '#cfb67a'],
  ]) {
    ctx.fillStyle = colour;
    for (let i = 0; i < w; i += dot)
      for (let j = 0; j < h; j += dot) {
        const height = groundHeight(west + (i / w) * (east - west), north - (j / h) * (north - south));
        if (height > level) ctx.fillRect(i, j, dot, dot);
      }
  }
  ctx.strokeStyle = '#8fa6a8';
  ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) ctx.strokeRect((i * w) / 8, -2, 0.01, h + 4);
  for (let i = 1; i < 6; i++) ctx.strokeRect(-2, (i * h) / 6, w + 4, 0.01);
  ctx.strokeStyle = '#a32f26';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  for (const point of wholeRoute().points) ctx.lineTo(...place(...point));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#2b2a26';
  ctx.textAlign = 'center';
  ctx.font = '600 24px Georgia,serif';
  for (const [name, x, y] of CHART_NAMES) ctx.fillText(name, ...place(x, y));
  ctx.strokeStyle = '#2b2a26';
  ctx.lineWidth = 5;
  ctx.strokeRect(9, 9, w - 18, h - 18);
}

/**
 * Draws the timetable with the printed departures from both sides.
 *
 * @param {CanvasRenderingContext2D} ctx - drawing surface
 * @param {number} w - width
 * @param {number} h - height
 */
function drawTimetable(ctx, w, h) {
  ctx.fillStyle = '#f0ead6';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1f3d63';
  ctx.fillRect(0, 0, w, 84);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0ead6';
  ctx.font = '600 44px Arial,sans-serif';
  ctx.fillText('HORTEN – MOSS', w / 2, 58);
  ctx.fillStyle = '#23221f';
  const printed = CROSSINGS.flat()
    .filter(({ isPrinted }) => isPrinted)
    .sort((a, b) => a.at - b.at);
  for (const from of [0, 1]) {
    const X = w * (0.27 + from * 0.46);
    ctx.font = '600 28px Arial,sans-serif';
    ctx.fillText(from ? 'Fra Moss' : 'Fra Horten', X, 132);
    ctx.font = '30px Georgia,serif';
    printed
      .filter((crossing) => crossing.from == from)
      .forEach(({ at }, i) => {
        const minutes = String(Math.round(at / 60) % 60).padStart(2, '0');
        ctx.fillText(`${Math.floor(at / 3600)}.${minutes}`, X, 178 + i * 38);
      });
  }
}

/**
 * Hangs something flat on a wall across the ship.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} wall - place of the wall along the ship, and 1 when it is seen from ahead of it, or -1
 * @param {number[]} place - metres to the right, and height of the middle above the deck
 * @param {number[]} size - width and height
 * @param {THREE.Texture} map - the picture
 */
function hangOnBulkhead(build, [X, facing], [Z, up], [wide, high], map) {
  const wood = indoorPaint(SHIP_LAMPS, '#7d4d26', { roughness: 0.45 });
  const Y = DECKS.passengers + up;
  build.box(0.03, high + 0.09, wide + 0.09, wood, X + facing * 0.065, Y - high / 2 - 0.045, Z);
  const picture = indoorPicture(SHIP_LAMPS, map);
  build.add(
    new THREE.PlaneGeometry(wide, high),
    picture,
    X + facing * 0.085,
    Y,
    Z,
    0,
    (facing * Math.PI) / 2,
  );
}

/**
 * A round clock on a wall. It shows ten past ten, as clocks in pictures do.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} wall - place of the wall along the ship, and the side it is seen from
 */
function hangShipClock(build, [X, facing]) {
  const [Y, Z] = [DECKS.passengers + 1.95, 1.4];
  const brass = indoorPaint(SHIP_LAMPS, '#b08a45', { metalness: 0.6, roughness: 0.35 });
  const dial = indoorPaint(SHIP_LAMPS, '#f1efe6', { roughness: 0.4 });
  const hand = indoorPaint(SHIP_LAMPS, '#1d1d1b');
  build.add(
    new THREE.CylinderGeometry(0.17, 0.18, 0.07, 28),
    brass,
    X + facing * 0.085,
    Y,
    Z,
    0,
    0,
    Math.PI / 2,
  );
  build.add(
    new THREE.CylinderGeometry(0.145, 0.145, 0.075, 28),
    dial,
    X + facing * 0.087,
    Y,
    Z,
    0,
    0,
    Math.PI / 2,
  );
  for (const [long, turn] of [
    [0.075, -0.98],
    [0.11, 1.05],
  ])
    build.box(
      0.006,
      long,
      0.012,
      hand,
      X + facing * 0.128,
      Y + (Math.cos(turn) * long) / 2 - long / 2,
      Z + (Math.sin(turn) * long * facing) / 2,
      turn * facing,
    );
}

/**
 * Dresses the walls across the ship in both saloons and in the hall between them.
 *
 * @param {Object} build - from createBuilder
 */
export function dressBulkheads(build) {
  const Y = DECKS.passengers;
  const wood = indoorPaint(SHIP_LAMPS, '#9a6331', { roughness: 0.45 });
  const rail = indoorPaint(SHIP_LAMPS, '#7d4d26', { roughness: 0.4 });
  const locker = indoorPaint(SHIP_LAMPS, '#e8e2d0', { roughness: 0.5 });
  const { aft, fore } = SHIP_ROOMS;
  const inside = HULL_HALF.beam - 0.2;
  for (const [X, facing, half, right] of [
    [aft[0], 1, 0.82, inside],
    [aft[1], -1, 1.02, 4.55],
    [fore[0], 1, 1.02, inside],
    [fore[1], -1, 0.82, inside],
  ])
    for (const [from, to] of [
      [-inside, -half],
      [half, right],
    ]) {
      build.box(0.03, 0.95, to - from, wood, X + facing * 0.065, Y, (from + to) / 2);
      build.box(0.06, 0.06, to - from, rail, X + facing * 0.075, Y + 0.95, (from + to) / 2);
      for (let Z = from + 0.6; Z < to - 0.2; Z += 0.6)
        build.box(0.036, 0.95, 0.012, rail, X + facing * 0.066, Y, Z);
    }
  const chart = canvasTexture(1024, 720, drawChart);
  const times = canvasTexture(512, 680, drawTimetable);
  hangOnBulkhead(build, [aft[1], -1], [-2.9, 1.72], [1.7, 1.2], chart);
  hangOnBulkhead(build, [fore[0], 1], [2.7, 1.72], [1.7, 1.2], chart);
  hangOnBulkhead(build, [fore[0], 1], [-2.2, 1.7], [0.8, 1.06], times);
  hangOnBulkhead(build, [fore[0], -1], [2, 1.65], [0.8, 1.06], times);
  hangOnBulkhead(build, [aft[0], 1], [2, 1.7], [0.8, 1.06], times);
  hangShipClock(build, [aft[1], -1]);
  hangShipClock(build, [fore[0], 1]);
  // lockers for life belts in the open hall
  for (const Z of [-3.4, -4.7]) {
    build.box(0.5, 0.9, 1.2, locker, fore[0] - 0.31, Y, Z);
    build.box(0.54, 0.04, 1.24, rail, fore[0] - 0.31, Y + 0.9, Z);
  }
}

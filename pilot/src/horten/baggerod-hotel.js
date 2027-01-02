/**
 * @file The terrace of Baggerød hotell in Horten with its tables and steps, and the lawn with the fountain and the
 * edges of stone. The house itself is in `data/horten/072.json`.
 *
 * It is from Widerøe's colour photo of 1960 and the picture in Gjengangeren from the opening in June 1956, and the lawn
 * was measured in the aerial photo of 18 May 1964. The tables stand only roughly where they stood.
 */
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { windowMaterial } from '../core/window-glass.js';
import { drawingBoard } from '../houses/front-board.js';
import { dressHotelGarden } from './baggerod-garden.js';
import { startHouse } from './drawn-house.js';

/** White garden furniture of wood. */
const DECK_WHITE = paint('#f0ede2');

/** Pale concrete of the terrace. */
const PALE_CONCRETE = paint('#bdbab0', { kind: 5 });

/**
 * A white garden table with slatted chairs around it.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - metres along the house and out from its middle, and the height of the ground
 * @param {number} turn - radians
 * @param {number} [chairs] - how many
 */
function setGardenTable(build, [X, Z, low], turn, chairs = 2) {
  build.box(0.8, 0.04, 0.8, DECK_WHITE, X, low + 0.68, Z, 0, turn);
  for (const lean of [-0.5, 0.5]) build.box(0.05, 0.86, 0.6, DECK_WHITE, X, low - 0.06, Z, 0, turn, lean);
  for (let i = 0; i < chairs; i++) {
    const way = turn + (i * 2 * Math.PI) / chairs;
    const at = (out) => [X + Math.sin(way) * out, Z + Math.cos(way) * out];
    const [[a, b], [c, d]] = [at(0.78), at(0.98)];
    build.box(0.44, 0.04, 0.42, DECK_WHITE, a, low + 0.42, b, 0, way);
    build.box(0.44, 0.44, 0.04, DECK_WHITE, c, low + 0.46, d, 0, way);
    for (const lean of [-0.45, 0.45]) build.box(0.4, 0.46, 0.04, DECK_WHITE, a, low, b, lean, way);
  }
}

/** Baggerød's terrace in front of the entrance and the dining room, the steps down, and the paved place below. */
function buildHotelTerrace() {
  const house = startHouse('HORTEN-072');
  const { build, length, width } = house;
  const board = drawingBoard(house, 'l1');
  const { box } = board;
  const [floor, rail, edge] = [1.2, 1.62, 5];
  // the double door of dark red wood
  const wood = paint('#6a2f27', { kind: 1 });
  box(8.95, 10.45, floor, 3.55, 0.06, whitePaint, 0.02);
  for (const at of [9.36, 10.04]) {
    box(at - 0.33, at + 0.33, floor, 3.45, 0.06, wood, 0.05);
    box(at - 0.2, at + 0.2, floor + 0.75, 3.25, 0.05, windowMaterial(), 0.07);
  }
  // the terrace, its low wall with sunken fields, and the wall beside the steps
  box(6.1, 20.1, -0.8, floor, edge - 2.4, PALE_CONCRETE, (edge - 2.4) / 2);
  box(7.9, 20.1, -0.8, floor, 2.4, PALE_CONCRETE, edge - 1.2);
  box(7.9, 20.1, -0.8, rail, 0.14, PALE_CONCRETE, edge);
  box(20.03, 20.17, -0.8, rail, edge, PALE_CONCRETE, edge / 2);
  box(6.03, 6.17, -0.8, rail, edge, PALE_CONCRETE, edge / 2);
  box(7.83, 7.97, -0.8, rail, 2.4, PALE_CONCRETE, edge - 1.2);
  for (let i = 0; i < 6; i++) {
    const at = 8.25 + i * 1.98;
    box(at, at + 1.75, 0.2, 1.3, 0.04, paint('#d5d3c9', { kind: 1 }), edge + 0.08);
  }
  for (let i = 0; i < 7; i++)
    box(6.17, 7.83, -0.8, floor - (i + 1) * 0.17, 0.36, foundationStone, edge - 2.2 + i * 0.36);
  const place = (at, out, low) => [at - length / 2, width / 2 + out, low];
  for (const [i, at] of [11.4, 13.1, 14.8, 16.5, 18.2].entries())
    for (const out of [2.95, 4.1])
      setGardenTable(build, place(at + (out > 3 ? 0.5 : 0), out, floor), i * 0.4);
  for (const [i, spot] of [
    [1.2, 1.6],
    [2.9, 2.6],
    [4.6, 1.9],
    [1.8, 4],
    [4.3, 4.1],
  ].entries())
    setGardenTable(build, place(...spot, lawnHeight(house, ...spot)), i * 0.7, 4);
  // two groups on the lawn, the fountain on its slab, and the pale edge of the lawn
  for (const [i, spot] of [
    [15.3, 9.7],
    [17, 14.6],
  ].entries())
    setGardenTable(build, place(...spot, lawnHeight(house, ...spot)), 0.6 + i, 3);
  const [X, Z, low] = place(10.4, 13, lawnHeight(house, 10.4, 13));
  build.box(1.9, 0.3, 1.9, PALE_CONCRETE, X, low - 0.24, Z);
  build.add(new THREE.CylinderGeometry(0.62, 0.66, 0.16, 18), foundationStone, X, low + 0.12, Z);
  build.add(new THREE.CylinderGeometry(0.14, 0.2, 0.5, 10), PALE_CONCRETE, X, low + 0.36, Z);
  build.add(new THREE.SphereGeometry(0.15, 10, 8), PALE_CONCRETE, X, low + 0.72, Z);
  dressHotelGarden(house, rail, edge, (at, out) => lawnHeight(house, at, out));
  build.obstruct(13 - length / 2, width / 2 + edge / 2, 7.1, edge / 2 + 0.2);
}

/** The stone edges of the lawn and of the paved place: metres from the left corner of the hotel, and out from it. */
const LAWN_EDGES = [
  [
    [9.2, 5.6],
    [2.3, 11.1],
    [6.4, 20.5],
    [19.2, 20.1],
  ],
  [
    [0, 5],
    [2.2, 10.8],
  ],
];

/** Low edges of dressed stone, laid block by block so that they follow the ground. */
function layLawnEdges() {
  const house = startHouse('HORTEN-072');
  for (const line of LAWN_EDGES)
    for (const [i, [a, b]] of line.slice(1).entries()) {
      const [c, d] = line[i];
      const [long, turn] = [Math.hypot(a - c, b - d), Math.atan2(d - b, a - c)];
      const count = Math.round(long / 0.8);
      for (let k = 0; k < count; k++) {
        const share = (k + 0.5) / count;
        const [at, out] = [c + (a - c) * share, d + (b - d) * share];
        const low = lawnHeight(house, at, out) - 0.3;
        const [X, Z] = [at - house.length / 2, house.width / 2 + out];
        house.build.box(long / count - 0.02, 0.5, 0.26, foundationStone, X, low, Z, 0, turn);
      }
    }
}

/**
 * How high the ground lies in front of the hotel, measured from its ground floor.
 *
 * @param {Object} house - from startHouse
 * @param {number} at - metres from the left corner
 * @param {number} out - metres from the wall
 */
function lawnHeight({ box: [x, y, angle, length, width, base] }, at, out) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [X, Z] = [at - length / 2, width / 2 + out];
  return groundHeight(x + cos * X + sin * Z, y + sin * X - cos * Z) - base;
}

/** Builds what is drawn by hand at Baggerød hotell. */
export function buildBaggerodHotel() {
  buildHotelTerrace();
  layLawnEdges();
}

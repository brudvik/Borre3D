/**
 * @file Ornaments of brick on the two large buildings of the school on Bastøy: toothed edges around windows and on
 * corners, arches, and bands with patterns. Both are by the architect Christian Fürst, from about 1900.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';
import { oneWayPane } from '../core/open-walls.js';
import { windowMaterial } from '../core/window-glass.js';
import { archOutline, flatWall, rectangle } from '../church/rooms/church-shapes.js';

/** Brown-red brick, cream plaster and the dark red woodwork. */
export const BRICKWORK = {
  brick: paint('#6c4136', { kind: 6, side: 2 }),
  cream: paint('#e6d3a3', { kind: 5, side: 2 }),
  wood: paint('#6d2a24'),
  green: paint('#33423a', { side: 2 }),
};

/** Patterns of bricks: `#` is brown, and `.` is cream. Every line is a course. */
const PATTERNS = {
  crosses: ['####', '#.##', '...#', '#.##', '###.', '.#..', '###.', '####'],
  teeth: ['######', '######', '##..##', '##..##', '##..##', '######'],
  stars: [
    '####################',
    '....................',
    '#.........##........',
    '.#.......#..#......#',
    '..#.....#.##.#....#.',
    '...#####.#..#.####..',
    '...#####.#..#.####..',
    '..#.....#.##.#....#.',
    '.#.......#..#......#',
    '#.........##........',
    '....................',
    '####################',
  ],
};

/** Patterns that are painted already. */
const paintedPatterns = new Map();

/**
 * Material with a pattern of bricks. The picture holds one period of it.
 *
 * @param {string} name - one of PATTERNS
 */
function patternPaint(name) {
  if (paintedPatterns.has(name)) return paintedPatterns.get(name);
  const rows = PATTERNS[name];
  const [w, h] = [24, 14];
  const map = canvasTexture(rows[0].length * w, rows.length * h, (c) => {
    rows.forEach((row, j) =>
      [...row].forEach((cell, i) => {
        const shade = 0.88 + 0.24 * ((Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1) ** 2;
        const colour = cell == '#' ? [104, 62, 50] : [226, 205, 158];
        c.fillStyle = `rgb(${colour.map((v) => Math.min(255, v * shade)).join()})`;
        c.fillRect(i * w, j * h, w, h);
        c.fillStyle = 'rgba(190,178,158,.5)';
        c.fillRect(i * w, j * h, w, 1.5);
        if (cell == '#') c.fillRect(i * w + (j % 2 ? w / 2 : 0), j * h, 1.5, h);
      }),
    );
  });
  map.wrapS = THREE.RepeatWrapping;
  const material = standardMaterial({ map, side: 2 });
  paintedPatterns.set(name, material);
  return material;
}

/**
 * One side of a building, for things that lie on its wall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number} at - where the face of the wall is, across that direction
 * @param {number} out - 1 or -1: the direction that is outside
 */
export function createFront(build, side, at, out) {
  const box = (material, u, y, w, h, d = 0.06, o = 0) => {
    const place = at + out * (o + d / 2);
    if (side == 'l') build.box(w, h, d, material, u, y, place);
    else build.box(d, h, w, material, place, y, u);
  };
  const plate = (material, outline, holes = [], o = 0) =>
    build.add(flatWall(side, at + out * o, outline, holes), material, 0, 0, 0);
  const band = (name, u0, u1, y0, y1, period, o = 0.04) => {
    const corners = [
      [u0, y0, 0],
      [u1, y0, 0],
      [u1, y1, 1],
      [u0, y1, 1],
    ];
    const order = [0, 1, 2, 0, 2, 3].map((i) => corners[i]);
    const place = at + out * o;
    build.add(
      buildGeometry(
        order.flatMap(([u, y]) => (side == 'l' ? [u, y, place] : [place, y, u])),
        order.flatMap(([u, , v]) => [u / period, v]),
      ),
      patternPaint(name),
      0,
      0,
      0,
    );
  };
  return { build, side, at, out, box, plate, band };
}

/**
 * A band with a pattern around a round tower.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} name - one of PATTERNS
 * @param {number[]} place - X, Z and radius
 * @param {number[]} heights - lower and upper edge
 * @param {number} period - metres before the pattern starts again
 */
export function roundBand(build, name, [X, Z, radius], [y0, y1], period) {
  const geometry = new THREE.CylinderGeometry(radius, radius, y1 - y0, 32, 1, true);
  const { uv } = geometry.attributes;
  const turns = Math.round((2 * Math.PI * radius) / period);
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * turns);
  build.add(geometry, patternPaint(name), X, (y0 + y1) / 2, Z);
}

/**
 * An edge with teeth: every other piece is longer.
 *
 * @param {Object} front - from createFront
 * @param {number} u - where the straight edge is
 * @param {number} way - 1 or -1: the direction of the teeth
 * @param {number[]} heights - lower and upper edge
 * @param {{short: number, long: number, course: number, depth: number, material: THREE.Material}} [look] - lengths of
 *   the pieces, and their height
 */
export function toothedEdge(front, u, way, [y0, y1], look = {}) {
  const { short = 0.13, long = 0.24, course = 0.23, depth = 0.07, material = BRICKWORK.brick } = look;
  const count = Math.max(1, Math.round((y1 - y0) / course));
  const h = (y1 - y0) / count;
  for (let i = 0; i < count; i++) {
    const w = i % 2 ? short : long;
    front.box(material, u + (way * w) / 2, y0 + i * h, w, h, depth);
  }
}

/**
 * The ring of an arch, and the plaster in it.
 *
 * @param {Object} front - from createFront
 * @param {number} u - its middle
 * @param {number} half - half the width of the opening
 * @param {number} spring - where the arch starts
 * @param {number} rise - how high the arch is
 * @param {{thick: number, depth: number, filling: THREE.Material}} [look] - thickness of the ring, how far it stands
 *   out, and what fills the arch
 */
export function brickArch(front, u, half, spring, rise, { thick = 0.24, depth = 0.09, filling } = {}) {
  const outer = archOutline(u, half + thick, spring, spring, spring + rise + thick);
  const inner = archOutline(u, half, spring, spring, spring + rise);
  front.plate(BRICKWORK.brick, [...outer.slice(2), ...inner.slice(2).reverse()], [], depth);
  if (filling) front.plate(filling, inner.slice(2), [], 0.02);
  // the underside and the top of the ring
  for (const line of [outer.slice(2), inner.slice(2)])
    for (let i = 1; i < line.length; i++) {
      const [[a, b], [c, d]] = [line[i - 1], line[i]];
      const place = (v, y, o) => (front.side == 'l' ? [v, y, front.at + o] : [front.at + o, y, v]);
      const edge = front.out * depth;
      front.build.face(BRICKWORK.brick, place(a, b, 0), place(c, d, 0), place(c, d, edge), place(a, b, edge));
    }
}

/**
 * Frame, bars and glass in a window that lies on the wall.
 *
 * @param {Object} front - from createFront
 * @param {{u: number, y0: number, y1: number, width: number}} opening - middle, lower and upper edge, and width
 * @param {{wood: THREE.Material, transom: number, columns: number, small: number, glass: THREE.Material}} [look] - the
 *   transom as a part of the height, posts below it, and thin bars across
 */
export function glazeWindow(front, { u, y0, y1, width }, look = {}) {
  const { wood = BRICKWORK.wood, transom = 0.64, columns = 2, small = 2, glass = windowMaterial() } = look;
  const h = y1 - y0;
  oneWayPane(front.build, front.side, u, y0, [width, h], front.at + front.out * 0.015, front.out, glass);
  for (const e of [-1, 1]) front.box(wood, u + e * (width / 2 - 0.04), y0, 0.08, h, 0.055);
  for (const y of [y0, y1 - 0.08]) front.box(wood, u, y, width, 0.08, 0.055);
  if (transom) front.box(wood, u, y0 + h * transom - 0.05, width, 0.1, 0.055);
  for (let i = 1; i < columns; i++)
    front.box(wood, u - width / 2 + (width * i) / columns, y0, 0.08, h * (transom || 1), 0.05);
  for (let i = 1; i <= small; i++)
    front.box(wood, u, y0 + (h * (transom || 1) * i) / (small + 1), width, 0.028, 0.035);
}

/**
 * The bricks around a window or a door, with an arch or a straight lintel above it.
 *
 * @param {Object} front - from createFront
 * @param {{u: number, y0: number, y1: number, width: number}} opening - middle, lower and upper edge, and width
 * @param {{head: string, sill: boolean, from: number, filling: THREE.Material}} [look] - `arch` or `flat`, whether it
 *   has a sill, where the teeth start, and the plaster above the glass
 */
export function brickAround(front, { u, y0, y1, width }, look = {}) {
  const { head = 'arch', sill = true, from = y0, filling = BRICKWORK.cream } = look;
  const { brick } = BRICKWORK;
  const half = width / 2;
  for (const e of [-1, 1]) toothedEdge(front, u + e * half, e, [from, y1 + (head == 'arch' ? 0 : 0.2)]);
  if (head == 'arch') brickArch(front, u, half, y1, 0.26, { filling });
  else {
    front.box(filling, u, y1, width, 0.2, 0.04);
    front.box(brick, u, y1 + 0.2, width + 0.56, 0.17, 0.09);
  }
  if (sill) front.box(brick, u, y0 - 0.1, width + 0.3, 0.1, 0.14);
}

/**
 * A wall of plaster or brick with holes for the windows that one can see through.
 *
 * @param {Object} front - from createFront
 * @param {THREE.Material} material - its surface
 * @param {number[][]} outline - corners along the wall and upwards
 * @param {{u: number, y0: number, y1: number, width: number}[]} [openings] - the holes
 */
export function wallWithHoles(front, material, outline, openings = []) {
  const holes = openings.map(({ u, y0, y1, width }) => rectangle(u - width / 2, u + width / 2, y0, y1));
  front.plate(material, outline, holes);
}

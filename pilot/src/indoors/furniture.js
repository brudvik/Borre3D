/**
 * @file Furniture that several houses share: benches, tables, chairs, stoves, lamps, pictures and shelves.
 *
 * Every function takes the house, the place in the coordinates of the house, and how far the thing is turned around the
 * vertical axis. Without a turn, it is seen from +Z.
 */
import { indoorPaint, indoorPicture, lampGlobe } from '../core/indoor-light.js';
import { addWallClock } from '../railway/station-clock.js';

/**
 * Makes boxes and other shapes in the coordinates of one thing.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - where it stands along the house
 * @param {number} Z - where it stands across the house
 * @param {number} turn - radians around the vertical axis
 * @param {number} [floor] - height of the floor
 */
export function standHere(house, X, Z, turn, floor = house.look.floor ?? 0) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const at = (u, v) => [X + cos * u + sin * v, Z - sin * u + cos * v];
  return {
    at,
    box: (width, height, depth, material, u, y, v) => {
      const [x, z] = at(u, v);
      house.inner.box(width, height, depth, material, x, floor + y, z, 0, turn);
    },
    add: (geometry, material, u, y, v) => {
      const [x, z] = at(u, v);
      house.inner.add(geometry, material, x, floor + y, z, 0, turn);
    },
    /** Stops the visitor. Only for things that stand square to the house. */
    block: (halfWidth, halfDepth, u = 0, v = 0) => {
      const [x, z] = at(u, v);
      const isAcross = Math.abs(sin) > 0.7;
      house.block(x, z, isAcross ? halfDepth : halfWidth, isAcross ? halfWidth : halfDepth, floor);
    },
  };
}

/**
 * A bench of dark wood along a wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {number} length - metres
 * @param {{hasBack: boolean, floor: number}} [options] - with a back or not, and the height of the floor
 */
export function placeBench(house, X, Z, turn, length, { hasBack = false, floor } = {}) {
  const wood = indoorPaint(house.name, '#4d2f1c', { roughness: 0.6 });
  const { box, block } = standHere(house, X, Z, turn, floor);
  for (const v of [-0.12, 0, 0.12]) box(length, 0.035, 0.105, wood, 0, 0.44, v);
  for (const u of [-length / 2 + 0.2, length / 2 - 0.2]) {
    box(0.07, 0.44, 0.38, wood, u, 0, 0);
    if (hasBack) box(0.06, 0.5, 0.05, wood, u, 0.44, -0.2);
  }
  box(length - 0.4, 0.07, 0.04, wood, 0, 0.16, 0);
  if (hasBack) for (const y of [0.58, 0.73, 0.88]) box(length, 0.09, 0.025, wood, 0, y, -0.18);
  block(length / 2 + 0.1, 0.36);
}

/**
 * A tall, round iron stove with its pipe.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function placeStove(house, X, Z) {
  const iron = indoorPaint(house.name, '#1d1c1b', { roughness: 0.45, metalness: 0.4 });
  const { add, box, block } = standHere(house, X, Z, 0);
  const ring = (r, height, y) =>
    add(new THREE.CylinderGeometry(r, r, height, 18), iron, 0, y + height / 2, 0);
  for (const [r, height, y] of [
    [0.24, 0.06, 0.08],
    [0.2, 1.6, 0.14],
    [0.225, 0.05, 0.5],
    [0.225, 0.05, 0.98],
    [0.225, 0.05, 1.42],
    [0.24, 0.07, 1.72],
    [0.13, 0.1, 1.79],
    [0.065, house.look.height - 1.85, 1.85],
  ])
    ring(r, height, y);
  for (const y of [0.24, 0.64]) box(0.2, 0.16, 0.05, iron, 0, y, 0.2);
  box(0.9, 0.02, 0.9, indoorPaint(house.name, '#4a4a48', { metalness: 0.4 }), 0, 0.005, 0);
  block(0.4, 0.4);
}

/**
 * A white globe that hangs from the ceiling.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {{drop: number, radius: number, ceiling: number}} [options] - metres below the ceiling, size, and height
 */
export function hangLamp(house, X, Z, { drop = 0.75, radius = 0.17, ceiling = house.look.height } = {}) {
  const brass = indoorPaint(house.name, '#7d6a42', { metalness: 0.5, roughness: 0.4 });
  house.inner.add(new THREE.SphereGeometry(radius, 20, 14), lampGlobe(house.name), X, ceiling - drop, Z);
  house.inner.box(0.018, drop - radius, 0.018, brass, X, ceiling - drop + radius, Z);
  house.inner.box(0.1, 0.05, 0.1, brass, X, ceiling - drop + radius - 0.02, Z);
}

/**
 * A picture, a notice or a sign on a wall.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {THREE.Texture} map - the picture
 * @param {{width: number, height: number, y: number, frame: string}} size - size, height of the lower edge, and the
 *   colour of the frame, or an empty text
 */
export function hangPicture(house, X, Z, turn, map, { width, height, y, frame = '' }) {
  const { add, box } = standHere(house, X, Z, turn);
  if (frame) box(width + 0.07, height + 0.07, 0.02, indoorPaint(house.name, frame), 0, y - 0.035, 0.012);
  add(new THREE.PlaneGeometry(width, height), indoorPicture(house.name, map), 0, y + height / 2, 0.026);
}

/**
 * A clock on the wall that shows the real time.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {number} [y] - height of its middle
 */
export function hangClock(house, X, Z, turn, y = 2.75) {
  const { at } = standHere(house, X, Z, turn);
  const [x, z] = at(0, 0.05);
  addWallClock(house.inside, [x, (house.look.floor ?? 0) + y, z], turn);
}

/**
 * A table, or a desk with drawers.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {number[]} size - width, depth and height
 * @param {{colour: string, hasDrawers: boolean, floor: number}} [options] - looks, and the height of the floor
 */
export function placeTable(house, X, Z, turn, [width, depth, height], options = {}) {
  const { colour = '#6a4428', hasDrawers = false, floor } = options;
  const wood = indoorPaint(house.name, colour, { roughness: 0.6 });
  const { box, block } = standHere(house, X, Z, turn, floor);
  box(width, 0.04, depth, wood, 0, height - 0.04, 0);
  box(width - 0.12, 0.09, depth - 0.12, wood, 0, height - 0.13, 0);
  for (const e of [-1, 1]) {
    if (hasDrawers) {
      box(0.42, height - 0.1, depth - 0.1, wood, e * (width / 2 - 0.25), 0.06, 0);
      const brass = indoorPaint(house.name, '#a98f56', { metalness: 0.6 });
      for (let i = 0; i < 3; i++)
        box(0.12, 0.02, 0.02, brass, e * (width / 2 - 0.25), 0.2 + i * 0.2, -depth / 2 + 0.04);
    } else
      for (const q of [-1, 1])
        box(0.06, height - 0.04, 0.06, wood, e * (width / 2 - 0.08), 0, q * (depth / 2 - 0.08));
  }
  block(width / 2 + 0.2, depth / 2 + 0.2);
}

/**
 * A chair of wood, seen from the front without a turn.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 * @param {{colour: string, seat: string, hasArms: boolean, floor: number}} [options] - looks, and height of the floor
 */
export function placeChair(house, X, Z, turn, options = {}) {
  const { colour = '#5a3822', seat = colour, hasArms = false, floor } = options;
  const wood = indoorPaint(house.name, colour, { roughness: 0.6 });
  const { box } = standHere(house, X, Z, turn, floor);
  box(0.42, 0.045, 0.42, indoorPaint(house.name, seat, { roughness: 0.75 }), 0, 0.43, 0);
  for (const u of [-0.18, 0.18]) {
    box(0.035, 0.43, 0.035, wood, u, 0, 0.18);
    box(0.035, 0.86, 0.035, wood, u, 0, -0.18);
    if (hasArms) {
      box(0.04, 0.03, 0.38, wood, u * 1.2, 0.65, 0);
      box(0.03, 0.22, 0.03, wood, u * 1.2, 0.43, 0.16);
    }
  }
  for (const y of [0.6, 0.76]) box(0.36, 0.08, 0.022, wood, 0, y, -0.18);
}

/**
 * Shelves with small rooms for papers, or with folders.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its back
 * @param {number} turn - radians
 * @param {number[]} size - width, height and depth
 * @param {{columns: number, rows: number, y: number, colour: string, papers: string[]}} options - how it is
 *   divided, the height of its lower edge, its colour, and the colours of what lies in it
 */
export function placeShelves(house, X, Z, turn, [width, height, depth], options) {
  const {
    columns,
    rows,
    y = 0,
    colour = '#6a4428',
    papers = ['#d9cfb0', '#a8996f', '#7f8a72'],
    floor,
  } = options;
  const wood = indoorPaint(house.name, colour, { roughness: 0.65 });
  const { box, block } = standHere(house, X, Z, turn, floor);
  box(width, height, 0.07, wood, 0, y, 0.03);
  for (let i = 0; i <= columns; i++)
    box(0.018, height, depth, wood, (i / columns - 0.5) * width, y, depth / 2);
  for (let i = 0; i <= rows; i++) box(width, 0.018, depth, wood, 0, y + (i / rows) * height, depth / 2);
  const [w, h] = [width / columns, height / rows];
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const n = (i * 7 + j * 5 + i * j) % 11;
      if (n > 7) continue;
      const colourNumber = (i + 2 * j) % papers.length;
      const [wide, tall] = [w * (0.55 + 0.05 * (n % 6)), h * (0.35 + 0.07 * n)];
      box(
        wide,
        tall,
        depth * 0.7,
        indoorPaint(house.name, papers[colourNumber]),
        (i + 0.5) * w - width / 2,
        y + j * h + 0.02,
        depth * 0.5,
      );
    }
  if (y < 1.2) block(width / 2 + 0.1, depth / 2 + 0.2, 0, depth / 2);
}

/**
 * A washbasin on the wall with a tap and a pail below.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 */
export function hangBasin(house, X, Z, turn) {
  const white = indoorPaint(house.name, '#ece9df', { roughness: 0.25 });
  const metal = indoorPaint(house.name, '#a9a89f', { metalness: 0.6, roughness: 0.3 });
  const { box, add } = standHere(house, X, Z, turn);
  box(0.46, 0.14, 0.03, white, 0, 0.94, 0.015);
  add(new THREE.CylinderGeometry(0.2, 0.12, 0.16, 18), white, 0, 0.84, 0.2);
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.01, 18), indoorPaint(house.name, '#a9a89c'), 0, 0.925, 0.2);
  box(0.025, 0.025, 0.14, metal, 0, 1.04, 0.09);
  box(0.03, 0.75, 0.03, metal, 0, 0.02, 0.1);
}

/**
 * The floor and the ceiling of some rooms.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} area - X0, X1, Z0 and Z1
 * @param {{map: ?THREE.Texture, colour: string}} floor - a repeated picture, one for each metre, or a colour
 * @param {{colour: string, beams: string, spacing: number}} [ceiling] - colour of the boards and of beams along X
 * @param {{floor: number, height: number}} [level] - height of the floor, and from there to the ceiling
 */
export function layFloorAndCeiling(house, [X0, X1, Z0, Z1], floor, ceiling = null, level = {}) {
  const { floor: base = house.look.floor ?? 0, height = house.look.height - base } = level;
  const material = floor.map
    ? indoorPicture(house.name, floor.map)
    : indoorPaint(house.name, floor.colour, { roughness: 0.7 });
  const [length, width] = [X1 - X0, Z1 - Z0];
  const [X, Z] = [(X0 + X1) / 2, (Z0 + Z1) / 2];
  // a little above the foundation, so that they do not flicker
  house.inner.box(length, 0.06, width, material, X, base - 0.035, Z);
  if (!ceiling) return;
  house.inner.box(length, 0.05, width, indoorPaint(house.name, ceiling.colour), X, base + height, Z);
  if (!ceiling.beams) return;
  const beams = Math.max(2, Math.round(width / ceiling.spacing));
  for (let i = 1; i < beams; i++)
    house.inner.box(
      length,
      0.16,
      0.14,
      indoorPaint(house.name, ceiling.beams),
      X,
      base + height - 0.16,
      Z0 + (width * i) / beams,
    );
}

/**
 * @file The fire station by Torget in Horten (HORTEN-066): seven pairs of gates side by side, and the engines.
 *
 * The front is drawn after a photo by Olaff from around 1940, and one by Arnulf Husmo from 1964 shows the same gates
 * and letters, with one gate open. The yellow colour is from Widerøe's photo of 30 September 1964. The room is in
 * fire-station-room.js.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { openWall } from '../core/open-walls.js';
import { groundHeight } from '../core/terrain.js';
import { windowMaterial } from '../core/window-glass.js';
import { addStreetFront } from '../houses/street-front.js';
import { sharedTile } from '../houses/house-types.js';
import { startHouse } from './drawn-house.js';
import { STATION_BAYS, furnishFireStation } from './fire-station-room.js';
import { buildCrewVan, buildOldEngine } from './old-fire-engines.js';
import { buildPumpEngine } from './pump-engine.js';

/** How many gates there are, how high they are, and half their width, in metres. The first is a little wider. */
const FIRE_GATE = { count: 7, high: 2.8, half: 1.34, first: 1.5 };

/** The wall: its outer part, where the panels are cut out, and the part behind. */
const FRONT_WALL = { outer: 0.13, inner: 0.24 };

/** The sunk panels above the gates, and the windows: lower and upper edge, and half the width. */
const PANEL = { low: 3.12, high: 5.95, half: 1.3 };

/** The windows of the upper floor: lower and upper edge, and half the width. */
const STATION_WINDOW = { low: 4.05, high: 5.3, half: 0.95 };

/** The boards and the iron of the gates. Their colour is assumed: dark, as in the photos. */
const GATE_WOOD = paint('#50382b', { kind: 1 });

/** The rails across them. */
const GATE_RAIL = paint('#453024', { kind: 1 });

/** Cream paint of the frames and the cornice. */
const STATION_CREAM = paint('#f0ece0', { roughness: 0.6 });

/** The letters over the first gate. */
const STATION_LETTERS = paint('#2f3438', { roughness: 0.5 });

/**
 * The letters of the name as strokes `[x, y, x, y]` in a box that is 1 high, and how wide each letter is. The photo
 * shows round letters, where A and N are arches.
 */
const ROUND_LETTERS = {
  B: [0.62, [0.06, 0, 0.06, 1], [0.06, 0.94, 0.5, 0.94], [0.06, 0.52, 0.52, 0.52], [0.06, 0.06, 0.52, 0.06]],
  R: [0.62, [0.06, 0, 0.06, 1], [0.06, 0.94, 0.52, 0.94], [0.06, 0.48, 0.52, 0.48], [0.3, 0.48, 0.54, 0]],
  A: [0.62, [0.06, 0, 0.06, 0.86], [0.1, 0.94, 0.5, 0.94], [0.54, 0, 0.54, 0.86], [0.06, 0.42, 0.54, 0.42]],
  N: [0.62, [0.06, 0, 0.06, 1], [0.06, 0.94, 0.5, 0.94], [0.54, 0, 0.54, 0.86]],
  S: [0.58, [0.08, 0.06, 0.46, 0.06], [0.08, 0.5, 0.46, 0.5], [0.08, 0.94, 0.5, 0.94]],
  T: [0.58, [0.02, 0.94, 0.54, 0.94], [0.28, 0, 0.28, 0.94]],
  J: [0.5, [0.38, 0.12, 0.38, 1], [0.04, 0.06, 0.34, 0.06]],
  O: [
    0.64,
    [0.06, 0.12, 0.06, 0.88],
    [0.56, 0.12, 0.56, 0.88],
    [0.12, 0.94, 0.5, 0.94],
    [0.12, 0.06, 0.5, 0.06],
  ],
};

/** The upright strokes that close the round letters. */
const ROUND_SIDES = {
  B: [
    [0.54, 0.58, 0.54, 0.9],
    [0.56, 0.1, 0.56, 0.48],
  ],
  R: [[0.56, 0.54, 0.56, 0.9]],
  S: [
    [0.06, 0.56, 0.06, 0.9],
    [0.5, 0.1, 0.5, 0.46],
  ],
};

/** Metres from the left corner to the middle of a gate, seen from the square. */
const gateMiddle = (length, i) => ((i + 0.5) * length) / FIRE_GATE.count;

/** Half the width of a gate. */
const gateHalf = (i) => (i ? FIRE_GATE.half : FIRE_GATE.first);

/**
 * Raises the name in letters that stand out from the wall.
 *
 * @param {Object} house - from startHouse
 * @param {number} from - metres from the left corner
 * @param {number} low - height of the lower edge
 * @param {number} high - how high the letters are
 */
function raiseStationName({ build, length, width }, from, low, high) {
  let left = from;
  const stroke = 0.12 * high;
  for (const letter of 'BRANNSTASJON') {
    const [wide, ...strokes] = ROUND_LETTERS[letter];
    for (const [a, b, c, d] of [...strokes, ...(ROUND_SIDES[letter] ?? [])]) {
      const long = Math.hypot(c - a, d - b) * high + stroke * 0.6;
      const X = length / 2 - left - ((a + c) / 2) * high;
      const turn = Math.atan2(d - b, -(c - a));
      const piece = new THREE.BoxGeometry(long, stroke, 0.09);
      build.add(piece, STATION_LETTERS, X, low + ((b + d) / 2) * high, -width / 2 - 0.06, 0, 0, turn);
    }
    left += (wide + 0.13) * high;
  }
}

/**
 * One leaf of a gate: upright boards between three rails, with long hinges.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} hinge - X and Z of the hinge
 * @param {number} wide - metres
 * @param {number} side - 1 when the leaf goes towards X+ from its hinge, or -1
 * @param {number} turn - how far it is opened into the room, in radians
 */
function hangGateLeaf(build, [X, Z], wide, side, turn) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const piece = (from, to, low, high, thick, mat, out) => {
    const u = (from + to) / 2;
    const x = X + side * u * cos + side * out * sin;
    const z = Z + u * sin - out * cos;
    build.box(to - from, high - low, thick, mat, x, low, z, 0, -side * turn, 0);
  };
  const top = FIRE_GATE.high - 0.03;
  const count = 9;
  for (let i = 0; i < count; i++)
    piece((i * wide) / count + 0.006, ((i + 1) * wide) / count - 0.006, 0.03, top, 0.045, GATE_WOOD, 0);
  for (const [low, high] of [
    [0.04, 0.3],
    [0.62, 0.8],
    [top - 0.72, top - 0.54],
    [top - 0.18, top],
  ])
    piece(0, wide, low, high, 0.035, GATE_RAIL, 0.038);
  for (const from of [0, wide - 0.14]) piece(from, from + 0.14, 0.04, top, 0.035, GATE_RAIL, 0.038);
  for (const low of [0.68, top - 0.66]) piece(0, wide * 0.7, low, low + 0.06, 0.014, paint('#26282a'), 0.064);
}

/**
 * The front with its gates, panels and windows.
 *
 * @param {Object} house - from startHouse, with the material of the `plinth`
 * @returns {number[][]} the openings of the gates
 */
function raiseStationFront(house) {
  const { build, length, width, eaves, deep, wallMat } = house;
  const front = -width / 2;
  const at = (metres) => length / 2 - metres;
  const gates = [],
    panels = [],
    windows = [];
  for (let i = 0; i < FIRE_GATE.count; i++) {
    const X = at(gateMiddle(length, i));
    const [half, wide] = [gateHalf(i), STATION_WINDOW.half];
    gates.push([X - half, X + half, 0, FIRE_GATE.high]);
    const hasPanel = i > 0 && i < FIRE_GATE.count - 1;
    if (hasPanel) panels.push([X - PANEL.half, X + PANEL.half, PANEL.low, PANEL.high]);
    windows.push([X - wide, X + wide, hasPanel ? front + FRONT_WALL.outer : front]);
    const isOpen = i < STATION_BAYS;
    // the gates at both ends are level with the wall, and the others are set back in it
    const Z = front + (hasPanel || isOpen ? FRONT_WALL.outer + 0.14 : 0.02);
    for (const side of [-1, 1])
      hangGateLeaf(build, [X + side * half, Z], half - 0.01, -side, isOpen ? 1.5 : 0);
    build.box(2 * half + 0.1, 0.16, 0.6, house.plinth, X, -0.15, front + 0.12);
  }
  const wall = { side: 'l', at: front, from: -length / 2, to: length / 2, top: eaves };
  // each layer has its own openings, from the foot of the wall and from the top of the gates
  const layer = (bottom, top, openings, thickness, offset) =>
    openWall(build, { ...wall, bottom, top, openings }, [{ material: wallMat, thickness, offset }]);
  const { outer, inner } = FRONT_WALL;
  for (const [thick, offset] of [
    [outer, outer / 2],
    [inner, outer + inner / 2],
  ])
    layer(0, FIRE_GATE.high, gates, thick, offset);
  layer(FIRE_GATE.high, eaves, panels, outer, outer / 2);
  layer(FIRE_GATE.high, eaves, [], inner, outer + inner / 2);
  build.box(length, deep, outer + inner, house.plinth, 0, -deep, front + (outer + inner) / 2);
  for (const [a, b, Z] of windows) {
    const { low, high } = STATION_WINDOW;
    const [X, wide] = [(a + b) / 2, b - a];
    build.box(wide + 0.1, high - low + 0.1, 0.05, STATION_CREAM, X, low - 0.05, Z - 0.01);
    build.box(wide + 0.16, 0.05, 0.13, STATION_CREAM, X, low - 0.1, Z - 0.05);
    build.box(wide - 0.06, high - low - 0.06, 0.05, windowMaterial(), X, low + 0.03, Z - 0.02);
    for (const side of [-1, 1])
      build.box(0.075, high - low, 0.05, STATION_CREAM, X + side * wide * 0.2, low, Z - 0.035);
  }
  for (const [low, high, out] of [
    [eaves - 0.3, 0.1, 0.1],
    [eaves - 0.2, 0.22, 0.24],
  ])
    build.box(length + out, high, out, STATION_CREAM, 0, low, front - out / 2);
  // concrete in front of the open gates, which slopes down to the pavement
  const open = (STATION_BAYS * length) / FIRE_GATE.count;
  const apron = [length / 2 - open / 2, -0.2, front - 0.72];
  build.box(open - 0.1, 0.16, 1.5, paint('#a19e95', { kind: 5 }), ...apron, -0.1);
  // and a narrow strip along the rest of the wall, which rises with the street
  const rest = length - open;
  build.box(rest, 0.2, 0.5, paint('#a19e95', { kind: 5 }), -open / 2, -0.19, front - 0.2, 0, 0, -0.018);
  // the small hatch, the white sign, and a letter box by the last gate
  const gap = at((gateMiddle(length, 3) + gateMiddle(length, 4)) / 2);
  build.box(0.3, 0.26, 0.03, GATE_RAIL, gap, 0.22, front - 0.01);
  const post = at((gateMiddle(length, 1) + gateMiddle(length, 2)) / 2);
  build.box(0.62, 0.42, 0.03, STATION_CREAM, post, 1.95, front - 0.02);
  for (let i = 0; i < 3; i++)
    build.box(0.44, 0.035, 0.01, STATION_LETTERS, post, 2.06 + i * 0.1, front - 0.04);
  raiseStationName(house, 0.52, 3.16, 0.46);
  return gates;
}

/**
 * The other three walls, and the flat roof with its chimney and vents.
 *
 * @param {Object} house - from startHouse, with the material of the `plinth`
 */
function closeStation(house) {
  const { build, length, width, eaves, deep, wallMat, roofMat, plinth } = house;
  const [a, b] = [length / 2, width / 2];
  const thick = 0.3;
  for (const side of [-1, 1]) {
    const Z = FRONT_WALL.outer / 2;
    build.box(thick, eaves, width - FRONT_WALL.outer, wallMat, side * (a - thick / 2), 0, Z);
    build.box(thick + 0.04, deep + 0.2, width, plinth, side * (a - thick / 2), -deep, 0);
    build.box(0.34, 0.1, width + 0.1, paint('#b9b6ab'), side * (a - 0.12), eaves, 0);
  }
  build.box(length, eaves, thick, wallMat, 0, 0, b - thick / 2);
  build.box(length + 0.04, deep + 0.2, thick + 0.04, plinth, 0, -deep, b - thick / 2);
  build.box(length - 0.2, 0.12, width - 0.2, roofMat, 0, eaves - 0.14, 0);
  for (const side of [-1, 1])
    build.box(length + 0.1, 0.1, 0.34, paint('#b9b6ab'), 0, eaves, side * (b - 0.12));
  // a low chimney, and three vents in a row
  build.box(0.6, 0.75, 0.6, wallMat, -a + 1.5, eaves, 1.2);
  for (const X of [-6, -3.5, -1])
    build.add(new THREE.CylinderGeometry(0.13, 0.13, 0.6, 10), paint('#3a3d3f'), X, eaves + 0.3, 0.6);
  addStreetFront(house, 'g-1', { floors: [[4.5, 1.15, 0.9, [3.4]]] });
  addStreetFront(house, 'l1', {
    floors: [
      [4.6, 1, 1.4, 6, 'pane'],
      [1.3, 1.2, 1.2, [3, 7, 15, 19, 23]],
    ],
  });
}

/**
 * Stands an engine on its four wheels, also where one end is lower.
 *
 * @param {Object} house - from startHouse
 * @param {Function} draw - builds the engine
 * @param {number} bay - which gate it stands in
 * @param {number} Z - its middle, across the house
 * @param {number} [half] - half its length
 */
function standEngine({ length, box: [x, y, angle, , , base] }, draw, bay, Z, half = 3) {
  const X = length / 2 - gateMiddle(length, bay);
  const turn = angle + Math.PI / 2;
  const place = (ahead) => {
    const [u, v] = [X, Z - ahead];
    return [
      x + Math.cos(angle) * u + Math.sin(angle) * v,
      y + Math.sin(angle) * u - Math.cos(angle) * v,
      v < -4.9,
    ];
  };
  const level = ([east, north, isOutside]) => (isOutside ? groundHeight(east, north) + 0.06 : base + 0.03);
  const [front, back] = [level(place(2)), level(place(-2))];
  const parts = new Map();
  draw(createBuilder(0, 0, 0, 0, parts));
  const [east, north] = place(0);
  const pose = new THREE.Matrix4().makeRotationY(turn).setPosition(east, (front + back) / 2, -north);
  pose.multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(front - back, 4)));
  const shared = sharedTile(x, y);
  for (const [material, pieces] of parts) {
    if (!shared.has(material)) shared.set(material, []);
    shared.get(material).push(...pieces.map((piece) => piece.applyMatrix4(pose)));
  }
  obstacles.push([east, north, turn, half + 0.3, 1.25]);
}

/** Builds the station, with the engine from 1956 on its way out. */
export function buildFireStation() {
  const house = { ...startHouse('HORTEN-066'), plinth: paint('#8f8c84', { kind: 5 }) };
  const gates = raiseStationFront(house);
  closeStation(house);
  furnishFireStation(house, gates);
  standEngine(house, buildPumpEngine, 0, -5.1, 3.5);
  standEngine(house, buildOldEngine, 1, -1.5);
  standEngine(house, buildCrewVan, 2, -0.9, 2.6);
}

/**
 * @file The outer door of Borre church: oak with panels, two shields that are carved, and a dolphin for a handle.
 *
 * The panels are measured in close photographs from 2026, when the oak was pale. A slide from 1964 shows it red-brown.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { figureShape } from '../monuments/cast-figures.js';
import { slopes, withWear } from './carved-faces.js';

/** The rows of panels: lower and upper edge in metres above the threshold. */
const PANEL_ROWS = [
  [0.065, 0.305],
  [0.36, 1.07],
  [1.12, 1.31],
  [1.365, 2.1],
  [2.145, 2.375],
];

/** The leaf in the middle, which is the one that opens, and those at its sides, as shares of the width. */
export const LEAF_SHARES = { middle: 0.64, side: 0.18 };

/** How far the rails stand out from the boards. */
const RAIL_OUT = 0.026;

/** Thickness of a leaf without its rails. */
const LEAF_THICK = 0.03;

/** The hinges: metres above the threshold. */
const HINGE_LEVELS = [0.22, 1.12, 2.03];

/** The materials, made when the door is hung. */
let oakMaterials = null;

/** The grain of oak, with dark pores, in shades of grey. */
function oakGrain() {
  const next = createRandom(1927);
  const map = canvasTexture(256, 512, (c, width, height) => {
    c.fillStyle = '#d2d2d2';
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < 1500; i++) {
      c.fillStyle =
        next() < 0.6 ? `rgba(60,50,45,${0.06 + next() * 0.2})` : `rgba(255,250,240,${next() * 0.2})`;
      c.fillRect(next() * width, next() * height - 40, 0.6 + next() * 1.6, 20 + next() * 130);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 1.1);
  map.anisotropy = 4;
  return map;
}

/** Carved oak from the hollows, where it is almost black, to the letters, which are worn pale. */
function wornCarving() {
  return canvasTexture(4, 128, (c, width, height) => {
    const tone = c.createLinearGradient(0, height, 0, 0);
    tone.addColorStop(0, '#2a1a12');
    tone.addColorStop(0.25, '#4a3021');
    tone.addColorStop(0.46, '#6b4a35');
    tone.addColorStop(0.53, '#9c7655');
    tone.addColorStop(0.62, '#87654a');
    tone.addColorStop(1, '#7d5c43');
    c.fillStyle = tone;
    c.fillRect(0, 0, width, height);
  });
}

/** The oak in the light, in the mouldings where it is darker, the carvings, and the iron. */
function doorMaterials() {
  if (oakMaterials) return oakMaterials;
  const map = oakGrain();
  const oak = (color) => standardMaterial({ map, color, roughness: 0.5, side: 2 });
  oakMaterials = {
    boards: oak('#7d452c'),
    rails: oak('#6c3923'),
    mouldings: oak('#4c2b1d'),
    groove: paint('#24150f'),
    carving: standardMaterial({ map: wornCarving(), roughness: 0.6 }),
    iron: paint('#25282a', { metalness: 0.45, roughness: 0.6 }),
    brass: paint('#b3a070', { metalness: 0.5, roughness: 0.4 }),
    bronze: paint('#4b4a3c', { metalness: 0.45, roughness: 0.42 }),
  };
  return oakMaterials;
}

/**
 * A panel: a moulding that slopes in from the rails, a groove, and a field of boards that stands out a little.
 *
 * @param {Object} build - builder; X to the right, and Z out from the door
 * @param {number[]} edges - left, right, lower and upper edge
 * @param {number} boards - number of boards in the field
 */
function joinPanel(build, [left, right, low, high], boards) {
  const { boards: oak, mouldings, groove } = doorMaterials();
  const inset = (by) => [left + by, right - by, low + by, high - by];
  const wide = Math.min(0.036, (right - left) * 0.2);
  build.add(slopes(inset(0), RAIL_OUT + 0.008, inset(wide * 0.35), RAIL_OUT + 0.008), mouldings, 0, 0, 0);
  build.add(slopes(inset(wide * 0.35), RAIL_OUT + 0.008, inset(wide), 0.004), mouldings, 0, 0, 0);
  const [from, to, foot, top] = inset(wide + 0.008);
  build.add(slopes(inset(wide), 0.004, [from, to, foot, top], 0.012), oak, 0, 0, 0);
  const size = (to - from) / boards;
  for (let i = 0; i < boards; i++)
    build.box(size - 0.003, top - foot, 0.012, oak, from + (i + 0.5) * size, foot, 0.006);
  if (boards > 1) build.box(to - from, top - foot, 0.004, groove, (from + to) / 2, foot, 0.005);
}

/**
 * Lets a builder be used from the back of a door.
 *
 * @param {Object} build - builder; X to the right, and Z out from the door
 */
const fromBehind = (build) => ({
  box: (wide, high, deep, material, X, y, Z) => build.box(wide, high, deep, material, -X, y, -LEAF_THICK - Z),
  add: (geometry, material, X, y, Z) => build.add(geometry, material, -X, y, -LEAF_THICK - Z, 0, Math.PI),
});

/**
 * One face of a leaf, with its five rows of panels.
 *
 * @param {Object} build - builder; X to the right, and Z out from the door
 * @param {number[]} sides - left and right side
 * @param {number} tall - height
 * @param {number} stile - width of the wood at the sides of the panels
 * @param {boolean} isMiddle - the leaf in the middle has three boards in its large panels
 */
function joinFace(build, [left, right], tall, stile, isMiddle) {
  const { rails, mouldings } = doorMaterials();
  const middle = (left + right) / 2;
  for (const u of [left + stile / 2, right - stile / 2])
    build.box(stile, tall, RAIL_OUT, rails, u, 0, RAIL_OUT / 2);
  const edges = [0, ...PANEL_ROWS.flat(), tall];
  for (let i = 0; i < edges.length; i += 2) {
    const [low, high] = [edges[i], edges[i + 1]];
    build.box(right - left - 2 * stile, high - low, RAIL_OUT, rails, middle, low, RAIL_OUT / 2);
    // a rounded bead lies along the rails between the panels
    if (i && i < edges.length - 2)
      build.box(right - left - 2 * stile, 0.018, 0.02, mouldings, middle, (low + high) / 2 - 0.009, RAIL_OUT);
  }
  PANEL_ROWS.forEach(([low, high], row) =>
    joinPanel(build, [left + stile, right - stile, low, high], isMiddle && row % 2 ? 3 : 1),
  );
}

/**
 * A leaf. It has the same panels on both sides.
 *
 * @param {Object} build - builder; X to the right, and Z out from the door
 * @param {number[]} sides - left and right side
 * @param {number} tall - height
 * @param {number} stile - width of the wood at the sides of the panels
 * @param {boolean} isMiddle - is it the leaf in the middle?
 */
function joinLeaf(build, [left, right], tall, stile, isMiddle) {
  build.box(right - left, tall, LEAF_THICK, doorMaterials().rails, (left + right) / 2, 0, -LEAF_THICK / 2);
  joinFace(build, [left, right], tall, stile, isMiddle);
  joinFace(fromBehind(build), [-right, -left], tall, stile, isMiddle);
}

/**
 * The long hinges of black iron.
 *
 * @param {Object} build - builder; X to the right, and Z out from the door
 * @param {number} right - where they sit
 */
function driveHinges(build, right) {
  for (const level of HINGE_LEVELS)
    build.add(
      new THREE.CylinderGeometry(0.009, 0.009, 0.2, 8),
      doorMaterials().iron,
      right,
      level,
      RAIL_OUT + 0.012,
    );
}

/**
 * The leaf that opens. It lies along X from its hinge, which is to the right for the one who comes.
 *
 * @param {Object} build - builder of the leaf
 * @param {number} wide - width, negative since the leaf lies to the left of its hinge
 * @param {number} tall - height
 */
export function buildMiddleLeaf(build, wide, tall) {
  const { carving, bronze, brass, iron } = doorMaterials();
  joinLeaf(build, [wide, 0], tall, 0.055, true);
  build.add(withWear(figureShape('door-shield')), carving, wide / 2, 1.75, 0.012);
  build.add(withWear(figureShape('door-monogram')), carving, wide / 2, 0.74, 0.012);
  build.add(figureShape('dolphin-handle'), bronze, wide + 0.135, 1.265, 0.012);
  // inside there are no shields, and the handle is plain
  build.box(0.12, 0.022, 0.026, brass, wide + 0.15, 1.24, -LEAF_THICK - 0.075);
  build.box(0.024, 0.024, 0.06, brass, wide + 0.1, 1.24, -LEAF_THICK - 0.045);
  build.box(0.04, 0.2, 0.012, iron, wide + 0.1, 1.12, -LEAF_THICK - 0.016);
}

/**
 * The narrow leaves at both sides, which stay shut, with the frame around the door.
 *
 * @param {Object} front - from fromTheWest
 * @param {number} half - half the width of the door
 * @param {number} low - the threshold
 * @param {number} tall - height
 */
export function buildSideLeaves(front, half, low, tall) {
  const { rails } = doorMaterials();
  const wide = 2 * half * LEAF_SHARES.side;
  const build = {
    box: (w, h, d, material, X, y, Z) => front.box(w, h, d, material, X, y + low, Z),
    add: (geometry, material, X, y, Z, turnX, turn) => front.add(geometry, material, X, y + low, Z, turn),
  };
  joinLeaf(build, [-half, -half + wide], tall, 0.04, false);
  joinLeaf(build, [half - wide, half], tall, 0.04, false);
  for (const u of [-half + 0.008, half - wide, half - 0.008]) driveHinges(build, u);
  build.box(2 * half, 0.03, 0.075, rails, 0, tall - 0.004, 0);
}

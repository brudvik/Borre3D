/**
 * @file Hulls of large ships with straight sides: a red bottom, painted sides, a deck, and a rail along the edge.
 */
import { paint } from '../../core/materials.js';
import { buildGeometry } from '../../core/meshes.js';

/** How many pieces a hull has along its length. */
const HULL_PIECES = 40;

/** Red paint against rust and growth, below the water. */
export const SHIP_BOTTOM = paint('#6b3129', { roughness: 0.8 });

/** White paint of houses, masts and rails. */
export const SHIP_WHITE = paint('#dddcd4', { roughness: 0.6 });

/** Dark glass in the rows of windows. */
export const CABIN_GLASS = paint('#2b3438', { roughness: 0.25, metalness: 0.2 });

/**
 * How full the hull is at a place: 1 where the sides are straight, 0 at the stem.
 *
 * @param {number} way - how far in from the end, as a share of the tapered part
 * @param {number} sharp - low for a full end, high for a sharp one
 */
const fullness = (way, sharp) => (way >= 1 ? 1 : (1 - (1 - Math.max(0, way)) ** 2) ** sharp);

/**
 * The shape of a hull, with its bow towards X and its keel at height 0.
 *
 * @param {Object} size - `long`, `beam`, `depth`; `water`, the height where the red bottom ends; `bow` and `stern`, the
 *   tapered shares of the length; `rake`, how far the bow leans out; `sheer`, how much the deck rises at both ends; and
 *   `counter`, how far the stern hangs out
 * @returns {{halfAt: Function, topAt: Function, skin: Function}} half the width of the deck and its height at X, and a
 *   function that makes the surface between two heights, given as shares of the depth
 */
export function shipShape(size) {
  const { long, beam, depth, bow = 0.25, stern = 0.2, rake = 5, sheer = [0.6, 2], counter = 6 } = size;
  const rise = (s) => sheer[0] * Math.max(0, 1 - s * 2.5) ** 2 + sheer[1] * Math.max(0, s * 2.5 - 1.5) ** 2;
  const half = (s, t) => {
    const ahead = fullness((1 - s) / bow, 1.15 - 0.65 * t);
    const behind = fullness((s + 0.012 * t) / stern, 1.5 - 1.1 * t ** 1.5);
    const bilge = t < 0.16 ? (1 - (1 - t / 0.16) ** 2) ** 0.5 * 0.12 + 0.88 : 1;
    return (beam / 2) * ahead * behind * bilge;
  };
  const pointAt = (s, t) => {
    const back = -long / 2 + counter * (1 - t) ** 1.6;
    const front = long / 2 - rake * (1 - t) ** 0.8;
    return [back + (front - back) * s, t * (depth + rise(s)), half(s, t)];
  };
  const skin = (from, to, rows) => {
    const [positions, uvs] = [[], []];
    for (let i = 0; i < HULL_PIECES; i++)
      for (let k = 0; k < rows; k++) {
        const [t0, t1] = [k, k + 1].map((n) => from + ((to - from) * n) / rows);
        const [s0, s1] = [i / HULL_PIECES, (i + 1) / HULL_PIECES];
        const corners = [pointAt(s0, t0), pointAt(s1, t0), pointAt(s1, t1), pointAt(s0, t1)];
        for (const e of [-1, 1]) {
          const order = e > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
          for (const n of order) {
            const [X, Y, Z] = corners[n];
            positions.push(X, Y, e * Z);
            uvs.push(X, Y);
          }
        }
      }
    return buildGeometry(positions, uvs);
  };
  const shareAt = (X) => Math.min(1, Math.max(0, (X + long / 2) / long));
  return { halfAt: (X) => half(shareAt(X), 1), topAt: (X) => depth + rise(shareAt(X)), skin };
}

/**
 * Builds a hull with a deck and a rail.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} keel - height of the keel in the measures of the builder
 * @param {Object} size - see `shipShape`
 * @param {{side: THREE.Material, deck: THREE.Material, rail: boolean}} looks - the paint, and whether it has a rail
 * @returns {{halfAt: Function, deckAt: Function}} half the width of the deck at X, and its height there
 */
export function buildShipHull(build, keel, size, { side, deck, rail = true }) {
  const { long, water, depth } = size;
  const shape = shipShape(size);
  const split = water / depth;
  build.add(shape.skin(0, split, 7), SHIP_BOTTOM, 0, keel, 0);
  build.add(shape.skin(split, 1, 5), side, 0, keel, 0);
  const places = Array.from({ length: HULL_PIECES + 1 }, (_, i) => -long / 2 + (long * i) / HULL_PIECES);
  const deckAt = (X) => keel + shape.topAt(X);
  for (let i = 0; i < HULL_PIECES; i++) {
    const [a, b] = [places[i], places[i + 1]];
    const [p, q] = [shape.halfAt(a), shape.halfAt(b)];
    const [low, high] = [deckAt(a), deckAt(b)];
    build.face(deck, [a, low, p], [b, high, q], [b, high, -q], [a, low, -p]);
    if (rail) railPiece(build, [a, low, p], [b, high, q]);
  }
  // the flat stern
  const end = shape.halfAt(places[0]);
  if (end > 0.2) {
    const [back, top] = [places[0] + 0.02, deckAt(places[0])];
    build.face(side, [back, top, -end], [back, keel + depth * 0.72, 0], [back, top, end]);
  }
  for (let X = -long / 2; X < long / 2; X += long / 8) {
    const half = Math.min(shape.halfAt(X + 1), shape.halfAt(X + long / 8 - 1));
    if (half > 1) build.obstruct(X + long / 16, 0, long / 16, half, keel, deckAt(X) + 1);
  }
  return { halfAt: shape.halfAt, deckAt };
}

/**
 * One piece of the rail along the edge of a deck, on both sides.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} from - X, height and half the width where it begins
 * @param {number[]} to - the same where it ends
 */
function railPiece(build, from, to) {
  for (const e of [-1, 1]) {
    const [a, b] = [from, to].map(([X, Y, Z]) => [X, Y, e * Math.max(0, Z - 0.15)]);
    for (const up of [0.55, 1.05])
      layBar(build, SHIP_WHITE, [a[0], a[1] + up, a[2]], [b[0], b[1] + up, b[2]], 0.06);
    build.box(0.06, 1.05, 0.06, SHIP_WHITE, a[0], a[1], a[2]);
  }
}

/**
 * Lays a straight bar from one point to another.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - its paint
 * @param {number[]} from - X, height and Z
 * @param {number[]} to - X, height and Z
 * @param {number} thick - metres
 */
export function layBar(build, material, [x0, y0, z0], [x1, y1, z1], thick) {
  const [dx, dy, dz] = [x1 - x0, y1 - y0, z1 - z0];
  const long = Math.hypot(dx, dy, dz);
  const bar = new THREE.BoxGeometry(long, thick, thick);
  bar.rotateZ(Math.asin(dy / long)).rotateY(Math.atan2(-dz, dx));
  build.add(bar, material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
}

/**
 * Builds a house on a ship in several decks, with a row of windows in each and a narrow walkway round it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} house - `at`, its middle along the ship, `long`, `wide`, `base`, the height of the deck it stands on,
 *   `decks`, how many it has, and `wings`, the width of the bridge on top
 * @param {THREE.Material} [wall] - its paint
 * @returns {number} the height of its roof
 */
export function buildShipHouse(build, { at, long, wide, base, decks, wings = 0 }, wall = SHIP_WHITE) {
  const high = 2.6;
  for (let i = 0; i < decks; i++) {
    const less = i * 0.9;
    const [l, w, low] = [long - less, wide - less * 1.4, base + i * high];
    build.box(l, high, w, wall, at, low, 0);
    build.box(l + 1.4, 0.12, w + 1.6, wall, at, low + high - 0.1, 0);
    const isBridge = wings > 0 && i == decks - 1;
    const pane = isBridge ? [1, 0.9] : [0.5, 0.5];
    const up = low + (isBridge ? 1.2 : 1.3);
    const count = Math.max(2, Math.floor(w / (isBridge ? 1.5 : 2.6)));
    for (let n = 0; n < count; n++) {
      const Z = -w / 2 + ((n + 0.5) * w) / count;
      for (const e of [-1, 1]) build.box(0.06, pane[1], pane[0], CABIN_GLASS, at + (e * l) / 2, up, Z);
    }
    for (let X = -l / 2 + 1.3; X < l / 2 - 0.6; X += 2.6)
      for (const e of [-1, 1]) build.box(pane[0], pane[1], 0.06, CABIN_GLASS, at + X, up, (e * w) / 2);
  }
  const roof = base + decks * high;
  if (wings) {
    build.box(3.4, 0.15, wings, wall, at + long / 2 - 2, roof - high, 0);
    for (const e of [-1, 1]) build.box(3.4, 1.1, 0.08, wall, at + long / 2 - 2, roof - high, (e * wings) / 2);
    build.box(0.08, 1.1, wings, wall, at + long / 2 - 0.3, roof - high, 0);
  }
  return roof;
}

/**
 * Raises a round mast or funnel.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - its paint
 * @param {number[]} place - X, the height of its foot, and Z
 * @param {number[]} size - its height, and its thickness at the foot and at the top
 * @param {number} [lean] - how far it leans back, in radians
 */
export function raiseShipMast(build, material, [X, Y, Z], [high, thick, top = thick], lean = 0) {
  const post = new THREE.CylinderGeometry(top / 2, thick / 2, high, 12);
  build.add(post, material, X - (Math.sin(lean) * high) / 2, Y + high / 2, Z, 0, 0, lean);
}

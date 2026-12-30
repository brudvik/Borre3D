/**
 * @file The two road bridges over the railway: cast decks between walls of stone.
 *
 * Length, width and slant are measured in the aerial photo of 18 May 1964. At Skoppum, Widerøe's photo BK-4527 from
 * 1956 shows a light, slightly arched deck with broad kerbs, railings and posts at the ends. Where Sandeveien goes over
 * the Horten line, the aerial photo shows the same surface as on the road, a low, closed parapet over the track, and
 * single low stones beside the road. They are light in Widerøe's photo 7618 from 1936. The beams and the concrete below
 * both bridges are assumed.
 */
import { DECK_BEARING, DECK_JOINT, deckRise } from '../core/bridges.js';
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { buildBankWalls } from './bank-walls.js';

/** Width and height of the kerbs in metres. */
const DECK_KERB = [0.5, 0.35];

/** From the road down to the underside of the slab, and of the beams that carry it. */
const SLAB_AND_BEAM = [0.26, 0.55];

/** Top of the handrail above the road. */
const HANDRAIL = 1.15;

/** Straight pieces of the arched deck. */
const PIECES = 14;

/** Metres between the bars of the railings. Every other bar is a post. */
const BAR_SPACING = 0.4;

/** The light, worn concrete of the deck. */
const DECK_CONCRETE = paint('#aeaa9e', { kind: STONE.concrete });

/** The kerbs, beams and end posts. */
const EDGE_CONCRETE = paint('#a8a499', { kind: STONE.concrete });

/** The road where it lies on the wall behind the deck. */
const ROAD_JOINT = paint('#68635a', { kind: STONE.concrete });

/** Thickness of a parapet, and how far its top stands out, in metres. */
const PARAPET = [0.24, 0.03];

/** Width and height of the stones beside the road in metres. */
const GUARD_STONE = [0.36, 0.7];

/** The stones beside the road, once painted white. */
const WORN_WHITE = paint('#c9c6bb', { kind: STONE.concrete });

/** The painted iron of the railings. */
const RAILING_IRON = paint('#5d625f');

/** The handrail, worn bright. */
const HANDRAIL_IRON = paint('#a3a7a2');

/**
 * The worn, grainy asphalt of the road, for the deck. One copy of the picture covers two metres.
 */
function deckAsphalt() {
  const draw = createRandom(1964);
  const map = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#6d6860';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 15000; i++) {
      c.fillStyle = draw() < 0.5 ? 'rgba(52,48,43,.24)' : 'rgba(214,206,192,.2)';
      const size = 2 + draw() * 4;
      c.fillRect(draw() * w, draw() * h, size, size);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(0.5, 0.5);
  return standardMaterial({ map, roughness: 1 });
}

/**
 * Places on the deck, from the share of the way across the track. The ends are parallel to the track.
 *
 * @param {Object} bridge - from SCENE.bridges
 * @returns {Function} from the share, -1 to 1, the metres across the deck and the height above the road to a point
 */
function deckPlaces(bridge) {
  const turn = bridge.across - bridge.below;
  const reach = (bridge.clear + DECK_BEARING) * Math.sign(Math.sin(turn));
  return (share, Z, height) => [
    (share * reach + Z * Math.cos(turn)) / Math.sin(turn),
    height + deckRise(bridge, share),
    Z,
  ];
}

/**
 * A beam, slab or kerb that follows the arch from one end to the other.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Function} place - from deckPlaces
 * @param {THREE.Material} material - concrete
 * @param {number[]} sides - its two sides, metres across the deck, the lowest first
 * @param {number[]} heights - its underside and its top above the road
 */
function addArched(build, place, material, [left, right], [low, high]) {
  for (let i = 0; i < PIECES; i++) {
    const [a, b] = [(2 * i) / PIECES - 1, (2 * i + 2) / PIECES - 1];
    const corners = (Z, height) => [place(a, Z, height), place(b, Z, height)];
    const [topLeft, topRight] = [corners(left, high), corners(right, high)];
    const [footLeft, footRight] = [corners(left, low), corners(right, low)];
    build.face(material, topRight[0], topRight[1], topLeft[1], topLeft[0]);
    build.face(material, footLeft[0], footLeft[1], footRight[1], footRight[0]);
    build.face(material, footRight[0], footRight[1], topRight[1], topRight[0]);
    build.face(material, topLeft[0], topLeft[1], footLeft[1], footLeft[0]);
  }
}

/**
 * A railing: a handrail and two thin rails with upright bars.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Function} place - from deckPlaces
 * @param {number} Z - metres across the deck
 * @param {number} long - length of the deck in metres
 */
function addIronRailing(build, place, Z, long) {
  const count = Math.round(long / BAR_SPACING / 2) * 2;
  for (let i = 0; i <= count; i++) {
    const [X, foot] = place((2 * i) / count - 1, Z, DECK_KERB[1]);
    const thick = i % 2 ? 0.022 : 0.05;
    build.box(thick, HANDRAIL - DECK_KERB[1], thick, RAILING_IRON, X, foot, Z);
  }
  for (let i = 0; i < PIECES; i++) {
    const [from, to] = [place((2 * i) / PIECES - 1, Z, 0), place((2 * i + 2) / PIECES - 1, Z, 0)];
    const [middle, foot] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    const tilt = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const piece = Math.abs(to[0] - from[0]) + 0.02;
    for (const height of [0.6, 0.87])
      build.box(piece, 0.03, 0.03, RAILING_IRON, middle, foot + height, Z, 0, 0, tilt);
    build.box(piece, 0.07, 0.08, HANDRAIL_IRON, middle, foot + HANDRAIL - 0.04, Z, 0, 0, tilt);
  }
}

/**
 * The iron railings of a bridge, with a post of concrete at each end.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Function} place - from deckPlaces
 * @param {Object} bridge - from SCENE.bridges
 * @param {number} side - 1 or -1
 */
function addRailingWithPosts(build, place, { across, below, clear, halfWidth }, side) {
  const long = (2 * (clear + DECK_BEARING)) / Math.abs(Math.sin(across - below));
  addIronRailing(build, place, side * (halfWidth - 0.15), long);
  for (const end of [-1, 1]) {
    const Z = side * (halfWidth - 0.25);
    const [X] = place(end, Z, 0);
    const out = X + 0.27 * Math.sign(X - place(0, Z, 0)[0]);
    build.box(0.5, HANDRAIL + 1.1, 0.5, EDGE_CONCRETE, out, -1.1, Z);
    build.box(0.6, 0.1, 0.6, DECK_CONCRETE, out, HANDRAIL, Z);
  }
}

/**
 * A low, closed parapet with a light top, from wall to wall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Function} place - from deckPlaces
 * @param {Object} bridge - from SCENE.bridges
 * @param {number} side - 1 or -1
 */
function addParapet(build, place, { halfWidth, parapet }, side) {
  const [thick, out] = PARAPET;
  const Z = side * (halfWidth - thick / 2 - out);
  const [from, to] = [place(-1, Z, 0)[0], place(1, Z, 0)[0]];
  const [middle, long] = [(from + to) / 2, Math.abs(to - from)];
  build.box(long, parapet, thick, EDGE_CONCRETE, middle, 0, Z);
  build.box(long + 2 * out, 0.09, thick + 2 * out, WORN_WHITE, middle, parapet, Z);
}

/**
 * Low stones beside the road, where the bank falls off.
 *
 * @param {Object} bridge - from SCENE.bridges
 */
function buildGuardStones({ across, guardStones = [] }) {
  const [wide, high] = GUARD_STONE;
  for (const [x, y] of guardStones) {
    const build = createBuilder(x, y, groundHeight(x, y), across);
    build.box(wide, high + 0.4, wide, WORN_WHITE, 0, -0.4, 0);
    build.box(wide - 0.1, 0.06, wide - 0.1, WORN_WHITE, 0, high, 0);
    build.finish();
  }
}

/**
 * Builds the bridge.
 *
 * @param {Object} bridge - from SCENE.bridges, with `halfWidth`, and with `camber` or `parapet`
 * @param {THREE.Material} stone - dressed stone
 */
export function buildConcreteBridge(bridge, stone) {
  buildBankWalls(bridge, stone, SLAB_AND_BEAM[1]);
  buildGuardStones(bridge);
  const { at, across, upper, halfWidth, clear, parapet } = bridge;
  const build = createBuilder(...at, upper, across);
  const place = deckPlaces(bridge);
  const [slab, beam] = SLAB_AND_BEAM;
  const asphalt = parapet && deckAsphalt();
  const [kerb, kerbHeight] = parapet ? [PARAPET[0], 0] : DECK_KERB;
  const inner = halfWidth - kerb;
  // in two halves, because a flat face across the middle has no width in the picture
  addArched(build, place, asphalt || DECK_CONCRETE, [-inner, 0], [-slab, 0]);
  addArched(build, place, asphalt || DECK_CONCRETE, [0, inner], [-slab, 0]);
  for (const end of [-1, 1]) {
    // the arch is level at the ends, and so is the road that meets it
    const behind = 1 + DECK_JOINT / (clear + DECK_BEARING);
    for (const [left, right] of [
      [-halfWidth, 0],
      [0, halfWidth],
    ]) {
      const corners = [
        [end, left],
        [end * behind, left],
        [end * behind, right],
        [end, right],
      ].map(([share, Z]) => [place(share, Z, 0)[0], 0.006, Z]);
      build.face(asphalt || ROAD_JOINT, ...(end > 0 ? corners.reverse() : corners));
    }
  }
  for (const side of [-1, 1]) {
    const edge = [side * inner, side * halfWidth].sort((a, b) => a - b);
    addArched(build, place, EDGE_CONCRETE, edge, [-beam, kerbHeight]);
    addArched(build, place, EDGE_CONCRETE, [side * 0.9 - 0.18, side * 0.9 + 0.18], [-beam, -slab]);
    const addEdge = parapet ? addParapet : addRailingWithPosts;
    addEdge(build, place, bridge, side);
  }
  build.finish();
}

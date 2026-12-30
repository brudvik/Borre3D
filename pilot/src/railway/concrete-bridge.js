/**
 * @file The road bridge over the main line at Skoppum: a cast, slightly arched deck between walls of stone.
 *
 * Its length, width and slant are measured in the aerial photo of 18 May 1964. Widerøe's photo BK-4527 from 1956 shows
 * the light deck, the broad kerbs, the railings and the posts at the ends. The beams and the walls below are assumed.
 */
import { DECK_BEARING, DECK_JOINT, deckRise } from '../core/bridges.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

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

/** Metres of wall in each piece of the sloping tops. */
const WALL_PIECE = 0.5;

/** The light, worn concrete of the deck. */
const DECK_CONCRETE = paint('#aeaa9e', { kind: STONE.concrete });

/** The kerbs, beams and end posts. */
const EDGE_CONCRETE = paint('#a8a499', { kind: STONE.concrete });

/** The road where it lies on the wall behind the deck. */
const ROAD_JOINT = paint('#68635a', { kind: STONE.concrete });

/** From the face of a wall to where the bank behind it has its full height. */
const BEHIND_WALL = 1.4;

/** The earth between the coping and the bank. */
const BANK_EARTH = paint('#5f5b40', { side: 2 });

/** The coping of the walls, seen from both sides. */
const COPING = paint('#7f7b71', { kind: STONE.concrete, side: 2 });

/** The painted iron of the railings. */
const RAILING_IRON = paint('#5d625f');

/** The handrail, worn bright. */
const HANDRAIL_IRON = paint('#a3a7a2');

/**
 * Places on the deck, from the share of the way across the track. The ends are parallel to the track.
 *
 * @param {Object} bridge - from SCENE.bridges
 * @returns {Function} from the share, -1 to 1, the metres across the deck and the height above the road to a point
 */
function deckPlaces(bridge) {
  const turn = bridge.across - bridge.below;
  const reach = bridge.clear + DECK_BEARING;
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
 * The walls that carry the deck and hold back the bank on both sides of it. Their tops slope down with the bank.
 *
 * @param {Object} bridge - from SCENE.bridges
 * @param {THREE.Material} stone - dressed stone
 */
function buildBankWalls(bridge, stone) {
  const { at, below, across, level, upper, clear, reach, halfWidth } = bridge;
  const build = createBuilder(...at, level, below);
  const [cos, sin] = [Math.cos(below), Math.sin(below)];
  const turn = across - below;
  for (const side of [-1, 1]) {
    // Z is to the right of the track, and the slant moves the deck along it
    const middle = (-side * clear) / Math.tan(turn);
    const half = halfWidth / Math.abs(Math.sin(turn));
    const ground = (along) => {
      const beside = (clear + BEHIND_WALL + 0.1) * side;
      return groundHeight(at[0] + cos * along + sin * beside, at[1] + sin * along - cos * beside);
    };
    const top = (along) => {
      const past = Math.abs(along - middle) - half;
      if (past < 0) return upper - SLAB_AND_BEAM[1] - level;
      const slope = upper - level - 0.02 - Math.max(0, past - 0.4);
      return Math.max(-0.5, Math.min(slope, ground(along) + 0.12 - level));
    };
    const [front, back, lip, inside] = [
      clear * side,
      (clear + BEHIND_WALL) * side,
      (clear - 0.05) * side,
      (clear + 0.5) * side,
    ];
    const cuts = [middle - half, middle - half - 0.001, middle + half, middle + half + 0.001];
    for (let along = -reach - 2; along <= reach + 2; along += WALL_PIECE) cuts.push(along);
    cuts.sort((a, b) => a - b);
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = [cuts[i - 1], cuts[i]];
      const [A, B] = [top(a), top(b)];
      if (Math.max(A, B) < -0.4) continue;
      build.face(stone, [a, -0.6, front], [b, -0.6, front], [b, B, front], [a, A, front]);
      build.face(stone, [a, -0.6, back], [b, -0.6, back], [b, B, back], [a, A, back]);
      const isUnderDeck = a >= middle - half && b <= middle + half;
      if (isUnderDeck) {
        build.face(stone, [a, A, front], [b, B, front], [b, B, back], [a, A, back]);
        continue;
      }
      // a coping of concrete
      const [low, high] = [-0.02, 0.09];
      build.face(
        COPING,
        [a, A + high, lip],
        [b, B + high, lip],
        [b, B + high, inside],
        [a, A + high, inside],
      );
      build.face(BANK_EARTH, [a, A, inside], [b, B, inside], [b, B - 0.1, back], [a, A - 0.1, back]);
      build.face(COPING, [a, A + low, lip], [b, B + low, lip], [b, B + high, lip], [a, A + high, lip]);
      build.face(COPING, [a, A + low, lip], [b, B + low, lip], [b, B + low, front], [a, A + low, front]);
    }
  }
  build.finish();
}

/**
 * Builds the bridge.
 *
 * @param {Object} bridge - from SCENE.bridges, with `halfWidth` and `camber`
 * @param {THREE.Material} stone - dressed stone
 */
export function buildConcreteBridge(bridge, stone) {
  buildBankWalls(bridge, stone);
  const { at, across, below, upper, halfWidth, clear } = bridge;
  const build = createBuilder(...at, upper, across);
  const place = deckPlaces(bridge);
  const [slab, beam] = SLAB_AND_BEAM;
  const inner = halfWidth - DECK_KERB[0];
  addArched(build, place, DECK_CONCRETE, [-inner, inner], [-slab, 0]);
  for (const end of [-1, 1]) {
    // the arch is level at the ends, and so is the road that meets it
    const behind = 1 + DECK_JOINT / (clear + DECK_BEARING);
    const corners = [
      [end, -halfWidth],
      [end * behind, -halfWidth],
      [end * behind, halfWidth],
      [end, halfWidth],
    ].map(([share, Z]) => [place(share, Z, 0)[0], -0.005, Z]);
    build.face(ROAD_JOINT, ...(end * Math.sin(across - below) > 0 ? corners.reverse() : corners));
  }
  for (const side of [-1, 1]) {
    const edge = [side * inner, side * halfWidth].sort((a, b) => a - b);
    addArched(build, place, EDGE_CONCRETE, edge, [-beam, DECK_KERB[1]]);
    addArched(build, place, EDGE_CONCRETE, [side * 0.9 - 0.18, side * 0.9 + 0.18], [-beam, -slab]);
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
  build.finish();
}

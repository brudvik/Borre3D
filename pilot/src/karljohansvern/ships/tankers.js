/**
 * @file The two tankers at the naval yard on the day of the aerial photo: HARRY BORTHEN, being finished in the
 * large dock, and an older tanker at the west quay. Their places and lengths are measured in that photo.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { lineBetween } from '../../horten/canal-moorings.js';
import {
  SHIP_BOTTOM,
  SHIP_WHITE,
  buildShipHouse,
  buildShipHull,
  layBar,
  raiseShipMast,
} from './ship-hull.js';

/** Paint of the tankers: new primer, black sides, decks, pipes and funnels. */
const TANKER_LOOKS = {
  primer: paint('#7f858a', { roughness: 0.75 }),
  black: paint('#2e2f31', { roughness: 0.6 }),
  deck: paint('#7a5146', { roughness: 0.9 }),
  greyDeck: paint('#85847e', { roughness: 0.9 }),
  pipe: paint('#8d4a3a', { roughness: 0.7 }),
  funnel: paint('#b9b5a6', { roughness: 0.6 }),
};

/** The tankers: stern and bow in metres east and north, the height of the keel, the hull and what stands on it. */
const TANKERS = [
  {
    ends: [
      [1694, 5275],
      [1773.6, 5061.4],
    ],
    keel: -7.5,
    hull: {
      long: 229,
      beam: 31.2,
      depth: 17,
      water: 12.5,
      bow: 0.2,
      stern: 0.2,
      rake: 6,
      sheer: [0.4, 1.4],
      counter: 9,
    },
    side: 'primer',
    deck: 'deck',
    bridge: { at: 20, long: 19, wide: 27, decks: 4, wings: 31 },
    poop: { to: -61, high: 2.6, house: { at: -76, long: 27, wide: 24, decks: 3, wings: 0 } },
    bow: 84,
    funnel: [-80, 10, 6],
    posts: [-19, 62],
  },
  {
    ends: [
      [1719.5, 4733.5],
      [1636, 4869],
    ],
    keel: -5.2,
    hull: {
      long: 159,
      beam: 20.7,
      depth: 12,
      water: 8.4,
      bow: 0.24,
      stern: 0.24,
      rake: 5,
      sheer: [0.8, 2],
      counter: 7,
    },
    side: 'black',
    deck: 'greyDeck',
    bridge: { at: 22, long: 12, wide: 17, decks: 3, wings: 20.5 },
    poop: { to: -42, high: 2.4, house: { at: -56, long: 22, wide: 15, decks: 2, wings: 0 } },
    bow: 60,
    funnel: [-58, 8.5, 4.2],
    posts: [-14, 42],
  },
];

/**
 * Builds a raised end of a ship, which follows the edge of the deck.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{halfAt: Function, deckAt: Function}} hull - from buildShipHull
 * @param {number[]} reach - where it begins and ends along the ship
 * @param {number} high - how much higher it is than the deck
 * @param {{side: THREE.Material, deck: THREE.Material}} looks - its paint
 */
export function raiseShipEnd(build, { halfAt, deckAt }, [from, to], high, { side, deck }) {
  const count = 10;
  const at = (i) => {
    const X = from + ((to - from) * i) / count;
    return [X, deckAt(X), halfAt(X)];
  };
  for (let i = 0; i < count; i++) {
    const [[a, low, p], [b, next, q]] = [at(i), at(i + 1)];
    build.face(deck, [a, low + high, p], [b, next + high, q], [b, next + high, -q], [a, low + high, -p]);
    build.face(side, [a, low, p], [b, next, q], [b, next + high, q], [a, low + high, p]);
    build.face(side, [b, next, -q], [a, low, -p], [a, low + high, -p], [b, next + high, -q]);
    for (const e of [-1, 1])
      layBar(build, SHIP_WHITE, [a, low + high + 1, e * p], [b, next + high + 1, e * q], 0.06);
  }
  const [[a, low, p], [b, next, q]] = [at(0), at(count)];
  build.face(side, [a, low, -p], [a, low, p], [a, low + high, p], [a, low + high, -p]);
  build.face(side, [b, next, q], [b, next, -q], [b, next + high, -q], [b, next + high, q]);
}

/**
 * Lays the pipes, hatches and the raised walkway on the deck of a tanker.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{deckAt: Function}} hull - from buildShipHull
 * @param {{from: number, to: number, beam: number}} reach - where it begins and ends, and the width of the ship
 */
function fillTankDeck(build, { deckAt }, { from, to, beam }) {
  const { pipe, greyDeck } = TANKER_LOOKS;
  const middle = (from + to) / 2;
  const deck = deckAt(middle);
  for (const Z of [-2.2, -1.5, 1.5, 2.2])
    layBar(build, pipe, [from, deck + 0.7, Z], [to, deck + 0.7, Z], 0.32);
  build.box(to - from, 0.1, 1.2, SHIP_WHITE, middle, deck + 2.5, 0);
  for (const Z of [-0.6, 0.6]) layBar(build, SHIP_WHITE, [from, deck + 3.5, Z], [to, deck + 3.5, Z], 0.06);
  for (let X = from + 3; X < to; X += 7) {
    for (const Z of [-0.55, 0.55]) build.box(0.14, 3.5, 0.14, SHIP_WHITE, X, deck, Z);
    for (const Z of [-beam * 0.3, beam * 0.3]) {
      build.add(new THREE.CylinderGeometry(0.75, 0.75, 0.9, 12), greyDeck, X + 2, deck + 0.45, Z);
      build.box(0.25, 0.6, 0.25, pipe, X + 4.5, deck, Z * 0.7);
    }
    layBar(build, pipe, [X + 3.5, deck + 0.5, -beam * 0.38], [X + 3.5, deck + 0.5, beam * 0.38], 0.2);
  }
}

/**
 * Raises two posts with a beam between them, and a boom from each: what the ship lifts hoses with.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{deckAt: Function}} hull - from buildShipHull
 * @param {number} X - where along the ship
 * @param {number} high - height of the posts
 */
function raiseKingPosts(build, { deckAt }, X, high) {
  const deck = deckAt(X);
  for (const Z of [-3.6, 3.6]) {
    raiseShipMast(build, SHIP_WHITE, [X, deck, Z], [high, 0.8, 0.6]);
    layBar(build, SHIP_WHITE, [X + 0.5, deck + 2, Z], [X + high * 0.75, deck + 4.5, Z * 1.5], 0.28);
  }
  layBar(build, SHIP_WHITE, [X, deck + high - 0.6, -3.6], [X, deck + high - 0.6, 3.6], 0.5);
}

/**
 * Builds the two tankers.
 *
 * @param {Map} parts - materials and geometries shared by the ships
 */
export function buildTankers(parts) {
  for (const ship of TANKERS) {
    const { x, y, angle } = lineBetween(ship.ends);
    const build = createBuilder(x, y, 0, angle, parts);
    const looks = { side: TANKER_LOOKS[ship.side], deck: TANKER_LOOKS[ship.deck] };
    const { long, beam } = ship.hull;
    const hull = buildShipHull(build, ship.keel, ship.hull, looks);
    const { bridge, poop, funnel } = ship;
    raiseShipEnd(build, hull, [-long / 2, poop.to], poop.high, looks);
    raiseShipEnd(build, hull, [ship.bow, long / 2 - 0.4], 2.4, looks);
    const after = hull.deckAt(poop.house.at) + poop.high - 0.2;
    const roof = buildShipHouse(build, { ...poop.house, base: after });
    raiseShipMast(
      build,
      TANKER_LOOKS.funnel,
      [funnel[0], roof, 0],
      [funnel[1], funnel[2], funnel[2] * 0.9],
      0.12,
    );
    const top = buildShipHouse(build, { ...bridge, base: hull.deckAt(bridge.at) });
    raiseShipMast(build, SHIP_WHITE, [bridge.at, top, 0], [9, 0.6, 0.3]);
    layBar(build, SHIP_WHITE, [bridge.at, top + 6, -3], [bridge.at, top + 6, 3], 0.2);
    fillTankDeck(build, hull, { from: poop.to, to: bridge.at - bridge.long / 2, beam });
    fillTankDeck(build, hull, { from: bridge.at + bridge.long / 2, to: ship.bow, beam });
    for (const X of ship.posts) raiseKingPosts(build, hull, X, beam * 0.42);
    const fore = hull.deckAt(ship.bow + 8) + 2.4;
    raiseShipMast(build, SHIP_WHITE, [ship.bow + 7, fore, 0], [11, 0.7, 0.35]);
    for (const Z of [-2, 2]) build.box(2.6, 1.3, 1.6, TANKER_LOOKS.greyDeck, ship.bow + 13, fore, Z);
    // the screw and the rudder
    build.box(3.4, beam * 0.26, 0.5, SHIP_BOTTOM, -long / 2 + 3.5, ship.keel + 0.5, 0);
  }
}

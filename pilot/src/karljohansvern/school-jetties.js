/**
 * @file The two jetties in the bay by the school, with the boats that lay there and those drawn up on the fill.
 *
 * All of it is measured in the aerial photo of 18 May 1964. The colours and the kinds of boats are assumed after
 * Widerøe 179712.
 */
import { driveQuayPiles, layQuayDeck, layStoneFill } from '../bastoy/quay-decks.js';
import { createBuilder } from '../core/builder.js';
import { lineBetween } from '../horten/canal-moorings.js';
import { moorBoats } from '../landmarks/harbour-boats.js';

/** The jetties: both ends in metres east and north, the width, and how many piles beside each other. */
const SCHOOL_JETTIES = [
  [[2103, 5057.1], [2061.5, 5089.8], 4, 3],
  [[2062.6, 5089], [2074.5, 5102.6], 4.4, 3],
  [[2177.4, 5080.6], [2152.2, 5104.4], 1.5, 2],
  [[2152.6, 5104.8], [2128.4, 5076.8], 1.6, 2],
];

/** Height of the decks above the sea level of the map. */
const SCHOOL_JETTY_TOP = 1.75;

/** The fill of stone under the land end of the wide jetty: a place on it, metres along it, and half the width. */
const JETTY_ROOT = { at: [2109, 5052.4], degrees: -38.2, span: [-8, 18, 5] };

/** Boats on the water, as for buildBoat in `landmarks/boat-model.js`. */
const SCHOOL_BAY_BOATS = [
  // moored on the outside of the narrow jetty
  [2144.8, 5106.4, 310, 6.4, 0, 'mast'],
  [2135.4, 5097, 312, 7, 1, 'mast'],
  [2130.8, 5091.2, 312, 6.2, 0],
  [2122.4, 5082.6, 318, 7.4, 3, 'cabin'],
  // and on the inside, with the stem to the planks
  [2154.6, 5099.2, 137, 3.8, 0],
  [2152.4, 5097, 142, 5.4, 1],
  [2150.4, 5093.4, 135, 4.8, 4],
  [2147.6, 5091, 140, 7, 0, 'cabin'],
  [2143.8, 5087.4, 130, 5.2, 1],
  [2142.4, 5084, 137, 5.6, 0],
  [2138.8, 5081.2, 133, 5.6, 6],
  [2136.6, 5079.4, 135, 4.8, 0, 'cover'],
  [2135.4, 5076.8, 140, 5.2, 1],
  [2163.4, 5098.6, 335, 4.6, 3],
  // by the wide jetty
  [2070, 5073.6, 72, 7.8, 0, 'cabin'],
  [2063.8, 5083.4, 322, 7, 2, 'cutter'],
  [2076.6, 5097.4, 48, 6, 0],
  [2090.8, 5060.4, 60, 3.6, 4],
];

/** Boats drawn up on the fill. */
const SCHOOL_BOATS_ASHORE = [
  [2199.2, 5106, 76, 6.2, 0, 'cover'],
  [2206, 5102.4, 352, 6.6, 1],
  [2215, 5098, 340, 6, 0],
  [2223, 5111.6, 108, 7, 3, 'cover'],
  [2228.6, 5108.6, 112, 7.4, 0, 'mast'],
  [2237.6, 5102, 358, 6.4, 0, 'tarp'],
  [2237.8, 5095, 330, 6.8, 1],
  [2211.4, 5090.6, 20, 5.4, 4],
];

/**
 * Places along the edges of the jetties where a rope can be tied.
 *
 * @returns {number[][]} metres east and north, and height
 */
function jettyPosts() {
  return SCHOOL_JETTIES.flatMap(([[x0, y0], [x1, y1], wide]) => {
    const long = Math.hypot(x1 - x0, y1 - y0);
    const [ax, ay] = [(x1 - x0) / long, (y1 - y0) / long];
    const count = Math.round(long / 2.5);
    return Array.from({ length: count + 1 }, (_, i) => (i * long) / count).flatMap((u) =>
      [-1, 1].map((e) => [
        x0 + ax * u - (e * ay * wide) / 2,
        y0 + ay * u + (e * ax * wide) / 2,
        SCHOOL_JETTY_TOP,
      ]),
    );
  });
}

/**
 * Builds the jetties and moors the boats.
 *
 * @param {Map} parts - materials and geometries of the naval base
 */
export function buildSchoolJetties(parts) {
  for (const [from, to, wide, piles] of SCHOOL_JETTIES) {
    const { x, y, angle, long } = lineBetween([from, to]);
    const build = createBuilder(x, y, 0, angle, parts);
    const area = [-long / 2, long / 2, -wide / 2, wide / 2];
    layQuayDeck(build, [x, y, angle], area, SCHOOL_JETTY_TOP);
    driveQuayPiles(build, area, SCHOOL_JETTY_TOP, piles);
  }
  const { at, degrees, span } = JETTY_ROOT;
  const place = [...at, (degrees * Math.PI) / 180];
  const root = createBuilder(at[0], at[1], 0, place[2], parts);
  layStoneFill(root, place, span, SCHOOL_JETTY_TOP);
  moorBoats(parts, jettyPosts(), [], SCHOOL_BAY_BOATS, SCHOOL_BOATS_ASHORE);
}

/**
 * @file The three jetties on the west side of Vealøs, and the boats that lay there on 18 May 1964.
 *
 * Lines, widths and boats are from the aerial photo of that day. The heights, the piles and the fenders are assumed.
 */
import { createBuilder } from '../../core/builder.js';
import { driveQuayPiles, layQuayDeck } from '../../bastoy/quay-decks.js';
import { launchBoats } from '../../landmarks/harbour-boats.js';
import { DRIFTWOOD, TARRED, TARRED_POST, addPost } from '../../landmarks/harbour-quay.js';
import { buildNavyLaunch, buildTorpedoBoat } from './torpedo-boats.js';

/** Each piece: metres east and north of its landward and its outer end, the width, and the height of the deck. */
const SQUADRON_JETTIES = [
  // by the concrete quay, with a narrow tip
  [2129.6, 6627.6, 2093, 6600.8, 6.7, 1.75],
  [2092.2, 6600.2, 2087.2, 6596.6, 1.1, 1.6],
  // the longest, from the mole
  [2176, 6567.8, 2111.6, 6505, 4.1, 1.75],
  // the southern, which grows broader
  [2269, 6484, 2247.6, 6466.2, 2.6, 1.7],
  [2248.4, 6467.2, 2219, 6444, 5.4, 1.65],
  [2218.4, 6443.5, 2212.6, 6439.2, 0.9, 1.5],
  // the small landing north on the island
  [2254.6, 6736.6, 2257.8, 6746.6, 1.3, 1.3],
];

/** The torpedo boats: metres east and north of the middle, and the direction of the bow in degrees from east. */
const MOORED_TORPEDO_BOATS = [
  [2100.6, 6624.9, 40.5],
  [2105.6, 6619.4, 36.3],
  [2115.9, 6518.4, 44.5],
  [2124.8, 6508.6, 43],
  [2228.4, 6460.1, 39],
];

/** The launches: metres east and north, direction, length, width, and 1 when a canvas lies over it. */
const MOORED_LAUNCHES = [
  [2112.6, 6607.2, 37, 16.5, 3.9, 0],
  [2109, 6521.6, 46.5, 21.9, 4.4, 0],
  [2136.2, 6536.6, 45.5, 16, 4.5, 1],
  [2228.2, 6444.8, 34, 10.4, 3.1, 1],
];

/** The small boats: as for `buildBoat` in `landmarks/boat-model.js`. */
const SQUADRON_DINGHIES = [
  [2117.7, 6630, 93, 7.8, 0, 'cabin'],
  [2120.5, 6629.2, 76, 6.2, 1, 'tarp'],
  [2243.7, 6458, 37, 8, 2, 'cabin'],
  [2249.2, 6458.8, -62, 4.4, 0],
  [2075.3, 6685.8, 129, 6.4, 1, 'cabin'],
  [2079, 6686.6, 129, 6.6, 0, 'cabin'],
];

/**
 * One piece of a jetty with piles, a kerb along each side, bollards and fenders.
 *
 * @param {number[]} jetty - from SQUADRON_JETTIES
 * @param {Map} parts - materials and geometries shared by the jetties
 */
function raiseSquadronJetty([x0, y0, x1, y1, wide, top], parts) {
  const [long, angle] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
  const build = createBuilder(x0, y0, 0, angle, parts);
  const area = [0, long, -wide / 2, wide / 2];
  layQuayDeck(build, [x0, y0, angle], area, top);
  driveQuayPiles(build, area, top, wide > 3 ? 3 : 2);
  if (wide < 2) return;
  for (const e of [-1, 1]) {
    build.box(long - 0.3, 0.16, 0.18, DRIFTWOOD, long / 2, top, e * (wide / 2 - 0.12));
    for (let X = 4; X < long - 1; X += 4.6) {
      addPost(build, X, e * (wide / 2 + 0.16), top + 0.55, TARRED_POST, 0.13);
      build.box(0.5, 0.9, 0.12, TARRED, X + 2.2, top - 1, e * (wide / 2 + 0.1));
    }
    for (let X = 6; X < long; X += 9) {
      build.add(new THREE.CylinderGeometry(0.13, 0.18, 0.5, 10), TARRED, X, top + 0.25, e * (wide / 2 - 0.5));
      build.add(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 10), TARRED, X, top + 0.52, e * (wide / 2 - 0.5));
    }
  }
}

/** Builds the jetties, and moors the boats of the squadron. */
export function buildTorpedoBoatJetties() {
  const parts = new Map();
  for (const jetty of SQUADRON_JETTIES) raiseSquadronJetty(jetty, parts);
  for (const [x, y, degrees] of MOORED_TORPEDO_BOATS)
    buildTorpedoBoat(createBuilder(x, y, 0, (degrees * Math.PI) / 180, parts));
  for (const [x, y, degrees, long, beam, isCovered] of MOORED_LAUNCHES)
    buildNavyLaunch(createBuilder(x, y, 0, (degrees * Math.PI) / 180, parts), long, beam, !!isCovered);
  createBuilder(0, 0, 0, 0, parts).finish();
  launchBoats(SQUADRON_DINGHIES);
}

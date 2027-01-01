/**
 * @file The timber piers of the navy on Mellomøya and Østøya, and the boats beside them on 18 May 1964.
 *
 * The lines and the widths are from the aerial photo of that day. That the largest stood on dark piles is seen in an
 * oblique photo in colour from Widerøe, 8 June 1967. The heights of the decks and the kinds of the boats are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { driveQuayPiles, layQuayDeck } from '../bastoy/quay-decks.js';
import { driveDolphin } from '../ferry/quay-parts.js';
import { launchBoats } from '../landmarks/harbour-boats.js';
import { DRIFTWOOD, TARRED } from '../landmarks/harbour-quay.js';

/** The piers: metres east and north of both ends along the middle, the width, and the height of the deck. */
const NAVY_PIERS = [
  // the quay on Mellomøya, and its head
  [557.9, 6376, 562, 6329.6, 4.5, 1.9],
  [564.2, 6327.4, 534.5, 6325.2, 4.5, 1.9],
  // the jetty below the overseer's house on Østøya, with a landing across its end, and a narrow one beside it
  [995.7, 6718.6, 995.7, 6698.4, 1.9, 1.5],
  [992, 6696.7, 1001.6, 6696.9, 2.9, 1.5],
  [1000.4, 6712.6, 1002.4, 6701.4, 0.9, 1.1],
  // the western quay of the stores, which bends
  [1273, 6568.6, 1271, 6544.8, 3.6, 1.9],
  [1272.6, 6546.4, 1234.2, 6534.2, 4.4, 1.9],
  // the eastern quay by the dam, with its broad landing
  [1363.4, 6564.6, 1342.9, 6573.4, 4.4, 1.9],
  [1362.6, 6563.6, 1330.6, 6526.2, 4.2, 1.9],
  // the two landings in the north, towards Breiangen
  [1437.4, 7475.4, 1423.6, 7497.8, 1.3, 1.5],
  [1461, 7485.2, 1460.2, 7492.6, 1.4, 1.5],
  // the one on the mainland south of Løvøya; who owned it is not known
  [-523.6, 6954.6, -499.2, 6968, 4.3, 1.7],
];

/** Bundles of piles at the corners of the quays. */
const NAVY_DOLPHINS = [
  [533.2, 6322.6],
  [565.6, 6324.9],
  [1233, 6531.4],
  [1232.4, 6536.6],
  [1328.4, 6526.4],
  [1331.6, 6523.6],
];

/** The boats: as for `buildBoat` in `landmarks/boat-model.js`. */
const NAVY_BOATS = [
  [551, 6358.9, 13, 6.6, 0, 'cabin'],
  [1006.2, 6696.3, -2, 7, 0, 'cabin'],
  [999, 6704.2, 112, 5.2, 3],
  [992.7, 6701.6, 85, 3.4, 0],
];

/**
 * Builds one pier, with a slope of boards down to the land where the deck is higher.
 *
 * @param {number[]} pier - from NAVY_PIERS
 */
function raiseNavyPier([x0, y0, x1, y1, wide, top]) {
  const [long, angle] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
  const build = createBuilder(x0, y0, 0, angle);
  const area = [0, long, -wide / 2, wide / 2];
  layQuayDeck(build, [x0, y0, angle], area, top);
  driveQuayPiles(build, area, top, wide > 3 ? 3 : 2);
  const back = [x0 - Math.cos(angle) * 2.4, y0 - Math.sin(angle) * 2.4];
  const ground = groundHeight(...back);
  if (ground > 0.5 && Math.abs(top - ground) > 0.12) {
    const fall = Math.atan2(top - ground, 2.4);
    build.box(2.5, 0.07, wide - 0.3, DRIFTWOOD, -1.2, (top + ground) / 2 - 0.05, 0, 0, 0, fall);
    const at = [x0 - Math.cos(angle) * 1.2, y0 - Math.sin(angle) * 1.2];
    addFloor({ at, angle, along: 'x', half: [1.3, wide / 2], heights: [ground, top] });
  }
  // a ladder down to the boats
  for (const e of [-1, 1])
    build.box(0.06, 2.1, 0.06, TARRED, long * 0.7 + e * 0.22, top - 1.9, wide / 2 + 0.06);
  for (let i = 0; i < 5; i++)
    build.box(0.44, 0.05, 0.05, TARRED, long * 0.7, top - 1.7 + i * 0.36, wide / 2 + 0.06);
  build.finish();
}

/** Builds the piers, and moors the boats. */
export function buildNavyPiers() {
  for (const pier of NAVY_PIERS) raiseNavyPier(pier);
  const parts = new Map();
  for (const at of NAVY_DOLPHINS) driveDolphin(at, 2.7, parts);
  createBuilder(0, 0, 0, 0, parts).finish();
  launchBoats(NAVY_BOATS);
}

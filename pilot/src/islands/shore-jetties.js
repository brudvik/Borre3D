/**
 * @file The jetties along the shores of Løvøya, and the small boats that lay by them on 18 May 1964.
 *
 * The places, the lengths and the directions are from the aerial photo of that day. The kinds and the colours of the
 * boats are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { layQuayDeck } from '../bastoy/quay-decks.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { launchBoats, placeTrestles } from '../landmarks/harbour-boats.js';
import { DRIFTWOOD, TARRED, TARRED_POST, addPost } from '../landmarks/harbour-quay.js';

/** The jetties: metres east and north of the land end and of the outer end, and the width. */
const BATHING_JETTIES = [
  [-505.3, 7148.6, -514.3, 7134.3, 0.8],
  [-364.6, 7121, -370.7, 7115.4, 0.9],
  [-358.9, 7114.7, -365, 7108.6, 0.9],
  [-333.3, 7096.8, -340, 7089.7, 0.9],
  [-307.6, 7075.7, -314.3, 7068.3, 0.9],
  [-267.4, 7040.6, -273, 7033.2, 0.9],
  [-241.4, 7021.3, -245, 7016, 0.9],
  [-227.4, 7014, -233.8, 7003.8, 1.3],
  [-160, 6972, -160.5, 6965.5, 1],
  [-34.8, 7002.5, -32.8, 6994.6, 1.1],
  [-17.4, 7010.6, -12.5, 6999.4, 0.7],
  [-7.4, 7016.7, -5, 7008.8, 2],
  [22.6, 7029.6, 25.3, 7020, 1.5],
  [99.8, 7036.2, 99.8, 7029.4, 1],
  [122, 7034.6, 122, 7027.6, 0.8],
  [128.1, 7036.6, 128.1, 7026.9, 1.3],
  [167.6, 7031.6, 167.4, 7022.5, 1],
  [229.9, 7023.4, 226.9, 7012.5, 1.4],
  [-765.9, 7348.3, -755.6, 7348.3, 1],
  [-831, 7429.2, -832.3, 7447.3, 2],
  [-832.1, 7445.9, -836.3, 7451.2, 2],
  [-864, 7453.8, -856.1, 7454.4, 0.8],
  [-863.6, 7472.2, -856.7, 7472, 1],
  [-819.5, 7536.6, -831, 7537.4, 1],
];

/** Boats on the water: as for `buildBoat` in `landmarks/boat-model.js`. */
const LOVOY_BOATS = [
  [-833.9, 7458.1, 70, 6, 1],
  [-830.6, 7455.3, 50, 6, 4, 'mast'],
  [-840.8, 7453.9, 135, 4.5, 0, 'dinghy'],
  [-828.9, 7448.9, 25, 5, 3, 'tarp'],
  [-825.4, 7441.9, 8, 5.6, 0, 'cabin'],
  [-826.4, 7435.2, 50, 5, 5],
  [-818.3, 7435.3, 50, 6, 2, 'cover'],
  [-822.4, 7429.6, 230, 4.8, 6],
  [-814.5, 7428.4, 60, 4.5, 3],
  [-811.4, 7426.9, 35, 4.5, 0, 'tarp'],
  [-853.3, 7458.9, 35, 5, 1],
  [-771.4, 7410, 145, 3.5, 0],
  [-755, 7352.4, 30, 6, 0, 'cabin'],
  [-755.4, 7345.9, -20, 6, 2],
  [-762, 7344.2, 0, 4.5, 5, 'tarp'],
  [-762.4, 7337.2, -15, 7, 0, 'cabin'],
  [-419.4, 7089.6, 32, 8.4, 0, 'cabin'],
  [-413.4, 7093.6, 30, 3.2, 3],
  [-210.4, 6991.2, 165, 4.6, 0],
  [-31.6, 6990.4, -72, 4.4, 1],
  [31.6, 7020, -35, 8, 0, 'cabin'],
  [101.2, 7024.6, 90, 6, 0, 'tarp'],
  [125.9, 7025.6, 90, 5, 6],
  [132.1, 7023.4, 115, 5.6, 0, 'mast'],
];

/** Boats drawn up on land, in the same way. */
const LOVOY_ASHORE = [
  [-842.2, 7431, 90, 6, 4, 'tarp'],
  [-808.2, 7404, 120, 5.4, 0, 'cover'],
  [-826.7, 7403.3, 35, 4, 2],
  [110.6, 7039.4, 15, 5, 0],
];

/**
 * Builds one jetty: planks on two rows of posts, and a ladder at the end. The deck starts at the height of the land.
 *
 * @param {number[]} jetty - from BATHING_JETTIES
 */
function layJetty([x0, y0, x1, y1, wide]) {
  const [long, angle] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
  const build = createBuilder(x0, y0, 0, angle);
  const top = Math.min(1.25, Math.max(SEA_LEVEL + 0.6, groundHeight(x0, y0) + 0.06));
  const half = wide / 2;
  layQuayDeck(build, [x0, y0, angle], [0, long, -half, half], top);
  const bents = Math.max(2, Math.round(long / 2.4));
  for (let i = 0; i <= bents; i++) {
    const X = 0.2 + ((long - 0.35) * i) / bents;
    build.box(0.14, 0.16, wide + 0.1, TARRED, X, top - 0.23, 0);
    for (const e of [-1, 1])
      addPost(build, X, e * half, top + (i == bents ? 0.7 : -0.02), TARRED_POST, 0.075);
  }
  for (const e of [-1, 1]) build.box(long, 0.14, 0.09, TARRED, long / 2, top - 0.2, e * (half - 0.1));
  for (const e of [-1, 1]) build.box(0.05, 1.7, 0.05, DRIFTWOOD, long + 0.04, top - 1.2, e * 0.2);
  for (let i = 0; i < 4; i++) build.box(0.05, 0.05, 0.4, DRIFTWOOD, long + 0.06, top - 1.05 + i * 0.32, 0);
  // a board from the land up to the deck, where the shore is lower
  const ground = groundHeight(x0 - Math.cos(angle) * 1.2, y0 - Math.sin(angle) * 1.2);
  if (top - ground > 0.25) {
    const fall = Math.atan2(top - ground, 1.5);
    build.box(1.7, 0.05, wide * 0.8, DRIFTWOOD, -0.72, (top + ground) / 2 - 0.03, 0, 0, 0, fall);
    const at = [x0 - Math.cos(angle) * 0.75, y0 - Math.sin(angle) * 0.75];
    addFloor({ at, angle, along: 'x', half: [0.8, half], heights: [ground, top] });
  }
  build.finish();
}

/** Builds the jetties, and puts the boats in place. */
export function buildShoreJetties() {
  for (const jetty of BATHING_JETTIES) layJetty(jetty);
  launchBoats(LOVOY_BOATS, LOVOY_ASHORE);
  const trestles = new Map();
  placeTrestles(LOVOY_ASHORE, trestles);
  createBuilder(0, 0, 0, 0, trestles).finish();
}

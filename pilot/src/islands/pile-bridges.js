/**
 * @file The timber bridges on piles that bound the islands together: over Løvøysund, and to Vealøs.
 *
 * The lines and the widths are from the aerial photo of 18 May 1964. That the bridge over Løvøysund stood on piles is
 * told by ut.no, and that the one to Vealøs was of timber by Lokalhistoriewiki. A printed photo without a year shows
 * the trestles and the rails over Løvøysund, and the guard there, see bridge-guard.js. At Vealøs they are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { ISLAND_PLANKS, quayWear } from '../bastoy/quay-decks.js';
import { groundHeight } from '../core/terrain.js';
import { DRIFTWOOD, TARRED, TARRED_POST, addPost } from '../landmarks/harbour-quay.js';
import { guardBridge, strutRails } from './bridge-guard.js';

/**
 * The bridges: metres east and north of both ends with the height of the road there, half the width, and metres from
 * one trestle to the next.
 */
const PILE_BRIDGES = [
  // over Løvøysund
  { from: [310.5, 7009.1, 4.15], to: [402.5, 6986.2, 4.1], half: 2.5, bay: 4.6, isGuarded: true },
  // over the shallow sound to Vealøs
  { from: [2427.4, 6125.6, 2.15], to: [2424, 6229.6, 2.2], half: 2.65, bay: 4.5 },
];

/** Half the thickness of the beams below the planks, and where the rails are above the deck. */
const BRIDGE_TIMBER = { beam: 0.36, rails: [0.55, 1.02] };

/** Tar-stained rails, with the grey of old wood. */
const RAIL_TIMBER = paint('#8a8170', { roughness: 0.9 });

/**
 * One trestle: four piles, a beam across their heads, and braces between them.
 *
 * @param {Object} build - builder along the bridge, with height 0
 * @param {number} X - along the bridge
 * @param {number} top - height of the deck there
 * @param {number} half - half the width of the bridge
 * @param {boolean} isCrossed - whether the braces cross, with a beam below them
 */
function driveTrestle(build, X, top, half, isCrossed) {
  const head = top - 0.1 - 2 * BRIDGE_TIMBER.beam * 0.5;
  for (const Z of [-half + 0.15, -half / 3, half / 3, half - 0.15])
    addPost(build, X, Z, head, TARRED_POST, 0.16);
  build.box(0.3, 0.3, 2 * half + 0.5, TARRED, X, head - 0.3, 0);
  const tall = Math.min(2.2, head - 0.9);
  if (tall < 0.8) return;
  const reach = 2 * half - 0.3;
  for (const e of [-1, 1])
    build.box(0.07, 0.2, Math.hypot(reach, tall), TARRED, X + e * 0.19, head - 0.45 - tall / 2, 0, e * 0.42);
  if (!isCrossed) return;
  const low = head - 0.45 - tall;
  for (const e of [-1, 1]) build.box(0.1, 0.24, reach + 0.6, TARRED, X + e * 0.2, low - 0.1, 0);
}

/**
 * The deck, the kerbs and the rails.
 *
 * @param {Object} build - builder along the bridge, with height 0
 * @param {number} long - metres
 * @param {number[]} heights - of the deck at both ends
 * @param {number} half - half the width of the bridge
 * @param {boolean} isGuarded - whether it has the white rails of Løvøysund
 */
function deckBridge(build, long, [a, b], half, isGuarded) {
  const at = (X) => a + ((b - a) * X) / long;
  const tilt = Math.atan2(b - a, long);
  const count = Math.round(long / 0.3);
  for (let i = 0; i < count; i++) {
    const plank = ISLAND_PLANKS[Math.floor(quayWear() * ISLAND_PLANKS.length)];
    const X = ((i + 0.5) * long) / count;
    const extra = quayWear() * 0.08;
    build.box(2 * half + extra, 0.08, 0.28, plank, X, at(X) - 0.08, 0, 0, Math.PI / 2);
  }
  // wheel boards along the bridge, worn pale by the lorries
  const pale = paint('#aaa291', { kind: 1 });
  for (const Z of [-1.15, -0.75, 0.75, 1.15])
    build.box(long, 0.045, 0.36, pale, long / 2, at(long / 2), Z, 0, 0, tilt);
  for (const Z of [-half + 0.3, -half / 3, half / 3, half - 0.3])
    build.box(
      long,
      BRIDGE_TIMBER.beam,
      0.22,
      TARRED,
      long / 2,
      at(long / 2) - 0.08 - BRIDGE_TIMBER.beam,
      Z,
      0,
      0,
      tilt,
    );
  if (isGuarded) {
    strutRails(build, long, at, half, tilt);
    return;
  }
  const posts = Math.round(long / 2.3);
  for (const e of [-1, 1]) {
    const Z = e * (half - 0.08);
    build.box(long, 0.18, 0.18, DRIFTWOOD, long / 2, at(long / 2), Z, 0, 0, tilt);
    for (const y of BRIDGE_TIMBER.rails)
      build.box(long, 0.13, 0.05, RAIL_TIMBER, long / 2, at(long / 2) + y, Z - e * 0.07, 0, 0, tilt);
    for (let i = 0; i <= posts; i++) {
      const X = 0.1 + ((long - 0.2) * i) / posts;
      build.box(0.12, 1.55, 0.12, RAIL_TIMBER, X, at(X) - 0.4, Z);
    }
  }
}

/**
 * Builds the bridges. One can walk over them.
 */
export function buildPileBridges() {
  for (const { from, to, half, bay, isGuarded } of PILE_BRIDGES) {
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    const [long, angle] = [Math.hypot(dx, dy), Math.atan2(dy, dx)];
    const build = createBuilder(from[0], from[1], 0, angle);
    deckBridge(build, long, [from[2], to[2]], half, isGuarded);
    const count = Math.round(long / bay);
    for (let i = 1; i < count; i++)
      driveTrestle(build, (i * long) / count, from[2] + ((to[2] - from[2]) * i) / count, half, isGuarded);
    for (const e of [-1, 1]) build.obstruct(long / 2, e * (half - 0.05), long / 2, 0.12);
    const at = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    addFloor({ at, angle, along: 'x', half: [long / 2 + 0.3, half], heights: [from[2], to[2]] });
    if (isGuarded) {
      const place = (X, Z) => [
        from[0] + Math.cos(angle) * X + Math.sin(angle) * Z,
        from[1] + Math.sin(angle) * X - Math.cos(angle) * Z,
      ];
      guardBridge(build, { deck: to[2], half, place, ground: (X, Z) => groundHeight(...place(X, Z)) });
    }
    build.finish();
  }
}

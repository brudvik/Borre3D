/**
 * @file The store of mooring buoys on the shore north of the Citadel, and the jetty with the black hut at its end.
 *
 * The buoys, the jetty, the lighter and the boat are measured in the aerial photo of 18 May 1964. What the round
 * things are, and the colours, are in the colour photos Widerøe 176044 and 181761 of 1967. The houses are in
 * `data/karljohansvern/091.json`.
 */
import { driveQuayPiles, layQuayDeck } from '../../bastoy/quay-decks.js';
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { createRandom } from '../../core/random.js';
import { groundHeight } from '../../core/terrain.js';
import { SEA_LEVEL } from '../../ferry/berths.js';
import { sharedTile } from '../../houses/house-types.js';
import { moorBoats } from '../../landmarks/harbour-boats.js';
import { layBar } from '../ships/ship-hull.js';

/** The corner that the buoys are measured from: metres east and north, and the direction in degrees. */
const BUOY_FIELD = { at: [1836, 5148], degrees: 45 };

/**
 * The buoys: metres along the field and across it (to the left is positive), the radius, the length, how far the axis
 * is turned in degrees, and the colour. One without a length stands on its end.
 */
const MOORING_BUOYS = [
  [21.2, 2.4, 1.25, 1.7, 20, 'ochre'],
  [24.6, 2.5, 1.25, 1.7, -15, 'orange'],
  [27.6, 1.2, 1, 1.5, 60, 'grey'],
  [31.6, 2.3, 1.4, 1.8, 10, 'pale'],
  [34, 0.2, 1, 1.5, 75, 'rust'],
  [12.6, 0.4, 1.2, 1.7, 35, 'red'],
  [9, -1.2, 1, 1.4, -40, 'rust'],
  [6.4, -2.8, 1, 1.4, 15, 'grey'],
  [16.6, -7.8, 1.2, 1.7, 0, 'orange'],
  [19.4, -7.6, 0.9, 1.3, 65, 'pale'],
  [34.6, -8, 1.1, 2.6, 90, 'rust'],
  [36.8, -11.9, 0.8, 1.1, 20, 'pale'],
  [25, -7.9, 1.25, 0, 0, 'grey'],
  [19.4, 10.8, 1.1, 1.5, 30, 'pale'],
  [22.6, 10.9, 0.9, 1.3, -30, 'red'],
];

/** Beams and frames in long rows: both ends along and across the field, and how many beside each other. */
const BEAM_ROWS = [
  [3, 13.4, 24, 14.2, 3],
  [3, 10.4, 16.5, 11.1, 3],
  [4, 3.2, 12, 3.4, 2],
];

/** Heaps of chain: metres along and across the field. */
const CHAIN_HEAPS = [
  [15, 1.9],
  [18.4, -1.6],
  [28.4, -9],
  [32, -11.6],
  [13.6, -2.2],
];

/** Long spars on blocks beside the big store: both ends in metres east and north. */
const LONG_SPARS = [
  [1865, 5122.6],
  [1881.2, 5138.4],
];

/** A lighter or a boat under canvas by the big store: metres east and north, degrees, length and width. */
const COVERED_LIGHTER = [1886.4, 5146, 38, 12.5, 3];

/** The rusty winch where the jetty begins. */
const SHORE_WINCH = { at: [1876.6, 5157], degrees: 35 };

/** The jetty: both ends, and the deck at its end as a middle, half the length and half the width. */
const BUOY_JETTY = {
  from: [1876.6, 5160.9],
  to: [1919.6, 5190.6],
  wide: 2,
  head: { at: [1920.4, 5195.4], half: [4.7, 3.1] },
  top: 1.75,
};

/** The flat lighter that lay outside the jetty: metres east and north, degrees, length and width. */
const FLAT_LIGHTER = [1908.2, 5203.4, -9.8, 16, 5];

/** The long, dark boat on the south side, as for buildBoat. */
const BUOY_BOATS = [[1913.4, 5181.9, 34.6, 17, 7, 'cutter']];

/** Paint and rust. */
const BUOY_LOOKS = {
  ochre: paint('#b08550', { roughness: 0.85 }),
  orange: paint('#a3602f', { roughness: 0.85 }),
  pale: paint('#b9a98a', { roughness: 0.85 }),
  red: paint('#7d3a35', { roughness: 0.85 }),
  grey: paint('#8b9093', { roughness: 0.75 }),
  rust: paint('#6b4131', { roughness: 0.95 }),
  iron: paint('#3a3330', { roughness: 0.8, metalness: 0.3 }),
  spar: paint('#8d7c66', { kind: 1 }),
  canvas: paint('#a3a89f', { roughness: 0.9, side: 2 }),
  plank: paint('#9a8f7d', { kind: 1 }),
  rail: paint('#8b8375', { kind: 1 }),
};

/** Small differences, which do not disturb the rest of the model. */
const buoyWear = createRandom(176044);

/**
 * From metres along and across the field to metres east and north.
 *
 * @param {number} along - metres along the field
 * @param {number} across - metres to the left
 */
function onBuoyField(along, across) {
  const turn = (BUOY_FIELD.degrees * Math.PI) / 180;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return [BUOY_FIELD.at[0] + cos * along - sin * across, BUOY_FIELD.at[1] + sin * along + cos * across];
}

/**
 * Leaves one mooring buoy on the grass: a drum with coned ends, a band round it, and a pipe through it for the chain.
 *
 * @param {Array} buoy - from MOORING_BUOYS
 */
function leaveBuoy([along, across, radius, long, degrees, colour]) {
  const [x, y] = onBuoyField(along, across);
  const turn = ((BUOY_FIELD.degrees + degrees) * Math.PI) / 180;
  const build = createBuilder(x, y, groundHeight(x, y), turn, sharedTile(x, y));
  const { iron, [colour]: coat } = BUOY_LOOKS;
  const stands = !long;
  const body = long || 1.5;
  const turned = stands ? 0 : Math.PI / 2;
  const high = stands ? body / 2 + 0.15 : radius - 0.08;
  // along the axis of the drum, from its middle
  const put = (geometry, material, u) => {
    geometry.translate(0, u, 0);
    build.add(geometry, material, 0, high, 0, 0, 0, turned);
  };
  put(new THREE.CylinderGeometry(radius, radius, body, 26, 1, true), coat, 0);
  for (const e of [-1, 1]) {
    const [low, top] = e > 0 ? [0.3, radius] : [radius, 0.3];
    put(new THREE.CylinderGeometry(low, top, 0.28, 26), coat, e * (body / 2 + 0.14));
    put(new THREE.CylinderGeometry(radius + 0.03, radius + 0.03, 0.1, 26), coat, e * (body / 2 - 0.1));
    put(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 14), iron, e * (body / 2 + 0.3));
  }
  // wedges hold the drum
  if (!stands)
    for (const Z of [-0.75, 0.75]) build.box(body * 0.8, 0.2, 0.22, BUOY_LOOKS.spar, 0, -0.03, Z * radius);
  build.obstruct(0, 0, stands ? radius : body / 2 + 0.3, radius);
}

/** Lays a heap of chain: links as thick as an arm, in rings on top of each other. */
function heapChain([along, across]) {
  const [x, y] = onBuoyField(along, across);
  const build = createBuilder(x, y, groundHeight(x, y), buoyWear() * 3, sharedTile(x, y));
  for (let i = 0; i < 46; i++) {
    const [turn, layer] = [i * 0.62, Math.floor(i / 15)];
    const reach = 0.85 - layer * 0.24 + buoyWear() * 0.12;
    const link = new THREE.TorusGeometry(0.15, 0.035, 5, 10);
    link.scale(1.35, 1, 1);
    const place = [Math.cos(turn) * reach, 0.08 + layer * 0.11, Math.sin(turn) * reach];
    build.add(link, BUOY_LOOKS.rust, ...place, i % 2 ? 0.35 : Math.PI / 2, turn + Math.PI / 2, 0);
  }
  build.obstruct(0, 0, 0.9, 0.9);
}

/** Lays a row of beams, with pieces of frames across them. */
function layBeamRow([a0, c0, a1, c1, count]) {
  const [[x0, y0], [x1, y1]] = [onBuoyField(a0, c0), onBuoyField(a1, c1)];
  const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const long = Math.hypot(x1 - x0, y1 - y0);
  const build = createBuilder(x, y, groundHeight(x, y), Math.atan2(y1 - y0, x1 - x0), sharedTile(x, y));
  const { rust, spar, grey } = BUOY_LOOKS;
  for (let i = 0; i < count; i++) {
    const Z = (i - (count - 1) / 2) * 0.75;
    for (let X = -long / 2; X < long / 2 - 1; X += 4.1) {
      const piece = 2.6 + buoyWear() * 1.4;
      const coat = [rust, spar, grey][Math.floor(buoyWear() * 3)];
      build.box(piece, 0.3, 0.3, coat, X + piece / 2, 0, Z + buoyWear() * 0.2, 0, (buoyWear() - 0.5) * 0.1);
    }
  }
  for (let X = -long / 2 + 1; X < long / 2; X += 2.3)
    build.box(0.16, 0.16, count * 0.8, rust, X, 0.3, 0, 0, (buoyWear() - 0.5) * 0.9);
  build.obstruct(0, 0, long / 2, count * 0.4);
}

/** Lays the long spars on their blocks, and the lighter under canvas, in the lee of the big store. */
function laySparsByStore() {
  const [[x0, y0], [x1, y1]] = LONG_SPARS;
  const long = Math.hypot(x1 - x0, y1 - y0);
  const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const build = createBuilder(x, y, groundHeight(x, y), Math.atan2(y1 - y0, x1 - x0), sharedTile(x, y));
  const { spar, canvas, plank } = BUOY_LOOKS;
  for (let X = -long / 2 + 1; X < long / 2; X += 3.4) build.box(0.3, 0.35, 2.3, spar, X, -0.1, 0);
  for (const Z of [-0.85, -0.45, 0.45, 0.85]) {
    const pole = new THREE.CylinderGeometry(0.11, 0.17, long - 0.5 - Math.abs(Z), 10);
    build.add(pole, spar, 0, 0.42, Z, 0, 0, Math.PI / 2);
  }
  build.obstruct(0, 0, long / 2, 1.1);
  const [cx, cy, degrees, length, wide] = COVERED_LIGHTER;
  const lighter = createBuilder(cx, cy, groundHeight(cx, cy), (degrees * Math.PI) / 180, sharedTile(cx, cy));
  lighter.box(length, 0.85, wide, plank, 0, 0.1, 0);
  const [half, side] = [length / 2 + 0.1, wide / 2 + 0.15];
  for (const e of [-1, 1])
    lighter.face(canvas, [-half, 0.7, e * side], [half, 0.7, e * side], [half, 1.5, 0], [-half, 1.5, 0]);
  for (const X of [-half + 0.05, half - 0.05])
    lighter.face(canvas, [X, 0.7, -side], [X, 0.7, side], [X, 1.5, 0]);
  lighter.obstruct(0, 0, length / 2, wide / 2);
}

/** Sets up the rusty winch: two cheeks, a drum with wire, gear wheels and a handle. */
function setShoreWinch() {
  const { at, degrees } = SHORE_WINCH;
  const build = createBuilder(...at, groundHeight(...at), (degrees * Math.PI) / 180, sharedTile(...at));
  const { rust, orange, iron } = BUOY_LOOKS;
  for (const Z of [-0.95, 0.95]) {
    build.box(2.6, 0.22, 0.22, rust, 0, 0, Z);
    for (const e of [-1, 1]) layBar(build, rust, [e * 1, 0.15, Z], [e * 0.25, 1.45, Z], 0.16);
    build.box(0.8, 0.2, 0.18, rust, 0, 1.35, Z);
  }
  for (const X of [-1.15, 1.15]) build.box(0.22, 0.2, 2.1, rust, X, 0.05, 0);
  const axis = (radius, long, material, Y, Z) =>
    build.add(new THREE.CylinderGeometry(radius, radius, long, 20), material, 0, Y, Z, Math.PI / 2);
  axis(0.36, 1.5, orange, 1.05, 0);
  axis(0.44, 1.1, iron, 1.05, 0);
  for (const Z of [-0.72, 0.72]) axis(0.62, 0.07, orange, 1.05, Z);
  axis(0.68, 0.1, rust, 1.05, 1.12);
  axis(0.2, 0.1, rust, 1.62, 1.12);
  axis(0.05, 2.6, iron, 1.62, 0);
  build.box(0.06, 0.5, 0.06, iron, 0, 1.62, -1.3);
  build.obstruct(0, 0, 1.35, 1.2);
}

/** Builds the jetty with a rail on its north side, and lays the lighter and the boat by it. */
function buildBuoyJetty() {
  const { from, to, wide, head, top } = BUOY_JETTY;
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const parts = sharedTile(...head.at);
  const walk = createBuilder(...from, 0, angle, parts);
  const area = [0, long, -wide / 2, wide / 2];
  layQuayDeck(walk, [...from, angle], area, top);
  driveQuayPiles(walk, area, top, 2);
  const { rail, iron } = BUOY_LOOKS;
  for (let X = 1; X < long - 3; X += 2.5) walk.box(0.1, 1.1, 0.1, rail, X, top, -wide / 2 + 0.1);
  for (const up of [0.55, 1.05])
    walk.box(long - 5, 0.12, 0.05, rail, long / 2 - 1, top + up, -wide / 2 + 0.04);
  walk.obstruct(long / 2 - 1, -wide / 2 + 0.05, long / 2 - 2.5, 0.06);
  // the davit where the small boat hung
  const davit = new THREE.TorusGeometry(0.9, 0.05, 6, 12, Math.PI / 2);
  walk.add(davit, iron, long - 12, top + 1.5, wide / 2 - 1, 0, -Math.PI / 2, 0);
  walk.box(0.1, 1.6, 0.1, iron, long - 12, top, wide / 2 - 0.1);
  const deck = createBuilder(...head.at, 0, Math.PI / 2, parts);
  const [far, side] = head.half;
  layQuayDeck(deck, [...head.at, Math.PI / 2], [-far, far, -side, side], top + 0.02);
  driveQuayPiles(deck, [-far, far, -side, side], top + 0.02, 3);
  const posts = [];
  for (let u = 2; u < long; u += 3)
    for (const e of [-1, 1])
      posts.push([
        from[0] + Math.cos(angle) * u + (Math.sin(angle) * e * wide) / 2,
        from[1] + Math.sin(angle) * u - (Math.cos(angle) * e * wide) / 2,
        top,
      ]);
  moorBoats(parts, posts, [], BUOY_BOATS, []);
}

/** Lays the flat lighter of steel outside the jetty: rusty sides, a deck of planks, bollards and a hand winch. */
function layFlatLighter() {
  const [x, y, degrees, long, wide] = FLAT_LIGHTER;
  const build = createBuilder(x, y, SEA_LEVEL, (degrees * Math.PI) / 180, sharedTile(x, y));
  const { rust, iron, orange } = BUOY_LOOKS;
  build.box(long - 2, 1.4, wide, rust, 0, -0.6, 0);
  for (const e of [-1, 1]) {
    // the ends slope in under the water
    const end = new THREE.BoxGeometry(1.5, 0.75, wide);
    build.add(end, rust, e * (long / 2 - 0.75), 0.42, 0, 0, 0, e * 0.12);
    for (const Z of [-wide / 2 + 0.4, wide / 2 - 0.4]) {
      build.add(new THREE.CylinderGeometry(0.12, 0.14, 0.5, 12), iron, e * (long / 2 - 1.6), 1, Z);
      build.box(0.5, 0.08, 0.12, iron, e * (long / 2 - 1.6), 1.1, Z);
    }
  }
  const count = Math.round((long - 1) / 0.25);
  for (let i = 0; i < count; i++) {
    const X = -long / 2 + 0.5 + (i + 0.5) * 0.25;
    build.box(0.235, 0.06, wide - 0.12, BUOY_LOOKS.plank, X, 0.8, 0);
  }
  build.add(new THREE.CylinderGeometry(0.28, 0.28, 1, 16), orange, -long / 2 + 3, 1.3, 0, Math.PI / 2);
  for (const Z of [-0.6, 0.6]) build.box(0.7, 0.75, 0.08, iron, -long / 2 + 3, 0.86, Z);
}

/**
 * Lays out the buoys, and builds the jetty.
 */
export function buildBuoyStore() {
  MOORING_BUOYS.forEach(leaveBuoy);
  CHAIN_HEAPS.forEach(heapChain);
  BEAM_ROWS.forEach(layBeamRow);
  laySparsByStore();
  setShoreWinch();
  buildBuoyJetty();
  layFlatLighter();
}

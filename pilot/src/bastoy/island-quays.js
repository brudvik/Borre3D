/**
 * @file The three quays on Bastøy, on the bay by the road to the school, and what floated beside them.
 *
 * The northern quay is described in a report to the parliament from 1913: 35 by 10.5 metres, 11 of them on timber. The
 * southern one, with its breakwater, is from about 1932, and the middle one from the 1950s. Their outlines are measured
 * in the aerial photo of 18 May 1964, the heights in the laser scan, and the looks are from Widerøe's photo of
 * 9 August 1965. How the decks were nailed, and the crates, are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { sharedTile } from '../houses/house-types.js';
import { launchBoats } from '../landmarks/harbour-boats.js';
import { DRIFTWOOD, SEABED, TARRED, TARRED_POST, UPRIGHT, addPost } from '../landmarks/harbour-quay.js';
import { timber } from '../landmarks/timber.js';
import { STONE } from '../shading/masonry.js';
import {
  FILL,
  ISLAND_PLANKS,
  driveQuayPiles,
  layQuayDeck,
  layStoneFill,
  quayWear,
  tipStones,
} from './quay-decks.js';

/** The northern quay: the middle of its outer end, direction, half its width, and height. */
const NORTH_QUAY = { at: [3346.1, 312.2], angle: 0.165, half: 5.2, deck: 2.15, timber: 11, length: 36 };

/** The middle quay, out from the land, and the head across its end. */
const MIDDLE_QUAY = { at: [3375.2, 215.7], angle: 0.193, half: 2.8, deck: 1.98, timber: 18.5, length: 42 };

/** The head of the middle quay: its middle, direction, and half its length and width. */
const QUAY_HEAD = { at: [3374.4, 222.7], angle: 1.699, long: 10.1, half: 2.6 };

/** The southern quay, a fill of stone with planks along the north side. */
const SOUTH_QUAY = { at: [3387, 70.4], angle: 0.1, half: 2.7, deck: 1.5, length: 42, planks: [14.5, 35] };

/** The breakwater outside the southern quay, from the land, and half its width. */
const BREAKWATER = {
  line: [
    [3388.5, 67.8],
    [3377.9, 66.9],
    [3376, 74],
  ],
  half: 0.85,
  top: 1.55,
};

/** The black barge south of the southern quay: its middle, direction, and half its length and width. */
const BARGE = { at: [3419.5, 58.4], angle: 1.317, long: 8, half: 2.55, top: SEA_LEVEL + 0.85 };

/** Booms that floated west of the middle quay: lines, and half their width. */
const BOOMS = [
  {
    line: [
      [3361.3, 235.4],
      [3360.3, 230.2],
      [3361.6, 221.8],
      [3364.2, 212.8],
      [3366.6, 208.2],
    ],
    half: 0.65,
  },
  {
    line: [
      [3371.4, 234.4],
      [3368.9, 243],
      [3366.2, 252.6],
    ],
    half: 1,
  },
];

/** The northern quay, and the stones beside it. */
function buildNorthQuay() {
  const { at, angle, half, deck, timber: wood, length } = NORTH_QUAY;
  const place = [...at, angle];
  const build = createBuilder(...at, 0, angle, sharedTile(...at));
  driveQuayPiles(build, [0, wood, -half, half], deck, 4);
  layQuayDeck(build, place, [0, wood + 0.1, -half, half], deck);
  layStoneFill(build, place, [wood, length, half - 0.1], deck);
  for (const Z of [-half + 0.4, 0, half - 0.4]) addPost(build, 0.35, Z, deck + 0.85, UPRIGHT, 0.16);
  tipStones(
    [
      [3360, 307.6],
      [3374, 310.6],
    ],
    2.2,
    0.7,
    0.9,
  );
  tipStones(
    [
      [3358, 320],
      [3372, 322.6],
    ],
    2.2,
    0.7,
    0.9,
  );
}

/** The middle quay, with its head, where the boat of the school lay. */
function buildMiddleQuay() {
  const { at, angle, half, deck, timber: wood, length } = MIDDLE_QUAY;
  const place = [...at, angle];
  const shared = sharedTile(...at);
  const build = createBuilder(...at, 0, angle, shared);
  driveQuayPiles(build, [2.4, wood, -half, half], deck, 3);
  layQuayDeck(build, place, [2.2, wood + 0.1, -half, half], deck);
  layStoneFill(build, place, [wood, length, half - 0.1], deck);
  const { long, half: wide } = QUAY_HEAD;
  const head = createBuilder(...QUAY_HEAD.at, 0, QUAY_HEAD.angle, shared);
  const [concrete, top] = [paint('#6d675c', { kind: STONE.concrete }), deck + 0.01];
  for (const X of [-6.9, 0, 6.9]) head.box(6.3, top - 0.35 - SEABED, 2 * wide - 0.5, concrete, X, SEABED, 0);
  for (const Z of [-wide + 0.12, wide - 0.12]) {
    head.box(2 * long, 0.3, 0.2, TARRED, 0, top - 0.37, Z);
    head.box(2 * long, 0.16, 0.16, DRIFTWOOD, 0, top, Z);
    for (let X = -long + 0.3; X < long; X += 1.08)
      addPost(head, X, Z + Math.sign(Z) * 0.1, top - 0.02, TARRED_POST, 0.14);
  }
  layQuayDeck(head, [...QUAY_HEAD.at, QUAY_HEAD.angle], [-long, long, -wide, wide], top);
  for (const X of [-long + 0.5, -3.2, 3.2, long - 0.5])
    for (const Z of [-wide + 0.45, wide - 0.45]) addPost(head, X, Z, top + 0.6, UPRIGHT, 0.13);
  // crates and a box for tools
  const crate = timber('#c2ab7d');
  for (const [X, up, Z, turn] of [
    [8.1, 0, -0.6, 0.1],
    [8.2, 0, 0.35, -0.12],
    [8.1, 0.52, -0.2, 0.3],
    [-7.9, 0, 1, 0.05],
  ])
    head.box(1.1, 0.5, 0.8, crate, X, top + up, Z, 0, turn);
  head.obstruct(8.15, -0.12, 0.7, 1);
  head.obstruct(-7.9, 1, 0.6, 0.45);
  tipStones(
    [
      [3394, 216.2],
      [3408, 219],
    ],
    2,
    0.6,
    0.9,
  );
  tipStones(
    [
      [3393, 223],
      [3407, 226],
    ],
    2,
    0.6,
    0.9,
  );
}

/** The southern quay, with its breakwater and the stones around it. */
function buildSouthQuay() {
  const { at, angle, half, deck, length, planks } = SOUTH_QUAY;
  const place = [...at, angle];
  const shared = sharedTile(...at);
  const build = createBuilder(...at, 0, angle, shared);
  layStoneFill(build, place, [0, length, half], deck);
  layQuayDeck(build, place, [...planks, -half - 0.35, 0.6 - half + 2.5], deck + 0.08);
  for (let X = planks[0] + 0.3; X < planks[1]; X += 3.3)
    addPost(build, X, -half - 0.3, deck + 0.5, UPRIGHT, 0.13);
  const { line, half: wide, top } = BREAKWATER;
  for (let i = 1; i < line.length; i++) {
    const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
    const [long, turn] = [Math.hypot(bx - ax, by - ay), Math.atan2(by - ay, bx - ax)];
    const middle = [(ax + bx) / 2, (ay + by) / 2];
    const wall = createBuilder(...middle, 0, turn, shared);
    wall.box(long + 2 * wide, top - SEABED, 2 * wide, FILL.concrete, 0, SEABED, 0);
    addFloor({ at: middle, angle: turn, half: [long / 2 + wide, wide], heights: [top, top], along: 'x' });
  }
  // the outer end and the inner one were of dark timber
  for (const [x, y] of [line[1], [3387.6, 68]]) {
    const crib = createBuilder(x, y, 0, 0.09, shared);
    crib.box(2.3, top + 0.25 - SEABED, 2.2, TARRED_POST, 0, SEABED, 0);
    addFloor({ at: [x, y], angle: 0.09, half: [1.15, 1.1], heights: [top + 0.25, top + 0.25], along: 'x' });
  }
  tipStones(
    [
      [3388, 66.8],
      [3402, 67.6],
      [3426, 70.6],
    ],
    3.4,
    0.9,
    1.15,
  );
  tipStones(
    [
      [3375.8, 76.5],
      [3375.2, 86],
    ],
    1.6,
    0.9,
    0.62,
  );
}

/** The barge, tarred black, with a deck of planks. */
function buildBarge() {
  const { at, angle, long, half, top } = BARGE;
  const build = createBuilder(...at, 0, angle, sharedTile(...at));
  const hull = timber('#2c2723');
  const low = SEA_LEVEL - 0.35;
  const foot = long - 1.5;
  build.box(2 * foot, top - 0.1 - low, 2 * half, hull, 0, low, 0);
  for (const e of [-1, 1]) {
    const [near, far] = [e * foot, e * long];
    const ends = [-half, half].map((Z) => [
      [near, low, Z],
      [far, top - 0.35, Z],
      [far, top - 0.1, Z],
      [near, top - 0.1, Z],
    ]);
    const skin = paint('#2c2723', { side: 2 });
    for (const end of ends) build.face(skin, ...end);
    build.face(skin, ends[0][0], ends[0][1], ends[1][1], ends[1][0]);
    build.face(skin, ends[0][1], ends[0][2], ends[1][2], ends[1][1]);
    for (const Z of [-half + 0.4, half - 0.4]) build.box(0.22, 0.45, 0.22, hull, e * (long - 0.7), top, Z);
    build.box(2 * long, 0.14, 0.16, hull, 0, top, e * (half - 0.08));
  }
  layQuayDeck(build, [...at, angle], [-long, long, -half, half], top);
}

/** The booms, of logs side by side. */
function floatBooms() {
  for (const { line, half } of BOOMS)
    for (let i = 1; i < line.length; i++) {
      const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
      const long = Math.hypot(bx - ax, by - ay) + 0.3;
      const middle = [(ax + bx) / 2, (ay + by) / 2];
      const boom = createBuilder(...middle, 0, Math.atan2(by - ay, bx - ax), sharedTile(...middle));
      const logs = Math.round(half / 0.17);
      for (let k = 0; k < logs; k++) {
        const Z = -half + ((k + 0.5) * 2 * half) / logs;
        const log = new THREE.CylinderGeometry(0.16, 0.17, long - quayWear() * 0.4, 9).rotateZ(Math.PI / 2);
        boom.add(log, ISLAND_PLANKS[k % 3], 0, SEA_LEVEL + 0.06, Z);
      }
      for (const X of [-long / 2 + 0.6, 0, long / 2 - 0.6])
        boom.box(0.14, 0.1, 2 * half, DRIFTWOOD, X, SEA_LEVEL + 0.2, 0);
    }
}

/**
 * Builds the quays, and what lay beside them.
 */
export function buildIslandQuays() {
  buildNorthQuay();
  buildMiddleQuay();
  buildSouthQuay();
  buildBarge();
  floatBooms();
  // a rowing boat by the breakwater, and two on the shore
  launchBoats(
    [[3387.4, 85.6, 4, 3.5, 0]],
    [
      [3407.5, 229.5, 28, 4.2, 5],
      [3410.2, 231.6, 24, 3.8, 1],
    ],
  );
}

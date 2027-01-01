/**
 * @file The torpedo boats at the jetties of Vealøs.
 *
 * Five of them lay there on 18 May 1964, the day of the aerial photo. They measure 25 to 27 metres by 7, as the boats
 * of the Rapp class did: 26.5 by 7, with four torpedo tubes, a gun of 40 mm and one of 20 mm (Wikipedia, «Rapp-class
 * patrol boat»). The shape of the wheelhouse, the mast and the gear on deck is assumed. No name is known, and none is
 * shown.
 */
import { paint } from '../../core/materials.js';
import { buildGeometry } from '../../core/meshes.js';
import { SEA_LEVEL } from '../../ferry/berths.js';
import { CABIN_GLASS, layBar } from '../../karljohansvern/ships/ship-hull.js';

/** The size of the class in metres: length, width, and the deck above the water amidships. */
const RAPP = { long: 26.5, beam: 7, deck: 1.45 };

/** Grey sides, a darker deck, steel, canvas and the red lead below the water. */
const TORPEDO_BOAT_PAINT = {
  side: paint('#8d959a', { roughness: 0.65 }),
  deck: paint('#6b7174', { roughness: 0.9 }),
  steel: paint('#4b5154', { roughness: 0.6, metalness: 0.3 }),
  bottom: paint('#5d3a34', { roughness: 0.85 }),
  canvas: paint('#a9a58f', { roughness: 0.95, side: 2 }),
  raft: paint('#b5482f', { roughness: 0.8 }),
};

/**
 * Half the width of the deck.
 *
 * @param {number} u - from 0 at the stern to 1 at the bow
 */
const edgeHalf = (u) =>
  (RAPP.beam / 2) * (0.86 + 0.14 * Math.min(1, u / 0.35)) * (1 - Math.max(0, (u - 0.42) / 0.58) ** 2.4);

/**
 * The height of the deck above the water.
 *
 * @param {number} u - from 0 at the stern to 1 at the bow
 */
const sheerAt = (u) => RAPP.deck - 0.12 + 0.95 * u ** 2.2;

/**
 * One rib of the hull: the keel, the sharp bilge and the edge of the deck, as X, height and half the width.
 *
 * @param {number} u - from 0 at the stern to 1 at the bow
 */
function ribAt(u) {
  const fore = Math.max(0, (u - 0.5) / 0.5);
  const top = sheerAt(u);
  const keel = -1.1 + (top * 0.55 + 1.1) * fore ** 5;
  const bilge = -0.25 + (top * 0.62 + 0.25) * fore ** 2.2;
  const lean = (high) => (u - 0.5) * RAPP.long - 1.9 * fore ** 3 * (1 - (high + 1.1) / (top + 1.1));
  const half = edgeHalf(u);
  return [
    [lean(keel), keel, 0],
    [lean(bilge), bilge, half * (0.9 - 0.45 * fore ** 1.4)],
    [lean(top), top, half],
  ];
}

/**
 * The same point on the other side of the boat.
 *
 * @param {number[]} point - X, height and Z
 */
const mirrorPoint = ([X, y, Z]) => [X, y, -Z];

/**
 * A skin between two of the lines along the hull, on both sides.
 *
 * @param {number} low - the lower of the three points of a rib
 * @param {number} high - the upper
 */
function hullSkin(low, high) {
  const positions = [];
  const stations = 24;
  for (let i = 0; i < stations; i++) {
    const [a, b] = [ribAt(i / stations), ribAt((i + 1) / stations)];
    for (const e of [-1, 1]) {
      const [p, q, r, s] = [a[low], b[low], b[high], a[high]].map(([X, y, Z]) => [X, y, e * Z]);
      positions.push(...(e > 0 ? [p, q, r, p, r, s] : [p, r, q, p, s, r]).flat());
    }
  }
  return buildGeometry(
    positions,
    Array.from({ length: (positions.length / 3) * 2 }, (_, i) => positions[(i >> 1) * 3 + (i % 2)]),
  );
}

/** The deck from side to side. */
function deckSkin() {
  const positions = [];
  const stations = 24;
  for (let i = 0; i < stations; i++) {
    const [a, b] = [ribAt(i / stations)[2], ribAt((i + 1) / stations)[2]];
    const [p, q, r, s] = [
      [a[0], a[1], a[2]],
      [b[0], b[1], b[2]],
      [b[0], b[1], -b[2]],
      [a[0], a[1], -a[2]],
    ];
    positions.push(...[p, q, r, p, r, s].flat());
  }
  return buildGeometry(
    positions,
    Array.from({ length: (positions.length / 3) * 2 }, (_, i) => positions[(i >> 1) * 3 + (i % 2) * 2]),
  );
}

/**
 * The hull with its stern, its fender and the rail round the bow.
 *
 * @param {Object} build - builder along the boat, with height 0 at the water
 */
function buildPlaningHull(build) {
  const { side, deck, bottom, steel } = TORPEDO_BOAT_PAINT;
  build.add(hullSkin(0, 1), bottom, 0, 0, 0);
  build.add(hullSkin(1, 2), side, 0, 0, 0);
  build.add(deckSkin(), deck, 0, 0, 0);
  const [keel, bilge, edge] = ribAt(0);
  build.face(side, edge, mirrorPoint(edge), mirrorPoint(bilge), keel, bilge);
  for (let i = 0; i < 24; i++)
    for (const e of [-1, 1]) {
      const [a, b] = [ribAt(i / 24)[2], ribAt((i + 1) / 24)[2]].map(([X, y, Z]) => [X, y - 0.12, e * Z]);
      layBar(build, steel, a, b, 0.1);
      if (i < 15) continue;
      for (const up of [0.5, 0.95])
        layBar(build, steel, [a[0], a[1] + up, a[2] * 0.96], [b[0], b[1] + up, b[2] * 0.96], 0.025);
      build.box(0.035, 1, 0.035, steel, a[0], a[1], a[2] * 0.96);
    }
}

/**
 * The wheelhouse with the open bridge behind it, the chart room, the hatches and the mast.
 *
 * @param {Object} build - builder along the boat, with height 0 at the water
 */
function buildBridgeHouse(build) {
  const { side, steel, deck, canvas } = TORPEDO_BOAT_PAINT;
  const base = sheerAt(0.55) - 0.1;
  build.box(5.4, 1.35, 3, side, 1.2, base, 0);
  build.box(2.5, 1.95, 2.7, side, 1.9, base + 0.4, 0);
  for (const Z of [-0.95, -0.32, 0.32, 0.95]) build.box(0.05, 0.42, 0.5, CABIN_GLASS, 3.17, base + 1.72, Z);
  for (const e of [-1, 1])
    for (const X of [1.3, 2.4]) build.box(0.6, 0.4, 0.05, CABIN_GLASS, X, base + 1.72, e * 1.36);
  // the open bridge, with a screen round it
  build.box(2, 1.9, 2.6, side, -0.35, base, 0);
  for (const e of [-1, 1]) build.box(2, 0.8, 0.06, side, -0.35, base + 1.9, e * 1.28);
  build.box(0.06, 0.8, 2.6, side, 0.66, base + 2.2, 0);
  build.box(0.7, 0.9, 0.9, steel, 0.2, base + 1.9, 0);
  // the long low house over the engines, with its air pipes
  build.box(5.2, 0.75, 2.4, side, -4.1, base - 0.1, 0);
  for (const [X, Z] of [
    [-2.3, -0.8],
    [-2.3, 0.8],
    [-5.6, -0.8],
    [-5.6, 0.8],
  ])
    build.box(0.55, 0.6, 0.55, steel, X, base + 0.6, Z);
  build.box(1.1, 0.16, 1, deck, 5.2, sheerAt(0.7), 0);
  // the mast, with the radar in its drum
  const foot = base + 0.9;
  layBar(build, steel, [-1.5, foot, 0], [-1.9, foot + 5.4, 0], 0.14);
  for (const e of [-1, 1]) layBar(build, steel, [-2.9, foot - 0.4, e * 0.9], [-1.8, foot + 3.6, 0], 0.09);
  layBar(build, steel, [-1.8, foot + 4.1, -1.3], [-1.8, foot + 4.1, 1.3], 0.06);
  build.add(new THREE.CylinderGeometry(0.45, 0.45, 0.42, 14), canvas, -1.35, foot + 3.9, 0);
  build.box(0.7, 0.07, 0.3, steel, -1.55, foot + 3.62, 0);
}

/**
 * A gun on a round mounting.
 *
 * @param {Object} build - builder along the boat, with height 0 at the water
 * @param {number[]} place - X and the height of the deck
 * @param {number} long - of the barrel in metres, towards the stern when it is below zero
 * @param {number} size - one for the large gun
 */
function mountGun(build, [X, Y], long, size) {
  const { steel, side } = TORPEDO_BOAT_PAINT;
  build.add(new THREE.CylinderGeometry(1.15 * size, 1.25 * size, 0.3, 18), side, X, Y + 0.15, 0);
  build.add(
    new THREE.CylinderGeometry(0.4 * size, 0.55 * size, 0.9 * size, 12),
    steel,
    X,
    Y + 0.6 * size + 0.1,
    0,
  );
  build.box(1.3 * size, 0.5 * size, 0.7 * size, steel, X, Y + 1.05 * size, 0);
  const way = Math.sign(long);
  layBar(build, steel, [X, Y + 1.35 * size, 0], [X + long, Y + 1.35 * size + Math.abs(long) * 0.16, 0], 0.11);
  build.box(0.06, 1.1 * size, 1.5 * size, side, X + way * 0.75 * size, Y + 0.75 * size, 0);
}

/**
 * The four tubes, which point a little outwards, and the rafts.
 *
 * @param {Object} build - builder along the boat, with height 0 at the water
 */
function layTorpedoTubes(build) {
  const { steel, side, raft } = TORPEDO_BOAT_PAINT;
  for (const [X, u] of [
    [-6.6, 0.25],
    [1.7, 0.56],
  ])
    for (const e of [-1, 1]) {
      const [Y, Z] = [sheerAt(u) + 0.52, e * 2.35];
      const turn = e * 0.13;
      const tube = new THREE.CylinderGeometry(0.31, 0.31, 6.3, 14);
      tube.rotateZ(Math.PI / 2);
      build.add(tube, steel, X, Y, Z, 0, -turn, 0);
      for (const more of [-1.9, 1.9])
        build.box(0.3, 0.5, 0.75, side, X + more, Y - 0.52, Z + Math.sin(turn) * more);
    }
  for (const e of [-1, 1]) build.box(1.5, 0.35, 0.8, raft, -4.1, sheerAt(0.35) + 0.65, e * 0.75);
}

/**
 * Builds one torpedo boat.
 *
 * @param {Object} build - builder from createBuilder in the middle of the boat, with its bow towards X
 * @param {number} [keelUp] - how much higher than afloat it lies, when it stands on a cradle
 */
export function buildTorpedoBoat(build, keelUp = 0) {
  // everything is drawn with zero at the water
  const up = SEA_LEVEL + keelUp;
  const afloat = {
    ...build,
    add: (geometry, material, X, Y, ...rest) => build.add(geometry, material, X, Y + up, ...rest),
    box: (w, h, d, material, X, Y, ...rest) => build.box(w, h, d, material, X, Y + up, ...rest),
    face: (material, ...points) => build.face(material, ...points.map(([X, Y, Z]) => [X, Y + up, Z])),
  };
  buildPlaningHull(afloat);
  buildBridgeHouse(afloat);
  layTorpedoTubes(afloat);
  mountGun(afloat, [-10.2, sheerAt(0.12)], -3.2, 1);
  mountGun(afloat, [6.9, sheerAt(0.76)], 1.9, 0.62);
  layBar(afloat, TORPEDO_BOAT_PAINT.steel, [-13, sheerAt(0), 0], [-13.5, sheerAt(0) + 2.2, 0], 0.05);
  for (const [X, half] of [
    [-8, 3.2],
    [0, 3.5],
    [7, 2.6],
  ])
    build.obstruct(X, 0, 5, half, up - 1, up + 3);
}

/**
 * Builds a launch with a wheelhouse, or one laid up below a canvas.
 *
 * @param {Object} build - builder from createBuilder in the middle of the boat, with its bow towards X
 * @param {number} long - metres
 * @param {number} beam - metres
 * @param {boolean} isCovered - whether canvas lies over it
 */
export function buildNavyLaunch(build, long, beam, isCovered) {
  const { side, deck, canvas, steel } = TORPEDO_BOAT_PAINT;
  const [wide, far] = [beam / RAPP.beam, long / RAPP.long];
  const up = SEA_LEVEL;
  const stern = ribAt(0);
  const afterEdge = [stern[2], stern[1], stern[0]].map(([X, y, Z]) => [X * far, up + y * 0.72, Z * wide]);
  const [edge, bilge, keel] = afterEdge;
  build.face(side, edge, mirrorPoint(edge), mirrorPoint(bilge), keel, bilge);
  const skins = [
    [hullSkin(0, 1), side],
    [hullSkin(1, 2), side],
    [deckSkin(), deck],
  ];
  for (const [skin, material] of skins) build.add(skin.scale(far, 0.72, wide), material, 0, up, 0);
  const base = up + 0.95;
  if (isCovered) {
    for (const e of [-1, 1])
      build.face(
        canvas,
        ...[
          [-long * 0.42, base, e * beam * 0.44],
          [long * 0.3, base + 0.15, e * beam * 0.42],
          [long * 0.26, base + 1.5, 0],
          [-long * 0.4, base + 1.35, 0],
        ].map((p, i, all) => (e > 0 ? p : all[3 - i])),
      );
    for (const X of [-long * 0.42, long * 0.3])
      build.face(
        canvas,
        ...[
          [X, base, beam * 0.44],
          [X * 0.94, base + 1.4, 0],
          [X, base, -beam * 0.44],
        ].map((p, i, all) => (X > 0 ? p : all[2 - i])),
      );
  } else {
    build.box(long * 0.34, 1.25, beam * 0.62, side, long * 0.02, base - 0.1, 0);
    build.box(long * 0.13, 1.95, beam * 0.56, side, long * 0.12, base - 0.1, 0);
    build.box(0.05, 0.45, beam * 0.46, CABIN_GLASS, long * 0.186, base + 1.2, 0);
    for (const e of [-1, 1])
      build.box(long * 0.09, 0.45, 0.05, CABIN_GLASS, long * 0.12, base + 1.2, e * beam * 0.283);
    layBar(build, steel, [long * 0.03, base + 1.1, 0], [0, base + 3.6, 0], 0.07);
  }
  build.obstruct(0, 0, long / 2, beam * 0.42, up - 1, up + 2);
}

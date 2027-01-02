/**
 * @file The Shell station in Storgata 72 (HORTEN-210): the rounded roof over the pumps, the folding gates, the chimney,
 * and the shell on its curved post. The walls are in `data/horten/210.json`.
 *
 * Measured in three pictures that agree: a printed photo of the 1950s from across Storgata, Widerøe's colour photo of
 * 19 July 1960 (002513), and the aerial photo of 18 May 1964. The colours are those of 1960. By then the tall pillar
 * that said SHELL and its flower bed were gone.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { sharedTile } from '../houses/house-types.js';

/** The north-western corner of the hall: metres east and north, and the height of the yard. */
const SHELL_CORNER = [1397.7, 3092.4, 26.7];

/** The angle of the walls in radians. */
const SHELL_ANGLE = -0.41;

/** The roof over the pumps and the office: its edges, the radius of its corners, its underside and its top. */
const SHELL_ROOF = { west: -9.6, east: 6.1, north: 11.9, south: 17.7, round: 2.5, low: 3.35, high: 3.7 };

/** The gates in the wall towards Storgata: from and to, in metres from the corner. */
const FOLDING_GATES = [
  [1.6, 5],
  [6.7, 10.1],
];

/** The island: from and to along the roof, its middle across, the pillar, and the pumps with their two colours. */
const SHELL_ISLAND = { from: -7.7, to: -3.7, at: 15, pillar: -5.6 };

/** Along the island: where each pump stands, its case and its head. */
const SHELL_PUMPS = [
  [-6.7, '#dca92a', '#b3302a'],
  [-4.6, '#b3302a', '#dca92a'],
];

/**
 * The outline of the roof over the pumps, with round corners towards Storgata.
 *
 * @param {number} inset - metres inside the edge
 */
function pumpRoofOutline(inset) {
  const { west, east, north, south, round } = SHELL_ROOF;
  const [w, e, n, s, r] = [west + inset, east - inset, north + inset, south - inset, round - inset];
  const outline = new THREE.Shape();
  outline.moveTo(e, n);
  outline.lineTo(w + r, n);
  outline.absarc(w + r, n + r, r, -Math.PI / 2, -Math.PI, true);
  outline.lineTo(w, s - r);
  outline.absarc(w + r, s - r, r, Math.PI, Math.PI / 2, true);
  outline.lineTo(e, s);
  return outline;
}

/**
 * Lays a slab with the outline of the roof.
 *
 * @param {Object} build - from createBuilder
 * @param {number} inset - metres inside the edge
 * @param {number} low - its underside in metres
 * @param {number} high - its top
 * @param {THREE.Material} material - of the slab
 */
function layRoofSlab(build, inset, low, high, material) {
  const slab = new THREE.ExtrudeGeometry(pumpRoofOutline(inset), {
    depth: high - low,
    bevelEnabled: false,
    curveSegments: 14,
  });
  build.add(slab.rotateX(Math.PI / 2), material, 0, high, 0);
}

/**
 * The roof, its pillar, and the white chimney where the office meets the hall.
 *
 * @param {Object} build - from createBuilder
 */
function raisePumpRoof(build) {
  const { low, high } = SHELL_ROOF;
  const edge = paint('#d7dfe2');
  layRoofSlab(build, 0.04, low, high - 0.06, paint('#eceae2'));
  layRoofSlab(build, 0, low + 0.06, high, edge);
  layRoofSlab(build, 0.16, high, high + 0.015, paint('#4a4746', { kind: 5 }));
  const { at, pillar } = SHELL_ISLAND;
  build.box(0.5, low + 0.1, 0.5, paint('#e9e7df', { kind: 5 }), pillar, 0, at);
  build.box(1.1, 1.9, 1.2, paint('#e9e7df', { kind: 5 }), 5.6, high - 0.1, 12.2);
  build.box(1.24, 0.1, 1.34, edge, 5.6, high + 1.8, 12.2);
  build.box(0.7, 0.03, 0.8, paint('#2b2a2a'), 5.6, high + 1.9, 12.2);
}

/**
 * A gate of four leaves that fold, each with a small pane, in a dark frame.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} span - from and to, in metres from the corner
 */
function hangFoldingGate(build, [from, to]) {
  const [leaf, frame] = [paint('#a9aaa5'), paint('#3a3b3c')];
  const [wide, high] = [(to - from) / 4, 2.85];
  build.box(0.08, high + 0.1, to - from + 0.16, frame, -0.02, 0, (from + to) / 2);
  for (let i = 0; i < 4; i++) {
    const Z = from + wide * (i + 0.5);
    build.box(0.07, high - 0.1, wide - 0.035, leaf, -0.05, 0.06, Z);
    build.box(0.02, 0.4, 0.46, frame, -0.085, 1.28, Z);
    build.box(0.02, 0.34, 0.4, paint('#39444a', { roughness: 0.12 }), -0.09, 1.31, Z);
  }
  // the handle is on the third leaf
  build.box(
    0.06,
    0.04,
    0.16,
    paint('#8b8d8c', { metalness: 0.6, roughness: 0.35 }),
    -0.11,
    1.05,
    from + wide * 2.85,
  );
}

/**
 * The gates with the thin roof above them, the pipe in the corner, the hose on the wall, and a tub.
 *
 * @param {Object} build - from createBuilder
 */
function dressHallFront(build) {
  for (const gate of FOLDING_GATES) hangFoldingGate(build, gate);
  build.box(0.95, 0.1, 9.6, paint('#dfe2e0'), -0.44, 3.08, 5.7);
  const zinc = paint('#c8cbc8', { metalness: 0.3 });
  build.add(new THREE.CylinderGeometry(0.045, 0.045, 3.1, 10), zinc, -0.06, 1.6, 10.45);
  const rubber = paint('#1f2021');
  for (const [radius, low] of [
    [0.3, 0.72],
    [0.27, 0.7],
    [0.33, 0.66],
  ])
    build.add(
      new THREE.TorusGeometry(radius, 0.018, 6, 24).scale(0.62, 1.35, 1),
      rubber,
      -0.9,
      low,
      13.35,
      0,
      Math.PI / 2,
    );
  build.box(0.06, 0.12, 0.06, zinc, -0.86, 1.18, 13.35);
  build.add(new THREE.CylinderGeometry(0.28, 0.2, 0.3, 18), paint('#8c8a84'), -1.1, 0.1, 0.5);
}

/**
 * A pump with a clock face on both sides, a glass that shows the petrol, and its hose.
 *
 * @param {Object} build - from createBuilder
 * @param {Array} pump - from SHELL_PUMPS
 */
function placeShellPump(build, [X, body, head]) {
  const Z = SHELL_ISLAND.at;
  const [low, chrome] = [0.15, paint('#c9ccca', { metalness: 0.7, roughness: 0.25 })];
  build.box(0.6, 0.1, 0.5, paint('#2b2c2d'), X, low, Z);
  build.box(0.52, 1.15, 0.42, paint(body, { roughness: 0.35 }), X, low + 0.1, Z);
  build.box(0.54, 0.03, 0.44, chrome, X, low + 1.22, Z);
  build.box(0.52, 0.5, 0.42, paint(head, { roughness: 0.35 }), X, low + 1.25, Z);
  for (const side of [-1, 1]) {
    const dial = new THREE.CylinderGeometry(0.17, 0.17, 0.03, 24);
    build.add(dial, whitePaint, X, low + 1.5, Z + side * 0.215, Math.PI / 2);
    build.box(0.012, 0.13, 0.008, paint('#1f2021'), X, low + 1.5, Z + side * 0.234);
  }
  const hose = new THREE.CatmullRomCurve3(
    [
      [0.27, 1.35, 0.05],
      [0.42, 0.9, 0.1],
      [0.4, 0.32, 0.12],
      [0.31, 0.5, 0.1],
      [0.28, 1, 0.06],
    ].map((point) => new THREE.Vector3(...point)),
  );
  build.add(new THREE.TubeGeometry(hose, 24, 0.018, 7), paint('#1b1c1d'), X, low, Z);
  build.box(0.05, 0.2, 0.05, chrome, X + 0.29, low + 0.92, Z + 0.06);
  build.obstruct(X, Z, 0.35, 0.3);
}

/**
 * The island with its rounded ends, the pumps, and the cans and the drum beside the pillar.
 *
 * @param {Object} build - from createBuilder
 */
function furnishIsland(build) {
  const { from, to, at, pillar } = SHELL_ISLAND;
  const kerb = paint('#c4c1b6', { kind: 5 });
  build.box(to - from, 0.35, 1.1, kerb, (from + to) / 2, -0.2, at);
  for (const X of [from, to])
    build.add(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 20), kerb, X, -0.025, at);
  for (const pump of SHELL_PUMPS) placeShellPump(build, pump);
  build.obstruct(pillar, at, 0.3, 0.3);
  const drum = paint('#8d3a30', { roughness: 0.5 });
  build.add(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 18), drum, -3.75, 0.46, at);
  for (const Y of [0.3, 0.6])
    build.add(new THREE.CylinderGeometry(0.208, 0.208, 0.02, 18), drum, -3.75, Y, at);
  const can = paint('#9b9c98', { metalness: 0.5, roughness: 0.4 });
  build.add(new THREE.CylinderGeometry(0.11, 0.13, 0.28, 14), can, -5.15, 0.29, at + 0.36);
  build.add(new THREE.CylinderGeometry(0.17, 0.15, 0.55, 16), can, -1.2, 0.28, 20);
}

/**
 * The wall that holds the yard up towards Rosenquists gate, with its railing and the masonry post at the end.
 *
 * @param {Object} build - from createBuilder
 */
function railYard(build) {
  const [from, to, Z] = [-7.9, 3.4, -0.35];
  const stone = paint('#b5b2a8', { kind: 5 });
  build.box(to - from, 1.5, 0.26, stone, (from + to) / 2, -1.42, Z);
  build.box(0.62, 1.5, 0.62, stone, from, -1.3, Z);
  build.box(0.5, 1.05, 0.5, stone, from, 0.1, Z);
  build.box(0.58, 0.07, 0.58, paint('#c6c3b9', { kind: 5 }), from, 1.13, Z);
  const iron = paint('#3b3d3e', { metalness: 0.3, roughness: 0.6 });
  build.box(to - from, 0.06, 0.06, iron, (from + to) / 2, 0.98, Z);
  for (let X = from + 1.9; X <= to; X += 1.87) build.box(0.05, 0.96, 0.05, iron, X, 0.05, Z);
  build.obstruct((from + to) / 2, Z, (to - from) / 2 + 0.3, 0.2);
}

/** The picture of the shell, yellow on white, with its name in red. */
function shellPicture() {
  const map = canvasTexture(256, 256, (c) => {
    c.fillStyle = '#e9b92f';
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = '#b3302a';
    c.lineWidth = 5;
    for (let i = -4; i <= 4; i++) {
      c.beginPath();
      c.moveTo(128 + i * 7, 226);
      c.quadraticCurveTo(128 + i * 22, 120, 128 + i * 27, 30 + i * i * 3);
      c.stroke();
    }
    c.fillStyle = '#b3302a';
    c.font = '800 66px Arial,sans-serif';
    c.textAlign = 'center';
    c.fillText('SHELL', 128, 158, 200);
  });
  return standardMaterial({ map, roughness: 0.4 });
}

/**
 * The round shell, on a white post of two tubes that bends over the pavement (colour photo of 1960).
 *
 * @param {Object} build - from createBuilder
 */
function hangScallop(build) {
  const [X, Z] = [-12.6, 12.4];
  const post = new THREE.CatmullRomCurve3(
    [
      [0, -0.3, 0],
      [0, 2.2, 0],
      [0, 3.3, 0.06],
      [0, 4, 0.34],
      [0, 4.35, 0.85],
    ].map((point) => new THREE.Vector3(...point)),
  );
  for (const side of [-0.09, 0.09])
    build.add(new THREE.TubeGeometry(post, 26, 0.045, 10), whitePaint, X + side, 0, Z);
  for (const Y of [0.7, 1.5, 2.3]) build.box(0.2, 0.06, 0.05, whitePaint, X, Y, Z);
  const [Y, out] = [3.75, Z + 0.98];
  build.add(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 32).rotateZ(Math.PI / 2), whitePaint, X, Y, out);
  for (const side of [-1, 1]) {
    const face = new THREE.CircleGeometry(0.58, 32).rotateY((side * Math.PI) / 2);
    build.add(face, shellPicture(), X + side * 0.085, Y, out);
  }
  build.box(0.3, 0.5, 0.3, paint('#b9b6ab', { kind: 5 }), X, -0.4, Z);
  build.obstruct(X, Z, 0.2, 0.2);
}

/** Builds what the file of the station cannot tell. */
export function buildShellStation() {
  const [x, y, z] = SHELL_CORNER;
  const build = createBuilder(x, y, z, SHELL_ANGLE, sharedTile(x, y));
  raisePumpRoof(build);
  dressHallFront(build);
  furnishIsland(build);
  hangScallop(build);
  railYard(build);
}

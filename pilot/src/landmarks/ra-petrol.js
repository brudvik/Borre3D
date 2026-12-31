/**
 * @file The petrol station of Ra Bilverksted: the roof over the pumps, the kerb with two pumps and an oil pump, the
 * rail by the shop windows, the round sign on its bent post, the flag, and the signpost. The house itself is in
 * `data/aasgaardstrand/396.json`.
 *
 * The roof, the kerb and the pumps are from a newspaper picture of 1966, and the places of the sign, the flag and the
 * signpost from Widerøe's colour photos of 20 July 1963. The firm advertised for FINA in 1961. The pictures are too
 * coarse to read what the signs said, so the shield is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { startHouse } from '../horten/drawn-house.js';
import { sharedTile } from '../houses/house-types.js';

/** The number of the workshop. */
const WORKSHOP = 'AASGAARDSTRAND-396';

/** The roof over the pumps, in metres from the northern corner of the front, and how far it reaches out. */
const PUMP_ROOF = { from: 13.2, to: 18.75, low: 2.92, out: 4 };

/** Where the round sign, the flag, the timber box and the signpost stood: metres east and north. */
const ROADSIDE = {
  sign: [-1345.3, -2853.6],
  flag: [-1349.6, -2838.4],
  box: [-1350, -2841.1],
  signpost: [-1344.6, -2851.5],
};

/** Blue, white and red of FINA. */
const FINA = { blue: '#24427c', white: '#f0eee6', red: '#b8302f' };

/**
 * The shield of FINA with a white band across, where the name stands.
 *
 * @param {CanvasRenderingContext2D} c - what to draw on
 * @param {number} x - middle in pixels
 * @param {number} y - middle in pixels
 * @param {number} size - half the height in pixels
 */
function drawFinaShield(c, x, y, size) {
  c.save();
  c.beginPath();
  c.moveTo(x - size * 0.8, y - size);
  c.lineTo(x + size * 0.8, y - size);
  c.lineTo(x + size * 0.8, y + size * 0.2);
  c.quadraticCurveTo(x + size * 0.6, y + size * 0.8, x, y + size);
  c.quadraticCurveTo(x - size * 0.6, y + size * 0.8, x - size * 0.8, y + size * 0.2);
  c.clip();
  c.fillStyle = FINA.blue;
  c.fillRect(x - size, y - size, size * 2, size * 2);
  c.fillStyle = FINA.red;
  c.fillRect(x - size, y + size * 0.25, size * 2, size);
  c.fillStyle = FINA.white;
  c.fillRect(x - size, y - size * 0.4, size * 2, size * 0.66);
  c.fillStyle = FINA.blue;
  c.font = `800 ${Math.round(size * 0.58)}px Arial,sans-serif`;
  c.textAlign = 'center';
  c.fillText('FINA', x, y + size * 0.13);
  c.restore();
}

/** The face of the round sign: a dark blue ring around the shield. */
function finaDisc() {
  const map = canvasTexture(256, 256, (c) => {
    c.fillStyle = FINA.blue;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = FINA.white;
    c.beginPath();
    c.arc(128, 128, 100, 0, 7);
    c.fill();
    drawFinaShield(c, 128, 132, 76);
  });
  return standardMaterial({ map, roughness: 0.4 });
}

/** The cloth of the flag: blue above, white with the shield, and red below. */
function finaCloth() {
  const map = canvasTexture(192, 128, (c) => {
    c.fillStyle = FINA.white;
    c.fillRect(0, 0, 192, 128);
    c.fillStyle = FINA.blue;
    c.fillRect(0, 0, 192, 26);
    c.fillStyle = FINA.red;
    c.fillRect(0, 102, 192, 26);
    drawFinaShield(c, 96, 64, 34);
  });
  return standardMaterial({ map, side: 2, roughness: 0.85 });
}

/**
 * A white petrol pump with a glass in front of the counters, a coloured foot and a hose.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the house
 * @param {number} Z - metres towards the yard behind; the road is on the other side
 * @param {number} low - height of the kerb
 */
function placeFinaPump(build, X, Z, low) {
  const rubber = paint('#1d1e20');
  build.box(0.56, 0.32, 0.44, paint(FINA.blue, { roughness: 0.4 }), X, low, Z);
  build.box(0.54, 1.28, 0.42, whitePaint, X, low + 0.32, Z);
  build.box(0.58, 0.08, 0.46, paint(FINA.red, { roughness: 0.4 }), X, low + 1.6, Z);
  for (const side of [-1, 1]) {
    build.box(0.4, 0.3, 0.03, paint('#c9cdc8', { roughness: 0.15 }), X, low + 1.2, Z + side * 0.215);
    build.box(0.24, 0.06, 0.02, rubber, X, low + 1.32, Z + side * 0.235);
  }
  build.box(0.07, 0.26, 0.12, rubber, X + 0.32, low + 1.05, Z);
  // the hose hangs down and up again
  const loop = new THREE.TorusGeometry(0.33, 0.022, 6, 14, Math.PI);
  build.add(loop, rubber, X + 0.33, low + 0.82, Z, 0, Math.PI / 2, Math.PI);
}

/** The roof over the pumps with its dark edge and its one post, the kerb, the pumps, and the white rail. */
function buildPumpRoof() {
  const { build, length, width } = startHouse(WORKSHOP);
  const front = -width / 2;
  // metres from the northern corner, as in the house's file, to metres along the house
  const along = (metres) => length / 2 - metres;
  const { from, to, low, out } = PUMP_ROOF;
  const [middle, long, edge] = [along((from + to) / 2), to - from, paint('#4a4846')];
  build.box(long, 0.2, out, whitePaint, middle, low, front - out / 2);
  build.box(long + 0.1, 0.32, 0.06, edge, middle, low - 0.04, front - out);
  for (const end of [from, to]) build.box(0.06, 0.32, out, edge, along(end), low - 0.04, front - out / 2);
  build.box(0.24, low + 0.3, 0.24, whitePaint, along(17.8), -0.3, front - 3.3);
  build.box(4.2, 0.42, 1, foundationStone, along(16.9), -0.3, front - 3.2);
  build.box(4.24, 0.05, 1.04, whitePaint, along(16.9), 0.09, front - 3.2);
  for (const metres of [16.75, 17.5]) placeFinaPump(build, along(metres), front - 3.2, 0.14);
  // the oil pump: a low cabinet with a crank
  build.box(0.42, 0.95, 0.38, paint('#7b8287'), along(15.9), 0.14, front - 3.2);
  build.box(0.46, 0.06, 0.42, whitePaint, along(15.9), 1.09, front - 3.2);
  build.obstruct(along(16.9), front - 3.2, 2.1, 0.5);
  // the rail that keeps the cars from the shop windows, and turns the corner
  const south = -length / 2 - 0.9;
  for (const high of [0.35, 0.75]) {
    build.box(0.06, 0.09, 5, whitePaint, south, high, front + 1.6);
    build.box(3, 0.09, 0.06, whitePaint, south + 1.5, high, front - 0.9);
  }
  for (const Z of [-0.9, 0.8, 2.4, 4.1]) build.box(0.1, 1.15, 0.1, whitePaint, south, -0.3, front + Z);
  for (const X of [1.5, 3]) build.box(0.1, 1.15, 0.1, whitePaint, south + X, -0.3, front - 0.9);
  // the chimney breast on the northern wall
  build.box(0.4, 2.1, 0.95, paint('#dedbd1', { kind: 5 }), length / 2 + 0.2, 3.55, -0.25);
}

/**
 * A builder that stands on the ground.
 *
 * @param {number[]} place - metres east and north
 * @param {number} angle - direction in radians
 */
function startOnGround([x, y], angle) {
  return createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
}

/** The round sign: its white post bends out over the forecourt at the top. */
function raiseFinaSign() {
  const build = startOnGround(ROADSIDE.sign, 0.35);
  build.add(new THREE.CylinderGeometry(0.06, 0.075, 4, 10), whitePaint, 0, 1.8, 0);
  const bend = new THREE.TorusGeometry(0.5, 0.055, 8, 10, Math.PI / 2);
  build.add(bend, whitePaint, 0.5, 3.8, 0, 0, 0, Math.PI / 2);
  build.box(0.5, 0.1, 0.1, whitePaint, 0.7, 4.25, 0);
  const rim = new THREE.CylinderGeometry(0.55, 0.55, 0.14, 26);
  build.add(rim, paint(FINA.blue), 0.8, 3.7, 0, Math.PI / 2);
  const picture = finaDisc();
  for (const side of [-1, 1])
    build.add(new THREE.CircleGeometry(0.54, 26), picture, 0.8, 3.7, side * 0.075, 0, side < 0 ? Math.PI : 0);
  build.obstruct(0, 0, 0.2, 0.2);
}

/** The flag of the petrol firm on the grass on the other side of the road, and the box of grey boards beside it. */
function raiseFirmFlag() {
  const build = startOnGround(ROADSIDE.flag, 1.1);
  build.add(new THREE.CylinderGeometry(0.03, 0.05, 6, 8), whitePaint, 0, 2.7, 0);
  build.add(new THREE.PlaneGeometry(1.5, 1), finaCloth(), 0.62, 4.85, 0, 0, 0, -0.55);
  build.obstruct(0, 0, 0.2, 0.2);
  const stand = startOnGround(ROADSIDE.box, 1.25);
  const boards = paint('#8d8474', { kind: 2 });
  stand.box(1.7, 1.15, 1.05, boards, 0, -0.2, 0);
  stand.box(1.9, 0.07, 1.25, paint('#6f6a60', { kind: 2 }), 0, 0.95, 0);
  stand.obstruct(0, 0, 0.9, 0.6);
}

/** The signpost by the road, with one yellow and one white arm. What they said is not known, so they are blank. */
function raiseSignpost() {
  const build = startOnGround(ROADSIDE.signpost, 1.3);
  build.box(0.11, 2.6, 0.11, paint('#5d5a55'), 0, -0.3, 0);
  build.box(1.15, 0.26, 0.05, paint('#d9b13c'), 0.5, 1.95, 0.07);
  build.box(1.05, 0.24, 0.05, whitePaint, -0.4, 1.62, 0.07);
}

/** Builds what stands around the workshop at Ra. */
export function buildRaPetrol() {
  buildPumpRoof();
  raiseFinaSign();
  raiseFirmFlag();
  raiseSignpost();
}

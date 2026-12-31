/**
 * @file What stood outside the two BP stations in Horten: the kerb with pumps, the tall lamps with a yellow foot, and
 * the white board with the shield. The buildings are in `data/horten/382.json` and `data/horten/351.json`.
 *
 * Where the pumps stood is measured in the aerial photo of 18 May 1964. The looks are from Widerøe's colour photos: the
 * station in Torvgata from 1960 (002495), and the one by the canal harbour from 30 August 1965 (162183) and 6 June 1969
 * (191468). The shield is from their photo of 20 April 1961 (138805), where two of them lean on the workshop.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { buildLorry } from '../ferry/lorry-model.js';
import { sharedTile } from '../houses/house-types.js';

/** Green and yellow of BP. */
const BP_PAINT = { green: '#1f7044', yellow: '#e8c531' };

/**
 * The two stations. The kerb is given by its middle, its angle and its length, and the pumps and the lamps by metres
 * along it. `side` is the way that the lamps reach out: 1 is to the right of the angle.
 */
const BP_STATIONS = [
  {
    kerb: [1646, 3831.2, -0.66, 8.6],
    pumps: [-1.1, 0.1, 1.3],
    lamps: [-2.3, 2.5],
    side: -1,
    board: [1649.9, 3827.6],
  },
  {
    kerb: [2315.2, 3685.2, -1.22, 6.2],
    pumps: [-1, 0.1, 1.2],
    lamps: [-2.2, 2.3],
    side: 1,
    board: [2320, 3687],
  },
];

/** Tank lorries that stood behind the hut by the canal harbour: metres east and north, angle, cab and tank. */
const PARKED_TANKERS = [
  [2309.2, 3687.4, 3.49, BP_PAINT.green, '#e9e6da'],
  [2309, 3695, 3.49, BP_PAINT.green, BP_PAINT.yellow],
];

/** The face of the board: a yellow shield with a green edge and green letters, on white. */
function bpBoardPicture() {
  const map = canvasTexture(256, 256, (c) => {
    c.fillStyle = '#f1efe6';
    c.fillRect(0, 0, 256, 256);
    c.beginPath();
    c.moveTo(40, 44);
    c.quadraticCurveTo(84, 54, 128, 30);
    c.quadraticCurveTo(172, 54, 216, 44);
    c.quadraticCurveTo(226, 176, 128, 232);
    c.quadraticCurveTo(30, 176, 40, 44);
    c.fillStyle = BP_PAINT.yellow;
    c.fill();
    c.lineWidth = 13;
    c.strokeStyle = BP_PAINT.green;
    c.stroke();
    c.fillStyle = BP_PAINT.green;
    c.font = '800 98px Arial,sans-serif';
    c.textAlign = 'center';
    c.fillText('BP', 128, 154);
  });
  return standardMaterial({ map, roughness: 0.45 });
}

/**
 * A green pump with a yellow top, a dial on both sides, and a hose.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the kerb
 */
function placeBpPump(build, X) {
  const green = paint(BP_PAINT.green, { roughness: 0.4 });
  build.box(0.54, 1.2, 0.42, green, X, 0.12, 0);
  build.box(0.58, 0.44, 0.46, paint(BP_PAINT.yellow, { roughness: 0.4 }), X, 1.32, 0);
  for (const side of [-1, 1]) build.box(0.36, 0.28, 0.03, whitePaint, X, 1.4, side * 0.235);
  const rubber = paint('#1d1e20');
  build.box(0.07, 0.24, 0.1, rubber, X + 0.3, 0.95, 0);
  build.add(
    new THREE.TorusGeometry(0.3, 0.02, 6, 12, Math.PI),
    rubber,
    X + 0.32,
    0.72,
    0,
    0,
    Math.PI / 2,
    Math.PI,
  );
}

/**
 * A white lamp post with a tall, yellow foot. The top bends out over the yard.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the kerb
 * @param {number} side - 1 to reach out to the right of the angle, and -1 to the left
 */
function raiseBpLamp(build, X, side) {
  const pipe = (radius, length) => new THREE.CylinderGeometry(radius, radius, length, 10);
  build.box(0.5, 1.9, 0.4, paint(BP_PAINT.yellow, { roughness: 0.45 }), X, 0.12, 0);
  build.add(pipe(0.055, 3.1), whitePaint, X, 3.5, 0);
  const bend = new THREE.TorusGeometry(0.7, 0.05, 8, 10, Math.PI / 2).rotateY((-side * Math.PI) / 2);
  build.add(bend.rotateY(Math.PI), whitePaint, X, 5.05, side * 0.7);
  build.add(pipe(0.05, 0.6).rotateX(Math.PI / 2), whitePaint, X, 5.75, side);
  build.box(0.22, 0.1, 1.1, whitePaint, X, 5.72, side * 1.75);
}

/**
 * The white board on its yellow post.
 *
 * @param {number[]} place - metres east and north
 * @param {number} angle - the way that the board stands along, in radians
 */
function raiseBpBoard([x, y], angle) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  build.box(0.12, 4.9, 0.12, paint(BP_PAINT.yellow), 0, -0.3, 0);
  build.box(1.5, 1.5, 0.12, whitePaint, 0, 3.5, 0.1);
  const picture = bpBoardPicture();
  for (const side of [-1, 1])
    build.add(
      new THREE.PlaneGeometry(1.42, 1.42),
      picture,
      0,
      4.25,
      0.1 + side * 0.065,
      0,
      side < 0 ? Math.PI : 0,
    );
  obstacles.push([x, y, angle, 0.2, 0.2]);
}

/** Builds the pumps, the lamps and the boards of both stations, and the lorries. */
export function buildBpStations() {
  for (const { kerb, pumps, lamps, side, board } of BP_STATIONS) {
    const [x, y, angle, length] = kerb;
    const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
    build.box(length, 0.42, 1, foundationStone, 0, -0.3, 0);
    for (const X of pumps) placeBpPump(build, X);
    for (const X of lamps) raiseBpLamp(build, X, side);
    build.obstruct(0, 0, length / 2, 0.55);
    raiseBpBoard(board, angle + Math.PI / 2);
  }
  for (const [x, y, angle, cab, tank] of PARKED_TANKERS) {
    buildLorry(createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y)), tank, cab);
    obstacles.push([x, y, angle, 3.9, 1.2]);
  }
}

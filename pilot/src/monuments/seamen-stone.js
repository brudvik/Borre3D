/**
 * @file The memorial to the seamen of Åsgårdstrand who fell in the Second World War, in the park by the town hall: a
 * pillar of pale granite with a ship of bronze. Carl E. Paulsen made it, and it was unveiled on 21 July 1950.
 *
 * The stone is measured in the photographs in Tønsbergs Blad 22 July 1950 and in one of the same newspaper from a
 * later year, where the letters can be read. The slab with five names came after 1950. No source tells when, so it is
 * left out.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { TOWN } from '../houses/town-records.js';
import { STONE } from '../shading/masonry.js';
import { castSeamenShip } from './seamen-ship.js';
import { writeOnStone } from './stone-letters.js';
import { layWreath } from './wreaths.js';

/** The parts of the stone from the ground up: half the width below and above, and the height, in metres. */
const SEAMEN_COURSES = [
  [0.49, 0.49, 0.25],
  [0.295, 0.29, 0.12],
  [0.23, 0.22, 1.66],
];

/** How deep the lowest block goes into the ground. */
const SEAMEN_FOOTING = 0.4;

/**
 * The words on the front: metres from the top of the pillar to the middle of the line, and the width of the line. The
 * third line is worn. What is cut here fits the letters that can be seen and the places between them.
 */
const SEAMEN_WORDS = [
  ['DE SEILET DE SEILET', 0.21, 0.33],
  ['FOR SITT LAND', 0.287, 0.225],
  ['FOR SITT LAND DE GIKK', 0.355, 0.35],
  ['I DØDEN ALLE MANN', 0.42, 0.295],
  ['MINNETS SOL BESKINNER DEM', 0.484, 0.415],
  ['DER DE NU ER SEILET HJEM', 0.55, 0.39],
  ['TIL EN MINNEHAVN', 0.615, 0.257],
  ['PÅ SOLOPGANGENS', 0.68, 0.257],
  ['STRAND', 0.745, 0.12],
];

/**
 * A block with four sides that lean a little inwards.
 *
 * @param {number} low - half the width at the bottom
 * @param {number} up - half the width at the top
 * @param {number} high - metres
 */
function taperedBlock(low, up, high) {
  const shape = new THREE.CylinderGeometry(up * Math.SQRT2, low * Math.SQRT2, high, 4, 1).rotateY(
    Math.PI / 4,
  );
  const flat = shape.toNonIndexed().translate(0, high / 2, 0);
  flat.computeVertexNormals();
  return flat;
}

/**
 * Raises the stone, with the wreath that was laid there on 17 May 1964.
 */
export function raiseSeamenStone() {
  const [x, y, angle] = TOWN.find((house) => house.id == 'AASGAARDSTRAND-402').buildings[0].box;
  const build = createBuilder(x, y, groundHeight(x, y) + 0.02, angle, sharedTile(x, y));
  const granite = paint('#cbc9c3', { kind: STONE.granite });
  let Y = 0;
  build.box(0.98, SEAMEN_FOOTING, 0.98, granite, 0, -SEAMEN_FOOTING, 0);
  for (const [low, up, high] of SEAMEN_COURSES) {
    build.add(taperedBlock(low, up, high), granite, 0, Y, 0);
    Y += high;
  }
  const [wide, high] = [0.44, 0.66];
  const field = {
    wide,
    high,
    at: [0, Y - 0.14 - high / 2, 0.2243],
    tilt: 0.006,
    colour: '#2f2d2b',
    dots: 1500,
  };
  writeOnStone(
    build,
    { ...field, font: '500 # "Century Gothic","Futura",Arial,sans-serif' },
    SEAMEN_WORDS.map(([words, down, long]) => [words, down - 0.14, 0.034, long]),
  );
  castSeamenShip(build, Y);
  layWreath(build, [0.03, SEAMEN_COURSES[0][2], 0.42], 0);
  build.obstruct(0, 0, 0.6, 0.6);
}

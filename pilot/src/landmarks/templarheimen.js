/**
 * @file Templarheimen, the house of the temperance lodge Borgen in Ynglingeveien (BORRE-286): round logs with crossed
 * ends, a foundation of field stones, turf on the roof and a broad chimney over the open fireplace.
 *
 * Hortens Arbeiderblad of 2 January 1931 gives the size, the logs, the turf and the fireplace. Place, direction and
 * height are from today's map and laser heights, without the wing from 1978. The west gable, the foundation and the
 * chimney follow a photo in Gjengangeren of 10 January 1995. Until 1978 the logs had no boards outside them, as
 * Tønsbergs Blad wrote on 23 March 1979. The way in was in front, towards the street, as remembered in Borre. A photo
 * from 2012 gives the dark brown, the white windows with dark frames and the white door. That door is in the porch
 * from 1978, by the south-west corner. Here it stands in the gable, as close to that corner as the house allowed. The
 * windows in the other walls are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { gables, wallBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { addMesh } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { layTurf } from '../park/turf-roof.js';
import { addFarmDoor } from './farm-parts.js';
import { STONE } from '../shading/masonry.js';

/** Middle of the house in metres, and its direction. X runs east-north-east in the house, and Z south. */
const LODGE = [-477.05, -9.95, 0.206];

/** Half the length and width of the walls, and the heights of the eaves and the ridge above the floor. */
const LODGE_SIZE = { X: 5, Z: 3, eaves: 2.72, ridge: 4.72 };

/** How far the roof reaches outside the walls, along the house and across it. */
const LODGE_OVERHANG = [0.62, 0.67];

/** Radius of the logs, and the height from one to the next. */
const LOG = { radius: 0.115, course: 0.209 };

/** Tarred logs, a little different from each other. */
const TARRED_LOGS = ['#43342a', '#3b2e26', '#4a392d'].map((colour) => paint(colour));

/** The dark between the logs, and the boards along the edge of the roof. */
const TARRED_BOARDS = paint('#30261f', { kind: 1, side: 2 });

/** The door, and the bars of the windows. */
const LODGE_WHITE = paint('#eeece4');

/** Stones in the foundation. */
const FIELD_STONES = ['#8d8a83', '#7b7973', '#9c9588'].map((colour) =>
  paint(colour, { kind: STONE.granite }),
);

/** Mortar of the foundation and the chimney. */
const LODGE_MORTAR = paint('#7f7a70', { kind: 5 });

/** Random numbers of its own, so that the house does not disturb the rest of the village. */
const lodgeRandom = createRandom(1930);

/**
 * Lays one log.
 *
 * @param {Object} build - builder of the house
 * @param {string} side - 'l' for a log along the house, 'g' for one across it
 * @param {number} half - half its length
 * @param {number} y - height of its middle
 * @param {number} wall - where the wall stands
 */
function layLog(build, side, half, y, wall) {
  const radius = LOG.radius * (0.96 + lodgeRandom() * 0.08);
  const log = new THREE.CylinderGeometry(radius, radius, 2 * half, 10);
  const wood = TARRED_LOGS[Math.floor(lodgeRandom() * 3)];
  if (side == 'l') build.add(log, wood, 0, y, wall, 0, 0, Math.PI / 2);
  else build.add(log, wood, wall, y, 0, Math.PI / 2);
}

/**
 * The four walls of logs. The logs of the gables lie half a log higher than those along the house.
 *
 * @param {Object} build - builder of the house
 */
function layLogWalls(build) {
  const { X, Z, eaves, ridge } = LODGE_SIZE;
  wallBox(build, TARRED_BOARDS, -X, X, -Z, Z, eaves);
  gables(build, TARRED_BOARDS, -X, X, Z, eaves, ridge);
  for (let y = LOG.radius; y < eaves; y += LOG.course)
    for (const side of [-1, 1]) layLog(build, 'l', X + 0.3, y, side * Z);
  for (let y = LOG.radius * 1.9; y < ridge - 0.2; y += LOG.course) {
    const half = y < eaves - 0.1 ? Z + 0.3 : ((ridge - y - 0.1) * Z) / (ridge - eaves);
    for (const side of [-1, 1]) layLog(build, 'g', half, y, side * X);
  }
  // the purlins that carry the roof outside the gables
  for (const [z, y] of [
    [0, ridge - 0.2],
    [-1.6, ridge - 1.27],
    [1.6, ridge - 1.27],
  ])
    layLog(build, 'l', X + LODGE_OVERHANG[0] - 0.08, y, z);
}

/**
 * The foundation of round stones from the fields.
 *
 * @param {Object} build - builder of the house
 */
function layFieldStones(build) {
  const { X, Z } = LODGE_SIZE;
  build.box(2 * X, 1.6, 2 * Z, LODGE_MORTAR, 0, -1.6, 0);
  const stone = (x, y, z) => {
    const size = 0.15 + lodgeRandom() * 0.07;
    const shape = new THREE.IcosahedronGeometry(size, 1).scale(1.15, 0.85, 1);
    build.add(shape, FIELD_STONES[Math.floor(lodgeRandom() * 3)], x, y, z, 0, lodgeRandom() * 6);
  };
  for (let row = 0; row < 4; row++) {
    const y = -0.15 - row * 0.26;
    for (let x = -X; x <= X; x += 0.31) for (const side of [-1, 1]) stone(x, y, side * Z);
    for (let z = -Z; z <= Z; z += 0.31) for (const side of [-1, 1]) stone(side * X, y, z);
  }
}

/**
 * Turf on the roof, with dark boards under it and along its edges.
 *
 * @param {Object} build - builder of the house
 * @param {number} floor - height of the floor above the sea
 */
function layLodgeRoof(build, floor) {
  const { X, Z, eaves, ridge } = LODGE_SIZE;
  const [along, across] = LODGE_OVERHANG;
  const low = eaves - (across * (ridge - eaves)) / Z;
  const turf = layTurf(build, X + along, Z + across, low + 0.14, ridge + 0.14);
  const grass = addMesh(turf.geometry, turf.material, false);
  grass.position.set(LODGE[0], floor, -LODGE[1]);
  grass.rotation.y = LODGE[2];
  build.gableRoof(TARRED_BOARDS, -X, X, 0, Z, eaves, ridge, across, along);
  for (const side of [-1, 1]) {
    build.bargeboards(TARRED_BOARDS, side * (X + along), 0, Z, eaves + 0.24, ridge + 0.24, across);
    build.box(2 * (X + along), 0.2, 0.06, TARRED_BOARDS, 0, low + 0.1, side * (Z + across));
  }
}

/**
 * The windows with small panes, and the door towards the street with its steps of stone.
 *
 * @param {Object} build - builder of the house
 */
function openLodgeWalls(build) {
  const { X, Z } = LODGE_SIZE;
  const [long, gable] = [Z + LOG.radius, X + LOG.radius];
  const panes = (columns, crossBars) => ({ columns, crossBars, trim: TARRED_BOARDS, bars: LODGE_WHITE });
  // the west gable, as in the photo, but with the door
  build.window('g', -2.05, 0.9, 1.95, 0.9, -gable, panes(4, 3));
  build.window('g', 0, 2.95, 3.6, 0.55, -gable, panes(3, 2));
  for (const z of [-1.5, 1.5]) build.window('g', z, 0.9, 1.95, 0.9, gable, panes(4, 3));
  for (const x of [-3.2, 0.2, 3.2]) build.window('l', x, 0.9, 1.95, 0.9, -long, panes(4, 3));
  for (const x of [-3.2, 0, 3.2]) build.window('l', x, 0.9, 1.95, 0.9, long, panes(4, 3));
  addFarmDoor(build, 'g', 1.75, -gable, [0.95, 1.95], LODGE_WHITE, TARRED_BOARDS);
  for (const step of [0, 1, 2, 3])
    build.box(
      0.42,
      0.9,
      1.7 + step * 0.2,
      FIELD_STONES[0],
      -gable - 0.2 - step * 0.36,
      -0.98 - step * 0.19,
      1.75,
    );
}

/** Builds Templarheimen on the highest corner of the ground, with its floor a little above it. */
export function buildTemplarheimen() {
  const [x, y, angle] = LODGE;
  const { X, Z, ridge } = LODGE_SIZE;
  const corners = [-1, 1].flatMap((a) => [-1, 1].map((b) => [a * X, b * Z]));
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const ground = corners.map(([a, b]) => groundHeight(x + a * cos + b * sin, y + a * sin - b * cos));
  const floor = Math.max(...ground) + 0.35;
  const build = createBuilder(x, y, floor, angle);
  layFieldStones(build);
  layLogWalls(build);
  layLodgeRoof(build, floor);
  openLodgeWalls(build);
  build.box(0.8, 2, 0.95, LODGE_MORTAR, -2.6, ridge - 0.9, 0);
  build.box(0.94, 0.1, 1.09, LODGE_MORTAR, -2.6, ridge + 1.1, 0);
  build.finish();
  build.obstruct(0, 0, X + 0.35, Z + 0.35);
}

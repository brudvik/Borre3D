/**
 * @file The end of the avenue at Semb: steps down to Borrevannet between white railings, chains, a white rowing boat,
 * last year's reeds, and the white pavilion on the far shore, in line with the avenue and the front door.
 *
 * The steps and the boat are from a photo taken on the lake, and the pavilion from K. Teigen's photo from the stairs.
 * It is seen as a white, round spot in the aerial photo too.
 */
import { SCENE } from '../core/helpers.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { buildBoat } from '../landmarks/boat-model.js';
import { createFleet, ropeGeometry } from '../landmarks/fleet.js';
import { growPlants } from '../outdoors/plant-cards.js';
import { STONE } from '../shading/masonry.js';

/** Where the steps start, and the direction out over the lake. */
const LANDING = { at: [-703.6, 1921.6], angle: Math.PI - 0.13 };

/** The boat, as for buildBoat, and the pavilion with its radius. */
const [SEMB_BOAT, LAKE_PAVILION] = [
  [-708.5, 1915.2, -86, 4.7, 0],
  [-1078, 1974, 1.75],
];

/** Granite, white paint, white plaster and the chains. */
const LANDING_PAINT = {
  granite: paint('#a5a198', { kind: STONE.granite }),
  white: paint('#efece2'),
  plaster: paint('#ebe7dc', { kind: 5 }),
  chain: paint('#5a5a56', { metalness: 0.4, roughness: 0.6 }),
};

/**
 * A white railing panel with a square and a cross.
 *
 * @param {Object} build - builder
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} Y - its foot
 * @param {number} long - metres
 * @param {boolean} isAlong - along X, and not along Z?
 */
function setPanel(build, X, Z, Y, long, isAlong) {
  const { white } = LANDING_PAINT;
  const piece = (u, y, wide, high, tilt = 0) =>
    build.box(
      wide,
      high,
      0.07,
      white,
      X + (isAlong ? u : 0),
      Y + y,
      Z + (isAlong ? 0 : u),
      0,
      isAlong ? 0 : Math.PI / 2,
      tilt,
    );
  for (const e of [-1, 1]) piece(e * (long / 2 - 0.06), 0, 0.12, 1.02);
  for (const y of [0, 0.44, 0.94]) piece(0, y, long, 0.09);
  const slope = Math.atan2(0.35, long - 0.24);
  for (const e of [-1, 1]) piece(0, 0.24, Math.hypot(0.35, long - 0.24), 0.05, e * slope);
  for (const e of [-1, 1]) piece(e * 0.14, 0.5, 0.06, 0.45);
}

/** The steps, the blocks beside them and the railings. */
function buildLakeSteps() {
  const { granite, white, chain } = LANDING_PAINT;
  const { at, angle } = LANDING;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const toWorld = (X, Z) => [at[0] + cos * X + sin * Z, at[1] + sin * X - cos * Z];
  const water = SCENE.water.level;
  const deck = Math.max(...[-1.3, 0, 1.3].map((Z) => groundHeight(...toWorld(-2.2, Z)))) + 0.05;
  const build = createBuilder(...at, 0, angle);
  build.box(3.3, 1.6, 3.3, granite, -0.8, deck - 1.6, 0);
  const count = 6;
  const rise = (deck - water + 0.15) / count;
  for (let i = 0; i < count; i++)
    build.box(0.36, 1.3, 1.3, granite, 1 + i * 0.32, deck - rise * (i + 1) - 1.3, 0);
  addFloor({ at: toWorld(-0.8, 0), angle, half: [1.7, 1.65], heights: [deck, deck], along: 'x' });
  addFloor({ at: toWorld(1.8, 0), angle, half: [0.95, 0.65], heights: [deck, water - 0.1], along: 'x' });
  for (const e of [-1, 1]) {
    build.box(1.75, deck - water + 1.2, 1, granite, 1.7, water - 1.2, e * 1.16);
    setPanel(build, 2.5, e * 1.16, deck, 0.95, false);
    setPanel(build, 1.7, e * 1.6, deck, 1.6, true);
    build.obstruct(1.7, e * 1.16, 0.9, 0.5);
    build.add(new THREE.SphereGeometry(0.09, 12, 8), white, 2.5, deck + 1.1, e * 1.6);
    // a chain from the railing down to the shore on each side
    const [hx, hy] = toWorld(2.5, e * 1.62);
    const [px, py] = toWorld(1.6, e * 5.6);
    const foot = Math.max(groundHeight(px, py), water) + 0.05;
    build.box(0.1, 0.6, 0.1, white, 1.6, foot - 0.5, e * 5.6);
    const links = ropeGeometry([hx, hy, deck + 0.95], [px, py, foot], 0.25, 0.022);
    // from the world to the coordinates of the steps
    links.applyMatrix4(new THREE.Matrix4().makeRotationY(angle).setPosition(at[0], 0, -at[1]).invert());
    build.add(links, chain, 0, 0, 0);
  }
  build.finish();
}

/** The rowing boat, tied to the railing. */
function moorSembBoat() {
  const [x, y, degrees] = SEMB_BOAT;
  const place = [x, y, (degrees * Math.PI) / 180];
  const fleet = createFleet();
  fleet.add(buildBoat(SEMB_BOAT, SCENE.water.level - 0.14), place, 0.5);
  fleet.finish();
}

/** Pale reeds along the shore, with an opening at the steps. */
function growReeds() {
  const random = createRandom(1964);
  const plants = [];
  const water = SCENE.water.level;
  for (let i = 0; i < 2600; i++) {
    const y = 1880 + random() * 85;
    const x = -711 + random() * 26;
    const off = Math.abs(y - (1921.3 - (x + 701) * 0.13));
    if (off < 3.4) continue;
    const ground = groundHeight(x, y);
    if (ground < water - 0.42 || ground > water + 0.45) continue;
    plants.push([random() < 0.7 ? 'straw' : 'tallGrass', x, y, 1.3 + random() * 0.8, ground]);
  }
  growPlants(plants, 110);
}

/** The pavilion: two steps, eight columns, a ring and a dome with a ball on top. */
function buildLakePavilion() {
  const { plaster, white } = LANDING_PAINT;
  const [x, y, radius] = LAKE_PAVILION;
  const build = createBuilder(x, y, groundHeight(x, y), 0);
  const round = (r, high, Y, material = plaster) =>
    build.add(new THREE.CylinderGeometry(r, r, high, 32), material, 0, Y + high / 2, 0);
  round(radius + 0.35, 1.2, -0.95);
  round(radius + 0.08, 0.2, 0.25);
  for (let i = 0; i < 8; i++) {
    const angle = ((i + 0.5) * Math.PI) / 4;
    const [X, Z] = [Math.cos(angle) * (radius - 0.2), Math.sin(angle) * (radius - 0.2)];
    build.add(new THREE.CylinderGeometry(0.12, 0.15, 2.3, 14), white, X, 1.6, Z);
    build.box(0.38, 0.12, 0.38, white, X, 0.45, Z, 0, -angle);
    build.box(0.36, 0.1, 0.36, white, X, 2.67, Z, 0, -angle);
  }
  round(radius + 0.05, 0.4, 2.77);
  round(radius + 0.18, 0.1, 3.17);
  const dome = new THREE.SphereGeometry(radius, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  build.add(dome, plaster, 0, 3.27, 0);
  build.add(new THREE.SphereGeometry(0.14, 12, 8), white, 0, 3.4 + radius, 0);
  build.obstruct(0, 0, radius, radius);
  build.finish();
}

/** Builds what stands by the lake. */
export function buildLakeLanding() {
  buildLakeSteps();
  moorSembBoat();
  growReeds();
  buildLakePavilion();
}

/**
 * @file The post of concrete by the shore at Langgrunn (LANGGRUNN-021): a railing on its roof, slits to look out of,
 * and an oval platform of steel in front of it. Drawn after two colour photos from July 1966 and the aerial photo of
 * 1964. What it was for is not known. The two red plates on the platform may have been for guns or sights.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { TOWN } from '../houses/town-records.js';
import { STONE } from '../shading/masonry.js';

/** The platform beside the post: its middle, half its size, and its height above the ground, in metres. */
const OVAL_DECK = { X: 8.1, wide: 3.75, long: 5.8, high: 0.95 };

/** Points around the edge of the platform, and which of them have a post. */
const [EDGE_POINTS, EDGE_STEP] = [48, 4];

/** Paint on the steel, the deck, the dark slits, red lead, and concrete in the grass. */
const POST_PAINT = {
  rail: paint('#e3e3dd', { roughness: 0.6 }),
  deck: paint('#6b625f', { roughness: 0.85 }),
  slit: paint('#17181a'),
  red: paint('#7d3027'),
  slab: paint('#a7a294', { kind: STONE.concrete }),
};

/**
 * A straight bar between two points.
 *
 * @param {Object} build - builder
 * @param {number[]} from - X, Y and Z
 * @param {number[]} to - the other end
 * @param {number} thick - metres
 */
function layRail(build, [ax, ay, az], [bx, by, bz], thick) {
  const long = Math.hypot(bx - ax, bz - az);
  const turn = Math.atan2(az - bz, bx - ax);
  const [X, Y, Z] = [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2];
  build.box(long + thick, thick, thick, POST_PAINT.rail, X, Y, Z, 0, turn);
}

/**
 * The railing around the roof of the post.
 *
 * @param {Object} build - builder
 * @param {number[]} size - half the length and the width, and the height
 */
function railRoof(build, [a, b, high]) {
  const corners = [
    [-a, -b],
    [a, -b],
    [a, b],
    [-a, b],
  ].map(([X, Z]) => [X * 0.96, Z * 0.96]);
  corners.forEach(([x0, z0], i) => {
    const [x1, z1] = corners[(i + 1) % 4];
    for (const y of [0.5, 0.98]) layRail(build, [x0, high + y, z0], [x1, high + y, z1], 0.05);
    for (let k = 0; k < 7; k++)
      build.box(0.05, 1, 0.05, POST_PAINT.rail, x0 + ((x1 - x0) * k) / 7, high, z0 + ((z1 - z0) * k) / 7);
  });
}

/**
 * The oval platform: a deck of steel on posts, with three bars around it.
 *
 * @param {Object} build - builder, with its zero at the foot of the post
 * @param {number} top - height of the deck
 */
function buildOvalDeck(build, top) {
  const { X, wide, long } = OVAL_DECK;
  const { deck, rail, red } = POST_PAINT;
  // rounder than a rectangle, and squarer than an ellipse
  const edge = Array.from({ length: EDGE_POINTS }, (_, i) => {
    const turn = (i / EDGE_POINTS) * Math.PI * 2;
    const bow = (value) => Math.sign(value) * Math.abs(value) ** 0.8;
    return [X + bow(Math.cos(turn)) * wide, bow(Math.sin(turn)) * long];
  });
  const outline = new THREE.Shape(edge.map(([x, z]) => new THREE.Vector2(x, -z)));
  const plate = new THREE.ExtrudeGeometry(outline, { depth: 0.08, bevelEnabled: false });
  build.add(plate, deck, 0, top - 0.08, 0, -Math.PI / 2);
  edge.forEach(([x, z], i) => {
    const [x1, z1] = edge[(i + 1) % EDGE_POINTS];
    layRail(build, [x, top - 0.12, z], [x1, top - 0.12, z1], 0.14);
    // no railing against the wall of the post
    if (Math.max(x, x1) < X - wide * 0.94) return;
    for (const y of [0.5, 0.98]) layRail(build, [x, top + y, z], [x1, top + y, z1], 0.05);
    if (i % EDGE_STEP) return;
    build.box(0.08, top + 1.6, 0.08, rail, x, -0.6, z);
    build.obstruct(x, z, 0.45, 0.45);
  });
  for (const Z of [-2.1, 2.1])
    build.add(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 20), red, X, top + 0.02, Z);
}

/**
 * Builds the platform, the railing and the slits, and lays a slab of concrete in the grass.
 */
export function buildGunPost() {
  const [x, y, angle, length, width, eaves] = TOWN.find((house) => house.id == 'LANGGRUNN-021').buildings[0]
    .box;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const at = [x + cos * OVAL_DECK.X, y + sin * OVAL_DECK.X];
  const base = groundHeight(x, y);
  const build = createBuilder(x, y, base, angle);
  railRoof(build, [length / 2, width / 2, eaves + 0.12]);
  for (const Z of [-3.2, -2, 2, 3.2])
    build.box(0.04, 0.3, 1.05, POST_PAINT.slit, length / 2 + 0.01, eaves - 0.85, Z);
  build.box(0.09, 0.1, width + 0.06, POST_PAINT.slab, length / 2, eaves - 1, 0);
  const top = groundHeight(...at) - base + OVAL_DECK.high;
  buildOvalDeck(build, top);
  const floor = base + top;
  addFloor({
    at,
    angle,
    half: [OVAL_DECK.wide * 0.9, OVAL_DECK.long * 0.9],
    heights: [floor, floor],
    along: 'x',
  });
  build.finish();
  const slab = createBuilder(1208.4, 953.4, groundHeight(1208.4, 953.4), -0.05);
  slab.box(2.7, 0.3, 3.1, POST_PAINT.slab, 0, -0.26, 0);
  slab.finish();
}

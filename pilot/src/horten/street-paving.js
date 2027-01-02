/**
 * @file Pavements with kerbs of granite along the streets of Horten, the zebra crossing and the street lamps.
 *
 * The film from 1958 shows the setts, the crossing by Storgata 17 and the lamps on arms. The streets are measured in
 * the aerial photo of 1954; that the pavements are paved with slabs is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { SCENE } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';
import { isBuilt } from '../houses/town-records.js';
import { headlights } from '../outdoors/car-model.js';
import { STONE } from '../shading/masonry.js';

/** How high the pavement is above the street, in metres. */
const KERB = 0.11;

/** How far from the kerb a house may stand and still have the pavement up to its wall, in metres. */
const WIDEST = 6.5;

/** What is shorter than this is a statue or a kiosk, and the pavement does not go up to it, in metres. */
const NARROWEST_HOUSE = 2;

/** Slabs of concrete, in two shades so that one sees the joints. */
const PAVEMENT_SLABS = [paint('#8d8981', { kind: 5 }), paint('#86827a', { kind: 5 })];

/** Granite along the edge. */
const KERB_STONE = paint('#a19e96', { kind: STONE.granite });

/** The crossing: where it is, and the direction of the street in radians. */
const ZEBRA = { at: [1649.5, 3735.4], angle: 0.849, stripes: 8 };

/**
 * Is a point in the carriageway of a street, or on Torget?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {Object} own - the street that the pavement belongs to
 */
function isCarriageway(x, y, own) {
  let inside = false;
  const square = SCENE.hortenSquare;
  for (const [i, [bx, by]] of square.entries()) {
    const [ax, ay] = square.at(i - 1);
    if (ay > y != by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay)) inside = !inside;
  }
  if (inside) return true;
  return SCENE.hortenStreets.some((street) => {
    const [, line, width] = street;
    const reach = width / 2 + (street == own ? 0.1 : 0.25);
    return line.slice(1).some(([bx, by], i) => {
      const [ax, ay] = line[i];
      const [dx, dy] = [bx - ax, by - ay];
      const u = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy);
      return u >= 0 && u <= 1 && Math.hypot(ax + dx * u - x, ay + dy * u - y) < reach;
    });
  });
}

/**
 * The line beside a street, at a distance to the left of it.
 *
 * @param {number[][]} line - middle of the street
 * @param {number} offset - metres to the left; negative is to the right
 */
function besideLine(line, offset) {
  return line.map(([x, y], i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [x - ((b[1] - a[1]) / long) * offset, y + ((b[0] - a[0]) / long) * offset];
  });
}

/**
 * How wide the pavement is at a point: all the way to the wall when a house stands close behind it.
 *
 * @param {number[]} edge - a point on the kerb
 * @param {number[]} out - direction away from the street, one metre long
 * @param {number} usual - width where there is no house, in metres
 * @param {number} [widest] - how far away a wall may be, in metres
 */
function pavementWidth(edge, out, usual, widest = WIDEST) {
  for (let wide = 0.8; wide < widest; wide += 0.2)
    if (isBuilt(edge[0] + out[0] * wide, edge[1] + out[1] * wide, 0, NARROWEST_HOUSE)) return wide + 0.1;
  return usual;
}

/**
 * One slab of the pavement with its kerb. A slab that reaches into another street is halved, down to a few feet, so
 * that the pavements meet at the corners.
 *
 * @param {Object} edge - `street`, `side` (1 to the left, -1 to the right) and `usual`, the width without a house
 * @param {number[]} kerb - the middle of the slab along the kerb
 * @param {number} long - length in metres
 * @param {number} angle - direction of the street in radians
 * @param {Object} slab - material of the slab
 */
function laySlab(edge, kerb, long, angle, slab) {
  const { street, side, usual } = edge;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const out = [-side * sin, side * cos];
  const wide = pavementWidth(kerb, out, usual, street[5]);
  const [x, y] = [kerb[0] + (out[0] * wide) / 2, kerb[1] + (out[1] * wide) / 2];
  const ends = [-0.5, 0.5].map((e) => [x + e * cos * long, y + e * sin * long]);
  const corners = ends.flatMap(([a, b]) =>
    [0.4, wide / 2].map((r) => [a + out[0] * (r - 0.3), b + out[1] * (r - 0.3)]),
  );
  if ([[x, y], ...corners].some(([a, b]) => isCarriageway(a, b, street))) {
    if (long < 0.7) return;
    for (const e of [-0.25, 0.25])
      laySlab(edge, [kerb[0] + e * cos * long, kerb[1] + e * sin * long], long / 2, angle, slab);
    return;
  }
  const heights = ends.map(([a, b]) => groundHeight(a, b) + KERB);
  const build = createBuilder(x, y, (heights[0] + heights[1]) / 2, angle, sharedTile(x, y));
  const tilt = Math.atan2(heights[1] - heights[0], long);
  build.box(long + 0.04, 0.6, wide - 0.16, slab, 0, -0.6, side * -0.08, 0, 0, tilt);
  build.box(long + 0.04, 0.62, 0.17, KERB_STONE, 0, -0.61, side * (wide / 2 - 0.085), 0, 0, tilt);
  addFloor({ at: [x, y], angle, half: [long / 2 + 0.05, wide / 2], heights, along: 'x' });
}

/**
 * The pavements of one street.
 *
 * @param {Array} street - from SCENE.hortenStreets
 */
function layPavements(street) {
  const [, line, width, , pavement] = street;
  const [left, right] = Array.isArray(pavement) ? pavement : [pavement, pavement];
  for (const side of [-1, 1]) {
    const usual = side > 0 ? left : right;
    if (!usual) continue;
    let count = 0;
    walkAlong(
      besideLine(line, (side * width) / 2),
      (x, y, long, angle) =>
        laySlab({ street, side, usual }, [x, y], long, angle, PAVEMENT_SLABS[++count % 2]),
      2.4,
    );
  }
}

/** Painted stripes across Storgata by number 17. */
function paintZebra() {
  const { at, angle, stripes } = ZEBRA;
  const white = paint('#d9d6cb');
  for (let i = 0; i < stripes; i++) {
    const across = (i - (stripes - 1) / 2) * 1;
    const [x, y] = [at[0] - Math.sin(angle) * across, at[1] + Math.cos(angle) * across];
    const [cos, sin] = [Math.cos(angle) * 1.4, Math.sin(angle) * 1.4];
    const [a, b] = [groundHeight(x - cos, y - sin), groundHeight(x + cos, y + sin)];
    const build = createBuilder(x, y, (a + b) / 2, angle, sharedTile(x, y));
    build.box(2.8, 0.05, 0.5, white, 0, -0.032, 0, 0, 0, Math.atan2(b - a, 2.8));
  }
}

/**
 * A street lamp: a post of steel with an arm over the street.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction of the street
 * @param {number} side - 1 when the street is to the right of the post, or -1
 */
function raiseLamp(x, y, angle, side) {
  const build = createBuilder(x, y, groundHeight(x, y) + KERB, angle, sharedTile(x, y));
  const steel = paint('#5d6662', { roughness: 0.55 });
  build.add(new THREE.CylinderGeometry(0.06, 0.1, 6.6, 10), steel, 0, 3.3, 0);
  build.box(0.2, 0.9, 0.2, steel, 0, 0, 0);
  build.box(0.06, 0.06, 1.7, steel, 0, 6.6, side * 0.8, side * -0.2);
  build.add(
    new THREE.ConeGeometry(0.34, 0.3, 14, 1, true),
    paint('#5d6662', { side: 2 }),
    0,
    6.72,
    side * 1.7,
  );
  build.add(new THREE.SphereGeometry(0.15, 12, 8), headlights, 0, 6.6, side * 1.7);
  obstacles.push([x, y, 0, 0.16, 0.16]);
}

/** Lamps that would stand in front of the name of a shop, by number, and how many metres further on they stand. */
const MOVED_LAMPS = { 8: 5.5 };

/** Lamps along both parts of Storgata, on one side and then the other. */
function lightStorgata() {
  for (const street of SCENE.hortenStreets) {
    const [name, line, width] = street;
    if (name != 'Storgata') continue;
    let count = 0;
    walkAlong(
      line,
      (x, y, long, angle) => {
        const side = count % 2 ? 1 : -1;
        const out = side * (width / 2 + 0.45);
        const on = MOVED_LAMPS[count++] ?? 0;
        const [a, b] = [
          x - Math.sin(angle) * out + Math.cos(angle) * on,
          y + Math.cos(angle) * out + Math.sin(angle) * on,
        ];
        if (y > 3500 && !isCarriageway(a, b, street)) raiseLamp(a, b, angle, side);
      },
      24,
    );
  }
}

/**
 * Lays the pavements and puts up the lamps.
 */
export function paveStreets() {
  SCENE.hortenStreets.forEach(layPavements);
  paintZebra();
  lightStorgata();
}

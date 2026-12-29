/**
 * @file The boats in the harbour of Åsgårdstrand: rowing boats and small motor boats along the quay and the piers, two
 * sailing boats, and boats drawn up on land.
 *
 * Places follow the aerial photo of 1960, and colours those of 1960 and 1963.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** Varnished planks, as most small boats had. */
const VARNISH = paint('#a8733a', { side: 2 });

/** Colours of the hulls. */
const HULLS = [
  paint('#e6e3d9', { side: 2 }),
  VARNISH,
  paint('#8f5a2c', { side: 2 }),
  paint('#cfc9b8', { side: 2 }),
  paint('#6f2f27', { side: 2 }),
  paint('#7e9a8c', { side: 2 }),
];

/** Thwarts, floors and masts. */
const BOAT_WOOD = paint('#b98d58', { side: 2 });

/** White decks and cabins. */
const DECK_WHITE = paint('#ece9df', { side: 2 });

/** Dark windows of the cabins. */
const CABIN_GLASS = paint('#2b3338');

/** Ropes and rigging. */
const RIGGING = paint('#6b6458');

/** Boats on the water: x, y, direction in degrees, length, colour, and `cabin` or `mast`. */
const AFLOAT = [
  [430.5, -3557.5, 25, 4.4, 0],
  [431.8, -3561, 25, 4.2, 1],
  [433.8, -3566, 28, 4.6, 0],
  [436.6, -3567.6, 25, 4.2, 5],
  [437.2, -3572, 25, 4.4, 0],
  [440.5, -3579, 30, 4.6, 1],
  [443.2, -3591.6, 20, 3.6, 0],
  [447.2, -3601.5, -80, 5, 1],
  [452.8, -3607.6, 25, 5.6, 0, 'mast'],
  [458.8, -3621.4, 28, 5, 0],
  [465.6, -3631, 3, 9.2, 0, 'cabin'],
  [467.3, -3636.8, 60, 5.6, 2],
  [468.6, -3643, 25, 5, 0],
  [469.8, -3646.6, -45, 5, 1],
  [471.6, -3651, 25, 4.4, 3],
  [478.7, -3656.8, 70, 4.6, 0],
  [482.6, -3653.9, 100, 5, 1],
  [484.8, -3653.4, 100, 4.6, 0],
  [488, -3651.6, 95, 5.4, 2],
  [491.2, -3649.8, 95, 4.8, 1],
  [494.2, -3648.4, 100, 5.4, 0, 'cabin'],
  [497.4, -3646.6, 100, 5, 1],
  [500.8, -3645.6, 100, 6, 0, 'cabin'],
  [506, -3643.6, 105, 6.2, 1, 'cabin'],
  [509, -3642.2, 105, 6.4, 0, 'mast'],
  [512.2, -3640.8, 90, 5, 4],
  [514.4, -3639.8, 95, 5.8, 1],
  [516.6, -3639, 95, 5.2, 0],
  [519.4, -3637, 100, 6.8, 0, 'cabin'],
  [521.6, -3636.2, 95, 6, 1],
  [525, -3634.6, 95, 5, 2],
  [529.5, -3607.9, 178, 7, 0, 'cabin'],
  [458.3, -3537.4, 100, 5.4, 0],
  [460.4, -3537, 95, 5.2, 1],
  [462.8, -3536.6, 85, 5.4, 0],
  [468, -3536.3, 90, 6.8, 2, 'cabin'],
  [475.6, -3533.4, 95, 7, 0, 'mast'],
  [478.6, -3533, 95, 6, 0],
  [483.8, -3529.8, 90, 5, 1],
];

/** Boats on land, some of them upside down or under a cover. */
const ASHORE = [
  [416.4, -3566, 20, 6, 0],
  [421.4, -3562, 25, 4.6, 5],
  [419.2, -3573.4, 15, 6.4, 4],
  [426.6, -3575.6, 22, 5.6, 0],
  [420.4, -3578.2, 18, 5.8, 1],
  [423.4, -3591.4, 25, 6.2, 2],
  [428.4, -3589, 25, 6, 1],
  [433.4, -3593.4, 30, 5.6, 1],
  [429.9, -3605.8, 8, 5, 0],
  [430.9, -3608.4, 8, 5.6, 0],
];

/**
 * Cross section of a hull.
 *
 * @param {number} u - from -1 at the stern to 1 at the stem
 * @param {number} long - length of the boat in metres
 * @param {boolean} hasDeck - a bigger boat with higher sides
 */
function hullSection(u, long, hasDeck) {
  const beam = (hasDeck ? 0.165 : 0.17) * long;
  const wide = beam * (u > 0 ? (1 - u ** 2.3) ** 0.8 : 1 - 0.45 * Math.abs(u) ** 2.6) + 0.015;
  const top = (hasDeck ? 0.14 : 0.115) * long * (1 + 0.45 * u ** 2);
  const keel = 0.01 + 0.24 * Math.abs(u) ** 4;
  const X = (u * long) / 2;
  return [
    [X, top, -wide],
    [X, keel + top * 0.35, -wide * 0.78],
    [X, keel, 0],
    [X, keel + top * 0.35, wide * 0.78],
    [X, top, wide],
  ];
}

/**
 * Half the width inside a hull at some height above the lowest point of the keel.
 *
 * @param {number[][]} section - from hullSection
 * @param {number} height - metres
 */
function widthInHull([[, top, side], [, bilge, low], [, keel]], height) {
  const share = (from, to) => Math.min(1, Math.max(0, (height - from) / (to - from)));
  const inner = Math.abs(low);
  return height < bilge ? inner * share(keel, bilge) : inner + (Math.abs(side) - inner) * share(bilge, top);
}

/**
 * Builds the mast, the boom and the rigging of a sailing boat.
 *
 * @param {Object} build - builder of the boat
 * @param {number} long - length of the boat in metres
 */
function addRig(build, long) {
  const high = long * 1.15;
  build.add(new THREE.CylinderGeometry(0.035, 0.055, high, 6), BOAT_WOOD, long * 0.12, high / 2 + 0.4, 0);
  build.box(long * 0.42, 0.22, 0.2, DECK_WHITE, -long * 0.1, 1.35, 0);
  // the ends are at the gunwale, which is higher at the bow and the stern
  for (const [X, Z, end] of [
    [long / 2, 0, long * 0.2],
    [-long / 2, 0, long * 0.2],
    [long * 0.08, long * 0.16, long * 0.14],
    [long * 0.08, -long * 0.16, long * 0.14],
  ]) {
    const [dx, dy] = [X - long * 0.12, end - (high + 0.3)];
    const reach = Math.hypot(dx, dy, Z);
    const stay = new THREE.CylinderGeometry(0.008, 0.008, reach, 3);
    const turn = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(dx, dy, Z).normalize(),
    );
    stay.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
    build.add(stay, RIGGING, long * 0.12 + dx / 2, (end + high + 0.3) / 2, Z / 2);
  }
}

/**
 * Builds one boat.
 *
 * @param {Array} boat - as in AFLOAT
 * @param {number} height - height of the keel above the sea
 * @param {Map} parts - the parts by material
 */
export function buildBoat([x, y, degrees, long, colour, kind], height, parts) {
  const build = createBuilder(x, y, height, (degrees * Math.PI) / 180, parts);
  const [sections, hull] = [10, HULLS[colour]];
  const at = (i) => hullSection((i / sections) * 2 - 1, long, !!kind);
  for (let i = 0; i < sections; i++) {
    const [a, b] = [at(i), at(i + 1)];
    for (let j = 0; j < 4; j++) build.face(hull, a[j], b[j], b[j + 1], a[j + 1]);
  }
  build.face(hull, ...at(0));
  const [, high] = at(sections / 2)[0];
  if (!kind) {
    // the floor fills the hull, so that no water shows inside a boat that lies in the sea
    for (let i = 0; i < sections; i++) {
      const [[X0, Z0], [X1, Z1]] = [at(i), at(i + 1)].map((s) => [s[0][0], widthInHull(s, 0.21)]);
      build.face(BOAT_WOOD, [X0, 0.21, -Z0], [X1, 0.21, -Z1], [X1, 0.21, Z1], [X0, 0.21, Z0]);
    }
    for (const u of [-0.32, -0.06, 0.2]) {
      // the thwarts end at the planks, a little below the gunwale
      const reach = widthInHull(hullSection(u * 2 + 0.05, long, false), high * 0.72);
      build.box(0.22, 0.04, reach * 2 - 0.03, BOAT_WOOD, long * u, high * 0.72, 0);
    }
    return;
  }
  for (let i = 0; i < sections; i++) {
    const [a, b] = [at(i), at(i + 1)];
    const isWell = i > 1 && i < 4;
    const down = isWell ? 0.4 : 0.05;
    const [left, right] = [a, b].map((section) => {
      const [X, top] = section[0];
      return [X, top - down, widthInHull(section, top - down) - 0.01];
    });
    const deck = [left, right, right, left].map(([X, Y, Z], corner) => [X, Y, corner < 2 ? -Z : Z]);
    build.face(isWell ? BOAT_WOOD : DECK_WHITE, ...deck);
  }
  if (kind == 'mast') {
    build.box(long * 0.26, 0.35, long * 0.17, DECK_WHITE, long * 0.02, high - 0.05, 0);
    addRig(build, long);
    return;
  }
  build.box(long * 0.32, 0.75, long * 0.2, colour ? VARNISH : DECK_WHITE, long * 0.1, high - 0.05, 0);
  build.box(long * 0.26, 0.26, long * 0.206, CABIN_GLASS, long * 0.1, high + 0.35, 0);
  build.box(long * 0.36, 0.06, long * 0.23, DECK_WHITE, long * 0.09, high + 0.7, 0);
}

/**
 * Puts all boats in place.
 *
 * @param {Map} parts - parts of the harbour by material
 */
export function moorBoats(parts) {
  // the surface of the sea is 0.35 metres above zero
  for (const boat of AFLOAT) buildBoat(boat, boat[5] ? 0.12 : 0.27, parts);
  for (const boat of ASHORE) {
    const [x, y, degrees, long] = boat;
    const ground = groundHeight(x, y);
    buildBoat(boat, ground + 0.28, parts);
    const build = createBuilder(x, y, ground, (degrees * Math.PI) / 180, parts);
    for (const X of [-long / 4, long / 4]) build.box(0.2, 0.3, 1.5, BOAT_WOOD, X, 0, 0);
    obstacles.push([x, y, (degrees * Math.PI) / 180, long / 2, long * 0.17]);
  }
}

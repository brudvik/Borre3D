/**
 * @file The sheets of a bus from Tveiten, and what is fitted after the painting: glass, lamps, grille and seats.
 *
 * The shape follows the photo of «Modell 1958» in Borreminne 1996, page 45, and Widerøe's colour photos: a wide front
 * with two panes, four lamps in a dark grille, and large windows with round corners. The body was made of aluminium,
 * and the front, the back and the steps of glass fibre.
 */
import { addVault, bendPanel, endCurve, sidePanel } from '../bus/bus-shapes.js';
import { buildGeometry } from '../core/meshes.js';
import { COACH } from './coach-chassis.js';
import { COACH_POSTS, roofArch } from './coach-frame.js';

/** Windows of the saloon, from the back to the front: X from and to. */
const SALOON = COACH_POSTS.slice(1).map((X, i) => [COACH_POSTS[i] + 0.05, X - 0.05]);

/** Windows of the left side, with the one of the driver. */
const LEFT_SIDE = [...SALOON, [3.74, 4.56]];

/**
 * One long side of sheets.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 for the right side, with the door, and -1 for the left one
 * @param {{low: THREE.Material, high: THREE.Material}} sheets - below and above the belt. Without one, it is bare
 * @param {number[]} reach - X from and to
 */
function sheetSide(build, side, { low, high }, [from, to]) {
  const { corner, skirt, belt, eaves, door, axles } = COACH;
  const at = side > 0 ? COACH.side - 0.03 : -COACH.side;
  const windows = (side > 0 ? SALOON : LEFT_SIDE).filter(([a, b]) => a > from && b < to);
  const parts = [
    [corner.back, 0, axles.back],
    [0, side > 0 ? door.from : corner.front, axles.front],
  ];
  for (const [a, b, wheel] of parts) {
    const [x0, x1] = [Math.max(a, from), Math.min(b, to)];
    if (x1 - x0 < 0.1) continue;
    const hasWheel = wheel - 0.7 > x0 && wheel + 0.7 < x1;
    if (low)
      sidePanel(build, [x0, x1, skirt, belt], at, low, { wheel: hasWheel ? wheel : null, body: COACH });
  }
  const end = Math.min(side > 0 ? door.from : corner.front, to);
  if (high)
    sidePanel(build, [Math.max(corner.back, from), end, belt, eaves], at, high, { windows, body: COACH });
  if (side < 0 || to < door.to) return;
  if (high)
    build.box(door.to - door.from, eaves - door.top, 0.03, high, (door.from + door.to) / 2, door.top, at);
  for (const [a, b] of [[door.to, corner.front]]) {
    if (low) build.box(b - a, belt - skirt, 0.03, low, (a + b) / 2, skirt, COACH.side - 0.015);
    if (high) build.box(b - a, eaves - belt, 0.03, high, (a + b) / 2, belt, COACH.side - 0.015);
  }
}

/**
 * Sheets over a part of the roof, bent over the arches.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the sheets
 * @param {number[]} reach - X from and to
 * @param {number} [lift] - metres to lower or raise it
 */
export function sheetRoof(build, material, [from, to], lift = 0) {
  const arch = roofArch(0);
  const positions = arch.flatMap(([y, Z]) => [from, y + lift, Z, to, y + lift, Z]);
  const uvs = arch.flatMap((_, i) => [from, i / 4, to, i / 4]);
  const indices = arch.slice(1).flatMap((_, i) => {
    const a = 2 * i;
    return [a, a + 1, a + 2, a + 1, a + 3, a + 2];
  });
  build.add(buildGeometry(positions, uvs, indices), material, 0, 0, 0);
}

/**
 * The sheets of a whole bus, or of some of it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{low: THREE.Material, high: THREE.Material, roof: THREE.Material, ends: THREE.Material}} sheets - what is
 *   left out is bare
 * @param {number[]} [reach] - X from and to on the sides and the roof
 */
export function addCoachSheets(build, sheets, reach = [-4.8, 4.8]) {
  const { skirt, belt, eaves, window, half } = COACH;
  for (const side of [-1, 1]) sheetSide(build, side, sheets, reach);
  if (sheets.roof) {
    if (reach[1] - reach[0] > 9) addVault(build, 0, sheets.roof, COACH);
    else sheetRoof(build, sheets.roof, reach);
  }
  if (!sheets.ends) return;
  const upper = sheets.high ?? sheets.ends;
  for (const end of [-1, 1]) {
    const curve = endCurve(end, 0, COACH);
    bendPanel(build, curve, skirt, belt, sheets.ends);
    bendPanel(build, curve, window.top, eaves + 0.03, upper);
    if (end > 0) continue;
    bendPanel(build, curve, belt, window.sill, upper);
    for (const part of [curve.slice(0, 10), curve.slice(-10)])
      bendPanel(build, part, window.sill, window.top, upper);
  }
  // the box for the name of the place, in the roof
  build.box(0.36, 0.34, 1.3, upper, half - 0.32, eaves + 0.02, 0);
}

/**
 * Glass in all windows, with rubber around it, and the two panes in front.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 */
export function addCoachGlass({ build, paint }) {
  const { belt, eaves, window, side, half } = COACH;
  const look = { roughness: 0.04, transparent: true, opacity: 0.3, depthWrite: false, side: 2 };
  const glass = paint('#93a9ac', { ...look, envMapIntensity: 1.4 });
  const rubber = paint('#1a1b1b', { roughness: 0.8, side: 2 });
  const height = window.top - window.sill;
  for (const e of [-1, 1])
    for (const [a, b] of e > 0 ? SALOON : LEFT_SIDE) {
      build.box(b - a, height, 0.008, glass, (a + b) / 2, window.sill, e * (side - 0.03));
      // the upper part slides
      build.box(b - a, 0.02, 0.02, rubber, (a + b) / 2, window.top - 0.24, e * (side - 0.03));
    }
  const front = endCurve(1, -0.03, COACH);
  bendPanel(build, front.slice(2, 27), belt + 0.02, window.top + 0.02, glass);
  for (const i of [2, 14, 26]) build.box(0.05, eaves - belt, 0.05, rubber, front[i][0], belt, front[i][1]);
  build.box(0.008, height, 1.9, glass, -half + 0.03, window.sill, 0);
}

/**
 * The folding door by the front wheel, shut.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 * @param {{low: THREE.Material, high: THREE.Material}} sheets - paint below and above the belt
 */
export function addCoachDoor({ build, paint }, { low, high }) {
  const { door, belt, side } = COACH;
  const rubber = paint('#1a1b1b', { roughness: 0.8, side: 2 });
  const look = { roughness: 0.04, transparent: true, opacity: 0.3, depthWrite: false, side: 2 };
  const glass = paint('#93a9ac', { ...look, envMapIntensity: 1.4 });
  const at = side - 0.035;
  const wide = (door.to - door.from) / 2;
  for (const n of [0, 1]) {
    const X = door.from + wide * (n + 0.5);
    build.box(wide - 0.02, belt - door.sill, 0.025, low, X, door.sill, at);
    for (const u of [-1, 1])
      build.box(0.07, door.top - belt, 0.025, high, X + u * (wide / 2 - 0.045), belt, at);
    for (const y of [belt, door.top - 0.07]) build.box(wide - 0.02, 0.07, 0.025, high, X, y, at);
    build.box(wide - 0.14, door.top - belt - 0.14, 0.008, glass, X, belt + 0.07, at);
  }
  for (const X of [door.from, door.from + wide, door.to])
    build.box(0.025, door.top - door.sill, 0.03, rubber, X, door.sill, at);
}

/**
 * Lamps, grille, bumpers and mouldings.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 */
export function addCoachTrim({ build, paint }) {
  const { belt, half, corner, side, door } = COACH;
  const chrome = paint('#c9cbc7', { metalness: 0.75, roughness: 0.25 });
  const black = paint('#1c1d1d', { roughness: 0.6 });
  const lamp = paint('#efece0', { roughness: 0.15 });
  build.box(0.05, 0.34, 1.9, black, half - 0.005, 0.76, 0);
  for (const y of [0.74, 0.9, 1.08]) build.box(0.03, 0.025, 1.94, chrome, half + 0.02, y, 0);
  for (const e of [-1, 1])
    for (const Z of [0.52, 0.8]) {
      const round = (r, length, material) =>
        build.add(
          new THREE.CylinderGeometry(r, r, length, 16),
          material,
          half,
          0.93,
          e * Z,
          0,
          0,
          Math.PI / 2,
        );
      round(0.12, 0.08, chrome);
      round(0.1, 0.1, lamp);
    }
  bendPanel(build, endCurve(1, 0.06, COACH), 0.44, 0.62, chrome);
  bendPanel(build, endCurve(-1, 0.05, COACH), 0.44, 0.58, chrome);
  for (const e of [-1, 1]) {
    const to = e > 0 ? door.from : corner.front;
    build.box(to - corner.back, 0.045, 0.02, chrome, (to + corner.back) / 2, belt - 0.02, e * (side + 0.004));
    build.box(0.05, 0.12, 0.09, paint('#8f2420', { roughness: 0.3 }), -half + 0.05, 0.92, e * 0.95);
  }
}

/**
 * Seats for two on both sides of the passage, and the floor and the lining around them.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 * @param {number} [rows] - how many rows are fitted, counted from the back
 */
export function addCoachSeats({ build, paint }, rows = 9) {
  const { floor, half, side } = COACH;
  const hide = paint('#7b2f2a', { roughness: 0.5 });
  const metal = paint('#b5b7b0', { metalness: 0.5, roughness: 0.35 });
  const lining = paint('#cfc7ae', { side: 2 });
  build.box(2 * half - 0.8, 0.03, 2 * side - 0.12, paint('#5b4b3c'), 0, floor, 0);
  for (const e of [-1, 1]) build.box(9.3, 0.5, 0.02, lining, -0.1, floor, e * (side - 0.06));
  for (let i = 0; i < rows; i++)
    for (const e of [-1, 1]) {
      const X = -4.3 + i * 0.85;
      build.box(0.44, 0.12, 0.88, hide, X + 0.24, floor + 0.34, e * 0.72);
      build.box(0.08, 0.55, 0.86, hide, X - 0.02, floor + 0.42, e * 0.72, 0, 0, 0.12);
      build.box(0.04, 0.34, 0.04, metal, X + 0.25, floor, e * 0.35);
    }
}

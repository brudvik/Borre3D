/**
 * @file The nurses' home beside Horten sykehus, HORTEN-378: eight small flats behind balconies, by the architect
 * Arnstein Arneberg. It was ready in the summer of 1954.
 *
 * Measured in the aerial photo of 18 May 1964 and in Widerøe's photos of 14 September 1962 and 11 July 1964, which
 * all show it from the south. The north side is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { createRandom } from '../core/random.js';
import { windowMaterial } from '../core/window-glass.js';
import { HOSPITAL_SKIN, blockBetween } from './hospital-shell.js';

/** Metres east and north, height of the lower floor, and direction. The south edge of the garage is near Z = 0. */
const NURSES_PLACE = [965, 3466, 66.9, 0.158];

/** The three parts with gables: X, Z of the walls, underside, top of the walls, and the ridge. */
const GABLED = {
  main: { x: [-2, 17.5], z: [-20.7, -9.9], low: -2.2, eaves: 5.4, ridge: 7.9 },
  east: { x: [17.5, 26.4], z: [-20.2, -6.6], low: -2.6, eaves: 4.3, ridge: 6.7 },
  annex: { x: [26.4, 28.2], z: [-20.2, -12.4], low: -1.6, eaves: 3.6, ridge: 5.2 },
};

/** Where the first balcony begins, the width of a flat, how deep the balconies are, and the two floors. */
const BALCONIES = { from: 1.3, wide: 4.05, deep: 1.5, floors: [0, 2.75] };

/**
 * A window or a glazed door in a wall that faces south, north or east.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} faces - `s`, `n` or `e`
 * @param {number[]} place - middle along the wall, and where the wall is
 * @param {number[]} heights - lower and upper edge of the glass
 * @param {number} wide - metres
 * @param {{trim: THREE.Material, columns: number, crossBars: number}} [look] - frame, and how the glass is divided
 */
function glazeOpening(build, faces, [a, at], [low, high], wide, look = {}) {
  const { trim = whitePaint, columns = 1, crossBars = 0 } = look;
  const out = faces == 'n' ? -1 : 1;
  const part = (w, h, d, material, u, y, o) =>
    faces == 'e'
      ? build.box(d, h, w, material, at + o, y, a + u)
      : build.box(w, h, d, material, a + u, y, at + out * o);
  part(wide + 0.2, high - low + 0.2, 0.06, trim, 0, low - 0.1, 0.02);
  part(wide, high - low, 0.06, windowMaterial(), 0, low, 0.035);
  for (let i = 1; i < columns; i++)
    part(0.07, high - low, 0.07, trim, (i / columns - 0.5) * wide, low, 0.045);
  for (let i = 1; i <= crossBars; i++)
    part(wide, 0.045, 0.07, trim, 0, low + ((high - low) * i) / (crossBars + 1), 0.045);
}

/** Roofing felt with pale streaks where it is worn, laid in broad strips. */
function drawFelt() {
  const chance = createRandom(378);
  return canvasTexture(512, 512, (g) => {
    g.fillStyle = '#46515f';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(150,160,170,${0.05 + chance() * 0.13})`;
      g.fillRect(chance() * 512, Math.floor(chance() * 32) * 16, 30 + chance() * 110, 5);
    }
    g.fillStyle = 'rgba(20,26,34,.35)';
    for (let x = 0; x < 512; x += 256) g.fillRect(x, 0, 60, 512);
  });
}

/** Leaves of the climbing plant below the balconies, with bare wall showing between them. */
function drawIvy() {
  const chance = createRandom(1962);
  return canvasTexture(1024, 256, (g) => {
    g.clearRect(0, 0, 1024, 256);
    for (let i = 0; i < 4300; i++) {
      const x = chance() * 1024;
      const reach = 130 + 50 * Math.sin(x / 61) + 34 * Math.sin(x / 23 + 1) + 28 * Math.sin(x / 7.3);
      const y = Math.pow(chance(), 0.8) * reach * (0.75 + chance() * 0.45);
      g.fillStyle = ['#2c3f20', '#374d27', '#42592d', '#253619'][Math.floor(chance() * 4)];
      g.beginPath();
      g.ellipse(x, y, 7, 5, chance() * 3, 0, 7);
      g.fill();
    }
  });
}

/**
 * Walls with a gable in each end, and the roof with white boards along its edges.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} part - from GABLED
 * @param {THREE.Material} cover - the roof
 * @param {number} front - Z of the front wall, which may stand behind the edge of the roof
 */
function raiseGabled(build, { x: [x0, x1], z: [z0, z1], low, eaves, ridge }, cover, front) {
  const middle = (z0 + z1) / 2;
  const half = (z1 - z0) / 2;
  const slope = (ridge - eaves) / half;
  const under = (Z) => ridge - Math.abs(Z - middle) * slope;
  const body = (from, to, south) => {
    const shape = new THREE.Shape();
    shape.moveTo(-z0, low);
    for (const [Z, y] of [
      [z0, under(z0)],
      [middle, ridge],
      [south, under(south)],
      [south, low],
    ])
      shape.lineTo(-Z, y);
    const solid = new THREE.ExtrudeGeometry(shape, { depth: to - from, bevelEnabled: false });
    build.add(solid.rotateY(Math.PI / 2), HOSPITAL_SKIN.plaster, from, 0, 0);
  };
  body(x0, x1, front);
  if (front < z1) for (const X of [x0, x1 - 0.2]) body(X, X + 0.2, z1);
  const [over, out] = [0.5, 0.4];
  const long = Math.hypot(half + over, (half + over) * slope);
  const lean = Math.atan(slope);
  for (const e of [-1, 1]) {
    const [Z, y] = [middle + (e * (half + over)) / 2, ridge - ((half + over) * slope) / 2];
    build.box(x1 - x0 + out * 2, 0.12, long, cover, (x0 + x1) / 2, y + 0.02, Z, e * lean);
    for (const X of [x0 - out, x1 + out]) build.box(0.06, 0.24, long, whitePaint, X, y - 0.08, Z, e * lean);
    const edge = middle + e * (half + over);
    build.box(x1 - x0 + out * 2, 0.17, 0.05, whitePaint, (x0 + x1) / 2, under(edge) - 0.06, edge);
  }
}

/**
 * The balconies with a glazed door and a wide window behind each, and the recessed entrance beside them.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildBalconies(build) {
  const { plaster, concrete } = HOSPITAL_SKIN;
  const { from, wide, deep, floors } = BALCONIES;
  const { z, x, low, eaves } = GABLED.main;
  const [front, back] = [z[1], z[1] - deep];
  const pots = [paint('#8f4a36'), paint('#5a6b3c'), paint('#8b5a4a')];
  // the wall below the balconies, and what is over the entrance
  blockBetween(build, plaster, [from, x[1], back, front], low, -0.12);
  blockBetween(build, plaster, [x[0], from, back, front], floors[1] - 0.35, eaves);
  blockBetween(build, concrete, [x[0], from, back, front + 0.3], -0.9, 0);
  for (const floor of floors) {
    blockBetween(build, concrete, [from, x[1], back, front], floor - 0.16, floor);
    blockBetween(build, plaster, [from, x[1], front - 0.12, front + 0.03], floor - 0.2, floor + 0.92);
    blockBetween(build, whitePaint, [from, x[1], front - 0.16, front + 0.07], floor + 0.92, floor + 0.97);
    for (let bay = 0; bay < 4; bay++) {
      const X = from + bay * wide;
      blockBetween(build, plaster, [X - 0.09, X + 0.09, back, front - 0.02], floor, floor + 2.62);
      glazeOpening(build, 's', [X + 0.95, back], [floor + 0.12, floor + 2.12], 0.8);
      glazeOpening(build, 's', [X + 2.6, back], [floor + 0.75, floor + 2.12], 2.1);
      if ((bay * 3 + floor) % 2 < 1)
        for (let i = 0; i < 4; i++)
          build.box(0.2, 0.2, 0.16, pots[(i + bay) % 3], X + 2.2 + i * 0.32, floor + 0.97, front - 0.05);
    }
  }
  blockBetween(build, plaster, [from, x[1], back, front], eaves - 0.12, eaves + 0.05);
  // the entrance: a green door with glass, and a lamp in the ceiling
  const green = paint('#2f4a43');
  glazeOpening(build, 's', [-0.35, back], [0.05, 2.15], 1.7, { trim: green, columns: 4, crossBars: 2 });
  build.add(new THREE.SphereGeometry(0.13, 14, 10), paint('#f0ecdd'), -0.35, floors[1] - 0.46, front - 0.7);
  glazeOpening(build, 's', [-0.4, front], [3.85, 4.75], 1.3, { columns: 4, crossBars: 1 });
}

/**
 * The windows of the eastern part, with boxes for flowers below, and the small windows towards the hill.
 *
 * @param {Object} build - builder from createBuilder
 */
function glazeNursesHome(build) {
  const { east, annex, main } = GABLED;
  const flowers = paint('#b8475a');
  for (const X of [19.8, 24.1]) {
    for (const low of [-0.25, 2.45]) {
      glazeOpening(build, 's', [X, east.z[1]], [low, low + 1.6], 1.5, { columns: 2 });
      build.box(1.5, 0.05, 0.08, whitePaint, X, low + 0.42, east.z[1] + 0.05);
    }
    build.box(1.6, 0.2, 0.24, whitePaint, X, -0.55, east.z[1] + 0.16);
    build.box(1.5, 0.12, 0.16, flowers, X, -0.37, east.z[1] + 0.16);
  }
  for (const low of [-0.1, 2.6]) glazeOpening(build, 'e', [-9.6, east.x[1]], [low, low + 1.15], 0.9);
  glazeOpening(build, 'e', [-14, annex.x[1]], [1.5, 2.7], 1);
  glazeOpening(build, 'e', [-16.3, annex.x[1]], [3.3, 4.2], 0.7);
  build.box(0.06, 2.05, 0.95, paint('#2f4a43'), annex.x[1] + 0.02, 1.15, -18.3);
  build.box(1.3, 0.3, 1.5, HOSPITAL_SKIN.concrete, annex.x[1] + 0.6, 0.82, -18.3);
  for (let X = -0.4; X < 26; X += 2.7) {
    const { z, eaves } = X < main.x[1] - 0.6 ? main : east;
    glazeOpening(build, 'n', [X, z[0]], [eaves - 1.45, eaves - 0.55], 0.9);
  }
}

/**
 * The two low parts by the yard, with roofs that lean a little, a barred window and two benches.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildLowParts(build) {
  const { plaster, felt, steel } = HOSPITAL_SKIN;
  for (const [x0, x1, z0, z1, high] of [
    [-10.2, -1.8, -7, -1.3, 0.35],
    [-10.2, -5.9, -10.8, -6.9, 0.65],
    [-5.9, -2, -11.5, -6.9, 1.7],
  ]) {
    blockBetween(build, plaster, [x0, x1, z0, z1], -3.4, high);
    const [wide, deep] = [x1 - x0 + 0.4, z1 - z0 + 0.45];
    const [X, Z] = [(x0 + x1) / 2, (z0 + z1) / 2 + 0.15];
    build.box(wide, 0.16, deep, felt, X, high + 0.08, Z, 0.05);
    build.box(wide + 0.04, 0.24, 0.06, whitePaint, X, high - 0.06, Z + deep / 2);
    for (const e of [-1, 1])
      build.box(0.06, 0.22, deep, whitePaint, X + (e * wide) / 2, high + 0.05, Z, 0.05);
  }
  glazeOpening(build, 's', [-3.7, -1.3], [-1.35, -0.45], 1.4);
  for (let i = 0; i < 6; i++) build.box(0.025, 0.9, 0.03, steel, -4.3 + i * 0.24, -1.35, -1.2);
  for (const y of [-1.1, -0.75]) build.box(1.4, 0.025, 0.03, steel, -3.7, y, -1.2);
  const bench = paint('#c9b169');
  for (const X of [-8.6, -4.6]) {
    for (const e of [-0.7, 0.7]) build.box(0.07, 0.42, 0.4, bench, X + e, -2.72, -0.95);
    for (const Z of [-1.08, -0.94, -0.8]) build.box(1.9, 0.04, 0.11, bench, X, -2.3, Z);
    for (const y of [-2.08, -1.92]) build.box(1.9, 0.1, 0.035, bench, X, y, -1.18);
  }
}

/**
 * Treads up to the entrance. The ground below them rises in the same way.
 *
 * @param {Object} build - builder from createBuilder
 */
function layNursesSteps(build) {
  const { concrete, plaster } = HOSPITAL_SKIN;
  for (let i = 0; i < 10; i++) build.box(2.6, 0.3, 0.46, concrete, -0.2, -2.88 + i * 0.16, -0.2 - i * 0.42);
  for (const X of [-1.55, 1.2]) build.box(0.16, 0.34, 4.6, plaster, X, -2.02, -2.15, Math.atan(0.16 / 0.42));
}

/**
 * Builds the nurses' home.
 */
export function buildNursesHome() {
  if (!isStanding('HORTEN-378')) return;
  const build = createBuilder(...NURSES_PLACE);
  const map = drawFelt();
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(0.12, 0.12);
  const blue = standardMaterial({ map, roughness: 0.95 });
  const green = paint('#74847a', { roughness: 0.95 });
  const { main, east, annex } = GABLED;
  raiseGabled(build, main, blue, main.z[1] - BALCONIES.deep);
  raiseGabled(build, east, green, east.z[1]);
  raiseGabled(build, annex, green, annex.z[1]);
  buildBalconies(build);
  glazeNursesHome(build);
  buildLowParts(build);
  layNursesSteps(build);
  const ivy = standardMaterial({ map: drawIvy(), alphaTest: 0.4, side: 2, roughness: 0.9 });
  const wide = main.x[1] - BALCONIES.from;
  build.add(new THREE.PlaneGeometry(wide, 1.9), ivy, BALCONIES.from + wide / 2, -0.7, main.z[1] + 0.07);
  const block = (x0, x1, z0, z1) =>
    build.obstruct((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);
  block(...main.x, main.z[0], main.z[1] - BALCONIES.deep);
  block(BALCONIES.from, main.x[1], main.z[1] - BALCONIES.deep, main.z[1]);
  block(...east.x, ...east.z);
  block(...annex.x, ...annex.z);
  block(-10.2, -1.6, -7, -1.3);
  block(-10.2, -2, -11.5, -7);
  build.finish();
}

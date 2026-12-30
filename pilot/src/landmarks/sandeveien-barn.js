/**
 * @file The barn at Sandeveien 28, with the earth ramp up to the hay loft.
 *
 * Its place and size were measured in the aerial photo of 18 May 1964. The side towards the yard follows photos
 * from the 1980s and around 1990, and the memory of a family who lived here: whitewashed masonry around the southern
 * corner with two windows in the gable, and two gates at ground level to the right of the ramp. The west side follows
 * Widerøe 7617 from 1936.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { bareGlass } from '../core/window-glass.js';
import { addEarthRamp, RAMP_END } from './earth-ramp.js';

/** Middle of the tall part in metres, and its direction in radians. X runs north along it, and Z east to the yard. */
const FARM_BARN = [-559.7, -43.2, 1.517];

/** The tall part: half the length and width, and the heights of the eaves and the ridge. */
const TALL = { X: 6.75, Z: 3.5, eaves: 4.6, ridge: 7.6 };

/** The lower part in the north: where it ends, and the heights of the eaves and the ridge. */
const LOWER = { far: 12.45, eaves: 3.4, ridge: 5.8 };

/** The gate of the hay loft: middle, half the width, the height of the sill and the top of the frame at the sides. */
const LOFT_GATE = { X: 3.5, half: 1.55, sill: 2.5, top: 5.1, peak: 5.9 };

/** Red boards. */
const BARN_RED = paint('#8a3029', { kind: 1, side: 2 });

/** The blue-green paint on all doors and gates. */
const GATE_GREEN = paint('#3f7466', { kind: 1, side: 2 });

/** Whitewashed masonry. */
const WHITEWASH = paint('#dedcd2', { kind: 5, side: 2 });

/** Iron hinges, painted like the gates, but worn. */
const GATE_HINGES = paint('#4d8072');

/** Panes in the cowshed, with no home behind them. */
const barnPanes = { glass: bareGlass(), columns: 3, crossBars: 1 };

/** Grey corrugated sheets with stains, where each sheet laps over the next. */
function corrugatedSheets() {
  const random = createRandom(1964);
  const map = canvasTexture(512, 512, (c, W, H) => {
    // sixteen waves in 1.8 metres of roof
    for (let x = 0; x < W; x++) {
      const light = 104 + 34 * Math.sin((x / W) * 16 * 2 * Math.PI);
      c.fillStyle = `rgb(${light},${light - 1},${light - 7})`;
      c.fillRect(x, 0, 1, H);
    }
    for (let i = 0; i < 260; i++) {
      c.fillStyle = ['rgba(60,60,52,.10)', 'rgba(170,168,156,.10)', 'rgba(104,100,70,.09)'][i % 3];
      c.fillRect(random() * W, random() * H, 6 + random() * 30, 30 + random() * 160);
    }
    c.fillStyle = 'rgba(30,30,28,.55)';
    c.fillRect(0, H - 9, W, 9);
    c.fillRect(W - 4, 0, 4, H);
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1 / 1.8, 1 / 1.7);
  return standardMaterial({ map, side: 2, roughness: 0.9 });
}

/**
 * A double gate with strap hinges, in the wall towards the yard.
 *
 * @param {Object} build - builder of the barn
 * @param {number} X - middle of the gate
 * @param {number} low - height of the lower edge
 * @param {number} wide - width
 * @param {number} high - height
 */
function addGate(build, X, low, wide, high) {
  const { Z } = TALL;
  build.box(wide, high, 0.08, GATE_GREEN, X, low, Z + 0.04);
  build.box(0.03, high, 0.02, foundationStone, X, low, Z + 0.09);
  for (const e of [-1, 1])
    for (const Y of [0.35, high - 0.5])
      build.box(wide * 0.36, 0.07, 0.03, GATE_HINGES, X + (e * wide * 0.62) / 2, low + Y, Z + 0.09);
}

/**
 * The roof of the tall part. Towards the yard it is open where the gate of the hay loft stands.
 *
 * @param {Object} build - builder of the barn
 * @param {THREE.Material} sheets - roof material
 */
function addTallRoof(build, sheets) {
  const { X, Z, eaves, ridge } = TALL;
  const slope = (ridge - eaves) / Z;
  const [end, out, gate] = [X + 0.3, Z + 0.35, LOFT_GATE.half + 0.3];
  /** One slope between two places along the barn, down to a distance from the ridge. */
  const sheet = (from, to, z) => {
    const low = ridge + 0.1 - Math.abs(z) * slope;
    build.face(sheets, [from, low, z], [to, low, z], [to, ridge + 0.1, 0], [from, ridge + 0.1, 0]);
  };
  sheet(-end, end, -out);
  sheet(-end, LOFT_GATE.X - gate, out);
  sheet(LOFT_GATE.X + gate, end, out);
  sheet(LOFT_GATE.X - gate, LOFT_GATE.X + gate, (ridge - LOFT_GATE.top - 0.1) / slope);
}

/**
 * The gate of the hay loft reaches above the eaves, so the roof is raised to a small gable over it.
 *
 * @param {Object} build - builder of the barn
 * @param {THREE.Material} sheets - roof material
 */
function addLoftGate(build, sheets) {
  const { Z, eaves, ridge } = TALL;
  const { X, half, sill, top, peak } = LOFT_GATE;
  const [side, slope] = [half + 0.3, (ridge - eaves) / Z];
  /** How far from the ridge the roof of the barn has a certain height. */
  const reach = (Y) => (ridge - Y) / slope;
  const [low, high] = [top + 0.1, peak + 0.5];
  build.face(
    BARN_RED,
    [X - side, eaves - 0.1, Z],
    [X + side, eaves - 0.1, Z],
    [X + side, low, Z],
    [X, high, Z],
    [X - side, low, Z],
  );
  const drop = ((high - low) / side) * 0.3;
  for (const e of [-1, 1]) {
    build.face(BARN_RED, [X + e * side, eaves, Z], [X + e * side, low, Z], [X + e * side, low, reach(low)]);
    const edge = X + e * (side + 0.3);
    build.face(
      sheets,
      [edge, low - drop + 0.08, Z + 0.35],
      [X, high + 0.08, Z + 0.35],
      [X, high + 0.08, reach(high)],
      [edge, low - drop + 0.08, reach(low - drop)],
    );
    build.face(
      whitePaint,
      [edge, low - drop - 0.1, Z + 0.36],
      [X, high - 0.1, Z + 0.36],
      [X, high + 0.1, Z + 0.36],
      [edge, low - drop + 0.1, Z + 0.36],
    );
  }
  // the two leaves have their outer corners cut off below the roof
  const out = Z + 0.07;
  build.face(
    GATE_GREEN,
    [X - half, sill, out],
    [X + half, sill, out],
    [X + half, top, out],
    [X + half * 0.45, peak, out],
    [X - half * 0.45, peak, out],
    [X - half, top, out],
  );
  build.box(0.03, peak - sill, 0.02, foundationStone, X, sill, out + 0.01);
  for (const e of [-1, 1])
    for (const Y of [sill + 0.55, top - 0.35])
      build.box(1, 0.08, 0.04, GATE_HINGES, X + e * (half - 0.5), Y, out + 0.02);
}

/**
 * The small red building in front of the southern corner, with its gable towards the yard.
 *
 * @param {Object} build - builder of the barn
 * @param {THREE.Material} sheets - roof material
 */
function addBarnAnnex(build, sheets) {
  const [X, half, back, front, eaves, ridge] = [-4.65, 2.15, TALL.Z, TALL.Z + 1.8, 1.9, 2.9];
  build.box(2 * half + 0.06, 0.9, front - back, foundationStone, X, -0.85, (front + back) / 2);
  for (const e of [-1, 1]) {
    const [wall, edge] = [X + e * half, X + e * (half + 0.3)];
    const low = eaves - 0.15;
    build.face(BARN_RED, [wall, 0, back], [wall, 0, front], [wall, eaves, front], [wall, eaves, back]);
    build.face(
      sheets,
      [edge, low, back],
      [edge, low, front + 0.3],
      [X, ridge, front + 0.3],
      [X, ridge, back],
    );
    build.face(
      whitePaint,
      [edge, low - 0.17, front + 0.31],
      [X, ridge - 0.17, front + 0.31],
      [X, ridge + 0.03, front + 0.31],
      [edge, low + 0.03, front + 0.31],
    );
  }
  build.face(
    BARN_RED,
    [X - half, 0, front],
    [X + half, 0, front],
    [X + half, eaves, front],
    [X, ridge - 0.05, front],
    [X - half, eaves, front],
  );
  build.box(1, 1.75, 0.07, GATE_GREEN, X + 1.25, 0.05, front + 0.02);
  build.window('l', X - 0.65, 1.1, 1.75, 1.35, front, { ...barnPanes, columns: 4, crossBars: 0 });
  build.obstruct(X, (front + back) / 2, half + 0.3, 1.4);
}

/**
 * The two privies: a small lean-to on the southern gable, with a door each towards the summer house. Someone who lived
 * here from 1981 tells of them. Their size, and that they stand between the two windows, are assumed.
 *
 * @param {Object} build - builder of the barn
 * @param {THREE.Material} sheets - roof material
 */
function addPrivies(build, sheets) {
  const [half, high, low] = [1.05, 2.45, 2.05];
  const [wall, front] = [-TALL.X - 0.08, -TALL.X - 1.35];
  build.box(wall - front, 0.95, 2 * half, foundationStone, (wall + front) / 2, -0.9, 0);
  build.face(BARN_RED, [front, 0, -half], [front, 0, half], [front, low, half], [front, low, -half]);
  for (const e of [-1, 1]) {
    const Z = e * half;
    build.face(BARN_RED, [wall, 0, Z], [front, 0, Z], [front, low, Z], [wall, high, Z]);
    build.box(0.05, 1.8, 0.82, whitePaint, front - 0.01, 0.05, e * 0.5);
    build.box(0.05, 1.72, 0.7, GATE_GREEN, front - 0.035, 0.07, e * 0.5);
    build.box(0.03, 0.1, 0.1, foundationStone, front - 0.055, 1.5, e * 0.5);
    build.box(0.05, 0.16, 0.04, GATE_HINGES, front - 0.07, 0.9, e * 0.22);
  }
  build.face(
    sheets,
    [front - 0.25, low - 0.02, -half - 0.2],
    [front - 0.25, low - 0.02, half + 0.2],
    [wall, high + 0.06, half + 0.2],
    [wall, high + 0.06, -half - 0.2],
  );
  build.box(0.05, 0.14, 2 * half + 0.4, whitePaint, front - 0.24, low - 0.17, 0);
  build.box(0.5, 0.95, 2 * half, foundationStone, front - 0.27, -0.92, 0);
  build.obstruct((wall + front) / 2, 0, 0.95, half + 0.3);
}

/**
 * Builds the barn.
 */
export function buildSandeveienBarn() {
  const [x, y, angle] = FARM_BARN;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const { X, Z, eaves, ridge } = TALL;
  const sheets = corrugatedSheets();
  /** The ground at a place by the barn, whose X runs almost due north. */
  const ground = (north, east) => groundHeight(x + east, y + north) - groundHeight(x, y);
  build.box(X + LOWER.far + 0.1, 1.7, 2 * Z + 0.1, foundationStone, (LOWER.far - X) / 2, -1.6, 0);
  wallBox(build, BARN_RED, -X, X, -Z, Z, eaves);
  gables(build, BARN_RED, -X, X, Z, eaves, ridge);
  addTallRoof(build, sheets);
  wallBox(build, BARN_RED, X, LOWER.far, -Z, Z, LOWER.eaves);
  gables(build, BARN_RED, LOWER.far, LOWER.far, Z, LOWER.eaves, LOWER.ridge);
  build.gableRoof(sheets, X + 0.3, LOWER.far, 0, Z, LOWER.eaves, LOWER.ridge, 0.35, 0.3);
  for (const a of [-X - 0.3, X + 0.3]) build.bargeboards(BARN_RED, a, 0, Z, eaves, ridge, 0.35);
  build.bargeboards(BARN_RED, LOWER.far + 0.3, 0, Z, LOWER.eaves, LOWER.ridge, 0.35);

  // whitewashed masonry along the southern gable and around the corner towards the yard
  build.box(0.1, 2.4, 2 * Z + 0.1, WHITEWASH, -X - 0.03, -0.1, 0);
  build.box(5.3, 2.4, 0.1, WHITEWASH, -X + 2.6, -0.1, Z + 0.03);
  for (const a of [-1.9, 1.9]) build.window('g', a, 1, 1.8, 1.1, -X - 0.08, barnPanes);

  // the west side of 1936: white hatches below the eaves, and a window
  for (const a of [-3.4, 0.4, 4.2]) build.box(0.5, 0.5, 0.06, whitePaint, a, eaves - 0.75, -Z - 0.03);
  build.window('l', 3.3, 1, 1.9, 1, -Z, barnPanes);

  // to the right of the ramp are two gates, and the last one was used as a garage
  for (const a of [8.2, 11]) addGate(build, a, -0.05, 2.35, 2.5);
  addLoftGate(build, sheets);
  addEarthRamp(build, { ...LOFT_GATE, wall: Z, foot: ground(LOFT_GATE.X, Z + RAMP_END) - 0.12 });
  addBarnAnnex(build, sheets);
  addPrivies(build, sheets);
  build.obstruct((LOWER.far - X) / 2, 0, (X + LOWER.far) / 2 + 0.35, Z + 0.35);
  build.finish();
}

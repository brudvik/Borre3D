/**
 * @file The battery factory by the canal, HORTEN-359: a hall with seven vaults, a wing with offices in the
 * south, and a higher house with a vault of its own in the north.
 *
 * Measured in today's laser heights and in the aerial photo of 18 May 1964. Windows, doors and what stands on
 * the roofs are from Widerøe's photos 32146 and 32147 of 16 June 1951, and the grey of the roofs from their
 * colour photo 162183 of 30 August 1965 (National Library of Norway, public domain).
 */
import { paint } from '../core/materials.js';
import { buildFactoryChimney, stackFactoryYard } from './battery-yard.js';
import { startHouse } from './drawn-house.js';

/** Where the hall begins in the north, the width of a vault, how many there are, and half the depth of the hall. */
const VAULTS = { from: -37.8, pitch: 10.4, count: 7, half: 20.4 };

/** Height of the wall below a vault, of the lowest line between two, and of the top, in metres. */
const VAULT_HEIGHTS = { spring: 4.1, crown: 6.2 };

/** Pieces of each arch. */
const VAULT_PIECES = 12;

/** Plaster, sheet metal, tarred felt, glass and wood. */
const FACTORY_LOOK = {
  plaster: paint('#e2ded0', { kind: 5, side: 2 }),
  felt: paint('#6d7074', { kind: 5, side: 2 }),
  sheet: paint('#4d5154', { roughness: 0.6, metalness: 0.2, side: 2 }),
  frame: paint('#5d6361'),
  white: paint('#e6e3d8'),
  door: paint('#59605c', { kind: 1 }),
  glass: paint('#35424a', { roughness: 0.12, side: 2 }),
};

/**
 * Points along an arch, as pairs of the distance from one end and the height.
 *
 * @param {number} width - of the arch
 * @param {number} spring - height at the ends
 * @param {number} crown - height in the middle
 * @returns {number[][]} the points
 */
function archPoints(width, spring, crown) {
  const rise = crown - spring;
  const radius = (width * width) / (8 * rise) + rise / 2;
  return Array.from({ length: VAULT_PIECES + 1 }, (_, i) => {
    const at = (i / VAULT_PIECES) * width;
    return [at, crown - radius + Math.sqrt(radius * radius - (at - width / 2) ** 2)];
  });
}

/**
 * A vault across the house, with walls below both ends of the arch.
 *
 * @param {Object} build - builder of the house
 * @param {number[]} span - from and to along the house, and from and to across it
 * @param {number} spring - height where the arch begins
 * @param {number} crown - height of the top
 */
function addBarrelVault(build, [x0, x1, z0, z1], spring, crown) {
  const { plaster, felt, sheet } = FACTORY_LOOK;
  const points = archPoints(x1 - x0, spring, crown);
  for (let i = 1; i < points.length; i++) {
    const [[a, low], [b, high]] = [points[i - 1], points[i]];
    const [from, to] = [x0 + a, x0 + b];
    build.face(
      felt,
      [from, low, z0 - 0.12],
      [to, high, z0 - 0.12],
      [to, high, z1 + 0.12],
      [from, low, z1 + 0.12],
    );
    for (const Z of [z0, z1]) {
      const out = Z + Math.sign(Z - (z0 + z1) / 2) * 0.12;
      build.face(plaster, [from, 0, Z], [to, 0, Z], [to, high, Z], [from, low, Z]);
      build.face(sheet, [from, low - 0.16, out], [to, high - 0.16, out], [to, high, out], [from, low, out]);
    }
  }
}

/**
 * A skylight like a small ridge of glass, across the house.
 *
 * @param {Object} build - builder of the house
 * @param {number} X - middle along the house
 * @param {number} Z - middle across it
 * @param {number} half - half its length
 */
function addRidgeLight(build, X, Z, half) {
  const { glass, frame, white } = FACTORY_LOOK;
  const [foot, top] = [VAULT_HEIGHTS.crown - 0.35, VAULT_HEIGHTS.crown + 0.95];
  for (const side of [-1, 1]) {
    const edge = X + side * 1.35;
    build.face(
      glass,
      [edge, foot + 0.3, Z - half],
      [edge, foot + 0.3, Z + half],
      [X, top, Z + half],
      [X, top, Z - half],
    );
    build.box(0.08, 0.4, half * 2, white, edge, foot - 0.08, Z);
    const [end, tilt] = [Z + side * half, Math.atan2(top - foot - 0.3, 1.35)];
    build.face(
      white,
      [X - 1.35, foot, end],
      [X + 1.35, foot, end],
      [X + 1.35, foot + 0.3, end],
      [X, top, end],
    );
    build.face(
      white,
      [X - 1.35, foot, end],
      [X + 1.35, foot, end],
      [X, top, end],
      [X - 1.35, foot + 0.3, end],
    );
    for (let u = -half; u <= half + 0.01; u += half / 5)
      build.box(1.68, 0.05, 0.06, frame, X + side * 0.68, (foot + 0.3 + top) / 2, Z + u, 0, 0, -side * tilt);
  }
  build.box(0.14, 0.07, half * 2 + 0.1, frame, X, top - 0.02, Z);
}

/**
 * A white box with louvres on a roof, with a curved lid if it stands on a flat one.
 *
 * @param {Object} build - builder of the house
 * @param {number[]} place - along and across the house, and height of the roof
 * @param {number[]} size - along, across and up
 * @param {boolean} [hasCurvedLid] - on the flat roofs
 */
function addRoofVent(build, [X, Z, level], [long, wide, high], hasCurvedLid = false) {
  const { white, frame, felt } = FACTORY_LOOK;
  build.box(long, high + 0.3, wide, white, X, level - 0.3, Z);
  for (const side of [-1, 1])
    for (const u of [-0.24, 0.24])
      build.box(
        0.05,
        high * 0.55,
        wide * 0.36,
        frame,
        X + side * (long / 2 + 0.01),
        level + high * 0.2,
        Z + u * wide,
      );
  if (!hasCurvedLid) {
    build.box(long + 0.3, 0.09, wide + 0.3, felt, X, level + high, Z);
    return;
  }
  const points = archPoints(wide + 0.3, level + high, level + high + 0.5);
  for (let i = 1; i < points.length; i++) {
    const [[a, low], [b, up]] = [points[i - 1], points[i]].map(([at, y]) => [Z - wide / 2 - 0.15 + at, y]);
    const [x0, x1] = [X - long / 2 - 0.15, X + long / 2 + 0.15];
    build.face(felt, [x0, low, a], [x1, low, a], [x1, up, b], [x0, up, b]);
    for (const end of [x0 + 0.15, x1 - 0.15])
      build.face(white, [end, level + high, a], [end, level + high, b], [end, up, b], [end, low, a]);
  }
}

/**
 * A house with a flat roof and a dark, sloping edge of sheet metal round it.
 *
 * @param {Object} build - builder of the house
 * @param {number[]} span - from and to along the house, and from and to across it
 * @param {number} high - height of the walls
 */
function addFlatHouse(build, [x0, x1, z0, z1], high) {
  const { plaster, felt, sheet } = FACTORY_LOOK;
  const [X, Z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  build.box(x1 - x0, high + 0.4, z1 - z0, plaster, X, -0.4, Z);
  const [low, top] = [high - 0.55, high + 0.35];
  const corners = (out, y) => [
    [x0 - out, y, z0 - out],
    [x1 + out, y, z0 - out],
    [x1 + out, y, z1 + out],
    [x0 - out, y, z1 + out],
  ];
  const [outer, inner] = [corners(0.3, low), corners(-0.1, top)];
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    build.face(sheet, outer[i], outer[next], inner[next], inner[i]);
  }
  build.face(felt, ...inner);
  build.obstruct(X, Z, (x1 - x0) / 2 + 0.2, (z1 - z0) / 2 + 0.2);
}

/**
 * The hall: the vaults, the bands of windows and the gates, and the skylights and vents on the roof.
 *
 * @param {Object} build - builder of the house
 */
function addMachineHall(build) {
  const { from, pitch, count, half } = VAULTS;
  const { spring, crown } = VAULT_HEIGHTS;
  const { frame, glass, door, sheet } = FACTORY_LOOK;
  const panes = { trim: FACTORY_LOOK.white, glass, bars: frame, columns: 5, crossBars: 2 };
  for (let n = 0; n < count; n++) {
    const x0 = from + n * pitch;
    const X = x0 + pitch / 2;
    addBarrelVault(build, [x0, x0 + pitch, -half, half], spring, crown);
    addRidgeLight(build, X, 9.6, 4);
    addRidgeLight(build, X, -5.8, 4);
    if (n < 3) addRidgeLight(build, X, -13.6, 1.8);
    addRoofVent(build, [X - 0.6, 2.2, crown - 0.25], [2.2, 4.4, 1]);
    for (const side of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        const at = X + k * 3.4;
        const isGate = side > 0 && ((n == 2 && k == 1) || (n == 5 && k == -1));
        if (isGate) build.box(2.5, 3, 0.12, door, at, 0, side * (half + 0.03));
        else build.window('l', at, 0.95, 2.85, 2.9, side * half, panes);
      }
      const vent = new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16).rotateX(Math.PI / 2);
      build.add(vent, frame, X, spring + 0.9, side * (half + 0.04));
    }
    build.box(0.1, spring - 0.1, 0.1, sheet, x0 + 0.05, 0, half + 0.08);
  }
  build.obstruct(from + (pitch * count) / 2, 0, (pitch * count) / 2 + 0.1, half + 0.15);
}

/**
 * The wing with offices in the south.
 *
 * @param {Object} build - builder of the house
 */
function addOfficeWing(build) {
  const { frame, white, door, glass } = FACTORY_LOOK;
  const [x0, x1, half] = [36, 50, VAULTS.half];
  build.box(1.4, 3.4, half * 2 - 0.6, FACTORY_LOOK.plaster, 35.5, 0, 0);
  build.box(1.05, 2.5, 0.1, door, 35.45, 0.1, half - 0.27);
  addFlatHouse(build, [x0, x1, -half, half], 7.1);
  const small = { trim: white, glass, bars: frame, columns: 2 };
  for (let i = 0; i < 11; i++) {
    const Z = half - 2.1 - i * 3.62;
    build.window('g', Z, 4.5, 5.7, 1.2, x1, small);
    if (i != 5) build.window('g', Z, 1.1, 2.3, 1.2, x1, small);
  }
  // the entrance is in the shade of the trees on the photos
  build.box(0.12, 2.5, 2.6, door, x1 + 0.03, 0.1, half - 2.1 - 5 * 3.62);
  build.box(1.4, 0.14, 3.6, white, x1 + 0.7, 2.75, half - 2.1 - 5 * 3.62);
  for (const [k, X] of [38, 40.6, 43.2, 45.8, 48.4].entries()) {
    if (k == 2) build.box(1.1, 2.5, 0.1, door, X, 4, half + 0.03);
    else build.window('l', X, 4.4, 5.8, 1.15, half, small);
    if (k > 0 && k < 4) build.window('l', X - 1.3, 1.1, 2.4, 1.15, half, small);
  }
  const wide = { trim: white, glass, bars: frame, columns: 6, crossBars: 1 };
  for (const X of [39.6, 46.2]) build.window('l', X, 0.9, 2.7, 4.6, -half, wide);
  for (const X of [38.4, 41.4, 44.6, 47.6]) build.window('l', X, 4.5, 5.7, 1.2, -half, small);
  for (const Z of [9.4, -9.4]) addRoofVent(build, [43, Z, 7.1], [2.8, 4.6, 1.5], true);
}

/**
 * The house of three storeys in the north, and the vault behind it.
 *
 * @param {Object} build - builder of the house
 */
function addNorthEnd(build) {
  const { frame, white, door, glass, plaster, felt } = FACTORY_LOOK;
  const [x0, x1, z0, z1] = [-55.7, -41, 8.6, 20.6];
  addFlatHouse(build, [x0, x1, z0, z1], 10.6);
  const large = { trim: white, glass, bars: frame, columns: 3, crossBars: 2 };
  const small = { trim: white, glass, bars: frame, columns: 1 };
  for (let storey = 0; storey < 3; storey++) {
    const sill = 1.1 + storey * 3.3;
    for (const X of [-54.4, -52]) build.window('l', X, sill + 0.6, sill + 1.6, 0.7, z1, small);
    if (storey) build.window('l', -47.8, sill, sill + 1.8, 2.3, z1, large);
    build.window('l', -43.4, sill, sill + 1.8, 2.3, z1, large);
    if (storey) build.window('g', z0 + 2.2, sill + 0.4, sill + 1.4, 0.9, x1, small);
    for (const Z of [11.5, 17]) build.window('g', Z, sill + 0.4, sill + 1.4, 0.9, x0, small);
  }
  build.box(1.9, 2.6, 0.12, door, -47.8, 0, z1 + 0.03);
  for (const X of [-51.6, -45.4]) addRoofVent(build, [X, 13.6, 10.6], [3, 4.4, 1.7], true);
  addBarrelVault(build, [-55.5, -43, -VAULTS.half, z0], 4.7, 7.7);
  build.obstruct(-49.25, (z0 - VAULTS.half) / 2, 6.4, (z0 + VAULTS.half) / 2);
  // the low part between the vaults, with a flat roof
  build.box(5.4, 4.4, VAULTS.half * 2 - 0.6, plaster, -40.4, -0.4, 0);
  build.box(5.3, 0.08, VAULTS.half * 2 - 0.8, felt, -40.4, 4, 0);
  build.box(1, 2.2, 0.12, door, -39.6, 0, VAULTS.half - 0.26);
  build.obstruct(-40.4, 0, 2.8, VAULTS.half);
  for (let i = 0; i < 5; i++) build.window('g', 3.6 - i * 5, 5, 5.5, 3.6, -43.02, { ...small, columns: 5 });
}

/**
 * Builds the factory, its chimney, and what lay in the yard.
 */
export function buildBatteryFactory() {
  const { build } = startHouse('HORTEN-359');
  addMachineHall(build);
  addOfficeWing(build);
  addNorthEnd(build);
  build.finish();
  buildFactoryChimney();
  stackFactoryYard();
}

/**
 * @file The low, white wing in front of the gymnasium that was built north of the drill hall in 1955: a porch with a
 * hatch and glazed doors, and a long row of windows.
 *
 * Its size is measured in the aerial photo of 18 May 1964. The front is from a photo of 1973, with the curtains that
 * were there then. The sides that no photo shows are assumed.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { outhouseGlass } from '../../core/window-glass.js';
import { sharedTile } from '../../houses/house-types.js';

/** The wing: its middle in metres east and north, direction, half the depth to the east and half the length. */
const GYM_WING = { at: [2239.7, 4989], angle: -0.0436, deep: 3.5, half: 10.8 };

/** Heights above the ground: the floor, the edges of the windows, the underside of the roof and its top. */
const WING_LEVELS = { floor: 0.64, plinth: 0.5, sill: 1.35, bar: 2.35, head: 3.45, roof: 3.95, top: 4.3 };

/** The porch in the north end: from and to along the front, and how deep it goes. */
const WING_PORCH = { from: -10.45, to: -5.7, deep: 1.9 };

/** The glazed part with the doors, and the hatch beside it: from and to along the front. */
const PORCH_DOORS = { from: -8.1, to: -5.72, hatch: [-9.75, -8.95] };

/** Plaster, dark base, varnished wood, steel and cloth. */
const WING_LOOKS = {
  plaster: paint('#e9e7df', { roughness: 0.9 }),
  base: paint('#77736c', { kind: 10 }),
  roof: paint('#b9b5a8', { roughness: 0.95 }),
  bars: paint('#eeede6', { roughness: 0.6 }),
  wood: paint('#70492f', { roughness: 0.55 }),
  plate: paint('#c9cac6', { roughness: 0.5, metalness: 0.3 }),
  step: paint('#9a968d', { kind: 10 }),
  cloth: paint('#d9d3c0', { roughness: 0.95, side: 2 }),
  lamp: paint('#f2efe4', { roughness: 0.4 }),
};

/**
 * Builds the long row of windows with the wall under it, and curtains inside.
 *
 * @param {Object} build - from createBuilder; Z goes to the south along the front
 * @param {number} front - X of the front
 */
function glazeWingFront(build, front) {
  const { half } = GYM_WING;
  const { plinth, sill, bar, head, roof } = WING_LEVELS;
  const { plaster, base, bars, cloth } = WING_LOOKS;
  const [from, to] = [WING_PORCH.to + 0.35, half - 0.35];
  const [long, Z] = [to - from, (from + to) / 2];
  build.box(0.3, plinth + 0.6, long + 0.7, base, front + 0.17, -0.6, Z);
  build.box(0.3, sill - plinth, long + 0.7, plaster, front + 0.15, plinth, Z);
  build.box(0.3, roof - head, long + 0.7, plaster, front + 0.15, head, Z);
  build.box(0.3, head - sill, 0.35, plaster, front + 0.15, sill, half - 0.175);
  build.box(0.03, head - sill, long, outhouseGlass(), front + 0.14, sill, Z);
  build.box(0.2, 0.06, long + 0.1, bars, front + 0.02, sill - 0.04, Z);
  for (const Y of [sill, bar, head - 0.06]) build.box(0.09, 0.06, long, bars, front + 0.11, Y, Z);
  const columns = 12;
  for (let i = 0; i <= columns; i++)
    build.box(0.09, head - sill, 0.055, bars, front + 0.11, sill, from + (long * i) / columns);
  // the short curtain along the top, and long ones here and there
  for (let i = 0; i < 64; i++)
    build.box(
      0.03,
      0.34,
      long / 64 - 0.02,
      cloth,
      front + 0.114 - (i % 2) * 0.008,
      head - 0.36,
      from + ((i + 0.5) * long) / 64,
    );
  for (const at of [0.03, 0.36, 0.64, 0.97])
    for (let i = 0; i < 4; i++)
      build.box(
        0.016,
        head - sill - 0.1,
        0.11,
        cloth,
        front + 0.112 - (i % 2) * 0.008,
        sill + 0.05,
        from + long * at + i * 0.12 - 0.2,
      );
  // windows of the cellar near the south end
  build.box(0.06, 0.3, 3.2, bars, front + 0.01, 0.12, half - 2.6);
  build.box(0.04, 0.22, 3.08, outhouseGlass(), front - 0.01, 0.16, half - 2.6);
  for (let i = 1; i < 5; i++)
    build.box(0.05, 0.22, 0.04, bars, front - 0.015, 0.16, half - 4.14 + (i * 3.08) / 5);
}

/**
 * Builds the porch: the floor with its steps, the white wall with the hatch, and the glazed doors.
 *
 * @param {Object} build - from createBuilder
 * @param {number} front - X of the front
 */
function buildWingPorch(build, front) {
  const { from, to, deep } = WING_PORCH;
  const { floor, roof } = WING_LEVELS;
  const { plaster, wood, plate, step, lamp } = WING_LOOKS;
  const glass = outhouseGlass();
  const back = front + deep;
  const [wide, Z] = [to - from, (from + to) / 2];
  build.box(deep - 1.1, floor + 0.6, wide, step, back - (deep - 1.1) / 2, -0.6, Z);
  for (let i = 0; i < 3; i++)
    build.box(0.42, 0.6 + (i + 1) * 0.16, wide, step, front + 0.0 + i * 0.37, -0.6, Z);
  // pillars at both ends, and the wall behind
  for (const [end, thick] of [
    [from - 0.175, 0.35],
    [to + 0.175, 0.35],
  ])
    build.box(deep + 0.1, roof + 0.6, thick, plaster, front + deep / 2, -0.6, end);
  const { hatch } = PORCH_DOORS;
  const wall = PORCH_DOORS.from;
  build.box(0.2, roof - floor, wall - from, plaster, back + 0.1, floor, (from + wall) / 2);
  const middle = (hatch[0] + hatch[1]) / 2;
  const open = hatch[1] - hatch[0];
  build.box(0.1, 1.3, open + 0.16, wood, back - 0.02, floor + 1, middle);
  build.box(0.06, 0.78, open, glass, back - 0.05, floor + 1.44, middle);
  build.box(0.06, 0.28, open, glass, back - 0.05, floor + 1.08, middle);
  build.box(0.22, 0.05, open + 0.3, wood, back - 0.1, floor + 0.98, middle);
  build.add(new THREE.SphereGeometry(0.13, 16, 12), lamp, back - 0.16, floor + 2.35, PORCH_DOORS.from - 0.45);
  // the glazed part: a frame, lights above, and two doors with plates to kick
  const [d0, d1] = [PORCH_DOORS.from, PORCH_DOORS.to];
  const [doors, height] = [d1 - d0, roof - floor];
  build.box(0.04, height, doors, glass, back + 0.06, floor, (d0 + d1) / 2);
  for (const u of [0, 0.2, 0.5, 0.8, 1])
    build.box(0.1, height, 0.07, wood, back, floor, d0 + 0.035 + u * (doors - 0.07));
  for (const Y of [floor, floor + 2.1, roof - 0.07])
    build.box(0.1, 0.08, doors, wood, back, Y, (d0 + d1) / 2);
  for (const u of [0.35, 0.65]) {
    const at = d0 + u * doors;
    const leaf = doors * 0.3 - 0.08;
    build.box(0.07, 0.3, leaf, plate, back - 0.03, floor + 0.08, at);
    for (const e of [-1, 1])
      build.box(0.08, 2.02, 0.09, wood, back - 0.02, floor + 0.06, at + (e * (leaf - 0.09)) / 2);
    build.box(0.1, 0.34, 0.035, plate, back - 0.1, floor + 0.95, at + (u < 0.5 ? 1 : -1) * (leaf / 2 - 0.07));
  }
}

/**
 * Builds the white wing.
 */
export function buildGymWing() {
  const {
    at: [x, y],
    angle,
    deep,
    half,
  } = GYM_WING;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const level = Math.max(
    ...[-half, 0, half].map((Z) => groundHeight(x - cos * deep + sin * Z, y - sin * deep - cos * Z)),
  );
  const build = createBuilder(x, y, level, angle, sharedTile(x, y));
  const { plaster, roof } = WING_LOOKS;
  const { roof: under, top } = WING_LEVELS;
  glazeWingFront(build, -deep);
  buildWingPorch(build, -deep);
  for (const e of [-1, 1]) {
    const from = e < 0 ? -deep + WING_PORCH.deep : -deep + 0.3;
    build.box(deep - from, under + 0.6, 0.3, plaster, (from + deep) / 2, -0.6, e * (half - 0.15));
  }
  build.box(2 * deep + 0.25, top - under, 2 * half + 0.3, plaster, -0.12, under, 0);
  build.box(2 * deep - 0.1, 0.05, 2 * half - 0.1, roof, 0, top, 0);
  build.obstruct(WING_PORCH.deep / 2, 0, deep - WING_PORCH.deep / 2, half);
  build.obstruct(0, (WING_PORCH.to + half) / 2, deep, (half - WING_PORCH.to) / 2);
}

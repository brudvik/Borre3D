/**
 * @file The entrances of the two old municipal buildings on Sandeveien, BORRE-072 and BORRE-082.
 *
 * The office building from 1940 has a landing with steps, wrought iron rails and a flat hat on two thin posts. The old
 * school beside it, called Klokkergården, has an open porch of timber with curved braces. Both are drawn after two
 * photos from the collection for Borreboka, and the office building also after the photo in Gjengangeren on
 * 11 September 1959. The colour of the roofs is from Widerøe 002594 (1960). The windows are in data/facades.json.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';

/** The landing of the office building, from the middle of its front: left, right, how far out, and its height. */
const OFFICE_LANDING = { left: -1.58, right: 1.26, out: 1.75, high: 0.52 };

/** Black iron in the rails of the office building. */
const OFFICE_IRON = paint('#3a3d3e');

/** Dark wood in the doors. */
const OFFICE_DOOR = paint('#43352c', { kind: 1 });

/** The porch of the old school: left, right, how far out, the height of the floor, and of the beams. */
const SCHOOL_PORCH = { left: -1.45, right: 1.17, out: 1.9, floor: 0.5, beam: 2.85 };

/**
 * A builder on the ground floor of an ordinary house, whose front is at `front`.
 *
 * @param {string} name - internal name in buildings.json
 */
function groundFloorBuilder(name) {
  const [x, y, angle, , width, base] = DATA.buildings.find((house) => house.name == name).box;
  return { build: createBuilder(x, y, base, angle), front: width / 2 };
}

/**
 * A bar between two points in a plane across or along the front.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} from - X, Y and Z of one end
 * @param {number[]} to - X, Y and Z of the other end
 * @param {number} thick - thickness in metres
 * @param {THREE.Material} material - what it is made of
 */
function addBar(build, from, to, thick, material) {
  const [dx, dy, dz] = to.map((value, i) => value - from[i]);
  const long = Math.hypot(dx, dy, dz);
  const middle = from.map((value, i) => (value + to[i]) / 2);
  const across = Math.abs(dz) > Math.abs(dx);
  build.box(
    across ? thick : long,
    thick,
    across ? long : thick,
    material,
    middle[0],
    middle[1] - thick / 2,
    middle[2],
    across ? -Math.asin(dy / long) * Math.sign(dz) : 0,
    0,
    across ? 0 : Math.asin(dy / long) * Math.sign(dx || 1),
  );
}

/** The entrance of the office building: door with side windows, landing, steps, rails and hat. */
function buildOfficeEntrance() {
  const { build, front } = groundFloorBuilder('villa_valm');
  const { left, right, out, high } = OFFICE_LANDING;
  const [middle, wide] = [(left + right) / 2, right - left];
  build.box(wide, high + 0.4, out, foundationStone, middle, -0.4, front + out / 2);
  for (const [i, top] of [0.35, 0.18].entries())
    build.box(wide + 0.1, top + 0.4, 0.34, foundationStone, middle, -0.4, front + out + 0.17 + i * 0.34);
  // the door and the narrow windows beside it, under one frame
  build.box(2.25, 2.35, 0.07, whitePaint, 0, high, front + 0.03);
  build.box(1.02, 2.12, 0.07, OFFICE_DOOR, 0, high, front + 0.05);
  build.box(0.62, 1.5, 0.05, windowMaterial(), 0, high + 0.45, front + 0.08);
  for (const x of [-0.1, 0.1]) build.box(0.03, 1.5, 0.05, OFFICE_DOOR, x, high + 0.45, front + 0.09);
  for (const i of [1, 2, 3])
    build.box(0.62, 0.03, 0.05, OFFICE_DOOR, 0, high + 0.45 + i * 0.375, front + 0.09);
  for (const side of [-1, 1])
    build.box(0.36, 1.55, 0.06, windowMaterial(), side * 0.8, high + 0.55, front + 0.05);
  build.box(0.5, 0.34, 0.03, whitePaint, -0.8, high + 1.35, front + 0.09); // the plate with the office hours
  for (const x of [left + 0.05, right - 0.05]) {
    build.box(0.06, 2.5, 0.06, whitePaint, x, high, front + out - 0.06);
    addOfficeRail(build, x, front);
  }
  addOfficeHat(build, middle, wide, front);
  build.obstruct(left, front + out / 2, 0.12, out / 2);
  build.obstruct(right, front + out / 2, 0.12, out / 2);
  addClimbers(build, front);
  build.finish();
}

/**
 * A rail beside the landing: two bars with crossed iron between them.
 *
 * @param {Object} build - from createBuilder
 * @param {number} x - place along the front
 * @param {number} front - distance from the middle of the house to its front
 */
function addOfficeRail(build, x, front) {
  const [low, top] = [OFFICE_LANDING.high + 0.12, OFFICE_LANDING.high + 0.95];
  const [near, far] = [front + 0.06, front + OFFICE_LANDING.out - 0.06];
  for (const y of [low, top]) addBar(build, [x, y, near], [x, y, far], 0.035, OFFICE_IRON);
  const step = (far - near) / 4;
  for (let i = 0; i < 4; i++) {
    const [a, b] = [near + i * step, near + (i + 1) * step];
    addBar(build, [x, low, a], [x, top, b], 0.022, OFFICE_IRON);
    addBar(build, [x, top, a], [x, low, b], 0.022, OFFICE_IRON);
    build.box(0.022, top - low, 0.022, OFFICE_IRON, x, low, a);
  }
}

/**
 * The hat over the entrance: a thin slab with a low gabled roof on top.
 *
 * @param {Object} build - from createBuilder
 * @param {number} middle - middle of the landing along the front
 * @param {number} wide - width of the landing
 * @param {number} front - distance from the middle of the house to its front
 */
function addOfficeHat(build, middle, wide, front) {
  const [half, deep, under] = [wide / 2 + 0.38, OFFICE_LANDING.out + 0.3, OFFICE_LANDING.high + 2.5];
  build.box(2 * half, 0.17, deep, whitePaint, middle, under, front + deep / 2);
  const roof = paint('#8a988f', { side: 2 });
  const [y, top] = [under + 0.17, under + 0.6];
  for (const side of [-1, 1])
    build.face(
      roof,
      [middle + side * (half + 0.05), y, front],
      [middle + side * (half + 0.05), y, front + deep + 0.05],
      [middle, top, front + deep + 0.05],
      [middle, top, front],
    );
  build.face(
    paint('#e8e5dc', { side: 2 }),
    [middle - half, y, front + deep],
    [middle + half, y, front + deep],
    [middle, top - 0.02, front + deep],
  );
}

/**
 * The climbers beside the entrance in the photo from 1959, and the striped awning over the window to the left of it.
 *
 * @param {Object} build - from createBuilder
 * @param {number} front - distance from the middle of the house to its front
 */
function addClimbers(build, front) {
  const leaves = [paint('#4c6136', { side: 2 }), paint('#5d7343', { side: 2 })];
  for (const [x, high, wide] of [
    [OFFICE_LANDING.left - 0.5, 2.6, 0.85],
    [OFFICE_LANDING.right + 0.3, 2.3, 0.45],
  ])
    for (let i = 0; i < 90; i++) {
      // a fixed scatter: denser near the ground
      const [u, v, w] = [0.7548, 0.5698, 0.3247].map((ratio, k) => ((i + 1) * ratio + k * 0.31) % 1);
      const y = high * v ** 1.25;
      const spread = wide * (1 - 0.55 * (y / high));
      build.box(
        0.2,
        0.17,
        0.03,
        leaves[i % 2],
        x + (u - 0.5) * 2 * spread,
        y,
        front + 0.07 + w * 0.2,
        w,
        u * 2,
        v,
      );
    }
  const stripes = canvasTexture(256, 32, (c, w, h) => {
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 ? '#e4dfcf' : '#8d6a4a';
      c.fillRect((i * w) / 16, 0, w / 16, h);
    }
  });
  const cloth = standardMaterial({ map: stripes, side: 2 });
  cloth.userData.isGlass = 1; // the stripes fill the cloth
  build.box(2.05, 0.03, 0.75, cloth, -4.65, 2.22, front + 0.38, 0.75);
}

/** The open porch of the old school: posts with curved braces, low boarded sides, double doors and a lamp. */
function buildSchoolPorch() {
  const { build, front } = groundFloorBuilder('vaaning');
  const { left, right, out, floor, beam } = SCHOOL_PORCH;
  const [middle, wide] = [(left + right) / 2, right - left];
  const outer = front + out;
  build.box(wide + 0.1, floor + 0.5, out, foundationStone, middle, -0.5, front + out / 2);
  build.box(1.5, floor / 2 + 0.5, 0.36, foundationStone, middle, -0.5, outer + 0.18);
  // double doors with panes above and panels below
  build.box(1.75, 2.45, 0.07, whitePaint, middle, floor, front + 0.03);
  for (const side of [-1, 1]) {
    const x = middle + side * 0.4;
    build.box(0.7, 2.2, 0.06, paint('#dcd8cc', { kind: 1 }), x, floor, front + 0.06);
    build.box(0.44, 1.1, 0.05, windowMaterial(), x, floor + 0.92, front + 0.08);
    build.box(0.03, 1.1, 0.05, whitePaint, x, floor + 0.92, front + 0.09);
    for (const i of [1, 2, 3])
      build.box(0.44, 0.03, 0.05, whitePaint, x, floor + 0.92 + i * 0.275, front + 0.09);
  }
  const gap = 0.62; // the front has two posts on each side of the opening
  for (const [x, z] of [
    [left, front + 0.08],
    [right, front + 0.08],
    [left, outer - 0.08],
    [right, outer - 0.08],
    [left + gap, outer - 0.08],
    [right - gap, outer - 0.08],
  ])
    build.box(0.13, beam - floor, 0.13, whitePaint, x, floor, z);
  for (const x of [left, right]) {
    build.box(0.13, 0.16, out + 0.3, whitePaint, x, beam, front + out / 2 + 0.1);
    addBar(build, [x, beam - 0.45, front + 0.12], [x, beam, front + 0.55], 0.09, whitePaint);
    addBar(build, [x, beam - 0.45, outer - 0.12], [x, beam, outer - 0.55], 0.09, whitePaint);
    addPorchBoards(build, [x, front + 0.12], [x, outer - 0.12]);
  }
  build.box(wide, 0.14, 0.13, whitePaint, middle, beam, outer - 0.08);
  for (const [from, to] of [
    [left + gap, left + gap + 0.42],
    [right - gap, right - gap - 0.42],
  ])
    addBar(build, [from, beam - 0.5, outer - 0.08], [to, beam, outer - 0.08], 0.09, whitePaint);
  addPorchBoards(build, [left, outer - 0.08], [left + gap, outer - 0.08]);
  addPorchBoards(build, [right - gap, outer - 0.08], [right, outer - 0.08]);
  addPorchRoof(build, middle, wide / 2, front, outer);
  build.add(new THREE.SphereGeometry(0.13, 12, 8), paint('#f3f0e4'), middle, beam + 0.1, outer - 0.2);
  for (const x of [left, right]) build.obstruct(x, front + out / 2, 0.12, out / 2);
  for (const x of [left + gap / 2, right - gap / 2]) build.obstruct(x, outer - 0.08, gap / 2, 0.12);
  build.finish();
}

/**
 * Low boards between two posts, with a rail on top and gaps that are cut out of them.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} from - X and Z of one end
 * @param {number[]} to - X and Z of the other end
 */
function addPorchBoards(build, [x0, z0], [x1, z1]) {
  const [low, high] = [SCHOOL_PORCH.floor + 0.06, SCHOOL_PORCH.floor + 0.88];
  const count = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.14);
  const isAcross = z0 != z1;
  for (let i = 0; i < count; i++) {
    const part = (i + 0.5) / count;
    const [x, z] = [x0 + (x1 - x0) * part, z0 + (z1 - z0) * part];
    build.box(isAcross ? 0.03 : 0.105, high - low, isAcross ? 0.105 : 0.03, whitePaint, x, low, z);
  }
  for (const y of [low, high]) addBar(build, [x0, y, z0], [x1, y, z1], 0.07, whitePaint);
}

/**
 * The gabled roof of the porch, with tiles like those of the house, bargeboards and a tie across the opening.
 *
 * @param {Object} build - from createBuilder
 * @param {number} middle - middle of the porch along the front
 * @param {number} half - half its width
 * @param {number} front - distance from the middle of the house to its front
 * @param {number} outer - distance to the outer posts
 */
function addPorchRoof(build, middle, half, front, outer) {
  const tiles = paint('#b9b7ad', { kind: 3, side: 2 });
  const [low, ridge, reach, end] = [
    SCHOOL_PORCH.beam + 0.02,
    SCHOOL_PORCH.beam + 1.25,
    half + 0.4,
    outer + 0.35,
  ];
  for (const side of [-1, 1]) {
    const x = middle + side * reach;
    build.face(tiles, [x, low, front], [x, low, end], [middle, ridge, end], [middle, ridge, front]);
    addBar(build, [x, low - 0.05, end], [middle, ridge - 0.05, end], 0.14, whitePaint);
    addBar(
      build,
      [middle + side * 0.5, low + 0.5, end - 0.04],
      [middle, ridge - 0.2, end - 0.04],
      0.07,
      whitePaint,
    );
  }
  addBar(
    build,
    [middle - 0.55, low + 0.55, end - 0.04],
    [middle + 0.55, low + 0.55, end - 0.04],
    0.08,
    whitePaint,
  );
}

/** Builds both entrances. */
export function buildSandeveienOffices() {
  buildOfficeEntrance();
  buildSchoolPorch();
}

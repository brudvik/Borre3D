/**
 * @file The tower of Horten church: two stages with buttresses and pinnacles, four clocks, and the spire.
 */
import { canvasTexture, standardMaterial } from '../../core/materials.js';
import { flatWall } from '../../church/rooms/church-shapes.js';
import { foil, gothicWall, ringOf, roofPiece, slopedBlock, tapered } from '../gothic-walls.js';
import { NAVY_TOWER } from './navy-church-plan.js';

/** The four sides of a square tower, each from corner to corner with the outside on the right. */
const squareSides = (X, half) => {
  const corner = ringOf(X, 0, half * Math.SQRT2, 4, Math.PI / 4);
  // from the south-west corner: south, east, north and west
  return [
    [corner[1], corner[0]],
    [corner[0], corner[3]],
    [corner[3], corner[2]],
    [corner[2], corner[1]],
  ];
};

/** The dial of the clock: white, with black Roman numerals and hands. */
function towerDial() {
  const map = canvasTexture(256, 256, (c, w) => {
    const r = w / 2;
    c.fillStyle = '#22231f';
    c.fillRect(0, 0, w, w);
    c.translate(r, r);
    c.fillStyle = '#eceae0';
    c.beginPath();
    c.arc(0, 0, r - 6, 0, 7);
    c.fill();
    c.fillStyle = c.strokeStyle = '#1b1b1a';
    c.font = '600 34px serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((name, i) => {
      c.save();
      c.rotate((i * Math.PI) / 6);
      c.fillText(name, 0, -r + 32);
      c.restore();
    });
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, r - 54, 0, 7);
    c.stroke();
  });
  return standardMaterial({ map, roughness: 0.6 });
}

/**
 * The lower stage: the corner piers with their steps. The front is open for the portal.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - materials
 */
function cornerPiers(build, looks) {
  const { X, stage } = NAVY_TOWER;
  for (const e of [-1, 1])
    for (const s of [-1, 1]) {
      // the piers by the nave are hidden in it below
      const at = [X + s * 2.2, e * 2.9];
      const front = s < 0 ? 1 : 0;
      for (const [grow, low, high] of [
        [0.14, -0.8, 5.1],
        [0.06, 5.1, 12.1],
        [0, 12.1, stage],
      ]) {
        const size = 1.55 + 2 * grow;
        build.box(size, high - low, size, looks.brick, at[0] - front * 0.1, low, at[1]);
        build.box(size + 0.08, 0.16, size + 0.08, looks.stone, at[0] - front * 0.1, high - 0.08, at[1]);
      }
      if (front)
        for (const [deep, low, high] of [
          [0.95, -0.8, 5],
          [0.42, 5, 12],
        ]) {
          const out = (e * Math.PI) / 2;
          slopedBlock(build, looks.brick, [at[0] + 0.1, e * 3.68, out], [deep, 1.1, low, high, 0]);
          slopedBlock(
            build,
            looks.stone,
            [at[0] + 0.1, e * 3.66, out],
            [deep + 0.05, 1.16, high, high, deep],
          );
        }
      const [x, z] = [at[0] - front * 0.1, at[1]];
      const wide = [
        [x - 0.9, z - 0.9],
        [x + 0.9, z - 0.9],
        [x + 0.9, z + 0.9],
        [x - 0.9, z + 0.9],
      ];
      for (const ridge of [wide.map(([a]) => [a, z]), wide.map(([, b]) => [x, b])])
        build.add(tapered(wide, stage + 0.05, ridge, stage + 1), looks.copper, 0, 0, 0);
      pinnacle(build, looks.stone, looks.copper, [x + s * -0.1, z - e * 0.15], stage + 0.3);
    }
}

/**
 * A pinnacle: a square shaft with four small gables, a spike with knobs, and a flower on top.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} stone - of the pinnacle
 * @param {THREE.Material} copper - of the top
 * @param {number[]} at - X and Z
 * @param {number} low - its foot
 */
function pinnacle(build, stone, copper, [X, Z], low) {
  const shaft = 4.1;
  const square = (half) => ringOf(X, Z, half * Math.SQRT2, 4, Math.PI / 4);
  build.add(tapered(square(0.36), low, square(0.34), low + shaft), stone, 0, 0, 0);
  for (const ridge of [square(0.42).map(([x]) => [x, Z]), square(0.42).map(([, z]) => [X, z])])
    build.add(tapered(square(0.42), low + shaft, ridge, low + shaft + 0.85), stone, 0, 0, 0);
  const [foot, top] = [low + shaft + 0.3, low + shaft + 3.9];
  build.add(tapered(square(0.27), foot, square(0.05), top), stone, 0, 0, 0);
  for (let y = foot + 0.7; y < top - 0.4; y += 0.55) {
    const away = 0.27 * (1 - (y - foot) / (top - foot)) + 0.07;
    for (const [dx, dz] of ringOf(0, 0, away * 1.3, 4, Math.PI / 4))
      build.box(0.11, 0.13, 0.11, stone, X + dx, y, Z + dz);
  }
  build.box(0.4, 0.12, 0.4, copper, X, top - 0.22, Z);
  build.box(0.16, 0.5, 0.16, stone, X, top - 0.1, Z);
}

/**
 * The upper stage: three tall windows on each side, the clock, two small windows, and a gable.
 *
 * @param {Object} builds - `outer`
 * @param {Object} looks - materials
 */
function upperStage({ outer }, looks) {
  const { X, upper: half, stage, eaves, gable } = NAVY_TOWER;
  const wide = 2 * half;
  const outline = [
    [0, stage - 1],
    [wide, stage - 1],
    [wide, eaves],
    [half, gable],
    [0, eaves],
  ];
  const openings = [
    { at: half, half: 0.5, low: 17.8, spring: 20.5, top: 21.7, lights: 2, rose: 0, deep: 0.3 },
    ...[-1, 1].map((s) => ({
      at: half + s * 1.42,
      half: 0.44,
      low: 17.8,
      spring: 19.6,
      top: 20.6,
      lights: 2,
      rose: 0,
      deep: 0.3,
    })),
    ...[-1, 1].map((s) => ({
      at: half + s * 0.45,
      half: 0.27,
      low: 26.1,
      spring: 26.8,
      top: 27.3,
      lights: 1,
      rose: 0,
      deep: 0.2,
    })),
  ];
  const dial = towerDial();
  for (const [i, line] of squareSides(X, half).entries()) {
    gothicWall({ outer }, line, { outline }, openings, looks);
    const turn = Math.atan2(line[0][1] - line[1][1], line[1][0] - line[0][0]);
    const put = (geometry, material) => outer.add(geometry, material, line[0][0], 0, line[0][1], 0, turn);
    const face = new THREE.CircleGeometry(0.82, 32);
    face.translate(half, 24, 0.05);
    put(face, dial);
    const ring = new THREE.TorusGeometry(0.84, 0.05, 6, 32);
    ring.translate(half, 24, 0.03);
    put(ring, looks.edge);
    put(flatWall('l', 0.015, foil(half, 29.7, 0.36)), looks.glass);
    const sill = new THREE.BoxGeometry(1.7, 0.1, 0.16);
    sill.translate(half, 26, 0.05);
    put(sill, looks.edge);
    // small bricks stand out along the gable
    const slope = Math.atan2(gable - eaves, half);
    for (const s of [-1, 1])
      for (let k = 0; k < 12; k++) {
        const u = (k + 0.5) / 12;
        const brick = new THREE.BoxGeometry(0.13, 0.42, 0.14);
        brick.translate(half + s * half * (1 - u), eaves + (gable - eaves) * u - 0.38, 0.05);
        put(brick, looks.edge);
      }
    // the roof behind the gable, which ends under the spire
    const along = i % 2 ? [X, 0] : null;
    const out = i == 0 || i == 1 ? 1 : -1;
    for (const s of [-1, 1]) {
      const over = 0.28;
      const drop = Math.tan(slope) * over;
      const corner = (u, v, y) => (along ? [X + out * v, y, u] : [X + u, y, out * v]);
      const piece = [
        corner(s * (half + over), half + over, eaves - drop + 0.12),
        corner(0, half + over, gable + 0.12),
        corner(0, 0, gable + 0.12),
      ];
      roofPiece(outer, looks.copper, piece);
      const under = piece.map(([x, y, z]) => [x, y - 0.1, z]);
      outer.face(looks.copper, piece[0], piece[1], under[1], under[0]);
    }
    const [x, z] = [(line[0][0] + line[1][0]) / 2, (line[0][1] + line[1][1]) / 2];
    outer.box(0.13, 1.1, 0.13, looks.copper, x, gable, z);
  }
}

/**
 * The spire with its ball, its vane and its cross.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - materials
 */
function tallSpire(build, looks) {
  const { X, gable, spire } = NAVY_TOWER;
  const foot = gable - 2.1;
  const eight = (radius) => ringOf(X, 0, radius, 8, Math.PI / 8);
  build.add(tapered(eight(1.95), foot, eight(1.42), gable + 0.4), looks.copper, 0, 0, 0);
  build.add(tapered(eight(1.42), gable + 0.4, eight(0.09), spire), looks.copper, 0, 0, 0);
  // the seams stand out where the sheets meet
  for (const [x, z] of ringOf(0, 0, 1, 8, Math.PI / 8)) {
    const height = spire - gable - 0.4;
    const seam = new THREE.CylinderGeometry(0.02, 0.05, Math.hypot(height, 1.33), 5);
    seam.rotateZ(Math.atan2(1.33, height));
    seam.translate(0.755, 0, 0);
    seam.rotateY(-Math.atan2(z, x));
    build.add(seam, looks.copper, X, gable + 0.4 + height / 2, 0);
  }
  build.add(new THREE.SphereGeometry(0.34, 14, 10), looks.copper, X, spire + 0.35, 0);
  build.box(0.07, 2.3, 0.07, looks.lead, X, spire, 0);
  build.box(1.15, 0.36, 0.04, looks.copper, X + 0.5, spire + 1.05, 0);
  build.box(0.34, 0.12, 0.04, looks.copper, X - 0.42, spire + 1.17, 0);
  build.box(0.07, 0.07, 0.7, looks.lead, X, spire + 1.85, 0);
}

/**
 * Builds the tower.
 *
 * @param {Object} builds - `outer` and `inner`, from createBuilder
 * @param {Object} looks - materials
 */
export function buildNavyTower(builds, looks) {
  const { outer } = builds;
  const { X, lower, upper, stage } = NAVY_TOWER;
  const sides = squareSides(X, lower);
  // the walls between the piers; the one in front is built with the portal, and the one by the nave is hidden
  for (const i of [0, 2]) gothicWall({ outer }, sides[i], { high: stage }, [], looks);
  cornerPiers(outer, looks);
  const shed = squareSides(X, lower + 0.05);
  const inner = squareSides(X, upper);
  for (let i = 0; i < 4; i++) {
    const [[a, b], [c, d]] = [shed[i], inner[i]];
    roofPiece(outer, looks.copper, [
      [a[0], stage, a[1]],
      [b[0], stage, b[1]],
      [d[0], stage + 1.05, d[1]],
      [c[0], stage + 1.05, c[1]],
    ]);
  }
  upperStage(builds, looks);
  tallSpire(outer, looks);
}

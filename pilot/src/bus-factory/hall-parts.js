/**
 * @file Parts that the halls of the bus factory have in common: gates that tilt out, long skylights, roofs with holes
 * for the light, and vents.
 */

/**
 * A flat slab with holes, as boxes between the holes.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the slab
 * @param {number[]} span - X from and to, and Z from and to
 * @param {number[]} levels - underside and top
 * @param {number[][]} holes - middle along and across, length and width. None may lie partly beside another along X
 */
export function slabWithHoles(build, material, [x0, x1, z0, z1], [low, high], holes) {
  const cuts = holes.flatMap(([X, , long]) => [X - long / 2, X + long / 2]).filter((X) => X > x0 && X < x1);
  const edges = [...new Set([x0, ...cuts, x1])].sort((a, b) => a - b);
  for (let i = 1; i < edges.length; i++) {
    const [a, b] = [edges[i - 1], edges[i]];
    const middle = (a + b) / 2;
    let reached = z0;
    const part = (from, to) =>
      to - from > 0.01 && build.box(b - a, high - low, to - from, material, middle, low, (from + to) / 2);
    const here = holes.filter(([X, , long]) => Math.abs(X - middle) < long / 2);
    for (const [, Z, , wide] of here.sort((p, q) => p[1] - q[1])) {
      part(reached, Z - wide / 2);
      reached = Z + wide / 2;
    }
    part(reached, z1);
  }
}

/**
 * A long, low skylight of wired glass, with its ridge along the hall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - middle along and across, length and width
 * @param {number} level - height of the roof
 * @param {{glass: THREE.Material, frame: THREE.Material}} look - glass and sheet metal
 */
export function addLongSkylight(build, [X, Z, long, wide], level, { glass, frame }) {
  const [half, side] = [long / 2 + 0.15, wide / 2 + 0.15];
  const [foot, ridge] = [level + 0.32, level + 0.95];
  const flat = 0.3;
  for (const e of [-1, 1]) {
    build.box(2 * half, 0.4, 0.08, frame, X, level - 0.08, Z + e * side);
    build.face(
      glass,
      [X - half, foot, Z + e * side],
      [X + half, foot, Z + e * side],
      [X + half, ridge, Z + e * flat],
      [X - half, ridge, Z + e * flat],
    );
    const end = X + e * half;
    build.box(0.06, 0.4, 2 * side, frame, end, level - 0.08, Z);
    build.face(
      frame,
      [end, foot, Z - side],
      [end, foot, Z + side],
      [end, ridge, Z + flat],
      [end, ridge, Z - flat],
    );
    const run = Math.hypot(side - flat, ridge - foot);
    const tilt = Math.atan2(ridge - foot, side - flat);
    const count = Math.round(long / 1.3);
    for (let i = 0; i <= count; i++)
      build.box(
        0.05,
        0.04,
        run,
        frame,
        X - half + (2 * half * i) / count,
        (foot + ridge) / 2,
        Z + (e * (side + flat)) / 2,
        e * tilt,
      );
  }
  build.box(2 * half + 0.1, 0.05, 2 * flat + 0.1, frame, X, ridge, Z);
}

/**
 * A gate in one leaf that tilts out and up: shut, or like a roof over the opening.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - middle of the gate along X, and the outer face of the wall in Z
 * @param {{width: number, height: number, out: number, isOpen: boolean, panes: number}} gate - `out` is 1 or -1 for the
 *   side it opens to, and `panes` is how much of it is glass, from the top
 * @param {{wood: THREE.Material, trim: THREE.Material, glass: THREE.Material, dark: THREE.Material}} look - materials
 */
export function hangTiltingGate(build, [X, Z], { width, height, out, isOpen = false, panes = 0 }, look) {
  const { wood, trim, glass, dark } = look;
  for (const e of [-1, 1])
    build.box(0.2, height + 0.12, 0.12, trim, X + e * (width / 2 + 0.06), 0, Z + out * 0.02);
  build.box(width + 0.32, 0.16, 0.12, trim, X, height, Z + out * 0.02);
  // an open gate hangs from arms inside, with a third of it under the ceiling
  const tilt = isOpen ? -out * 1.22 : 0;
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const pivot = isOpen ? [height - 0.35, Z + out * 0.5] : [height / 2, Z - out * 0.05];
  const at = (up, off) => [pivot[0] + up * cos - off * sin, pivot[1] + up * sin + off * cos];
  const part = (w, h, d, material, u, up, off = 0) => {
    const [y, z] = at(up, off);
    build.box(w, h, d, material, X + u, y - h / 2, z, tilt);
  };
  const size = isOpen ? height * 0.86 : height;
  part(width - 0.04, size - 0.02, 0.05, wood, 0, 0);
  const boards = Math.round(width / 0.62);
  for (let i = 0; i <= boards; i++)
    part(0.05, size, 0.03, trim, -width / 2 + (width * i) / boards, 0, out * 0.035);
  for (const up of [-size / 2 + 0.06, size / 2 - 0.06]) part(width, 0.1, 0.035, trim, 0, up, out * 0.035);
  if (panes) {
    const high = size * panes;
    const middle = size / 2 - high / 2 - 0.25;
    part(width * 0.72, high, 0.03, glass, 0, middle, out * 0.05);
    for (let i = 0; i <= 4; i++)
      part(0.05, high, 0.03, trim, width * 0.72 * (i / 4 - 0.5), middle, out * 0.06);
    for (let i = 0; i <= 4; i++)
      part(width * 0.72, 0.05, 0.03, trim, 0, middle + high * (i / 4 - 0.5), out * 0.06);
  }
  if (!isOpen) return;
  for (const e of [-1, 1]) {
    build.box(0.05, 0.05, 1.5, dark, X + e * (width / 2 - 0.12), height - 0.28, Z - out * 0.3);
    build.box(0.06, 1.1, 0.06, dark, X + e * (width / 2 - 0.05), height - 1.2, Z - out * 0.16);
  }
}

/**
 * A box of sheet metal with a small roof, for air from the hall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - along and across the hall, and height of the roof
 * @param {number[]} size - width and height
 * @param {THREE.Material} sheet - material
 */
export function addAirBox(build, [X, Z, level], [wide, high], sheet) {
  build.box(wide, high, wide, sheet, X, level - 0.05, Z);
  const lid = new THREE.CylinderGeometry(0.02, wide * 0.86, wide * 0.32, 4);
  build.add(lid, sheet, X, level + high + wide * 0.2, Z, 0, Math.PI / 4);
}

/**
 * A round pipe through the roof, with a hat.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - along and across the hall, and height of the roof
 * @param {number[]} size - radius and height
 * @param {THREE.Material} sheet - material
 */
export function addRoofPipe(build, [X, Z, level], [radius, high], sheet) {
  build.add(new THREE.CylinderGeometry(radius, radius, high, 14), sheet, X, level + high / 2 - 0.1, Z);
  build.add(new THREE.CylinderGeometry(0.03, radius * 1.6, radius, 14), sheet, X, level + high + 0.12, Z);
}

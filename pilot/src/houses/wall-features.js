/**
 * @file Windows, doors, porches and balconies on the walls of ordinary houses.
 */
import { paint } from '../core/materials.js';
import { outhouseGlass, windowMaterial } from '../core/window-glass.js';
import { addDoorSteps, barnDoorHeight, standOnGround } from './footing.js';
import { WINDOW_SIZES, place, wallPoint } from './wall-geometry.js';

/**
 * Adds one feature to a wall. The code letters are explained in docs/HOUSE-PARTS.md.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} face - 'l' for the long wall, 'g' for the gable
 * @param {number} side - side of the house, -1 or 1
 * @param {Array} feature - code, position, height, width, height, colour
 */
export function addFeature(house, face, side, [k, u, Y, W, H, f]) {
  const {
    length,
    width,
    build,
    isOutbuilding,
    hash,
    wallMat,
    trim,
    frameMat,
    darkMat,
    stoneMat,
    plinthMat,
    doorColours,
  } = house;
  const M_ = face == 'l' ? length : width,
    part = (W2, H2, D, mat, dx, Y2, o) => place(house, face, side, u + dx / M_, W2, H2, D, mat, Y2, o),
    wall = { face, side, along: u },
    // a part that stands on the ground, however far down that is
    stand = (W2, D, mat, dx, top, o) =>
      standOnGround(house, { face, side, along: u + dx / M_ }, [W2, D], top, o, mat);
  if (k == 'D' || k == 'L' || k == 'G2') Y = barnDoorHeight(house, wall, Y);
  if (WINDOW_SIZES[k]) {
    W = W || WINDOW_SIZES[k][0];
    H = H || WINDOW_SIZES[k][1];
    const frames = f && k != 'Y' ? paint(f) : frameMat;
    const br = k == 'K' || k == 'k' ? 0.07 : 0.12;
    // the glass lies some centimetres inside the casing
    for (const q of [-1, 1]) part(br, H + 2 * br, 0.09, frames, (q * (W + br)) / 2, Y - br, 0.053);
    for (const y of [Y - br, Y + H]) part(W, br, 0.09, frames, 0, y, 0.053);
    part(W, H, 0.05, house.isBare ? outhouseGlass() : windowMaterial(), 0, Y, 0.037);
    const p = (a, c, g, j) => part(g, j, 0.04, frames, a, c, 0.062);
    if (k == 'T' || k == 't') {
      p(0, Y, 0.07, H);
      p(0, Y + H * 0.66, W, 0.06);
      part(W + 0.36, 0.06, 0.16, frames, 0, Y + H + br, 0.07);
    } else if (k == 'S') {
      p(0, Y, 0.07, H);
      for (const q of [-1, 1]) p((q * W) / 4, Y, 0.035, H);
      p(0, Y + H * 0.62, W, 0.05);
      p(0, Y + H * 0.81, W, 0.03);
      part(W + 0.36, 0.06, 0.16, frames, 0, Y + H + br, 0.07);
    } else if (k == 'F') p(0, Y, 0.08, H);
    else if (k == 'Y') {
      p(0, Y + H * 0.62, W, 0.05);
      for (const q of [-1, 1]) {
        const m = paint(f ?? '#8e9990');
        part(0.4, H + 0.1, 0.05, m, q * (W / 2 + 0.36), Y - 0.05, 0.04);
        for (let i = 1; i < 7; i++)
          part(0.32, 0.025, 0.02, frames, q * (W / 2 + 0.36), Y + (i * H) / 7, 0.07);
      }
    } else if (k == 'G') {
      p(-W / 6 - 0.04, Y, 0.08, H);
      p(W / 6 + 0.04, Y, 0.08, H);
    } else if (k == 'k') p(0, Y, 0.05, H);
    if (k != 'K') part(W + 0.34, 0.05, 0.17, frames, 0, Y - br - 0.03, 0.08);
  } else if (k == 'N') {
    // a window with a pointed arch: the arch is built of strips that get narrower
    const spring = Y + H - 0.866 * W,
      strip = 0.0866 * W;
    part(W + 0.2, spring - Y + 0.1, 0.05, frameMat, 0, Y - 0.1, 0.03);
    part(W, spring - Y, 0.05, windowMaterial(), 0, Y, 0.05);
    for (let i = 0; i < 10; i++) {
      const narrow = 2 * Math.sqrt(W * W - (i * strip) ** 2) - W;
      part(narrow + 0.2, strip + 0.1, 0.05, frameMat, 0, spring + i * strip, 0.03);
      part(narrow - 0.06, strip, 0.05, windowMaterial(), 0, spring + i * strip, 0.05);
    }
    part(0.07, H - 0.1, 0.05, frameMat, 0, Y, 0.062);
    for (const at of [0.3, 0.6]) part(W, 0.05, 0.05, frameMat, 0, Y + H * at, 0.062);
  } else if (k == 'D') {
    W = W || 0.95;
    // in a low shed, the door ends below the eaves
    const room = isOutbuilding && face == 'l' ? Math.max(1.2, house.eaves - Y - 0.16) : 2.05;
    H = H || Math.min(2.05, room);
    const colour = f ?? doorColours[hash % 5];
    const c = paint(colour);
    part(W + 0.24, H + 0.12, 0.06, frameMat, 0, Y, 0.03);
    part(W, H, 0.05, c, 0, Y, 0.05);
    if (!isOutbuilding) {
      part(W * 0.62, H * 0.3, 0.04, windowMaterial(), 0, Y + H * 0.58, 0.062);
      // the panel below the glass lies in the shade of its frame
      const shade = `#${new THREE.Color(colour).multiplyScalar(0.72).getHexString()}`;
      part(W * 0.62, H * 0.32, 0.02, paint(shade), 0, Y + H * 0.14, 0.075);
      if (Y < 2) {
        // under low eaves there is no room for a canopy
        const isUnderEaves = face == 'l' && Y + H + 0.33 > house.eaves - house.overhang * house.slope;
        if (!isUnderEaves) part(W + 0.9, 0.08, 0.9, trim, 0, Y + H + 0.25, 0.45);
        const out = house.stepsFrom ? house.stepsFrom(wall) : 0;
        if (out != null) addDoorSteps(house, wall, { width: W + 0.7, top: Y, out });
      }
    }
    part(0.05, 0.05, 0.07, paint('#b7a26a'), W * 0.4, Y + H * 0.49, 0.08);
  } else if (k == 'B') {
    const D = 1.35,
      G = 2;
    for (const q of [-1, 1]) {
      part(0.08, 2.35, D, wallMat, (q * G) / 2, Y, D / 2);
    }
    part(G, 2.35, 0.08, wallMat, 0, Y, D);
    part(1.2, 2.2, 0.05, frameMat, 0, Y, D + 0.05);
    part(0.95, 2.05, 0.05, paint(doorColours[hash % 5]), 0, Y, D + 0.075);
    part(0.6, 0.7, 0.04, windowMaterial(), 0, Y + 1.15, D + 0.09);
    porchRoof(house, face, side, u, G / 2 + 0.25, D + 0.35, Y + 2.3, 0.95);
    stand(G + 0.08, D + 0.05, plinthMat, 0, Y + 0.02, D / 2);
    addDoorSteps(house, wall, { width: 1.7, top: Y, out: D });
    build.obstruct(
      ...wallPoint(house, face, side, u, D / 2),
      face == 'l' ? G / 2 + 0.2 : D / 2 + 0.2,
      face == 'l' ? D / 2 + 0.2 : G / 2 + 0.2,
    );
  } else if (k == 'P') {
    const D = 1.5,
      G = 2.2;
    for (const q of [-1, 1]) {
      for (const o of [0.12, D - 0.05]) part(0.13, 2.4, 0.13, trim, (q * G) / 2, Y, o);
      part(0.05, 0.08, D, trim, (q * G) / 2, Y + 0.85, D / 2);
      for (let i = 1; i < 6; i++) part(0.04, 0.8, 0.04, trim, (q * G) / 2, Y + 0.05, (i * D) / 6);
    }
    part(G, 0.2, 0.1, trim, 0, Y + 2.25, D - 0.05);
    part(1.2, 2.2, 0.06, frameMat, 0, Y, 0.03);
    part(0.95, 2.05, 0.05, paint(doorColours[hash % 5]), 0, Y, 0.05);
    part(0.6, 0.7, 0.04, windowMaterial(), 0, Y + 1.15, 0.065);
    porchRoof(house, face, side, u, G / 2 + 0.3, D + 0.35, Y + 2.45, 1);
    stand(G + 0.2, D + 0.1, stoneMat, 0, Y + 0.02, D / 2);
    addDoorSteps(house, wall, { width: 1.5, top: Y - 0.16, out: D + 0.05 });
    build.obstruct(
      ...wallPoint(house, face, side, u, D / 2),
      face == 'l' ? G / 2 + 0.2 : D / 2 + 0.2,
      face == 'l' ? D / 2 + 0.2 : G / 2 + 0.2,
    );
  } else if (k == 'V') {
    const D = 1.3,
      G = 2.7;
    part(G, 1, D, wallMat, 0, Y, D / 2);
    stand(G + 0.06, D + 0.03, plinthMat, 0, Y + 0.02, D / 2);
    for (const q of [-1, -0.34, 0.34, 1])
      part(0.12, 1.7, 0.12, frameMat, q * (G / 2 - 0.06), Y + 1, D - 0.06);
    part(G - 0.1, 1.6, 0.04, windowMaterial(1), 0, Y + 1.02, D - 0.08);
    for (const q of [-1, 1]) part(0.04, 1.6, D - 0.1, windowMaterial(1), q * (G / 2 - 0.03), Y + 1.02, D / 2);
    part(G + 0.3, 0.14, D + 0.2, trim, 0, Y + 2.7, D / 2);
    porchRoof(house, face, side, u, G / 2 + 0.3, D + 0.35, Y + 2.8, 0.8);
    build.obstruct(
      ...wallPoint(house, face, side, u, D / 2),
      face == 'l' ? G / 2 + 0.2 : D / 2 + 0.2,
      face == 'l' ? D / 2 + 0.2 : G / 2 + 0.2,
    );
  } else if (k == 'L' || k == 'G2') {
    W = W || 2.2;
    H = H || 2.4;
    const c = k == 'L' ? paint(f ?? '#e9e6db', { kind: 1 }) : paint(doorColours[hash % 5], { kind: 1 });
    part(W + 0.2, H + 0.1, 0.05, trim, 0, Y, 0.025);
    part(W, H, 0.05, c, 0, Y, 0.05);
    if (W > 1.3) part(0.04, H, 0.03, darkMat, 0, Y, 0.07);
    for (const q of W > 1.3 ? [-1, 1] : [0]) {
      const c2 = (q * W) / 4,
        W2 = W > 1.3 ? W / 2 : W;
      for (const r of [0.12, 0.84])
        part(W2 - 0.14, 0.09, 0.03, k == 'L' ? paint('#b9b4a5') : trim, c2, Y + H * r, 0.08);
    }
  } else if (k == 'X') {
    part(W + 0.12, H + 0.1, 0.04, trim, 0, Y - 0.03, 0.02);
    part(W, H, 0.05, paint(f, { kind: 1 }), 0, Y, 0.03);
  } else if (k == 'O') {
    part(W + 0.16, H + 0.08, 0.05, trim, 0, Y, 0.02);
    part(W, H, 0.05, paint('#17161a'), 0, Y, 0.035);
  } else if (k == 'A') {
    // a balcony of iron hangs on the wall, without posts, and so does a white one that is `hung`
    const isIron = f == 'iron',
      rail = isIron ? paint('#3c3b3a') : trim;
    part(W, 0.14, H, stoneMat, 0, Y - 0.14, H / 2);
    for (let i = 0; i <= Math.round(W / 0.32); i++)
      part(0.03, 0.9, 0.03, rail, -W / 2 + (i * W) / Math.round(W / 0.32), Y, H - 0.05);
    part(W, 0.06, 0.06, rail, 0, Y + 0.9, H - 0.05);
    for (const q of [-1, 1]) {
      part(0.05, 0.06, H, rail, (q * W) / 2, Y + 0.9, H / 2);
      if (!isIron && f != 'hung') stand(0.1, 0.1, trim, q * (W / 2 - 0.1), Y - 0.1, H - 0.1);
    }
  } else if (k == 'R') {
    // the front has a colour of its own, or that of the wall
    const isColour = typeof f == 'string' && f[0] == '#',
      m = f && !isColour ? wallMat : paint(isColour ? f : '#7d2f31', { kind: 1, side: 2 });
    part(W, 0.16, H, stoneMat, 0, Y - 0.16, H / 2);
    part(W, 0.95, 0.07, m, 0, Y, H - 0.04);
    for (const q of [-1, 1]) part(0.07, 0.95, H, m, q * (W / 2 - 0.035), Y, H / 2);
    part(W + 0.06, 0.06, 0.13, trim, 0, Y + 0.95, H - 0.04);
    for (const q of [-1, 1]) part(0.13, 0.06, H, trim, q * (W / 2 - 0.035), Y + 0.95, H / 2);
  } else if (k == 'W') {
    const D = 2.4;
    stand(W, D, stoneMat, 0, Y + 1.15, D / 2);
    if (f) part(W, 0.45, 0.05, paint(f), 0, Y + 1.15, D - 0.05);
    for (let i = 0; i <= Math.round(W / 0.9); i++)
      part(0.05, 0.9, 0.05, trim, -W / 2 + (i * W) / Math.round(W / 0.9), Y + 1.15, D - 0.05);
    part(W, 0.07, 0.07, trim, 0, Y + 2, D - 0.05);
    part(W, 0.05, 0.04, trim, 0, Y + 1.6, D - 0.05);
    addDoorSteps(house, { ...wall, along: u + (W / 2 - 1.1) / M_ }, { width: 1.3, top: Y + 0.97, out: D });
    // a red parasol
    const [X, Z] = wallPoint(house, face, side, u, 1.3),
      from = side * (-W / 2 + 1.7);
    build.box(0.05, 2.1, 0.05, trim, X + from, Y + 1.15, Z);
    build.add(new THREE.ConeGeometry(1.25, 0.45, 12), paint('#a83a35', { side: 2 }), X + from, Y + 3.2, Z);
    build.obstruct(
      ...wallPoint(house, face, side, u, D / 2),
      face == 'l' ? W / 2 : D / 2,
      face == 'l' ? D / 2 : W / 2,
    );
  }
}

/**
 * Small gabled roof over a porch.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {string} face - 'l' for the long wall, 'g' for the gable
 * @param {number} side - side of the house, -1 or 1
 * @param {number} along - position along the wall, 0..1
 * @param {number} reach - half width in metres
 * @param {number} depth - depth
 * @param {number} Y - height above the foundation
 * @param {number} H - height in metres
 */
function porchRoof(house, face, side, along, reach, depth, Y, H) {
  const { build, wallMat, roofMat, trim } = house;
  for (const q of [-1, 1]) {
    const p = (a, Y, o) => {
      const [X, Z] = wallPoint(house, face, side, along, o);
      return face == 'l' ? [X + a, Y, Z] : [X, Y, Z + a];
    };
    build.face(
      roofMat,
      p(q * reach, Y, -0.05),
      p(q * reach, Y, depth),
      p(0, Y + H, depth),
      p(0, Y + H, -0.05),
    );
    build.face(
      wallMat,
      p(q * (reach - 0.2), Y + 0.02, depth - 0.3),
      p(0, Y + 0.02, depth - 0.3),
      p(0, Y + H - 0.1, depth - 0.3),
    );
    const l = Math.hypot(reach, H),
      [X, Z] = wallPoint(house, face, side, along, depth);
    if (face == 'l')
      build.box(
        l + 0.05,
        0.14,
        0.05,
        trim,
        X + (q * reach) / 2,
        Y + H / 2 - 0.09,
        Z,
        0,
        0,
        -q * Math.atan2(H, reach),
      );
    else
      build.box(
        0.05,
        0.14,
        l + 0.05,
        trim,
        X,
        Y + H / 2 - 0.09,
        Z + (q * reach) / 2,
        q * Math.atan2(H, reach),
      );
  }
}

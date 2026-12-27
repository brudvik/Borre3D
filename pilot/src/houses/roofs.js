/**
 * @file Roofs of ordinary houses: hipped, gabled, and with dormers.
 */
import { windowMaterial } from '../core/window-glass.js';

/**
 * Hipped roof with eaves and gutters.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
export function addHippedRoof({
  length,
  width,
  overhang,
  halfWidth,
  eaves,
  slope,
  build,
  roofMat,
  ridge,
  trim,
  gutterMat,
}) {
  const r = Math.max(0.4, (length - width) / 2),
    roofX = length / 2 + overhang,
    roofZ = halfWidth + overhang,
    y0 = eaves - overhang * slope * 0.6 + 0.06;
  for (const q of [-1, 1]) {
    build.face(
      roofMat,
      [-roofX, y0, q * roofZ],
      [roofX, y0, q * roofZ],
      [r, ridge + 0.1, 0],
      [-r, ridge + 0.1, 0],
    );
    build.face(roofMat, [q * roofX, y0, -roofZ], [q * roofX, y0, roofZ], [q * r, ridge + 0.1, 0]);
    build.box(2 * roofX, 0.16, 0.06, trim, 0, y0 - 0.17, q * roofZ);
    build.box(0.06, 0.16, 2 * roofZ, trim, q * roofX, y0 - 0.17, 0);
    build.box(2 * roofX, 0.09, 0.11, gutterMat, 0, y0 - 0.1, q * (roofZ + 0.07));
  }
  build.box(2 * roofX - 0.1, 0.04, 2 * roofZ - 0.1, trim, 0, y0 - 0.16, 0);
  build.box(2 * r + 0.2, 0.1, 0.24, roofMat, 0, ridge + 0.06, 0);
}

/**
 * Gabled or mansard roof with bargeboards and gutters, and a raised part on one house.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
export function addGabledRoof({
  profile,
  halfWidth,
  overhang,
  name,
  length,
  photoSide,
  roofMat,
  gutterMat,
  build,
  trim,
  ridge,
  wallMat,
  eaves,
  isOutbuilding,
}) {
  const T = profile.map((q) => [...q]);
  {
    const [a, c] = [T[0], T[1]],
      k = (c[1] - a[1]) / (a[0] - c[0]);
    T[0] = [halfWidth + overhang, a[1] - overhang * k];
    T[T.length - 1] = [-halfWidth - overhang, a[1] - overhang * k];
  }
  const raised = name == 'vei1' ? [-0.35 * length, 0.35 * length, 6.45] : 0;
  for (let i = 0; i < T.length - 1; i++) {
    const [a, c] = [T[i], T[i + 1]],
      X = length / 2 + overhang;
    for (const [p, q] of raised && (i == 0 ? 1 : -1) == photoSide
      ? [
          [-X, raised[0]],
          [raised[1], X],
        ]
      : [[-X, X]])
      for (const [o, m] of [
        [0.13, roofMat],
        [0.02, gutterMat],
      ])
        build.face(m, [p, a[1] + o, a[0]], [q, a[1] + o, a[0]], [q, c[1] + o, c[0]], [p, c[1] + o, c[0]]);
    for (const e of [-1, 1]) {
      const l = Math.hypot(a[0] - c[0], a[1] - c[1]),
        slant = Math.atan2(a[1] - c[1], a[0] - c[0]);
      build.box(0.05, 0.2, l + 0.06, trim, e * X, (a[1] + c[1]) / 2 - 0.05, (a[0] + c[0]) / 2, -slant);
    }
  }
  if (raised) {
    const [p, q, E] = raised,
      Z = (o) => photoSide * o,
      k = (ridge - E) / halfWidth,
      yk = E - overhang * k;
    build.face(
      wallMat,
      [p, eaves - 0.1, Z(halfWidth)],
      [q, eaves - 0.1, Z(halfWidth)],
      [q, E, Z(halfWidth)],
      [p, E, Z(halfWidth)],
    );
    for (const X of raised.slice(0, 2)) {
      build.face(wallMat, [X, eaves - 0.1, Z(halfWidth)], [X, E, Z(halfWidth)], [X, ridge, 0]);
      const l = Math.hypot(halfWidth + overhang, ridge - yk),
        slant = Math.atan2(ridge - yk, halfWidth + overhang);
      build.box(
        0.06,
        0.24,
        l,
        trim,
        X + (X < 0 ? -0.1 : 0.1),
        (yk + ridge) / 2 - 0.03,
        Z((halfWidth + overhang) / 2),
        photoSide * slant,
      );
    }
    for (const [o, m] of [
      [0.14, roofMat],
      [0.03, gutterMat],
    ])
      build.face(
        m,
        [p - 0.1, yk + o, Z(halfWidth + overhang)],
        [q + 0.1, yk + o, Z(halfWidth + overhang)],
        [q + 0.1, ridge + o, 0],
        [p - 0.1, ridge + o, 0],
      );
    build.box(q - p + 0.2, 0.15, 0.04, trim, 0, yk - 0.03, Z(halfWidth + overhang));
    build.box(q - p + 0.2, 0.09, 0.11, gutterMat, 0, yk + 0.02, Z(halfWidth + overhang + 0.07));
  }
  for (const e of [-1, 1]) {
    const Y = T[0][1],
      Z = halfWidth + overhang;
    if (raised && e == photoSide)
      for (const f of [-1, 1]) {
        const l = length / 2 + overhang - raised[1];
        build.box(l, 0.15, 0.04, trim, f * (raised[1] + l / 2), Y - 0.03, e * Z);
        build.box(l, 0.09, 0.11, gutterMat, f * (raised[1] + l / 2), Y + 0.02, e * (Z + 0.07));
      }
    else build.box(length + 2 * overhang, 0.15, 0.04, trim, 0, Y - 0.03, e * Z);
    if (!isOutbuilding) {
      if (!(raised && e == photoSide))
        build.box(length + 2 * overhang, 0.09, 0.11, gutterMat, 0, Y + 0.02, e * (Z + 0.07));
      for (const f of [-1, 1])
        build.box(0.07, Y - 0.1, 0.07, gutterMat, f * (length / 2 - 0.05), 0.1, e * (halfWidth + 0.05));
    }
  }
  build.box(length + 2 * overhang, 0.09, 0.24, roofMat, 0, ridge + 0.08, 0);
}

/**
 * Dormers on ordinary houses.
 *
 * @param {Object} parts - measurements and materials of the building this belongs to
 */
export function addDormers({
  record,
  photoSide,
  halfWidth,
  eaves,
  slope,
  name,
  build,
  wallMat,
  roofMat,
  trim,
  frameMat,
}) {
  for (const k of record.dormers || []) {
    const u = (photoSide * (k.from + k.to)) / 2,
      g = (k.to - k.from) / 2,
      Z = (o) => photoSide * (halfWidth + 0.06 - o),
      depthAt = (Y) => Math.max(0, (Y - eaves) / slope) + 0.1,
      sg = (k.ridge - k.eave) / g,
      cladDormer = !/^stor/.test(name);
    if (cladDormer)
      build.face(
        wallMat,
        [u - g, eaves - 0.1, Z(0)],
        [u + g, eaves - 0.1, Z(0)],
        [u + g, k.eave, Z(0)],
        [u, k.ridge, Z(0)],
        [u - g, k.eave, Z(0)],
      );
    for (const e of [-1, 1]) {
      const yt = u + e * (g + 0.35),
        zy = k.eave - 0.35 * sg;
      build.face(
        roofMat,
        [yt, zy + 0.12, Z(-0.42)],
        [u, k.ridge + 0.12, Z(-0.42)],
        [u, k.ridge + 0.12, Z(depthAt(k.ridge))],
        [yt, zy + 0.12, Z(depthAt(zy))],
      );
      build.face(
        wallMat,
        [u + e * g, eaves - 0.1, Z(0)],
        [u + e * g, eaves - 0.1, Z(depthAt(k.eave))],
        [u + e * g, k.eave, Z(depthAt(k.eave))],
        [u + e * g, k.eave, Z(0)],
      );
      build.box(
        Math.hypot(g + 0.35, k.ridge - zy) + 0.06,
        0.18,
        0.05,
        trim,
        (yt + u) / 2,
        (zy + k.ridge) / 2 - 0.05,
        Z(-0.44),
        0,
        0,
        -e * Math.atan(sg),
      );
    }
    if (cladDormer) {
      const Y = Math.max(eaves + 0.1, k.eave - 0.75),
        W = Math.min(1.1, g * 1.1),
        H = Math.min(1.25, k.ridge - Y - 0.45);
      if (H > 0.5) {
        build.box(W + 0.22, H + 0.22, 0.06, frameMat, u, Y - 0.11, Z(-0.03));
        build.box(W, H, 0.05, windowMaterial(), u, Y, Z(-0.05));
        build.box(0.07, H, 0.05, frameMat, u, Y, Z(-0.065));
        build.box(W, 0.05, 0.05, frameMat, u, Y + H * 0.66, Z(-0.065));
      }
    }
  }
}

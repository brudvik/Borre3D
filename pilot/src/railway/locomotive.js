/**
 * @file The locomotive, class El 1.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, linearColour, paint, standardMaterial } from '../core/materials.js';
import { arch, extrudeProfile } from './vehicle-parts.js';

/**
 * Builds the locomotive, class El 1. It never turns, so it has lamps at both ends.
 *
 * @param {Object} parts - measurements and materials of the vehicle
 * @returns {function(number): void} lights the lamps in front: 1 for the end towards Horten, and -1 for the other
 */
export function buildLocomotive({
  group,
  addWheels,
  blackMat,
  metalMat,
  darkSteel,
  addBuffers,
  insulatorMat,
  cabGlass,
}) {
  const build = createBuilder(0, 0, 0, 0),
    gr = paint('#5b5f45', { roughness: 0.55, side: 2 }),
    gt = paint('#3f3e38'),
    mk = paint('#33362a'),
    brassMat = paint('#b79a58', { metalness: 0.6, roughness: 0.4 }),
    halfBody = 1.32,
    lampMaterial = () =>
      standardMaterial({ color: linearColour('#f4ecd2'), emissive: linearColour('#ffe2a8') }),
    lamps = { 1: lampMaterial(), [-1]: lampMaterial() };
  for (const e of [-1, 1]) {
    for (const X of [2.35, 5]) addWheels(build, e * X, 0.72);
    build.box(4.2, 0.34, 1.4, blackMat, e * 3.67, 0.62, 0);
    for (const q of [-1, 1]) {
      build.box(2.8, 0.12, 0.06, metalMat, e * 3.67, 0.66, q * 0.92);
      build.add(
        new THREE.CylinderGeometry(0.5, 0.5, 0.1, 20),
        darkSteel,
        e * 3.67,
        0.62,
        q * 0.86,
        Math.PI / 2,
      );
    }
  }
  build.box(12.2, 0.22, 2.62, blackMat, 0, 1.42, 0);
  build.box(11.6, 0.16, 2.4, blackMat, 0, 1.26, 0);
  for (const e of [-1, 1]) addBuffers(build, e * 6.05);
  for (const q of [-1, 1])
    build.add(new THREE.CylinderGeometry(0.22, 0.22, 2.3, 12), gt, 0, 1.12, q * 1.05, 0, 0, Math.PI / 2);
  // cab and bonnets
  build.box(6.3, 2.02, 2 * halfBody, gr, 0, 1.64, 0);
  extrudeProfile(build, arch(halfBody + 0.1, 3.64, 3.98), -3.35, 3.35, gt);
  for (const e of [-1, 1]) {
    const sh = new THREE.Shape(
        [
          [0, 1.64],
          [2.75, 1.64],
          [2.75, 2.62],
          [2.68, 2.86],
          [2.5, 3],
          [2.2, 3.06],
          [0, 3.1],
        ].map((q) => new THREE.Vector2(...q)),
      ),
      g = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: false });
    build.add(g, gr, e * 3.15, 0, e > 0 ? -1.1 : 1.1, 0, e > 0 ? 0 : Math.PI);
    for (const q of [-1, 1]) {
      build.box(1.15, 0.9, 0.03, mk, e * 4, 1.85, q * 1.105);
      for (let i = 0; i < 7; i++) build.box(1.1, 0.05, 0.05, gr, e * 4, 1.9 + i * 0.12, q * 1.12);
      build.box(0.6, 0.1, 0.03, mk, e * 5.2, 2.6, q * 1.105);
    }
    for (const q of [-0.78, 0, 0.78]) {
      build.box(0.05, 0.52, 0.56, gr, e * 3.17, 3.05, q);
      build.box(0.05, 0.42, 0.46, q ? cabGlass : paint('#1b2024'), e * 3.19, 3.1, q);
    }
    for (const q of [-0.85, 0.85]) {
      build.add(
        new THREE.CylinderGeometry(0.15, 0.13, 0.2, 14),
        blackMat,
        e * 6.1,
        1.72,
        q,
        0,
        0,
        Math.PI / 2,
      );
      build.add(
        new THREE.CylinderGeometry(0.12, 0.12, 0.03, 14),
        lamps[e],
        e * 6.21,
        1.72,
        q,
        0,
        0,
        Math.PI / 2,
      );
    }
    build.add(
      new THREE.CylinderGeometry(0.17, 0.15, 0.26, 14),
      blackMat,
      e * 3.3,
      4.02,
      0,
      0,
      0,
      Math.PI / 2,
    );
    build.add(
      new THREE.CylinderGeometry(0.14, 0.14, 0.03, 14),
      lamps[e],
      e * 3.44,
      4.02,
      0,
      0,
      0,
      Math.PI / 2,
    );
    build.box(0.06, 0.5, 2.1, paint('#93392c'), e * 6.12, 0.2, 0, 0, 0, e * -0.25);
    for (const q of [-1.2, 1.2]) {
      build.box(0.04, 0.95, 0.04, blackMat, e * 6, 1.64, q);
      build.box(0.04, 0.95, 0.04, blackMat, e * 5.98, 1.64, q * 0.55);
      build.box(0.04, 0.04, 0.55, blackMat, e * 6, 2.55, q * 0.78);
    }
    for (const q of [-1, 1]) {
      build.box(0.72, 1.85, 0.03, paint('#535740'), e * 2.65, 1.68, q * (halfBody + 0.005));
      build.box(0.5, 0.6, 0.03, cabGlass, e * 2.65, 2.78, q * (halfBody + 0.02));
      build.box(0.05, 0.9, 0.05, metalMat, e * 2.2, 1.7, q * (halfBody + 0.06));
      for (const i of [0, 1]) build.box(0.5, 0.04, 0.22, blackMat, e * 2.65, 0.75 + i * 0.42, q * 1.25);
      build.add(
        new THREE.CylinderGeometry(0.17, 0.17, 0.02, 18),
        brassMat,
        e * 0.95,
        2.35,
        q * (halfBody + 0.012),
        Math.PI / 2,
      );
    }
  }
  for (const q of [-1, 1])
    for (const X of [-1.45, -0.35, 0.75]) {
      build.box(0.62, 0.72, 0.03, mk, X, 2.7, q * (halfBody + 0.005));
      build.box(
        0.5,
        0.6,
        0.03,
        paint('#273036', { roughness: 0.12, metalness: 0.4, envMapIntensity: 1 }),
        X,
        2.76,
        q * (halfBody + 0.02),
      );
    }
  {
    const numberPlate = canvasTexture(256, 96, (c, w, h) => {
        c.fillStyle = '#5b5f45';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#e8e2cf';
        c.font = '700 66px Arial,sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('El 1', w / 2, h / 2 + 4);
      }),
      numberMat = standardMaterial({ map: numberPlate });
    numberMat.userData.isGlass = 1;
    for (const q of [-1, 1])
      build.add(
        new THREE.PlaneGeometry(0.75, 0.28),
        numberMat,
        0.2,
        2.42,
        q * (halfBody + 0.015),
        0,
        q > 0 ? 0 : Math.PI,
      );
  }
  // pantograph raised to the contact wire
  const T = 5.58,
    strut = (x0, y0, z0, x1, y1, z1) => {
      const l = Math.hypot(x1 - x0, y1 - y0),
        m = new THREE.BoxGeometry(l, 0.045, 0.045);
      build.add(m, blackMat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, 0, Math.atan2(y1 - y0, x1 - x0));
    };
  build.box(1.9, 0.06, 1.5, blackMat, 0, 4.02, 0);
  for (const q of [-0.65, 0.65]) {
    strut(-0.75, 4.1, q, -1.15, 4.85, q);
    strut(-1.15, 4.85, q, 0, T, q);
    strut(0.75, 4.1, q, 1.15, 4.85, q);
    strut(1.15, 4.85, q, 0, T, q);
  }
  for (const X of [-1.15, 1.15]) build.box(0.04, 0.04, 1.3, blackMat, X, 4.83, 0);
  for (const X of [-0.14, 0.14]) build.box(0.06, 0.05, 1.9, metalMat, X, T, 0);
  for (const X of [-0.8, 0.8])
    for (const q of [-0.6, 0.6]) build.box(0.12, 0.16, 0.12, insulatorMat, X, 3.9, q);
  build.box(0.9, 0.22, 0.8, gt, 2.1, 3.92, 0);
  build.finish(group);
  return (front) => {
    for (const e of [-1, 1]) lamps[e].emissiveIntensity = e == front ? 1.6 : 0;
  };
}

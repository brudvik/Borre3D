/**
 * @file Greenhouses, the boiler house and its chimney.
 */
import { SCENE } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addBox, addMesh, buildGeometry, obstacles } from '../core/meshes.js';
import { randomBetween } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';

/** Glass with its bars, made on first use. */
let glassMaterial = null;

/** Glass between white bars. */
function barredGlass() {
  if (glassMaterial) return glassMaterial;
  const glass = canvasTexture(256, 256, (x, w) => {
    x.fillStyle = 'rgba(176,200,205,.42)';
    x.fillRect(0, 0, w, w);
    x.strokeStyle = '#eef2ee';
    x.lineWidth = 5;
    for (let i = 0; i <= 8; i++) {
      x.beginPath();
      x.moveTo(i * 32, 0);
      x.lineTo(i * 32, w);
      x.stroke();
    }
    x.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      x.beginPath();
      x.moveTo(0, i * 64);
      x.lineTo(w, i * 64);
      x.stroke();
    }
  });
  glass.wrapS = glass.wrapT = 1000;
  glassMaterial = standardMaterial({ map: glass, transparent: true, side: 2, depthWrite: false });
  return glassMaterial;
}

/**
 * Builds one greenhouse on a low wall.
 *
 * @param {number[]} a - one end: metres east and north
 * @param {number[]} b - the other end
 * @param {number} w - width in metres
 * @param {THREE.Material} whitePaint - white paint
 * @param {number} whitewashed - share of the roof, from the second end, that is painted white against the sun
 * @returns {Object} `W`, which gives the place of a point along, across and up, and the length `L`
 */
export function buildGlasshouse(a, b, w, whitePaint, whitewashed = 0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = Math.atan2(b[1] - a[1], b[0] - a[0]),
    x = (a[0] + b[0]) / 2,
    y = (a[1] + b[1]) / 2,
    z = groundHeight(x, y),
    cos = Math.cos(t),
    sin = Math.sin(t),
    W = (u, v, h) => [x + cos * u - sin * v, z + h, -(y + sin * u + cos * v)],
    positions = [],
    uvs = [],
    q = (A, B, C, D, l, h) => {
      positions.push(...A, ...B, ...C, ...A, ...C, ...D);
      uvs.push(0, 0, l / 4, 0, l / 4, h / 4, 0, 0, l / 4, h / 4, 0, h / 4);
    };
  for (const e of [-1, 1]) {
    q(
      W(-L / 2, (e * w) / 2, 0.5),
      W(L / 2, (e * w) / 2, 0.5),
      W(L / 2, (e * w) / 2, 1.6),
      W(-L / 2, (e * w) / 2, 1.6),
      L,
      1.1,
    );
    q(W(-L / 2, (e * w) / 2, 1.6), W(L / 2, (e * w) / 2, 1.6), W(L / 2, 0, 3), W(-L / 2, 0, 3), L, w * 0.6);
    positions.push(...W((e * L) / 2, -w / 2, 1.6), ...W((e * L) / 2, w / 2, 1.6), ...W((e * L) / 2, 0, 3));
    uvs.push(0, 0, 1.2, 0, 0.6, 0.4);
    q(
      W((e * L) / 2, -w / 2, 0.5),
      W((e * L) / 2, w / 2, 0.5),
      W((e * L) / 2, w / 2, 1.6),
      W((e * L) / 2, -w / 2, 1.6),
      w,
      1.1,
    );
    addBox(x - (sin * e * w) / 2, y + (cos * e * w) / 2, z - 0.2, L, 0.75, 0.18, t, whitePaint);
  }
  addMesh(buildGeometry(positions, uvs), barredGlass(), false, false);
  if (whitewashed) {
    const [start, end] = [L / 2 - L * whitewashed, L / 2];
    const wash = [-1, 1].flatMap((e) => {
      const [A, B] = [W(start, (e * w) / 2, 1.63), W(end, (e * w) / 2, 1.63)];
      const [C, D] = [W(end, 0, 3.03), W(start, 0, 3.03)];
      return [...A, ...B, ...C, ...A, ...C, ...D];
    });
    addMesh(buildGeometry(wash, new Array(24).fill(0)), paint('#dfe0da', { side: 2 }));
  }
  obstacles.push([x, y, t, L / 2 + 0.3, w / 2 + 0.3]);
  return { W, L };
}

/**
 * Builds the greenhouses by Kirkebakken with plants inside, the boiler house and its chimney.
 *
 * @param {THREE.Material} whitePaint - white paint
 * @param {THREE.Material} hedgeMat - material of the hedges
 */
export function buildGreenhouses(whitePaint, hedgeMat) {
  for (const [from, to, w] of SCENE.greenhouses) {
    const { W, L } = buildGlasshouse(from, to, w, whitePaint);
    for (const e of [-w / 4, w / 4])
      for (let k = -L / 2 + 1; k < L / 2 - 1; k += 0.8) {
        const o = addMesh(new THREE.IcosahedronGeometry(randomBetween(0.22, 0.4), 1), hedgeMat, false);
        o.position.set(...W(k, e, 0.75));
      }
  }
  const [a, b] = SCENE.boilerHouse,
    L = Math.hypot(b[0] - a[0], b[1] - a[1]) + 2,
    t = Math.atan2(b[1] - a[1], b[0] - a[0]),
    x = (a[0] + b[0]) / 2 - Math.sin(t) * 2,
    y = (a[1] + b[1]) / 2 + Math.cos(t) * 2,
    z = groundHeight(x, y);
  addBox(x, y, z - 0.3, L, 3.1, 4, t, whitePaint);
  addBox(x, y, z + 2.8, L + 0.5, 0.18, 4.6, t, paint('#54575a'));
  obstacles.push([x, y, t, L / 2 + 0.3, 2.4]);
  const [px, py] = SCENE.boilerChimney;
  const o = addMesh(new THREE.CylinderGeometry(0.42, 0.55, 7.5, 4), paint('#b9a893', { flatShading: true }));
  o.position.set(px, groundHeight(px, py) + 3.7, -py);
  obstacles.push([px, py, 0, 0.6, 0.6]);
}

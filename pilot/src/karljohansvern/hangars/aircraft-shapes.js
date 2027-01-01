/**
 * @file Smooth shapes for aeroplanes: bodies through a row of cross sections, wings, wheels and propellers.
 */
import { buildGeometry } from '../../core/meshes.js';
import { canvasTexture, standardMaterial } from '../../core/materials.js';

/** How many corners a cross section has. */
const AROUND = 24;

/**
 * A skin through some rings with the same number of points, closed at both ends.
 *
 * @param {number[][][]} rings - points as X, Y and Z
 * @param {boolean} [isOpen] - is it only a strip that does not go all the way around?
 */
export function skinThrough(rings, isOpen = false) {
  const count = rings[0].length;
  const [positions, uvs, corners] = [[], [], []];
  rings.forEach((ring, r) =>
    ring.forEach((point, i) => {
      positions.push(...point);
      uvs.push(i / count, r);
    }),
  );
  for (let r = 0; r + 1 < rings.length; r++)
    for (let i = 0; i < count - (isOpen ? 1 : 0); i++) {
      const [a, b] = [r * count + i, r * count + ((i + 1) % count)];
      corners.push(a, a + count, b, b, a + count, b + count);
    }
  if (!isOpen)
    for (const [r, isLast] of [
      [0, false],
      [rings.length - 1, true],
    ]) {
      const middle = [0, 1, 2].map((k) => rings[r].reduce((sum, point) => sum + point[k], 0) / count);
      const at = positions.length / 3;
      positions.push(...middle);
      uvs.push(0, 0);
      for (let i = 0; i < count; i++) {
        const [a, b] = [r * count + i, r * count + ((i + 1) % count)];
        corners.push(at, ...(isLast ? [a, b] : [b, a]));
      }
    }
  return buildGeometry(positions, uvs, corners);
}

/**
 * A body along X, such as the hull of an aeroplane.
 *
 * @param {number[][]} sections - X, the height of the middle, half the width, half the height, and optionally how
 *   square it is: 2 is an ellipse, and more is squarer
 * @param {{from: number, to: number, out: number}} [strip] - only the part between two angles in radians, measured
 *   from the side and upwards, and how far outside the body it lies
 */
export function aircraftBody(sections, strip = null) {
  const { from = 0, to = 2 * Math.PI, out = 0 } = strip ?? {};
  const count = strip ? 10 : AROUND;
  const rings = sections.map(([X, middle, wide, high, square = 2.6]) =>
    Array.from({ length: count }, (_, i) => {
      const turn = from + ((to - from) * i) / (strip ? count - 1 : count);
      const bend = (value) => Math.sign(value) * Math.abs(value) ** (2 / square);
      return [X, middle + bend(Math.sin(turn)) * (high + out), bend(Math.cos(turn)) * (wide + out)];
    }),
  );
  return skinThrough(rings, Boolean(strip));
}

/**
 * A wing, a tailplane or a fin.
 *
 * @param {number[][]} ribs - for each rib: X of its front edge, Y, Z, how long it is, and how thick
 * @param {boolean} [isUpright] - is it a fin, so that its thickness is along Z?
 */
export function aircraftWing(ribs, isUpright = false) {
  const profile = [
    [0, 0],
    [0.03, 0.55],
    [0.12, 0.9],
    [0.3, 1],
    [0.6, 0.68],
    [1, 0.04],
  ];
  const outline = [
    ...profile,
    ...profile
      .slice(1)
      .reverse()
      .map(([x, y]) => [x, -y * 0.55]),
  ];
  const rings = ribs.map(([X, Y, Z, long, thick]) =>
    outline.map(([x, y]) => {
      const up = (y * thick) / 2;
      return isUpright ? [X - x * long, Y, Z + up] : [X - x * long, Y + up, Z];
    }),
  );
  return skinThrough(rings);
}

/**
 * A wheel that stands on the floor, with its axle along Z.
 *
 * @param {Object} stand - from standHere
 * @param {number[]} place - X, Z, radius and width
 * @param {{tyre: THREE.Material, hub: THREE.Material}} looks - materials
 */
export function standWheel(stand, [X, Z, radius, wide], { tyre, hub }) {
  const round = (r, w) => new THREE.CylinderGeometry(r, r, w, 22).rotateX(Math.PI / 2);
  const ring = new THREE.TorusGeometry(radius - wide / 2, wide / 2, 10, 24);
  stand.add(ring, tyre, X, radius, Z);
  stand.add(round(radius - wide * 0.45, wide * 0.7), hub, X, radius, Z);
}

/**
 * A propeller seen from the front, with its axle along X.
 *
 * @param {number} blades - how many
 * @param {number} long - metres from the middle to the tip
 * @param {number} wide - width of a blade
 * @param {number} [turned] - radians
 */
export function propeller(blades, long, wide, turned = 0) {
  return Array.from({ length: blades }, (_, i) => {
    const blade = aircraftBody([
      [0.1, 0, 0.05, 0.05],
      [long * 0.35, 0, wide * 0.5, 0.035],
      [long * 0.75, 0, wide * 0.5, 0.025],
      [long, 0, wide * 0.24, 0.015],
    ]);
    // along Y first, and then around the axle
    return blade
      .rotateX(0.5)
      .rotateZ(Math.PI / 2)
      .rotateX(turned + (i * 2 * Math.PI) / blades);
  });
}

/** The mark of the Norwegian air force: blue within white within red. */
export function roundel() {
  const map = canvasTexture(128, 128, (c, size) => {
    c.clearRect(0, 0, size, size);
    for (const [colour, radius] of [
      ['#b3262e', 0.49],
      ['#eeece4', 0.37],
      ['#1f3468', 0.25],
    ]) {
      c.fillStyle = colour;
      c.beginPath();
      c.arc(size / 2, size / 2, radius * size, 0, 2 * Math.PI);
      c.fill();
    }
  });
  return standardMaterial({ map, alphaTest: 0.5, roughness: 0.6, side: 2 });
}

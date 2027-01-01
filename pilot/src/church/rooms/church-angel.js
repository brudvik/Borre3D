/**
 * @file What hangs under the ceiling: the baptismal angel, and the ship by the arch.
 */
import { churchPaint, gilding } from './church-paint.js';
import { CHANCEL, NAVE } from './church-plan.js';
import { tube } from './church-shapes.js';

/** Where the angel hangs: X, height of the chest, and Z. */
const ANGEL = [11.75, 3.75, -0.1];

/** Where the ship hangs: X, the waterline, and Z. */
const SHIP = [7.45, 2.95, -0.35];

/**
 * A ball that is stretched and turned.
 *
 * @param {number[]} size - half its length along X, Y and Z
 * @param {number} [turn] - radians around X after it is stretched
 */
function blob(size, turn = 0) {
  const geometry = new THREE.SphereGeometry(1, 12, 9);
  geometry.scale(...size);
  return geometry.rotateX(turn);
}

/** The dress: a body with deep folds. */
function angelDress() {
  const geometry = tube(
    [
      [0, -0.62, -0.72],
      [0, -0.36, -0.5],
      [0, -0.08, -0.24],
      [0, 0.17, -0.02],
      [0, 0.36, 0.13],
    ],
    1,
    26,
    22,
  );
  const { position, uv } = geometry.attributes;
  const middle = new THREE.Vector3();
  const point = new THREE.Vector3();
  for (let ring = 0; ring <= 22; ring++) {
    const first = ring * 27;
    middle.set(0, 0, 0);
    for (let k = 0; k < 26; k++) middle.add(point.fromBufferAttribute(position, first + k));
    middle.divideScalar(26);
    const u = ring / 22;
    const wide = 0.1 + 0.075 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.72) - 0.1 * Math.max(0, u - 0.86);
    for (let k = 0; k <= 26; k++) {
      const round = uv.getY(first + k) * 2 * Math.PI;
      const fold =
        u < 0.72 ? 1 + 0.17 * Math.sin(round * 7 + u * 5) * (1 - u) : 1 + 0.04 * Math.sin(round * 5);
      point
        .fromBufferAttribute(position, first + k)
        .sub(middle)
        .multiplyScalar(wide * fold)
        .add(middle);
      position.setXYZ(first + k, point.x, point.y, point.z);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * The angel that comes down with the water for baptism.
 *
 * @param {Object} build - builder from createBuilder
 */
export function hangAngel(build) {
  const [X, y, Z] = ANGEL;
  const gold = gilding();
  const skin = churchPaint('#c79a7a', { roughness: 0.55 });
  const add = (geometry, material, dx, dy, dz) => build.add(geometry, material, X + dx, y + dy, Z + dz);
  add(angelDress(), gold, 0, 0, 0);
  // a belt, and the cloth that flies behind
  add(new THREE.TorusGeometry(0.15, 0.022, 6, 18).rotateX(-0.75), gold, 0, 0.12, -0.07);
  for (const e of [-1, 1]) {
    add(
      tube(
        [
          [0, 0, 0],
          [e * 0.03, -0.1, -0.1],
          [e * 0.01, -0.13, -0.24],
        ],
        (u) => 0.05 - 0.02 * u,
      ),
      skin,
      e * 0.05,
      -0.55,
      -0.68,
    );
    add(blob([0.03, 0.022, 0.07], 0.6), skin, e * 0.06, -0.7, -0.95);
    // arms down to the bowl, with short sleeves
    add(blob([0.075, 0.085, 0.09]), gold, e * 0.17, 0.27, 0.1);
    const arm = [
      [0, 0, 0],
      [e * 0.05, -0.15, 0.1],
      [e * -0.02, -0.2, 0.3],
    ];
    add(
      tube(arm, (u) => 0.048 - 0.02 * u),
      skin,
      e * 0.17,
      0.24,
      0.13,
    );
    add(blob([0.03, 0.025, 0.045]), skin, e * 0.145, 0.03, 0.45);
    // the wings: two rows of feathers from the shoulder, raised
    for (const [count, long, more] of [
      [9, 0.5, 0],
      [7, 0.3, 0.025],
    ])
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const length = long * (0.65 + 0.45 * Math.sin(u * Math.PI * 0.8));
        const feather = blob([0.02, 0.045, length / 2]);
        feather.translate(0, 0, -length / 2 - 0.1);
        feather.rotateX(0.15 + u * 1.25);
        feather.rotateY(e * (0.55 - 0.12 * u));
        add(feather, gold, e * (0.1 + more), 0.3 + 0.12 * u, -0.05 - 0.03 * u);
      }
    add(blob([0.05, 0.16, 0.08], -0.5), gold, e * 0.13, 0.4, -0.08);
  }
  add(
    tube(
      [
        [0, 0.3, 0.1],
        [0, 0.42, 0.17],
        [0, 0.48, 0.2],
      ],
      0.045,
    ),
    skin,
    0,
    0,
    0,
  );
  add(blob([0.075, 0.1, 0.088], 0.35), skin, 0, 0.55, 0.25);
  add(blob([0.018, 0.022, 0.03]), skin, 0, 0.53, 0.345);
  for (let i = 0; i < 26; i++) {
    const turn = i * 2.4;
    const up = 0.2 + (0.8 * i) / 26;
    const flat = Math.sqrt(1 - (up * 0.9) ** 2);
    const [dx, dz] = [Math.cos(turn) * flat * 0.085, Math.sin(turn) * flat * 0.095];
    if (dz > 0.05 && up < 0.6) continue;
    add(blob([0.03, 0.03, 0.03]), gold, dx, 0.53 + up * 0.105, 0.225 + dz);
  }
  // the bowl of silver, with eight sides
  const silver = churchPaint('#d3d6d8', { metalness: 0.85, roughness: 0.22, side: 2 });
  add(new THREE.CylinderGeometry(0.27, 0.22, 0.035, 8, 1, true), silver, 0, 0.0, 0.52);
  add(new THREE.RingGeometry(0.15, 0.27, 8, 1).rotateX(-Math.PI / 2), silver, 0, 0.018, 0.52);
  add(new THREE.CylinderGeometry(0.15, 0.09, 0.1, 16, 1, true), silver, 0, -0.03, 0.52);
  add(new THREE.CircleGeometry(0.09, 16).rotateX(-Math.PI / 2), silver, 0, -0.08, 0.52);
  const length = CHANCEL.ceiling + 0.2 - y - 0.45;
  build.box(0.012, length, 0.012, churchPaint('#2b2a28'), X, y + 0.45, Z);
}

/**
 * The hull of the ship, from the stern to the bow.
 *
 * @param {number} low - from the keel, as a share of the height
 * @param {number} high - to this share of the height
 */
function shipHull(low, high) {
  const rings = 18;
  const positions = [];
  const section = (u) => {
    const wide =
      0.125 * Math.min(1, 0.62 + 1.6 * u) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.6) / 0.4) ** 2.4));
    const deck = 0.17 + 0.05 * (2 * u - 0.9) ** 2;
    const points = [];
    for (let k = 0; k <= 6; k++) {
      const v = low + ((high - low) * k) / 6;
      const out = wide * Math.min(1, Math.pow(v * 1.7, 0.5)) * (v > 0.75 ? 1 - 0.12 * (v - 0.75) * 4 : 1);
      points.push([0.52 - u * 1.04 + 0, -0.13 + v * (deck + 0.13), out]);
    }
    return points;
  };
  for (let i = 0; i < rings; i++) {
    const [a, b] = [section(i / rings), section((i + 1) / rings)];
    for (const e of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const corner = ([x, up, out]) => [-x, up, e * out];
        const [p, q, r, s] = [a[k], b[k], b[k + 1], a[k + 1]].map(corner);
        positions.push(...(e > 0 ? [p, q, r, p, r, s] : [p, r, q, p, s, r]).flat());
      }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(new Array((positions.length / 3) * 2).fill(0), 2),
  );
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * The ship with three masts that hangs by the arch, with its bow to the altar.
 *
 * @param {Object} build - builder from createBuilder
 */
export function hangShip(build) {
  hangModelShip(build, SHIP, NAVE.beams, churchPaint);
}

/**
 * Builds a model of a ship with three masts and furled sails, which hangs from the ceiling of a church.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X, the water line, and Z
 * @param {number} ceiling - where its wire is fastened
 * @param {function(string, Object): THREE.Material} paintOf - gives paint of a colour
 */
export function hangModelShip(build, [X, y, Z], ceiling, paintOf) {
  const black = paintOf('#191614', { side: 2, roughness: 0.6 });
  const tan = paintOf('#a5835a', { side: 2 });
  const [wood, rope] = [paintOf('#4a3525'), paintOf('#2d2620')];
  const line = (from, to, thick = 0.003, material = rope) => {
    const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const rod = new THREE.CylinderGeometry(thick, thick, a.distanceTo(b), 4, 1, true);
    const along = b.clone().sub(a).normalize();
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), along);
    rod.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
    a.add(b).multiplyScalar(0.5);
    build.add(rod, material, X + a.x, y + a.y, Z + a.z);
  };
  build.add(shipHull(0, 0.62), black, X, y, Z);
  build.add(shipHull(0.62, 0.86), tan, X, y, Z);
  build.add(shipHull(0.86, 1), black, X, y, Z);
  const deck = new THREE.CircleGeometry(1, 20);
  deck.scale(0.5, 0.115, 1).rotateX(-Math.PI / 2);
  build.add(deck, wood, X - 0.02, y + 0.15, Z);
  build.box(0.02, 0.24, 0.15, tan, X - 0.52, y - 0.01, Z);
  for (let i = 0; i < 8; i++)
    for (const e of [-1, 1])
      build.box(0.03, 0.03, 0.03, black, X - 0.36 + i * 0.09, y + 0.075, Z + e * 0.118);
  const bow = [0.86, 0.42, 0];
  line([0.45, 0.17, 0], bow, 0.011, wood);
  const masts = [
    [-0.32, 0.72],
    [0.0, 0.92],
    [0.3, 0.86],
  ];
  masts.forEach(([at, top], i) => {
    line([at, 0.1, 0], [at, top * 0.62, 0], 0.012, wood);
    line([at + 0.012, top * 0.55, 0], [at + 0.012, top, 0], 0.007, wood);
    build.box(0.07, 0.012, 0.09, wood, X + at, y + top * 0.6, Z);
    for (const [share, half] of [
      [0.42, 0.25],
      [0.68, 0.18],
      [0.86, 0.11],
    ]) {
      const [u, wide] = [top * share, half * (i ? 1 : 0.8)];
      line([at + 0.02, u, -wide], [at + 0.02, u, wide], 0.006, wood);
      // the sails are furled
      line([at + 0.02, u + 0.012, -wide * 0.8], [at + 0.02, u + 0.012, wide * 0.8], 0.012, tan);
      for (const e of [-1, 1]) line([at + 0.02, u, e * wide], [at, u + 0.13, 0], 0.0018);
    }
    for (const e of [-1, 1])
      for (let k = 0; k < 4; k++) line([at - 0.07 + k * 0.03, 0.15, e * 0.12], [at, top * 0.6, 0], 0.0022);
    const next = masts[i + 1];
    line([at, top, 0], next ? [next[0], next[1] * 0.62, 0] : bow, 0.002);
    line([at, top * 0.6, 0], next ? [next[0], 0.17, 0] : [0.62, 0.27, 0], 0.002);
  });
  line([-0.32, 0.32, 0], [-0.68, 0.38, 0], 0.006, wood);
  build.add(new THREE.PlaneGeometry(0.13, 0.09), paintOf('#8c2f2a', { side: 2 }), X - 0.62, y + 0.27, Z);
  build.box(0.008, ceiling - y - 0.9, 0.008, paintOf('#2b2a28'), X, y + 0.9, Z);
}

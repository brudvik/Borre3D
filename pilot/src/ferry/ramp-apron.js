/**
 * @file The ramp where cars drive on board: one cast slab that widens towards the open space on land, with a kerb, a
 * railing of bent pipes along the water, concrete steps, and a gate of wire mesh.
 *
 * It follows a photo of the berth in Horten in 1950 (Normann, National Library).
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { QUAY_HEIGHT, besideBerth } from './berths.js';
import { QUAY_SIDE, bendPipe } from './quay-parts.js';
import { CAR_RAMP, rampHeight } from './ramp-shape.js';
import { STONE } from '../shading/masonry.js';

/** The slab, worn smooth by wheels. */
const APRON = paint('#7a756c', { kind: STONE.concrete });

/** Newer and lighter concrete in the kerb, the steps and the walls beside them. */
const CAST_WHITE = paint('#98928a', { kind: STONE.concrete });

/** Dark joints between the cast fields. */
const CAST_JOINT = paint('#4c4842', { roughness: 1 });

/** The steps for those who come on foot: from and to, nearest and farthest side, and how many. */
const FOOT_STEPS = { from: -6.5, to: -5.1, near: 3.15, far: 4.5, count: 4 };

/** The low walls end just before the guide towers. */
const WALL_END = -0.72;

/**
 * How far the slab reaches from its middle: towards the water, and towards the quay.
 *
 * @param {number} out - metres out from the tip of the ship
 * @returns {number[]} metres
 */
function apronEdges(out) {
  return [
    CAR_RAMP.half + Math.max(0, -8.2 - out) * 0.28,
    CAR_RAMP.half + Math.max(0, FOOT_STEPS.from - out) ** 2 * 0.057,
  ];
}

/**
 * Builds the slab with its kerb and joints.
 *
 * @param {Object} build - builder at the tip of the ship, with X out over the water
 * @param {number} quay - 1 when the quay is on the right seen from land, otherwise -1
 */
function castSlab(build, quay) {
  const { inland, lip } = CAR_RAMP;
  // the face must turn up at both berths
  const quad = (material, ...points) => build.face(material, ...(quay > 0 ? points : points.reverse()));
  const step = 0.5;
  for (let X = -inland; X < lip - 0.01; X += step) {
    const to = Math.min(lip, X + step);
    const [[w0, q0], [w1, q1]] = [apronEdges(X), apronEdges(to)];
    const [h0, h1] = [rampHeight(X), rampHeight(to)];
    const [a, b, c, d] = [
      [X, h0, -quay * w0],
      [X, h0, quay * q0],
      [to, h1, quay * q1],
      [to, h1, -quay * w1],
    ];
    quad(APRON, a, b, c, d);
    const under = ([x, , z]) => [x, X < -10 ? 1.2 : -2.5, z];
    quad(QUAY_SIDE, d, under(d), under(a), a);
    quad(QUAY_SIDE, b, under(b), under(c), c);
    if (to > FOOT_STEPS.from) continue;
    // the kerb follows the curve
    const kerb = (x, h, q, up, aside) => [x, h + up, quay * (q + aside)];
    const [inner, outer] = [-0.04, 0.17];
    const ring = (x, h, q) => [
      kerb(x, h, q, -0.05, inner),
      kerb(x, h, q, 0.09, inner + 0.02),
      kerb(x, h, q, 0.09, outer - 0.03),
      kerb(x, h, q, -0.4, outer),
    ];
    const [here, there] = [ring(X, h0, q0), ring(to, h1, q1)];
    for (let i = 0; i < 3; i++) quad(CAST_WHITE, here[i], here[i + 1], there[i + 1], there[i]);
    if (X == -inland) quad(CAST_WHITE, ...here.slice().reverse());
  }
  // the end of the slab over the water
  const [end, half] = [rampHeight(lip), CAR_RAMP.half];
  quad(
    QUAY_SIDE,
    [lip, end, half * quay],
    [lip, -2.5, half * quay],
    [lip, -2.5, -half * quay],
    [lip, end, -half * quay],
  );
  build.box(0.75, 0.04, 2 * half - 0.5, paint('#6d6a66', { roughness: 0.5 }), lip - 0.3, end, 0);
  for (const X of [-14, -11, -8, -5, -2]) {
    const [water, land] = apronEdges(X);
    build.box(
      0.025,
      0.012,
      water + land - 0.1,
      CAST_JOINT,
      X,
      rampHeight(X) - 0.004,
      (quay * (land - water)) / 2,
    );
  }
}

/**
 * A low wall of concrete that rises towards the ship.
 *
 * @param {Object} build - builder at the tip of the ship
 * @param {number} from - where it begins, in metres out
 * @param {number} Z - its middle
 * @param {number[]} heights - over the ramp at the low and at the high end
 */
function castWingWall(build, from, Z, [low, high]) {
  const shape = new THREE.Shape();
  const top = rampHeight(0);
  shape.moveTo(from, 1.4);
  shape.lineTo(from, top + low);
  shape.lineTo(WALL_END - 0.9, top + high);
  shape.lineTo(WALL_END, top + high);
  shape.lineTo(WALL_END, 1.4);
  const wall = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
  build.add(wall, CAST_WHITE, 0, 0, Z - 0.12);
}

/**
 * Builds the steps with their landing, walls and railings.
 *
 * @param {Object} build - builder at the tip of the ship
 * @param {number} quay - 1 when the quay is on the right seen from land, otherwise -1
 */
function castSteps(build, quay) {
  const { from, to, near, far, count } = FOOT_STEPS;
  const [middle, wide] = [(quay * (near + far)) / 2, far - near + 0.1];
  const top = rampHeight(0);
  const rise = (top - QUAY_HEIGHT) / count;
  const tread = (to - from) / (count - 1);
  for (let i = 0; i < count - 1; i++)
    build.box(
      tread,
      rise * (i + 1) + 0.5,
      wide,
      CAST_WHITE,
      from + (i + 0.5) * tread,
      QUAY_HEIGHT - 0.5,
      middle,
    );
  build.box(WALL_END - to, top - 1.4, wide, CAST_WHITE, (WALL_END + to) / 2, 1.4, middle);
  castWingWall(build, to + 0.5, quay * (far + 0.12), [0.16, 1.2]);
  castWingWall(build, -4.4, -quay * (CAR_RAMP.half - 0.07), [0.16, 0.95]);
  // one bent pipe on each side, with a middle rail
  for (const [Z, end] of [
    [quay * (near + 0.02), to + 2.3],
    [quay * (far + 0.02), to + 0.75],
  ])
    for (const up of [0.5, 0.98]) {
      const points = [
        [from - 0.25, QUAY_HEIGHT + up, Z],
        [to, top + up, Z],
        [end, top + up, Z],
      ];
      if (up > 0.9) {
        points.unshift([from - 0.25, QUAY_HEIGHT - 0.1, Z]);
        points.push([end, top - 0.1, Z]);
        bendPipe(build, [[to, top - 0.1, Z], points[2]]);
      }
      bendPipe(build, points);
    }
}

/** Wire mesh in the gate. */
function wireMesh() {
  const map = canvasTexture(256, 128, (context) => {
    context.strokeStyle = '#7d827e';
    context.lineWidth = 1.6;
    for (let x = -128; x < 256; x += 10)
      for (const lean of [0, 128]) {
        context.beginPath();
        context.moveTo(x + lean, 0);
        context.lineTo(x + 128 - lean, 128);
        context.stroke();
      }
  });
  return standardMaterial({ map, transparent: true, side: 2, roughness: 0.6 });
}

/**
 * Hangs the gate, which stands open along the kerb.
 *
 * @param {Object} build - builder at the tip of the ship
 * @param {number} quay - 1 when the quay is on the right seen from land, otherwise -1
 */
function hangGate(build, quay) {
  const [hinge, end] = [
    [-7, 3.02],
    [-9.1, 3.2],
  ];
  const [dx, dz] = [end[0] - hinge[0], quay * (end[1] - hinge[1])];
  const at = (u, up) => [hinge[0] + dx * u, rampHeight(hinge[0]) + up, quay * hinge[1] + dz * u];
  bendPipe(build, [at(0, 0.1), at(0, 1.02), at(1, 1.02), at(1, 0.1), at(0.02, 0.1)], 0.024, 0.08);
  bendPipe(build, [at(-0.04, -0.3), at(-0.04, 1.2)], 0.045);
  const [X, Y, Z] = at(0.5, 0.56);
  build.add(new THREE.PlaneGeometry(Math.hypot(dx, dz), 0.9), wireMesh(), X, Y, Z, 0, -Math.atan2(dz, dx));
}

/**
 * Puts up the railing along the water.
 *
 * @param {Object} build - builder at the tip of the ship
 * @param {number} quay - 1 when the quay is on the right seen from land, otherwise -1
 * @param {number[][]} beyond - where it goes on along the quay: metres out and to the side of the water
 * @returns {number[][]} the line it follows, as metres out and to the side of the quay
 */
function railWaterside(build, quay, beyond) {
  const line = [-4.3, -8.2, -CAR_RAMP.inland].map((X) => [X, apronEdges(X)[0] - 0.14]);
  line.push(...beyond);
  const at = ([X, side], up) => [X, rampHeight(X) + up, -quay * side];
  for (const up of [0.5, 1.02])
    bendPipe(
      build,
      line.map((point) => at(point, up)),
    );
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.3));
    for (let k = i == 1 ? 0 : 1; k <= count; k++) {
      const point = [0, 1].map((n) => a[n] + ((b[n] - a[n]) * k) / count);
      bendPipe(build, [at(point, -0.1), at(point, 1.02)], 0.03);
    }
  }
  return line.map(([X, side]) => [X, -side]);
}

/**
 * Builds the ramp, and lets the visitor walk on it.
 *
 * @param {Object} build - builder at the tip of the ship, with X out over the water
 * @param {Object} berth - from BERTHS
 * @param {number} quay - 1 when the quay is on the right seen from land, otherwise -1
 * @param {number[][]} [beyond] - where the railing goes on along the water
 */
export function buildRamp(build, berth, quay, beyond = []) {
  castSlab(build, quay);
  castSteps(build, quay);
  hangGate(build, quay);
  const { from, to, near, far } = FOOT_STEPS;
  const floor = (start, end, left, right, heights) =>
    addFloor({
      at: besideBerth(berth, (start + end) / 2, (left + right) / 2),
      angle: berth.out,
      half: [(end - start) / 2 + 0.03, (right - left) / 2],
      heights,
      along: 'x',
    });
  const stops = [-CAR_RAMP.inland, -13, -11, -9.4, -7.6, -5.8, -3.8, CAR_RAMP.lip + 0.5];
  stops.slice(1).forEach((end, i) => {
    const [water, land] = apronEdges((stops[i] + end) / 2);
    floor(stops[i], end, -water + 0.1, land, [rampHeight(stops[i]), rampHeight(end)]);
  });
  floor(from - 0.1, to, near - 0.1, far, [QUAY_HEIGHT, rampHeight(0)]);
  floor(to, WALL_END, near - 0.2, far, [rampHeight(0), rampHeight(0)]);
  const wall = ([x0, side0], [x1, side1], thick = 0.08) => {
    const [a, b] = [besideBerth(berth, x0, side0), besideBerth(berth, x1, side1)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    obstacles.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dy, dx), Math.hypot(dx, dy) / 2, thick]);
  };
  const rail = railWaterside(build, quay, beyond);
  rail.slice(1).forEach((end, i) => wall(rail[i], end));
  wall([-4.4, 0.12 - CAR_RAMP.half], [WALL_END, 0.12 - CAR_RAMP.half], 0.14);
  wall([to + 0.5, far + 0.12], [WALL_END, far + 0.12], 0.14);
  wall([from - 0.25, far + 0.02], [to + 0.75, far + 0.02]);
  wall([from - 0.25, near + 0.02], [to + 2.3, near + 0.02]);
  wall([-7, 3.02], [-9.1, 3.2]);
}

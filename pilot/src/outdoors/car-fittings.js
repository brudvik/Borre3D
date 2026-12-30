/**
 * @file What is fitted to the body of a car: lamps, bumpers, grille, handles, strips and the gaps around the doors.
 */
import { sheetOf } from './car-surfaces.js';

/**
 * A smooth tube through some points.
 *
 * @param {number[][]} points - points `[x, y, z]`
 * @param {number} radius - in metres
 * @param {number} parts - along the tube
 * @param {number} [round] - around the tube
 */
function tubeThrough(points, radius, parts, round = 6) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  return new THREE.TubeGeometry(curve, parts, radius, round);
}

/**
 * Round lamps in front and red ones behind, each in a ring of chrome.
 *
 * @param {Object} build - from createBuilder
 * @param {{front: number[], back: number[], size: number}} places - of the right lamps, and the radius of the front
 *   ones
 * @param {Object} paints - materials
 */
export function fitLamps(build, { front, back, size }, { headlights, lacquer, chrome, red }) {
  for (const side of [-1, 1]) {
    const [x, y, z] = [front[0], front[1], side * front[2]];
    const pod = new THREE.SphereGeometry(size + 0.014, 14, 8);
    build.add(pod.scale(2.1, 1.02, 1.02), lacquer, x - size * 2.45, y, z);
    build.add(new THREE.TorusGeometry(size + 0.004, 0.014, 5, 18).rotateY(Math.PI / 2), chrome, x, y, z);
    const lens = new THREE.SphereGeometry(size, 14, 4, 0, 2 * Math.PI, 0, Math.PI / 2).scale(1, 0.32, 1);
    build.add(lens.rotateZ(-Math.PI / 2), headlights, x - 0.004, y, z);
    const [a, b, c] = [back[0], back[1], side * back[2]];
    build.add(new THREE.SphereGeometry(0.05, 10, 6).scale(0.55, 1.25, 0.9), red, a, b, c);
    build.add(
      new THREE.TorusGeometry(0.05, 0.009, 4, 14).rotateY(Math.PI / 2).scale(1, 1.25, 0.95),
      chrome,
      a + 0.012,
      b,
      c,
    );
  }
}

/**
 * A curved bumper with two upright horns, and a dark plate below it.
 *
 * @param {Object} build - from createBuilder
 * @param {number} end - where the body ends, negative at the back
 * @param {number} wide - half the width of the car there
 * @param {Object} paints - materials
 */
export function fitBumper(build, end, wide, { chrome, plate, letters }) {
  const e = Math.sign(end);
  const points = [
    [end - e * 0.42, 0, -wide - 0.05],
    [end - e * 0.16, 0, -wide - 0.035],
    [end + e * 0.045, 0, -wide * 0.72],
    [end + e * 0.085, 0, 0],
    [end + e * 0.045, 0, wide * 0.72],
    [end - e * 0.16, 0, wide + 0.035],
    [end - e * 0.42, 0, wide + 0.05],
  ];
  build.add(tubeThrough(points, 0.034, 22, 6).scale(1, 1.6, 1), chrome, 0, 0.43, 0);
  for (const side of [-1, 1])
    build.add(
      new THREE.SphereGeometry(0.04, 8, 6).scale(0.9, 2.3, 0.8),
      chrome,
      end + e * 0.095,
      0.455,
      side * 0.32,
    );
  build.box(0.014, 0.11, 0.44, plate, end + e * 0.1, 0.29, 0);
  // the letters are too small to read
  for (const [z, w] of [
    [-0.15, 0.045],
    [-0.095, 0.02],
    [-0.045, 0.04],
    [0.015, 0.04],
    [0.075, 0.04],
    [0.135, 0.04],
  ])
    build.box(0.018, 0.062, w, letters, end + e * 0.101, 0.314, z);
}

/**
 * The grille in the nose.
 *
 * @param {Object} build - from createBuilder
 * @param {string} kind - `wide` with bars across, or `upright`
 * @param {number} nose - where the body ends
 * @param {Object} paints - materials
 */
export function fitGrille(build, kind, nose, { chrome, under }) {
  const [wide, low, high] = kind == 'wide' ? [0.42, 0.47, 0.66] : [0.27, 0.47, 0.72];
  const corners = (x) => {
    const points = [];
    for (let i = 0; i < 24; i++) {
      const turn = (i / 24) * 2 * Math.PI;
      const swell = (v) => Math.sign(v) * Math.abs(v) ** 0.5;
      points.push([
        x,
        (low + high) / 2 + (swell(Math.sin(turn)) * (high - low)) / 2,
        swell(Math.cos(turn)) * wide,
      ]);
    }
    return points;
  };
  build.box(0.03, high - low - 0.02, 2 * wide - 0.04, under, nose + 0.012, low + 0.01, 0);
  const frame = new THREE.CatmullRomCurve3(
    corners(nose + 0.03).map((point) => new THREE.Vector3(...point)),
    true,
  );
  build.add(new THREE.TubeGeometry(frame, 32, 0.013, 4, true), chrome, 0, 0, 0);
  const bars = kind == 'wide' ? 4 : 13;
  for (let i = 1; i <= bars; i++) {
    const t = i / (bars + 1);
    if (kind == 'wide')
      build.box(0.016, 0.012, 2 * wide - 0.05, chrome, nose + 0.032, low + (high - low) * t - 0.006, 0);
    else build.box(0.016, high - low - 0.03, 0.009, chrome, nose + 0.032, low + 0.015, -wide + 2 * wide * t);
  }
}

/**
 * The gaps around doors, bonnet and boot, the handles, and the bright strip along the side.
 *
 * @param {Object} build - from createBuilder
 * @param {Object} shape - from CAR_SHAPES
 * @param {Object} body - from bendBody
 * @param {Object} paints - materials
 */
export function drawPanels(build, { doors, bonnetFrom, bootFrom, strip }, body, { gap, chrome }) {
  const ribbon = (points, across) => {
    const rows = [-1, 1].map((e) =>
      points.map(([x, a]) => body.at(x + e * across[0], a + e * across[1], 0.0022)),
    );
    build.add(sheetOf(rows), gap, 0, 0, 0);
  };
  const steps = (from, to, count) =>
    Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
  for (const side of [-1, 1]) {
    for (const x of doors)
      ribbon(
        steps(0.36, 0.97, 9).map((a) => [x, side * a]),
        [0.0035, 0],
      );
    ribbon(
      steps(doors[0], doors[doors.length - 1], 8).map((x) => [x, side * 0.965]),
      [0, 0.004],
    );
    for (const x of doors.slice(1)) {
      const [, y, z] = body.at(x + 0.13, side * 0.5, 0.022);
      build.box(0.13, 0.02, 0.018, chrome, x + 0.13, y, z);
      build.box(0.02, 0.016, 0.03, chrome, x + 0.19, y, z - side * 0.012);
    }
    if (bonnetFrom !== null)
      ribbon(
        steps(bonnetFrom, body.ends[1] - 0.16, 9).map((x) => [x, side * 0.3]),
        [0, 0.0028],
      );
    if (bootFrom !== null)
      ribbon(
        steps(bootFrom, body.ends[0] + 0.1, 7).map((x) => [x, side * 0.3]),
        [0, 0.0028],
      );
    if (strip) {
      const line = steps(body.ends[0] + 0.3, body.ends[1] - 0.22, 16).map((x) =>
        body.at(x, side * strip, 0.004),
      );
      build.add(tubeThrough(line, 0.0095, 24, 4), chrome, 0, 0, 0);
    }
  }
  if (bonnetFrom === null) return;
  ribbon(
    steps(-0.3, 0.3, 10).map((a) => [bonnetFrom, a]),
    [0.0035, 0],
  );
  build.add(
    tubeThrough(
      steps(bonnetFrom + 0.12, body.ends[1] - 0.1, 8).map((x) => body.at(x, 0, 0.003)),
      0.008,
      24,
      5,
    ),
    chrome,
    0,
    0,
    0,
  );
}

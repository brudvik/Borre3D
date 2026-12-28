/**
 * @file The shapes of cows and horses: rounded parts with colours, one mesh for the body and one for the head.
 */
import { linearColour } from '../core/materials.js';

/**
 * Collects rounded parts into one mesh with colours.
 */
function sculptor() {
  const positions = [];
  const normals = [];
  const colours = [];
  /** Adds a geometry. */
  const add = (geometry, colour, x, y, z, turn = 0) => {
    const part = geometry.toNonIndexed();
    part.rotateZ(turn);
    part.translate(x, y, z);
    const { r, g, b } = linearColour(colour);
    positions.push(...part.attributes.position.array);
    normals.push(...part.attributes.normal.array);
    for (let i = 0; i < part.attributes.position.count; i++) colours.push(r, g, b);
  };
  /** Adds an egg shape with the three half axes. */
  const egg = (colour, x, y, z, a, b, c, turn) => {
    const sphere = new THREE.SphereGeometry(1, 14, 10).scale(a, b, c);
    add(sphere, colour, x, y, z, turn);
  };
  /** Adds a round stick between two heights. */
  const stick = (colour, x, y, z, top, bottom, length, turn) =>
    add(new THREE.CylinderGeometry(top, bottom, length, 8), colour, x, y, z, turn);
  /** Makes the mesh data. */
  const finish = () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
    return geometry;
  };
  return { egg, stick, finish };
}

/**
 * Adds four legs with hooves.
 *
 * @param {Object} shape - from sculptor
 * @param {string} colour - CSS colour
 * @param {number} height - from the ground to the belly in metres
 * @param {number[]} along - where the hind legs and the front legs are
 * @param {number} apart - half the distance between left and right
 */
function addLegs(shape, colour, height, along, apart) {
  along.forEach((x, front) => {
    for (const side of [-1, 1]) {
      const step = side * (front ? 0.05 : -0.07);
      shape.stick(colour, x + step, height * 0.78, side * apart, 0.115, 0.062, height * 0.56);
      shape.stick(colour, x + step, height * 0.28, side * apart, 0.058, 0.046, height * 0.5);
      shape.stick('#2a2320', x + step + 0.015, 0.035, side * apart, 0.056, 0.07, 0.07);
    }
  });
}

/**
 * A red cow, such as the farms had around 1960. The head turns around the point `neck`.
 *
 * @returns {{body: THREE.BufferGeometry, head: THREE.BufferGeometry, neck: number[], graze: number}}
 */
export function cowShape() {
  const red = '#5f3526';
  const white = '#e6dfd0';
  const pink = '#c79a88';
  const body = sculptor();
  body.egg(red, 0, 0.98, 0, 0.84, 0.36, 0.33);
  body.egg(red, -0.55, 1.06, 0, 0.36, 0.33, 0.3);
  body.egg(red, 0.52, 1.04, 0, 0.36, 0.36, 0.27);
  body.egg(white, 0.02, 0.78, 0, 0.56, 0.2, 0.25);
  body.egg(pink, -0.42, 0.66, 0, 0.17, 0.14, 0.14);
  addLegs(body, red, 0.8, [-0.62, 0.55], 0.17);
  body.stick(red, -0.92, 0.94, 0, 0.022, 0.016, 0.66, -0.06);
  body.egg(white, -0.94, 0.58, 0, 0.045, 0.11, 0.045);
  const head = sculptor();
  head.egg(red, 0.22, 0.0, 0, 0.38, 0.19, 0.12, 0.35);
  head.egg(red, 0.62, 0.1, 0, 0.23, 0.12, 0.11, -0.5);
  head.egg(white, 0.71, 0.08, 0, 0.17, 0.085, 0.06, -0.5);
  head.egg(pink, 0.8, -0.02, 0, 0.075, 0.075, 0.075);
  for (const side of [-1, 1]) {
    head.egg(red, 0.47, 0.17, side * 0.17, 0.05, 0.035, 0.1);
    head.stick(white, 0.53, 0.28, side * 0.09, 0.008, 0.022, 0.16, -0.25);
    head.egg('#16120f', 0.63, 0.15, side * 0.1, 0.02, 0.02, 0.012);
  }
  return { body: body.finish(), head: head.finish(), neck: [0.76, 1.16, 0], graze: -1.12 };
}

/**
 * A farm horse, light brown with a dark mane. The head turns around the point `neck`.
 *
 * @returns {{body: THREE.BufferGeometry, head: THREE.BufferGeometry, neck: number[], graze: number}}
 */
export function horseShape() {
  const brown = '#6d4527';
  const dark = '#241a14';
  const body = sculptor();
  body.egg(brown, 0, 1.12, 0, 0.8, 0.35, 0.3);
  body.egg(brown, -0.55, 1.2, 0, 0.38, 0.36, 0.3);
  body.egg(brown, 0.55, 1.19, 0, 0.36, 0.38, 0.27);
  addLegs(body, brown, 0.98, [-0.66, 0.6], 0.16);
  body.stick(dark, -0.96, 0.92, 0, 0.05, 0.09, 0.75, -0.12);
  const head = sculptor();
  head.egg(brown, 0.24, 0.17, 0, 0.44, 0.19, 0.12, 0.72);
  head.egg(brown, 0.68, 0.4, 0, 0.29, 0.115, 0.095, -0.62);
  head.egg(dark, 0.88, 0.26, 0, 0.075, 0.07, 0.065);
  head.egg(dark, 0.17, 0.3, 0, 0.43, 0.1, 0.035, 0.78);
  for (const side of [-1, 1]) {
    head.stick(brown, 0.49, 0.6, side * 0.06, 0.006, 0.035, 0.15);
    head.egg('#120e0c', 0.65, 0.47, side * 0.088, 0.022, 0.022, 0.012);
  }
  return { body: body.finish(), head: head.finish(), neck: [0.74, 1.34, 0], graze: -1.42 };
}

/**
 * A white sheep with its wool on. The head turns around the point `neck`.
 *
 * @returns {{body: THREE.BufferGeometry, head: THREE.BufferGeometry, neck: number[], graze: number}}
 */
export function sheepShape() {
  const wool = '#cfc6b2';
  const face = '#e2dccd';
  const body = sculptor();
  body.egg(wool, 0, 0.5, 0, 0.46, 0.25, 0.23);
  body.egg(wool, -0.3, 0.52, 0, 0.22, 0.24, 0.21);
  body.egg(wool, 0.3, 0.54, 0, 0.21, 0.23, 0.19);
  for (const x of [-0.32, 0.3])
    for (const side of [-1, 1]) {
      body.stick(face, x, 0.17, side * 0.1, 0.03, 0.02, 0.36);
      body.stick('#2a2320', x + 0.01, 0.02, side * 0.1, 0.024, 0.03, 0.05);
    }
  body.egg(wool, -0.52, 0.42, 0, 0.05, 0.13, 0.05);
  const head = sculptor();
  head.egg(wool, 0.1, 0.05, 0, 0.18, 0.13, 0.11, 0.5);
  head.egg(face, 0.27, 0.13, 0, 0.14, 0.075, 0.065, -0.45);
  for (const side of [-1, 1]) {
    head.egg(face, 0.18, 0.17, side * 0.1, 0.03, 0.022, 0.065);
    head.egg('#16120f', 0.29, 0.16, side * 0.055, 0.012, 0.012, 0.008);
  }
  return { body: body.finish(), head: head.finish(), neck: [0.42, 0.64, 0], graze: -1.25 };
}

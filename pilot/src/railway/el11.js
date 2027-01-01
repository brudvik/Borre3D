/**
 * @file The electric locomotive El 11, which drew the trains of the main line.
 *
 * Length, weight and wheel arrangement are printed: 14.45 metres over the buffers, 62 tonnes and Bo'Bo'. The other
 * measures are estimated from photos, where the body is as high above the rails as its doors tell.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, linearColour, paint, standardMaterial } from '../core/materials.js';
import { bareGlass } from '../core/window-glass.js';
import { addAxleBox, addCoupling, addLeafSpring, steadyLamp } from './coach-frame.js';
import { addEl11Body, EL11_BODY } from './el11-body.js';
import { addLamp } from './locomotive-frame.js';
import { addCollector, tubeMaker } from './locomotive-roof.js';

/** Radius of the wheels, from the middle to the middle of a truck, and half the distance between its axles. */
const EL11_WHEELS = { radius: 0.53, truck: 3.35, half: 1.45 };

/** Half the length over the buffers in metres. */
export const EL11_HALF = 7.22;

/** The colour of the railway on locomotives and coaches, as on the photo from the Bergen line in 1964. */
export const RAILWAY_RED = '#7c2a1d';

/**
 * Letters painted in cream.
 *
 * @param {number[]} size - width and height of the canvas
 * @param {function(CanvasRenderingContext2D): void} draw - draws the letters
 */
function creamLetters([width, height], draw) {
  const map = canvasTexture(width, height, (c) => {
    c.clearRect(0, 0, width, height);
    c.fillStyle = '#dcc382';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    draw(c);
  });
  const material = standardMaterial({ map, transparent: true, depthWrite: false });
  material.userData.isGlass = 1;
  return material;
}

/**
 * The winged wheel of the railway with its three letters.
 *
 * @param {CanvasRenderingContext2D} c - draws on a canvas of 512 x 160
 */
function drawWings(c) {
  for (const e of [-1, 1])
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(256 + e * 150, 22 + i * 22);
      c.lineTo(256 + e * (250 - i * 34), 22 + i * 22);
      c.lineTo(256 + e * (222 - i * 34), 36 + i * 22);
      c.lineTo(256 + e * 150, 36 + i * 22);
      c.fill();
    }
  c.beginPath();
  c.ellipse(256, 106, 26, 46, 0, 0, 7);
  c.fill();
  c.font = '900 92px Arial,sans-serif';
  c.fillText('N S B', 256, 56, 290);
}

/**
 * The trucks, with axle boxes, springs and the sand pipes.
 *
 * @param {Object} build - from createBuilder
 * @param {{blackMat: THREE.Material, steel: THREE.Material}} materials - of the parts
 */
function addEl11Trucks(build, materials) {
  const { blackMat, steel } = materials;
  const { radius, truck, half } = EL11_WHEELS;
  const tube = tubeMaker(build, blackMat, 0.02);
  for (const e of [-1, 1]) {
    build.box(2.2, 0.5, 1.2, blackMat, e * truck, 0.45, 0);
    for (const q of [-1, 1]) {
      build.box(4.1, 0.24, 0.07, blackMat, e * truck, 0.66, q * 1.05);
      addLeafSpring(build, steel, [e * truck, 0.62, q * 1.12], 1.2);
      for (const k of [-1, 1]) {
        addAxleBox(build, e * truck + k * half, radius, q, 1.06, materials);
        const outer = e * truck + k * (half + radius + 0.12);
        build.box(0.08, 0.34, 0.1, blackMat, outer, 0.36, q * 0.755);
        tube([outer, 0.95, q * 1.1], [outer - k * 0.05, 0.14, q * 0.76]);
      }
    }
  }
  // the transformer with its cooler between the trucks
  build.box(1.5, 0.62, 2.2, blackMat, 0, 0.4, 0);
  for (const q of [-1, 1])
    for (let i = 0; i < 7; i++) build.box(0.03, 0.5, 0.05, steel, -0.6 + i * 0.2, 0.46, q * 1.12);
}

/**
 * One end: buffers and hoses, the plough, lamps, number and wings.
 *
 * @param {Object} build - from createBuilder
 * @param {number} e - 1 for the front and -1 for the back
 * @param {Object} parts - materials, the glass of the lamps, and the letters
 */
function addEl11End(build, e, { materials, red, lamp, number, wings }) {
  const face = EL11_HALF - 0.47;
  build.box(0.3, 0.34, 2.5, red, e * (face - 0.15), 0.86, 0);
  addCoupling(build, e, face, materials);
  for (const q of [-1, 1]) {
    addLamp(build, [e * 6.6, 1.72, q * 0.95], 0.15, e, lamp);
    build.add(
      new THREE.CylinderGeometry(0.23, 0.3, 0.3, 20),
      red,
      ...[e * 6.45, 1.72, q * 0.95, 0, 0, (-e * Math.PI) / 2],
    );
    // the plough: two plates that bend, and meet in a point
    for (let i = 0; i < 4; i++) {
      const [low, high] = [i, i + 1].map((k) => 0.16 + k * 0.16);
      const [near, far] = [i, i + 1].map((k) => 0.32 - 0.16 * Math.sin((k / 4) * Math.PI));
      build.face(
        red,
        [e * (face + near), low, 0],
        [e * (face + far), high, 0],
        [e * (face + far - 0.42), high, q * 1.42],
        [e * (face + near - 0.42), low, q * 1.42],
      );
    }
  }
  addLamp(build, [e * 6.74, 3.68, 0], 0.2, e, lamp);
  build.add(
    new THREE.CylinderGeometry(0.25, 0.2, 0.7, 20),
    red,
    ...[e * 6.34, 3.68, 0, 0, 0, (-e * Math.PI) / 2],
  );
  const turned = (e * Math.PI) / 2;
  build.add(new THREE.PlaneGeometry(0.5, 0.13), number, e * 6.74, 2.1, 0, 0, turned);
  build.add(new THREE.PlaneGeometry(1.1, 0.34), wings, e * 6.74, 1.6, 0, 0, turned);
}

/**
 * Builds the locomotive, with X forwards.
 *
 * @param {THREE.Group} group - gets the parts
 * @param {function(number, number): void} addWheels - takes the place of an axle and the radius of its wheels
 * @param {Object} materials - blackMat, metalMat, steel and insulatorMat
 * @returns {{lamps: Object}} the glass of the lamps, by end
 */
export function buildEl11(group, addWheels, materials) {
  const build = createBuilder(0, 0, 0, 0);
  const red = paint(RAILWAY_RED, { roughness: 0.42, envMapIntensity: 0.7, side: 2 });
  const cream = paint('#dcc382', { roughness: 0.5 });
  addEl11Body(build, { red, cream, glass: bareGlass() });
  addEl11Trucks(build, materials);
  for (const e of [-1, 1])
    for (const k of [-1, 1]) addWheels(e * EL11_WHEELS.truck + k * EL11_WHEELS.half, EL11_WHEELS.radius);
  const glass = () =>
    steadyLamp({ color: linearColour('#f4ecd2'), emissive: linearColour('#ffe2a8'), roughness: 0.2 });
  const lamps = { 1: glass(), [-1]: glass() };
  const number = creamLetters([256, 64], (c) => {
    c.font = '700 54px Arial,sans-serif';
    c.fillText('11.2107', 128, 34, 246);
  });
  const wings = creamLetters([512, 160], drawWings);
  for (const e of [-1, 1]) addEl11End(build, e, { materials, red, lamp: lamps[e], number, wings });
  for (const q of [-1, 1])
    build.add(
      new THREE.PlaneGeometry(0.46, 0.12),
      number,
      ...[q * 0.3, 2.88, q * (EL11_BODY.width + 0.012), 0, q > 0 ? 0 : Math.PI],
    );
  // the collector behind is raised; rails and bars lie along the roof
  addCollector(build, -3.5, 3.86, true, materials);
  addCollector(build, 3.5, 3.86, false, materials);
  const tube = tubeMaker(build, materials.blackMat, 0.02);
  for (const q of [-1, 1]) {
    tube([-2.7, 4.2, q * 0.3], [2.7, 4.2, q * 0.3]);
    build.box(9, 0.04, 0.05, materials.steel, 0, 3.84, q * 0.95);
  }
  for (const X of [-1.8, -0.9, 0, 0.9, 1.8])
    for (const [k, radius] of [0.1, 0.09, 0.08].entries())
      build.add(
        new THREE.CylinderGeometry(radius * 0.7, radius, 0.06, 10),
        materials.insulatorMat,
        ...[X, 3.95 + k * 0.08, 0.3],
      );
  build.finish(group);
  return { lamps };
}

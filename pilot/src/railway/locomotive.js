/**
 * @file The locomotive, class El 1, from photos of no. 2001: the body with its bonnets, windows, plates and rails.
 */
import { createBuilder } from '../core/builder.js';
import { clearGlass } from '../core/clear-glass.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { oneWayPane, openWall } from '../core/open-walls.js';
import { addBonnet, addRivets, CAB, CAB_FRONT } from './locomotive-bonnet.js';
import { buildCabInterior } from './locomotive-cab.js';
import { addLamp, addLocomotiveFrame, addRods, DRIVEN, FRAME_TOP } from './locomotive-frame.js';
import { addLocomotiveRoof, tubeMaker } from './locomotive-roof.js';
import { arch, extrudeProfile } from './vehicle-parts.js';

/** The windows on the right side: from, to, lower and upper edge. The left side is the same, turned around. */
const CAB_WINDOWS = [
  [-2.24, -1.84, 3.0, 3.66],
  [-1.14, -0.76, 3.0, 3.66],
  [-0.12, 0.26, 3.0, 3.66],
  [1.28, 1.94, 2.98, 3.68],
];

/**
 * A frame around a window.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number[]} opening - from, to, lower and upper edge
 * @param {number} at - where the frame is, across the wall
 * @param {THREE.Material} material - of the frame
 * @param {number} [wide] - its width
 */
function frameWindow(build, side, [a, b, y0, y1], at, material, wide = 0.035) {
  const bar = (length, height, middle, y) =>
    side == 'l'
      ? build.box(length, height, 0.03, material, middle, y, at)
      : build.box(0.03, height, length, material, at, y, middle);
  for (const y of [y0 - wide, y1]) bar(b - a + 2 * wide, wide, (a + b) / 2, y);
  for (const u of [a - wide / 2, b + wide / 2]) bar(wide, y1 - y0, u, y0);
}

/**
 * The walls of the cab, with real openings.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} paints - green, wood and lining
 * @param {THREE.Material} glass - of the windows
 */
function addCabWalls(build, { green, wood, lining }, glass) {
  const { length, width, eaves, crown } = CAB;
  const shell = (out) => [
    { material: green, thickness: 0.03, offset: -out * 0.015 },
    { material: lining, thickness: 0.02, offset: -out * 0.045 },
  ];
  const heights = { bottom: FRAME_TOP, top: eaves };
  const fit = (side, opening, at, out) => {
    const [a, b, y0, y1] = opening;
    oneWayPane(build, side, (a + b) / 2, y0, [b - a, y1 - y0], at - out * 0.012, out, glass);
    frameWindow(build, side, opening, at, wood, 0.03);
  };
  for (const q of [-1, 1]) {
    const openings = CAB_WINDOWS.map(([a, b, y0, y1]) => (q > 0 ? [a, b, y0, y1] : [-b, -a, y0, y1]));
    openWall(build, { side: 'l', at: q * width, from: -length, to: length, ...heights, openings }, shell(q));
    for (const opening of openings) fit('l', opening, q * width, q);
  }
  for (const e of [-1, 1]) {
    const at = e * length;
    for (const q of [-1, 1]) {
      // a window beside the bonnet on one side, and the door on the other
      const isDoor = e * q < 0;
      const [low, high] = [CAB_FRONT.width, width - 0.03];
      const opening = [low + 0.12, high - 0.09, isDoor ? 2.85 : 2.98, 3.62];
      const span = q > 0 ? opening : [-opening[1], -opening[0], opening[2], opening[3]];
      const wall = { side: 'g', at, from: q > 0 ? low : -high, to: q > 0 ? high : -low, ...heights };
      openWall(build, { ...wall, openings: [span] }, shell(e));
      fit('g', span, at, e);
      if (!isDoor) continue;
      frameWindow(
        build,
        'g',
        [span[0] - 0.05, span[1] + 0.05, FRAME_TOP + 0.05, 3.74],
        at + e * 0.01,
        green,
        0.03,
      );
      const brass = paint('#a88a4c', { metalness: 0.65, roughness: 0.35 });
      build.box(0.05, 0.03, 0.11, brass, at + e * 0.045, 2.62, q * (low + 0.17));
    }
    // the narrow front with two windows and the great lamp
    const front = e * CAB_FRONT.out;
    const openings = [-1, 1].map((q) => [q * 0.5 - 0.15, q * 0.5 + 0.15, 3.24, 3.62]);
    const wall = { side: 'g', at: front, from: -CAB_FRONT.width, to: CAB_FRONT.width };
    openWall(build, { ...wall, bottom: CAB_FRONT.bonnet - 0.1, top: 4.04, openings }, shell(e));
    for (const opening of openings) fit('g', opening, front, e);
    for (const q of [-1, 1]) {
      const X = (e * (length + CAB_FRONT.out)) / 2;
      build.box(
        CAB_FRONT.out - length,
        4.04 - FRAME_TOP,
        0.03,
        green,
        X,
        FRAME_TOP,
        q * (CAB_FRONT.width - 0.015),
      );
      addRivets(
        build,
        green,
        [front - e * 0.03, 3.2, q * CAB_FRONT.width],
        [front - e * 0.03, 4, q * CAB_FRONT.width],
      );
    }
    extrudeProfile(
      build,
      arch(width, eaves - 0.01, crown - 0.03),
      at - e * 0.03 - 0.015,
      at - e * 0.03 + 0.015,
      green,
    );
    extrudeProfile(build, arch(CAB_FRONT.width, 4.03, crown - 0.03), front - 0.02, front + 0.02, green);
  }
}

/**
 * Signs of brass on the side: the number, and the plate of the maker.
 *
 * @param {number} width - of the picture
 * @param {number} height - of the picture
 * @param {function(CanvasRenderingContext2D): void} draw - draws it
 */
function brassSign(width, height, draw) {
  const map = canvasTexture(width, height, (c) => {
    c.clearRect(0, 0, width, height);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = c.strokeStyle = '#c9a85e';
    draw(c);
  });
  const material = standardMaterial({
    map,
    transparent: true,
    depthWrite: false,
    metalness: 0.4,
    roughness: 0.4,
  });
  material.userData.isGlass = 1;
  return material;
}

/**
 * The number, the plates, the ladder and the gutters on the sides of the cab.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{green: THREE.Material, blackMat: THREE.Material}} paints - of the plates and the ladder
 */
function addSideThings(build, { green, blackMat }) {
  const number = brassSign(256, 96, (c) => {
    c.font = '700 84px Arial,sans-serif';
    c.fillText('2001', 128, 52, 250);
  });
  const maker = brassSign(256, 176, (c) => {
    c.fillStyle = '#3a2a20';
    c.beginPath();
    c.ellipse(128, 88, 122, 82, 0, 0, 7);
    c.fill();
    c.lineWidth = 8;
    c.stroke();
    c.fillStyle = '#c9a85e';
    c.font = '700 34px Arial,sans-serif';
    c.fillText('THUNES', 128, 52);
    c.font = '700 25px Arial,sans-serif';
    c.fillText('MEK. VÆRKSTED', 128, 90, 200);
    c.fillText('KRISTIANIA', 128, 126, 170);
  });
  const { length, width, eaves } = CAB;
  for (const q of [-1, 1]) {
    const face = q * (width + 0.006);
    const show = (material, w, h, X, Y) =>
      build.add(new THREE.PlaneGeometry(w, h), material, q * X, Y, face, 0, q > 0 ? 0 : Math.PI);
    show(number, 0.46, 0.17, -0.42, 2.42);
    show(maker, 0.42, 0.29, 0.24, 2.42);
    show(maker, 0.42, 0.29, -2.06, 2.42);
    const tube = tubeMaker(build, blackMat, 0.013);
    for (const X of [0.56, 0.9])
      tube([q * X, FRAME_TOP + 0.1, face + q * 0.07], [q * X, eaves, face + q * 0.07]);
    for (let i = 0; i < 8; i++)
      tube([q * 0.56, 1.86 + i * 0.27, face + q * 0.07], [q * 0.9, 1.86 + i * 0.27, face + q * 0.07]);
    tube([q * 0.95, 2.88, face + q * 0.05], [q * 2.45, 2.88, face + q * 0.05]);
    // the shield that keeps the wind out of the open window
    build.box(0.025, 0.72, 0.16, green, q * 2.02, 2.97, face + q * 0.08);
    for (const X of [-length + 0.03, -1.45, -0.42, 0.46, 1.02, length - 0.03])
      addRivets(build, green, [q * X, FRAME_TOP + 0.06, face], [q * X, eaves - 0.06, face]);
    for (const Y of [FRAME_TOP + 0.05, eaves - 0.05, 2.8])
      addRivets(build, green, [-length + 0.05, Y, face], [length - 0.05, Y, face]);
  }
}

/**
 * Builds the locomotive, class El 1. It never turns, so it has lamps at both ends.
 *
 * @param {THREE.Group} group - gets the parts
 * @param {function(number, number, string): void} addWheels - puts wheels at X, with their radius and kind
 * @param {Object} materials - blackMat, metalMat, darkSteel and insulatorMat
 * @returns {{setHeadlights: function(number): void, moveRods: function(number): void, inside: THREE.Group,
 *   glass: Object}} what moves and changes: the lamps are lit in front, 1 for the end towards Horten and -1 for
 *   the other
 */
export function buildLocomotive(group, addWheels, materials) {
  const { blackMat, metalMat, darkSteel } = materials;
  const build = createBuilder(0, 0, 0, 0);
  const paints = {
    green: paint('#2c3324', { roughness: 0.45, envMapIntensity: 0.6, side: 2 }),
    wood: paint('#7a4524', { roughness: 0.5 }),
    lining: paint('#8b8464'),
    blackMat,
  };
  const { axles, shaft, radius } = DRIVEN;
  for (const e of [-1, 1]) {
    for (const X of axles) addWheels(e * X, radius, 'driven');
    addWheels(e * shaft, radius, 'shaft');
  }
  const lamps = addLocomotiveFrame(build, materials);
  const glass = clearGlass(0.3);
  addCabWalls(build, paints, glass.material);
  for (const e of [-1, 1]) {
    addBonnet(build, e, paints);
    addLamp(build, [e * (CAB_FRONT.out + 0.16), 3.93, 0], 0.235, e, lamps[e]);
  }
  addSideThings(build, paints);
  const { length, width, eaves, crown } = CAB;
  const silver = paint('#9b9e9a', { roughness: 0.6, side: 2 });
  extrudeProfile(build, arch(width + 0.09, eaves - 0.02, crown), -length - 0.08, length + 0.08, silver);
  for (const e of [-1, 1])
    extrudeProfile(
      build,
      arch(CAB_FRONT.width + 0.05, 4.02, crown - 0.01),
      e * (length + 0.3) - 0.22,
      e * (length + 0.3) + 0.22,
      silver,
    );
  addLocomotiveRoof(build, crown, materials);
  build.finish(group);
  const inside = new THREE.Group();
  buildCabInterior(inside, CAB);
  group.add(inside);
  return {
    setHeadlights: (front) => {
      for (const e of [-1, 1]) lamps[e].emissiveIntensity = e == front ? 1.6 : 0;
    },
    moveRods: addRods(group, metalMat),
    inside,
    glass,
  };
}

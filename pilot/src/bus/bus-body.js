/**
 * @file The body of the bus: a Volvo from the late 1950s in the colours of NSB, blue below and grey above.
 *
 * After photos of NSB's bus D-14949, a Volvo B725 (Halvard Hatlen, 2008, CC BY-SA 3.0), and of an NSB bus from 1959
 * (Klaus Forbregd, CC BY-SA 4.0). Which bus drove here is not known, and the number on the plate is made up.
 */
import { createBuilder } from '../core/builder.js';
import { indoorPaint } from '../core/indoor-light.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { oneWayPane } from '../core/open-walls.js';
import { clearGlass } from '../core/clear-glass.js';
import { coachGlassOptions } from '../shading/coach-interior.js';
import { headlights } from '../outdoors/car-model.js';
import { BUS, addVault, bendPanel, endCurve, sidePanel } from './bus-shapes.js';

/** Name of the lamps in the bus. */
export const BUS_LAMPS = 'bus';

/** Metres from the middle of one window to the next. */
const PITCH = 1.03;

/** Windows of the saloon: X from and to. */
const SALOON_WINDOWS = Array.from({ length: 5 }, (_, i) => 0.5 - i * PITCH).map((X) => [X - 0.46, X + 0.46]);

/** All windows on each side, from the back to the front. */
const SIDE_WINDOWS = {
  left: [...SALOON_WINDOWS, [1.07, 1.99], [2.1, 2.9], [3.02, 3.94]],
  right: [...SALOON_WINDOWS, [2.16, 3.2], [3.32, 3.94]],
};

/** The paints of the body, made on first use. */
const bodyPaints = () => ({
  blue: paint('#2c76a8', { roughness: 0.35, side: 2 }),
  grey: paint('#b3b8b8', { roughness: 0.4, side: 2 }),
  metal: paint('#c9c8c0', { metalness: 0.6, roughness: 0.35 }),
  red: paint('#a63a32', { roughness: 0.5 }),
  black: paint('#1c1c1b', { side: 2 }),
  rubber: paint('#161616', { roughness: 0.9 }),
});

/**
 * One long side: blue panels with wheel arches, grey ones with windows, and lining inside.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 for the right side and -1 for the left one
 * @param {Object} paints - from bodyPaints
 * @param {{saloon: THREE.Material, bare: THREE.Material}} glass - what is behind the windows, seen from outside
 */
function addSide(build, side, { blue, grey, metal, red, black }, glass) {
  const { corner, skirt, belt, eaves, door, axles, window, floor } = BUS;
  const windows = side > 0 ? SIDE_WINDOWS.right : SIDE_WINDOWS.left;
  const at = side > 0 ? BUS.side - 0.03 : -BUS.side;
  const inner = side > 0 ? BUS.side - 0.075 : -BUS.side + 0.045;
  const wood = indoorPaint(BUS_LAMPS, '#7d4c2a', { side: 2 });
  const cream = indoorPaint(BUS_LAMPS, '#d9d2ba', { side: 2 });
  const parts =
    side > 0
      ? [
          [corner.back, door.from, axles.back],
          [door.to, corner.front, axles.front],
        ]
      : [
          [corner.back, 0, axles.back],
          [0, corner.front, axles.front],
        ];
  for (const [x0, x1, wheel] of parts) {
    const cut = { windows: windows.filter(([a, b]) => a > x0 && b < x1) };
    sidePanel(build, [x0, x1, skirt, belt], at, blue, { wheel });
    sidePanel(build, [x0, x1, floor, belt], inner, wood);
    build.box(1.26, 0.24, 0.02, black, wheel, floor - 0.02, side * (BUS.side - 0.036));
    // the window over the middle of the left side is cut in one long panel
    if (side < 0) continue;
    sidePanel(build, [x0, x1, belt, eaves], at, grey, cut);
    sidePanel(build, [x0, x1, belt, eaves], inner, cream, cut);
  }
  if (side < 0) {
    sidePanel(build, [corner.back, corner.front, belt, eaves], at, grey, { windows });
    sidePanel(build, [corner.back, corner.front, belt, eaves], inner, cream, { windows });
  } else
    for (const [Z, material] of [
      [at, grey],
      [inner, cream],
    ])
      sidePanel(build, [door.from, door.to, door.top, eaves], Z, material);
  const height = window.top - window.sill;
  for (const [a, b] of windows) {
    const kind = b < 2.1 ? glass.saloon : glass.bare;
    oneWayPane(build, 'l', (a + b) / 2, window.sill, [b - a, height], side * (BUS.side - 0.035), side, kind);
    build.box(b - a, 0.02, 0.02, metal, (a + b) / 2, window.sill + 0.47, side * (BUS.side - 0.03));
  }
  for (const [x0, x1] of parts) {
    const [middle, length] = [(x0 + x1) / 2, x1 - x0];
    for (const [y, material, thick] of [
      [belt - 0.03, metal, 0.06],
      [belt - 0.01, red, 0.018],
      [1.2, metal, 0.045],
      [1.213, red, 0.016],
    ])
      build.box(
        length,
        thick,
        0.02,
        material,
        middle,
        y,
        side * (BUS.side + (material == red ? 0.007 : 0.002)),
      );
  }
}

/**
 * The winged wheel of NSB, on a clear ground.
 */
function badgeMaterial() {
  const map = canvasTexture(256, 128, (c) => {
    c.clearRect(0, 0, 256, 128);
    c.strokeStyle = c.fillStyle = '#c9a548';
    c.lineWidth = 9;
    c.beginPath();
    c.arc(128, 64, 30, 0, 7);
    c.stroke();
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(128, 64);
      c.lineTo(128 + 30 * Math.cos((i * Math.PI) / 3), 64 + 30 * Math.sin((i * Math.PI) / 3));
      c.stroke();
    }
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(128 + side * 38, 46 + i * 11);
        c.lineTo(128 + side * (118 - i * 18), 34 + i * 15);
        c.lineTo(128 + side * 38, 54 + i * 11);
        c.fill();
      }
  });
  return standardMaterial({ map, transparent: true, metalness: 0.3, roughness: 0.5 });
}

/**
 * A plate with one or two lines of text.
 *
 * @param {string[]} lines - the text
 * @param {string} background - CSS colour
 * @param {string} foreground - CSS colour
 * @param {number[]} sizes - height of each line, as a part of the plate
 */
function platePaint(lines, background, foreground, sizes) {
  const map = canvasTexture(512, 256, (c) => {
    c.fillStyle = background;
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = foreground;
    c.textAlign = 'center';
    let y = 0;
    lines.forEach((line, i) => {
      y += sizes[i] * 256;
      c.font = `700 ${sizes[i] * 235}px Arial,sans-serif`;
      c.fillText(line, 256, y, 480);
    });
  });
  return standardMaterial({ map, roughness: 0.5 });
}

/**
 * Panes, posts, grille, lamps and bumper in the front.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} paints - from bodyPaints
 * @param {THREE.Material} glass - bare glass
 */
function addFront(build, { grey, metal, black, blue }, glass) {
  const { belt, eaves } = BUS;
  const [low, height] = [belt + 0.06, eaves - belt - 0.1];
  // the panes stand a little inside the curve: X and Z of their edges, from left to right
  const edges = [
    [4.12, -1.21],
    [4.6, -1.0],
    [4.74, 0],
    [4.6, 1.0],
    [4.12, 1.21],
  ];
  for (let i = 0; i < 4; i++) {
    const [[x0, z0], [x1, z1]] = [edges[i], edges[i + 1]];
    const pane = new THREE.PlaneGeometry(Math.hypot(x1 - x0, z1 - z0), height);
    const turn = Math.atan2(z1 - z0, -(x1 - x0));
    build.add(pane, glass, (x0 + x1) / 2, low + height / 2, (z0 + z1) / 2, 0, Math.PI - turn);
  }
  for (const [X, Z] of edges) build.box(0.06, height + 0.1, 0.05, grey, X, belt, Z);
  for (let i = 0; i < 9; i++) build.box(0.05, 0.018, 1.16, metal, 4.79, 0.8 + i * 0.045, 0);
  build.box(0.03, 0.42, 1.2, black, 4.78, 0.78, 0);
  for (const side of [-1, 1]) {
    for (const [Z, y, radius, X] of [
      [0.92, 0.88, 0.115, 4.68],
      [0.7, 0.88, 0.075, 4.75],
      [0.78, 2.56, 0.06, 4.5],
    ]) {
      const lamp = (r, length, material) =>
        build.add(new THREE.CylinderGeometry(r, r, length, 18), material, X, y, side * Z, 0, 0, Math.PI / 2);
      lamp(radius + 0.022, 0.13, metal);
      lamp(radius, 0.15, headlights);
    }
    // mirrors on arms, and wipers
    build.box(0.3, 0.025, 0.025, metal, 4.45, 2.02, side * 1.32);
    build.box(0.04, 0.26, 0.17, metal, 4.6, 1.8, side * 1.4);
    build.box(0.015, 0.46, 0.02, black, 4.72, 1.58, side * 0.42, 0, 0, 0.06);
  }
  bendPanel(build, endCurve(1, 0.07), 0.46, 0.62, blue);
  bendPanel(build, endCurve(1, 0.012), belt - 0.03, belt + 0.03, metal);
  const plane = (width, h, material, X, Y, Z) =>
    build.add(new THREE.PlaneGeometry(width, h), material, X, Y, Z, 0, Math.PI / 2);
  plane(0.4, 0.2, badgeMaterial(), 4.835, 1.34, 0);
  plane(0.42, 0.21, platePaint(['Z-14960', 'RUTEVOGN'], '#eceadf', '#1c1b19', [0.6, 0.34]), 4.8, 1.21, -0.8);
  plane(0.3, 0.075, platePaint(['VOLVO'], '#1d1d1c', '#d9d7ce', [0.8]), 4.885, 0.54, 0.3);
}

/**
 * The box with the name of the place where the bus is going.
 *
 * @param {THREE.Group} group - the bus
 * @param {string} place - name of the place
 * @returns {THREE.Mesh}
 */
function addDestination(group, place) {
  const map = canvasTexture(512, 176, (c) => {
    c.fillStyle = '#1b1d1e';
    c.fillRect(0, 0, 512, 176);
    c.fillStyle = '#ecebe2';
    c.textAlign = 'center';
    c.font = '700 62px Arial,sans-serif';
    c.fillText('N S B', 256, 62);
    c.font = '700 92px Arial,sans-serif';
    c.fillText(place, 256, 152, 480);
  });
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.33),
    standardMaterial({ map, emissiveMap: map, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: 0.25 }),
  );
  sign.position.set(4.845, 2.7, 0);
  sign.rotation.y = Math.PI / 2;
  group.add(sign);
  return sign;
}

/**
 * Builds the body without the wheels and the door.
 *
 * @param {THREE.Group} group - the bus
 * @param {Object} bare - glass from clearGlass, for the front and the back
 * @returns {{signs: THREE.Mesh[], saloon: Object}} the signs for Horten and for Skoppum, and the glass of the sides
 */
export function buildBusBody(group, bare) {
  const build = createBuilder(0, 0, 0, 0);
  const paints = bodyPaints();
  const { blue, grey, black, metal } = paints;
  const { skirt, belt, eaves, half } = BUS;
  const saloon = clearGlass(1.1, coachGlassOptions(PITCH, 4.6, BUS.window.sill));
  const glass = { saloon: saloon.material, bare: bare.material };
  for (const side of [-1, 1]) addSide(build, side, paints, glass);
  for (const end of [-1, 1]) {
    bendPanel(build, endCurve(end), skirt, belt, blue);
    bendPanel(build, endCurve(end), eaves - 0.04, eaves + 0.02, grey);
    bendPanel(build, endCurve(end, -0.05), BUS.floor, belt, indoorPaint(BUS_LAMPS, '#7d4c2a', { side: 2 }));
  }
  addFront(build, paints, glass.bare);
  // the back: grey around one wide window
  const back = endCurve(-1);
  bendPanel(build, back, belt, 1.62, grey);
  bendPanel(build, back, 2.26, eaves, grey);
  for (const part of [back.slice(0, 10), back.slice(-10)]) bendPanel(build, part, 1.6, 2.28, grey);
  oneWayPane(build, 'g', 0, 1.6, [2.3, 0.68], -half + 0.03, -1, glass.bare);
  bendPanel(build, endCurve(-1, 0.06), 0.46, 0.6, blue);
  const lamp = paint('#8f2420', { roughness: 0.3 });
  for (const Z of [-0.98, 0.98]) build.box(0.05, 0.12, 0.09, lamp, -half + 0.08, 0.92, Z);
  addVault(build, 0, grey);
  addVault(build, 0.045, indoorPaint(BUS_LAMPS, '#d9d2ba', { side: 2, roughness: 0.4 }));
  build.box(0.3, 0.4, 1.2, black, 4.69, 2.5, 0);
  // frame, engine and tank below the floor
  build.box(8.6, 0.3, 1.5, black, 0, 0.56, 0);
  build.box(1.2, 0.35, 0.6, black, 0.2, 0.38, -0.7);
  for (const side of [-1, 1])
    build.add(
      new THREE.PlaneGeometry(0.5, 0.25),
      badgeMaterial(),
      -0.6,
      1.36,
      side * 1.263,
      0,
      side > 0 ? 0 : Math.PI,
    );
  build.box(0.05, 0.05, 1.3, metal, -half - 0.03, 0.62, 0);
  build.finish(group);
  return { signs: [addDestination(group, 'HORTEN'), addDestination(group, 'SKOPPUM')], saloon };
}

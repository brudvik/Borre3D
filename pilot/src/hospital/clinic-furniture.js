/**
 * @file Furniture for the doctors: couches, glass cabinets, steel tables, scales, X-ray machines and laboratory
 * benches.
 *
 * That the hospital had all this is told in Gjengangeren of 23 April 1954. The shapes follow what was common in
 * the 1950s, and are assumed.
 */
import { indoorPaint, indoorPicture } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { standHere } from '../indoors/furniture.js';
import { wardPaint } from './ward-furniture.js';

/** A tube between two points, as a box. */
const pole = (box, material, u, y0, y1, v, thick = 0.03) => box(thick, y1 - y0, thick, material, u, y0, v);

/**
 * A couch with a raised head end, covered with paper.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians; the head is at the back
 */
export function placeCouch(house, X, Z, turn) {
  const { enamel, linen } = wardPaint(house);
  const leather = indoorPaint(house.name, '#4f5e58', { roughness: 0.6 });
  const { box, add, block } = standHere(house, X, Z, turn);
  for (const u of [-0.27, 0.27]) for (const v of [-0.85, 0, 0.85]) pole(box, enamel, u, 0, 0.62, v);
  box(0.62, 0.08, 1.35, leather, 0, 0.62, 0.27);
  const head = new THREE.BoxGeometry(0.62, 0.08, 0.6);
  add(head.applyMatrix4(new THREE.Matrix4().makeRotationX(0.45)), leather, 0, 0.78, -0.66);
  box(0.5, 0.01, 1.3, linen, 0, 0.7, 0.28);
  box(0.4, 0.2, 0.34, enamel, 0, 0, 1.25);
  block(0.5, 1.15);
}

/**
 * A white cabinet with glass doors and instruments.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 * @param {{width: number, load: string}} [options] - width in metres, and `instruments` or `bottles`
 */
export function placeGlassCabinet(house, X, Z, turn, { width = 0.9, load = 'instruments' } = {}) {
  const { enamel, steel, linen } = wardPaint(house);
  const { box, add, block } = standHere(house, X, Z, turn);
  box(width, 1.75, 0.02, enamel, 0, 0.1, 0.02);
  for (const u of [-width / 2, width / 2]) box(0.025, 1.75, 0.36, enamel, u, 0.1, 0.19);
  for (const y of [0.1, 0.72, 1.83]) box(width, 0.025, 0.36, enamel, 0, y, 0.19);
  box(width - 0.03, 0.6, 0.02, enamel, 0, 0.12, 0.37);
  const glass = indoorPaint(house.name, '#c9dcdd', { transparent: true, opacity: 0.18, roughness: 0.05 });
  box(width - 0.06, 1.07, 0.008, glass, 0, 0.76, 0.37);
  box(0.03, 1.1, 0.02, enamel, 0, 0.74, 0.375);
  const bottles = ['#6b4423', '#3f5d3f', '#e9e6da', '#54708a'];
  for (const [i, y] of [0.75, 1.1, 1.46].entries()) {
    if (i) box(width - 0.04, 0.012, 0.3, glass, 0, y - 0.013, 0.19);
    const count = Math.round(width / 0.13);
    for (let j = 0; j < count; j++) {
      const u = (j + 0.5) * (width / count) - width / 2;
      const high = 0.1 + ((i * 5 + j * 3) % 4) * 0.035;
      if (load == 'bottles')
        add(
          new THREE.CylinderGeometry(0.035, 0.04, high, 10),
          indoorPaint(house.name, bottles[(i + j) % 4], { roughness: 0.25 }),
          ...[u, y + high / 2, 0.14 + (j % 2) * 0.1],
        );
      else if ((i + j) % 3 == 0) box(0.1, 0.05, 0.2, linen, u, y, 0.17);
      else for (const e of [-0.02, 0.02]) box(0.012, 0.012, 0.19, steel, u + e, y, 0.18);
    }
  }
  block(width / 2 + 0.15, 0.4, 0, 0.19);
}

/**
 * A round stool of steel that can be turned up and down.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function placeStool(house, X, Z) {
  const { enamel, steel } = wardPaint(house);
  const { box, add } = standHere(house, X, Z, 0.4);
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.035, 20), enamel, 0, 0.54, 0);
  add(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), steel, 0, 0.38, 0);
  for (const [w, d] of [
    [0.42, 0.03],
    [0.03, 0.42],
  ])
    box(w, 0.03, d, enamel, 0, 0.24, 0);
  for (const e of [-0.2, 0.2]) {
    pole(box, enamel, e, 0, 0.26, 0, 0.025);
    pole(box, enamel, 0, 0, 0.26, e, 0.025);
  }
}

/**
 * Scales for grown-ups, with a rod for the height.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeScales(house, X, Z, turn) {
  const { enamel, steel, rubber } = wardPaint(house);
  const { box, block } = standHere(house, X, Z, turn);
  box(0.4, 0.1, 0.5, enamel, 0, 0, 0);
  box(0.36, 0.01, 0.4, rubber, 0, 0.1, 0.04);
  box(0.07, 1.25, 0.05, enamel, 0, 0.1, -0.22);
  box(0.46, 0.03, 0.03, steel, 0, 1.35, -0.18);
  box(0.05, 0.09, 0.06, steel, 0.09, 1.31, -0.18);
  box(0.02, 0.75, 0.02, steel, 0, 1.35, -0.24);
  block(0.32, 0.36);
}

/**
 * A chart with letters for testing the eyes, in Norwegian the «synstavle».
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 */
export function hangEyeChart(house, X, Z, turn) {
  const map = canvasTexture(128, 256, (g) => {
    g.fillStyle = '#f6f4ec';
    g.fillRect(0, 0, 128, 256);
    g.fillStyle = '#161616';
    g.textAlign = 'center';
    ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P'].forEach((line, i) => {
      g.font = `bold ${[64, 42, 30, 22, 17, 13][i]}px serif`;
      g.fillText(line, 64, [58, 106, 144, 174, 200, 222][i]);
    });
  });
  const { add } = standHere(house, X, Z, turn);
  add(new THREE.PlaneGeometry(0.34, 0.68), indoorPicture(house.name, map), 0, 1.65, 0.012);
}

/**
 * An X-ray machine: a table, and a tube on a column that runs on a rail.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeXrayTable(house, X, Z, turn) {
  const { enamel, steel, rubber } = wardPaint(house);
  const { box, add, block } = standHere(house, X, Z, turn);
  const grey = indoorPaint(house.name, '#a9b5b0', { roughness: 0.45 });
  box(0.55, 0.7, 1.1, grey, 0, 0, 0);
  box(0.76, 0.06, 2.1, enamel, 0, 0.72, 0);
  box(0.7, 0.015, 2, rubber, 0, 0.78, 0);
  // the rail on the floor, the column and the arm
  box(0.14, 0.03, 2.6, steel, 0.75, 0, 0);
  box(0.4, 0.14, 0.4, grey, 0.75, 0.03, 0.2);
  box(0.12, 2.2, 0.12, steel, 0.75, 0.1, 0.2);
  box(0.95, 0.09, 0.09, steel, 0.35, 1.75, 0.2);
  const tube = new THREE.CylinderGeometry(0.13, 0.13, 0.62, 20);
  add(tube.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 2)), grey, 0, 1.72, 0.2);
  add(new THREE.CylinderGeometry(0.05, 0.13, 0.24, 18), steel, 0, 1.52, 0.2);
  // thick cables up to the ceiling
  for (const v of [-0.06, 0.46]) box(0.035, 1.05, 0.035, rubber, 0.05, 1.8, v);
  box(0.06, 0.06, 2.4, steel, 0.4, 2.76, 0.2);
  block(0.6, 1.2);
  block(0.35, 0.5, 0.75, 0.2);
}

/**
 * The desk with switches and dials for the X-ray machine, behind a shield with a pane.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians
 */
export function placeXrayDesk(house, X, Z, turn) {
  const { enamel, steel, rubber } = wardPaint(house);
  const { box, add, block } = standHere(house, X, Z, turn);
  const grey = indoorPaint(house.name, '#a9b5b0', { roughness: 0.45 });
  box(0.9, 0.95, 0.5, grey, 0, 0, 0);
  const panel = new THREE.BoxGeometry(0.9, 0.04, 0.46);
  add(panel.applyMatrix4(new THREE.Matrix4().makeRotationX(0.35)), enamel, 0, 1.02, 0);
  for (const u of [-0.28, 0, 0.28]) {
    const dial = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 18);
    add(dial.applyMatrix4(new THREE.Matrix4().makeRotationX(0.35)), rubber, u, 1.07, -0.08);
    add(new THREE.SphereGeometry(0.02, 8, 6), indoorPaint(house.name, '#c2432e'), u, 1, 0.13);
  }
  // the shield has a sheet of lead inside
  box(1.3, 2, 0.05, enamel, 0, 0, -0.55);
  box(0.4, 0.4, 0.06, indoorPaint(house.name, '#5b6f68', { roughness: 0.1 }), 0, 1.35, -0.55);
  box(1.34, 0.04, 0.07, steel, 0, 2, -0.55);
  block(0.8, 0.6, 0, -0.15);
}

/**
 * A bench for the laboratory, with cupboards below, bottles on a shelf, a microscope and glass.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 * @param {number} length - metres
 */
export function placeLabBench(house, X, Z, turn, length) {
  const { enamel, steel, rubber, birch } = wardPaint(house);
  const { box, add, block } = standHere(house, X, Z, turn);
  box(length, 0.8, 0.52, birch, 0, 0.08, 0.28);
  box(length + 0.04, 0.05, 0.64, indoorPaint(house.name, '#3b4140', { roughness: 0.3 }), 0, 0.88, 0.32);
  const doors = Math.round(length / 0.55);
  for (let i = 1; i < doors; i++)
    box(0.012, 0.76, 0.01, rubber, (length * i) / doors - length / 2, 0.1, 0.542);
  box(length * 0.8, 0.02, 0.2, enamel, 0, 1.32, 0.12);
  for (const e of [-1, 0, 1]) box(0.02, 0.4, 0.18, enamel, e * length * 0.4, 0.93, 0.12);
  const glass = indoorPaint(house.name, '#c9dcdd', { transparent: true, opacity: 0.4, roughness: 0.05 });
  const colours = ['#6b4423', '#3f5d3f', '#54708a', '#b5854f', '#e9e6da'];
  for (let i = 0; i < length * 5; i++) {
    const u = -length * 0.38 + i * 0.155;
    if (u > length * 0.39) break;
    const high = 0.13 + (i % 3) * 0.03;
    add(
      new THREE.CylinderGeometry(0.035, 0.04, high, 10),
      indoorPaint(house.name, colours[i % 5]),
      u,
      1.34 + high / 2,
      0.12,
    );
  }
  // a microscope, a rack of test tubes and two flasks
  const M = length * 0.22;
  box(0.16, 0.03, 0.2, rubber, M, 0.93, 0.4);
  box(0.04, 0.26, 0.05, rubber, M, 0.95, 0.33);
  const barrel = new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10);
  add(barrel.applyMatrix4(new THREE.Matrix4().makeRotationX(0.35)), steel, M, 1.18, 0.4);
  box(0.1, 0.012, 0.1, steel, M, 1.04, 0.42);
  box(0.3, 0.02, 0.07, birch, -M, 0.99, 0.42);
  for (let i = 0; i < 7; i++)
    add(new THREE.CylinderGeometry(0.009, 0.009, 0.14, 6), glass, -M - 0.12 + i * 0.04, 1.02, 0.42);
  for (const u of [-0.12, 0.1]) {
    add(new THREE.ConeGeometry(0.07, 0.16, 14), glass, u, 1.01, 0.42);
    add(new THREE.CylinderGeometry(0.018, 0.018, 0.08, 8), glass, u, 1.1, 0.42);
  }
  block(length / 2 + 0.1, 0.5, 0, 0.32);
}

/**
 * A box of light on the wall for looking at X-ray pictures.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 */
export function hangFilmViewer(house, X, Z, turn) {
  const { enamel } = wardPaint(house);
  const map = canvasTexture(256, 128, (g) => {
    g.fillStyle = '#e8f0ee';
    g.fillRect(0, 0, 256, 128);
    for (const left of [14, 138]) {
      g.fillStyle = '#20282b';
      g.fillRect(left, 8, 104, 112);
      g.strokeStyle = 'rgba(215,228,226,.75)';
      g.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.ellipse(left + 52, 30 + i * 14, 34 - (i % 2) * 3, 9, 0, 0.35, Math.PI - 0.35);
        g.stroke();
      }
      g.fillStyle = 'rgba(225,235,232,.8)';
      g.fillRect(left + 49, 14, 6, 100);
    }
  });
  const picture = indoorPicture(house.name, map);
  const { box, add } = standHere(house, X, Z, turn);
  box(1.04, 0.56, 0.1, enamel, 0, 1.25, 0.05);
  add(new THREE.PlaneGeometry(0.96, 0.48), picture, 0, 1.53, 0.105);
}

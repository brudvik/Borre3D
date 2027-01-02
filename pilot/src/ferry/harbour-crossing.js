/**
 * @file The crossing of Ferjegata and Strandpromenaden by Bilhuset: the lamps, the traffic island with its yellow road
 * signs, the pillar for posters, the blue board by the railway and the fire hydrant.
 *
 * The places are measured in Widerøe's colour photo of 30 September 1964 (147213), where the corners of the houses give
 * the scale. The island and the pillar are in the aerial photo of 18 May 1964 too, and the lamp and the hydrant by the
 * lawn in a photo of 1959. What was written on the signs cannot be read, and is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { lightOutdoorLamp, outdoorLampGlass } from '../core/outdoor-lamps.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from '../houses/house-types.js';

/** The lamps: metres east and north, and the direction of the arm in degrees from east. */
const ARM_LAMPS = [
  [1780.9, 3315.9, 13],
  [1794.6, 3354.6, 15],
  [1843.7, 3269.3, 9],
  [1872.5, 3258, 9],
  [1866.2, 3352.1, 193],
  [1883.6, 3366.9, 195],
  [1902.9, 3393.6, 196],
];

/** The lamp on a pole of wood by the railway. */
const WOODEN_LAMP = [1814.1, 3274.6, 10];

/** How high the lamps are, in metres. */
const ARM_LAMP_HEIGHT = 7;

/** The traffic island: metres east and north, its direction, and half its length and width. */
const SIGN_ISLAND = { at: [1800.9, 3301.6], angle: -0.39, half: [4.6, 0.75] };

/** The two road signs, with their height and how they are turned. */
const ROAD_SIGNS = [
  ['TØNSBERG', 2.55, 3.27],
  ['FERJE MOSS', 2.2, 0.23],
];

/**
 * Starts something that stands on the ground by the crossing.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [angle] - in radians
 */
function startAtCrossing(x, y, angle = 0) {
  return createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
}

/**
 * A lamp: a slim post of steel with an arm that rises a little over the street, and a flat head.
 *
 * @param {number[]} lamp - metres east and north, and the direction of the arm in degrees
 * @param {boolean} [isWooden] - whether it hangs on a pole of wood
 */
function raiseArmLamp([x, y, degrees], isWooden) {
  const angle = (degrees * Math.PI) / 180;
  const build = startAtCrossing(x, y, angle);
  const post = isWooden ? paint('#5a4a3b', { kind: 1 }) : paint('#9aa19d', { roughness: 0.5 });
  const steel = paint('#9aa19d', { roughness: 0.5 });
  const high = ARM_LAMP_HEIGHT;
  const [foot, top] = isWooden ? [0.13, 0.09] : [0.085, 0.05];
  build.add(
    new THREE.CylinderGeometry(top, foot, high + (isWooden ? 1.2 : 0), 10),
    post,
    0,
    high / 2 + (isWooden ? 0.5 : -0.05),
    0,
  );
  if (!isWooden) build.add(new THREE.CylinderGeometry(0.1, 0.12, 1, 12), steel, 0, 0.45, 0);
  build.box(1.5, 0.06, 0.06, steel, 0.72, high - 0.06 + 0.2, 0, 0, 0, 0.3);
  const head = new THREE.SphereGeometry(0.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  build.add(head.scale(1.25, 0.5, 0.6), steel, 1.62, high + 0.38, 0);
  const glass = new THREE.SphereGeometry(0.24, 16, 8).scale(1.2, 0.45, 0.6);
  build.add(glass, outdoorLampGlass(), 1.62, high + 0.37, 0);
  const reach = [Math.cos(angle) * 1.62, Math.sin(angle) * 1.62];
  lightOutdoorLamp([x + reach[0], y + reach[1], groundHeight(x, y) + high + 0.2], 6);
  build.obstruct(0, 0, 0.16, 0.16);
}

/**
 * A yellow board with black letters and a black edge.
 *
 * @param {string} text - what it says
 */
function roadSignFace(text) {
  const map = canvasTexture(512, 112, (c) => {
    c.fillStyle = '#e3b31f';
    c.fillRect(0, 0, 512, 112);
    c.strokeStyle = '#1c1c1c';
    c.lineWidth = 8;
    c.strokeRect(9, 9, 494, 94);
    c.fillStyle = '#1c1c1c';
    c.font = '700 66px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, 256, 60, 460);
  });
  return standardMaterial({ map, roughness: 0.5 });
}

/** The island with a kerb of stone and grass, and the signs on their post at the west end. */
function raiseSignIsland() {
  const { at, angle, half } = SIGN_ISLAND;
  const build = startAtCrossing(...at, angle);
  const [kerb, grass] = [paint('#a19e96', { kind: 5 }), paint('#4e5a30', { kind: 4 })];
  const lay = (shrink, height, material) => {
    const [a, b] = [half[0] - shrink, half[1] - shrink];
    const shape = new THREE.Shape();
    shape.absarc(a - b, 0, b, -Math.PI / 2, Math.PI / 2);
    shape.absarc(b - a, 0, b, Math.PI / 2, (Math.PI * 3) / 2);
    const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: false });
    build.add(slab, material, 0, height - 0.4, 0, -Math.PI / 2);
  };
  lay(0, 0.13, kerb);
  lay(0.16, 0.16, grass);
  const grey = paint('#7d837f', { roughness: 0.5 });
  const X = -half[0] + 1;
  build.add(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 10), grey, X, 1.4, 0);
  for (const [text, high, turn] of ROAD_SIGNS) {
    const face = roadSignFace(text);
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    build.box(1.44, 0.34, 0.03, grey, X + cos * 0.66, high - 0.17, -sin * 0.66, 0, turn);
    for (const side of [-1, 1])
      build.add(
        new THREE.PlaneGeometry(1.4, 0.3),
        face,
        X + cos * 0.66 + side * sin * 0.02,
        high,
        -sin * 0.66 + side * cos * 0.02,
        0,
        side > 0 ? turn : turn + Math.PI,
      );
  }
  build.obstruct(0, 0, half[0], half[1]);
}

/** The white pillar for posters by the trees. In the photo it is white with nothing that can be read. */
function raisePosterPillar() {
  const build = startAtCrossing(1798.1, 3288.9);
  const [white, grey] = [paint('#e6e3d9', { kind: 5 }), paint('#8d9089', { roughness: 0.6 })];
  build.add(new THREE.CylinderGeometry(0.56, 0.56, 0.3, 24), grey, 0, 0.1, 0);
  build.add(new THREE.CylinderGeometry(0.5, 0.5, 2.1, 24), white, 0, 1.25, 0);
  build.add(new THREE.CylinderGeometry(0.56, 0.56, 0.1, 24), grey, 0, 2.34, 0);
  build.obstruct(0, 0, 0.56, 0.56);
}

/** The blue board on two legs by the fence of the railway, with a small white sign on top. What it was is not known. */
function raiseBlueBoard() {
  const build = startAtCrossing(1822.9, 3281.6, -0.35);
  const [blue, white] = [paint('#2f7fa6', { roughness: 0.5 }), paint('#eceae0', { roughness: 0.6 })];
  for (const X of [-0.6, 0.6]) build.box(0.08, 2.5, 0.08, white, X, -0.1, 0);
  build.box(1.5, 1.55, 0.35, blue, 0, 0.85, 0);
  build.box(1.62, 0.06, 0.5, white, 0, 2.4, 0);
  build.box(1, 0.3, 0.06, paint('#dcb43a', { roughness: 0.5 }), 0, 2.48, 0);
  build.obstruct(0, 0, 0.8, 0.25);
}

/** The fire hydrant on the pavement by the end of the fence. */
function raiseHydrant() {
  const build = startAtCrossing(1777.6, 3314.4);
  const iron = paint('#3d2f2c', { roughness: 0.6 });
  build.add(new THREE.CylinderGeometry(0.15, 0.17, 0.25, 12), iron, 0, 0.2, 0);
  build.add(new THREE.CylinderGeometry(0.1, 0.11, 0.62, 12), iron, 0, 0.5, 0);
  build.add(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 12), iron, 0, 0.82, 0);
  build.add(new THREE.SphereGeometry(0.12, 12, 8), iron, 0, 0.86, 0);
  for (const side of [-1, 1])
    build.add(
      new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10),
      iron,
      side * 0.14,
      0.64,
      0,
      0,
      0,
      Math.PI / 2,
    );
  build.obstruct(0, 0, 0.18, 0.18);
}

/** Builds what stands in the crossing. */
export function furnishCrossing() {
  for (const lamp of ARM_LAMPS) raiseArmLamp(lamp);
  raiseArmLamp(WOODEN_LAMP, true);
  raiseSignIsland();
  raisePosterPillar();
  raiseBlueBoard();
  raiseHydrant();
}

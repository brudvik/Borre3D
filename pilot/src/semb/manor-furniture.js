/**
 * @file Large furniture for the rooms at Semb: fireplaces, a tiled stove, a grand piano, chandeliers and beds. What the
 * house had is not known; these are such things as a manor had.
 */
import { indoorPaint, lampGlobe } from '../core/indoor-light.js';
import { standHere } from '../indoors/furniture.js';

/** Paint that these things share, by the name of the house. */
const manorPaint = ({ name }) => ({
  mahogany: indoorPaint(name, '#5b3222', { roughness: 0.4 }),
  white: indoorPaint(name, '#efebdf', { roughness: 0.5 }),
  marble: indoorPaint(name, '#d9d5ca', { roughness: 0.3 }),
  soot: indoorPaint(name, '#1c1a19', { roughness: 0.95 }),
  brass: indoorPaint(name, '#b0924f', { roughness: 0.35, metalness: 0.6 }),
  linen: indoorPaint(name, '#f1eee4', { roughness: 0.95 }),
});

/**
 * A fireplace with a mantel of marble, logs, and the chimney above it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of the wall behind it
 * @param {number} Z - the middle of the wall behind it
 * @param {number} turn - radians
 */
export function buildFireplace(house, X, Z, turn) {
  const { white, marble, soot, brass } = manorPaint(house);
  const { box, add, block } = standHere(house, X, Z, turn);
  const height = house.look.height - (house.look.floor ?? 0);
  box(1.5, height - 1.2, 0.34, white, 0, 1.2, 0.17);
  for (const e of [-1, 1]) {
    box(0.38, 1.2, 0.42, marble, e * 0.56, 0, 0.21);
    box(0.2, 0.95, 0.03, white, e * 0.56, 0.1, 0.435);
  }
  box(0.74, 0.34, 0.42, marble, 0, 0.86, 0.21);
  box(1.74, 0.07, 0.56, marble, 0, 1.2, 0.27);
  box(0.76, 0.9, 0.04, soot, 0, 0, 0.03);
  box(1.6, 0.03, 0.85, soot, 0, 0, 0.45);
  const bark = indoorPaint(house.name, '#6b513a', { roughness: 1 });
  for (const [u, y, v] of [
    [0, 0.11, 0.2],
    [0.05, 0.12, 0.32],
    [-0.03, 0.22, 0.26],
  ]) {
    const log = new THREE.CylinderGeometry(0.055, 0.06, 0.48, 9);
    log.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI / 2 + u));
    add(log, bark, u, y, v);
  }
  for (const u of [-0.2, 0.2]) box(0.03, 0.2, 0.3, brass, u, 0.03, 0.28);
  for (const u of [-0.62, 0.62]) {
    add(new THREE.CylinderGeometry(0.03, 0.055, 0.24, 12), brass, u, 1.39, 0.3);
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), white, u, 1.6, 0.3);
  }
  block(0.95, 0.5, 0, 0.3);
}

/**
 * A round Swedish stove with white tiles and a crown.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians: where its doors look
 * @param {string} [band] - colour of the painted band
 */
export function buildTiledStove(house, X, Z, turn, band = '#6f8f9a') {
  const { white, brass, soot } = manorPaint(house);
  const { add, box, block } = standHere(house, X, Z, turn);
  const glaze = indoorPaint(house.name, '#ebe8dc', { roughness: 0.18 });
  const ring = (radius, high, y, material = glaze) =>
    add(new THREE.CylinderGeometry(radius, radius, high, 28), material, 0, y + high / 2, 0);
  ring(0.43, 0.14, 0);
  ring(0.37, 2.3, 0.14);
  // the joints between the tiles
  for (let i = 1; i < 8; i++) ring(0.3725, 0.012, 0.14 + i * 0.287, white);
  const painted = indoorPaint(house.name, band, { roughness: 0.2 });
  ring(0.376, 0.05, 1.27, painted);
  ring(0.376, 0.05, 2.2, painted);
  ring(0.42, 0.07, 2.44);
  ring(0.45, 0.06, 2.51);
  ring(0.33, 0.1, 2.57);
  for (const e of [-1, 1]) box(0.15, 0.34, 0.03, brass, e * 0.078, 0.62, 0.375);
  box(0.36, 0.4, 0.02, soot, 0, 0.59, 0.362);
  box(0.9, 0.015, 0.8, indoorPaint(house.name, '#8d8f8c', { metalness: 0.3 }), 0, 0.004, 0.2);
  block(0.55, 0.55);
}

/**
 * A grand piano with its lid open, and a stool.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of the keys
 * @param {number} Z - the middle of the keys
 * @param {number} turn - radians: where the player sits
 */
export function placeGrandPiano(house, X, Z, turn) {
  const { brass, white, mahogany } = manorPaint(house);
  const black = indoorPaint(house.name, '#17161a', { roughness: 0.18 });
  const { add, box, block } = standHere(house, X, Z, turn);
  const outline = new THREE.Shape();
  outline.moveTo(-0.72, 0);
  outline.lineTo(0.72, 0);
  outline.lineTo(0.72, 0.75);
  outline.bezierCurveTo(0.7, 1.15, 0.12, 1.1, 0.05, 1.55);
  outline.bezierCurveTo(0, 1.95, -0.62, 1.98, -0.72, 1.6);
  outline.lineTo(-0.72, 0);
  const flat = (depth, lean = 0) => {
    const geometry = new THREE.ExtrudeGeometry(outline, { depth, bevelEnabled: false });
    geometry.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
    if (lean) {
      // the lid is hinged on the long straight side
      geometry.applyMatrix4(new THREE.Matrix4().makeTranslation(0.72, 0, 0));
      geometry.applyMatrix4(new THREE.Matrix4().makeRotationZ(lean));
      geometry.applyMatrix4(new THREE.Matrix4().makeTranslation(-0.72, 0, 0));
    }
    return geometry;
  };
  add(flat(0.3), black, 0, 0.62, -0.12);
  add(flat(0.02, 0.62), black, 0, 0.94, -0.12);
  box(1.44, 0.1, 0.3, black, 0, 0.62, 0.02);
  box(1.24, 0.03, 0.16, white, 0, 0.72, 0.07);
  for (let i = 0; i < 24; i++)
    if (i % 7 != 2 && i % 7 != 6) box(0.018, 0.02, 0.09, black, -0.58 + i * 0.0505, 0.745, 0.035);
  box(0.66, 0.24, 0.02, black, 0, 0.93, -0.18);
  for (const [u, v] of [
    [-0.6, -0.1],
    [0.6, -0.1],
    [-0.4, -1.6],
  ]) {
    add(new THREE.CylinderGeometry(0.06, 0.035, 0.62, 10), black, u, 0.31, v);
    add(new THREE.SphereGeometry(0.035, 10, 8), brass, u, 0.03, v);
  }
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 18), mahogany, 0, 0.5, 0.62);
  add(new THREE.CylinderGeometry(0.03, 0.14, 0.46, 12), mahogany, 0, 0.23, 0.62);
  block(0.85, 0.95, 0, -0.75);
}

/**
 * A chandelier of brass with candle lamps.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} [arms] - how many arms
 */
export function hangCandleCrown(house, X, Z, arms = 8) {
  const { brass, white } = manorPaint(house);
  const { height } = house.look;
  const low = height - 1.15;
  const { inner } = house;
  inner.add(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 6), brass, X, height - 0.4, Z);
  inner.add(new THREE.SphereGeometry(0.1, 16, 12), brass, X, low, Z);
  inner.add(new THREE.CylinderGeometry(0.03, 0.05, 0.4, 12), brass, X, low + 0.2, Z);
  inner.add(new THREE.CylinderGeometry(0.09, 0.05, 0.04, 14), brass, X, height - 0.02, Z);
  for (let i = 0; i < arms; i++) {
    const angle = (i * 2 * Math.PI) / arms;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const arm = new THREE.TorusGeometry(0.17, 0.011, 6, 12, Math.PI);
    arm.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI));
    inner.add(arm, brass, X + cos * 0.24, low + 0.08, Z + sin * 0.24, 0, -angle);
    const [px, pz] = [X + cos * 0.41, Z + sin * 0.41];
    inner.add(new THREE.CylinderGeometry(0.045, 0.02, 0.03, 10), brass, px, low + 0.09, pz);
    inner.add(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), white, px, low + 0.15, pz);
    inner.add(new THREE.SphereGeometry(0.022, 8, 8), lampGlobe(house.name), px, low + 0.215, pz);
  }
}

/**
 * A wooden bed with a head and a foot, made up with a cover.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of the head
 * @param {number} Z - the middle of the head
 * @param {number} turn - radians: from the head to the foot
 * @param {{wide: number, cover: string, isPainted: boolean}} [options] - width in metres, colour of the cover, and
 *   whether the wood is painted white
 */
export function placeManorBed(house, X, Z, turn, { wide = 1, cover = '#8aa0a6', isPainted = false } = {}) {
  const { mahogany, white, linen } = manorPaint(house);
  const wood = isPainted ? white : mahogany;
  const cloth = indoorPaint(house.name, cover, { roughness: 1 });
  const { box, block } = standHere(house, X, Z, turn);
  const long = 2.05;
  box(wide + 0.08, 1.05, 0.06, wood, 0, 0, 0.03);
  box(wide - 0.1, 0.12, 0.07, wood, 0, 1.03, 0.03);
  box(wide + 0.08, 0.68, 0.06, wood, 0, 0, long - 0.03);
  for (const e of [-1, 1]) box(0.04, 0.26, long - 0.1, wood, e * (wide / 2 + 0.01), 0.2, long / 2);
  box(wide - 0.03, 0.26, long - 0.16, linen, 0, 0.28, long / 2);
  box(wide + 0.05, 0.13, long - 0.75, cloth, 0, 0.47, long / 2 + 0.3);
  const count = wide > 1.3 ? 2 : 1;
  for (let i = 0; i < count; i++)
    box((wide - 0.18) / count, 0.12, 0.42, linen, ((i + 0.5) / count - 0.5) * (wide - 0.08), 0.53, 0.33);
  block(wide / 2 + 0.15, long / 2 + 0.05, 0, long / 2);
}

/**
 * A tall cupboard with two doors.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of its back
 * @param {number} Z - the middle of its back
 * @param {number} turn - radians
 * @param {{wide: number, high: number, colour: string}} [options] - size in metres, and colour
 */
export function placeManorCupboard(house, X, Z, turn, { wide = 1.3, high = 2, colour = '#5b3222' } = {}) {
  const wood = indoorPaint(house.name, colour, { roughness: 0.5 });
  const { brass } = manorPaint(house);
  const { box, block } = standHere(house, X, Z, turn);
  box(wide, high, 0.55, wood, 0, 0.06, 0.29);
  box(wide + 0.1, 0.08, 0.62, wood, 0, high + 0.05, 0.31);
  box(wide - 0.1, 0.06, 0.5, wood, 0, 0, 0.29);
  for (const e of [-1, 1]) {
    for (const [y, tall] of [
      [0.2, high * 0.36],
      [0.3 + high * 0.36, high * 0.52],
    ])
      box(wide / 2 - 0.16, tall, 0.025, wood, (e * wide) / 4, y, 0.57);
    box(0.025, 0.09, 0.03, brass, e * 0.05, high * 0.48, 0.585);
  }
  block(wide / 2 + 0.12, 0.42, 0, 0.3);
}

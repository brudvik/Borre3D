/**
 * @file What stands in the church on Bastøy: pews, a red carpet, the altar under the south window, the pulpit, a small
 * organ, and a chandelier. It follows photos in Statsbygg's protection plan, taken long after 1964.
 */
import { lampGlobe } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { turned, tube } from '../church/rooms/church-shapes.js';
import { hangPicture, placeBench, placeTable, standHere } from '../indoors/furniture.js';
import { CHURCH_HALL } from './church-hall.js';

/** The pews: the first of them, metres between them, how many, and where they start and end across the room. */
const PEW_BLOCK = { first: -10.4, pitch: 0.94, count: 18, z0: 0.55, z1: 2.95 };

/** Black figures on white, one after the other. */
const hymnBoard = (numbers) =>
  canvasTexture(256, 384, (c) => {
    c.fillStyle = '#1f2321';
    c.fillRect(0, 0, 256, 384);
    c.fillStyle = '#e6dfc8';
    c.font = 'bold 74px Georgia, serif';
    c.textAlign = 'center';
    numbers.forEach((number, i) => c.fillText(number, 128, 92 + i * 92));
  });

/**
 * Two blocks of pews, with the carpet between them.
 *
 * @param {Object} house - from createOpenHouse
 */
function placeChurchPews(house) {
  const { floor, chancel } = CHURCH_HALL;
  const { first, pitch, count, z0, z1 } = PEW_BLOCK;
  const { inner } = house;
  const wood = house.paint('#7a4f30', { roughness: 0.55 });
  const [middle, length] = [(z0 + z1) / 2, z1 - z0];
  for (const e of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const X = first + i * pitch;
      inner.box(0.4, 0.04, length, wood, X, floor + 0.43, e * middle);
      inner.box(0.03, 0.34, length, wood, X + 0.24, floor + 0.52, e * middle, 0, 0, -0.12);
      inner.box(0.16, 0.025, length, wood, X + 0.36, floor + 0.76, e * middle);
      for (const z of [z0, z1]) {
        inner.box(0.5, 0.45, 0.05, wood, X + 0.02, floor, e * z);
        inner.box(0.12, 0.92, 0.055, wood, X + 0.25, floor, e * z);
        inner.box(0.17, 0.05, 0.07, wood, X + 0.25, floor + 0.92, e * z);
      }
      if ((i + e) % 3 == 0)
        inner.box(0.1, 0.03, 0.15, house.paint('#26221f'), X + 0.36, floor + 0.785, e * (middle + 0.4));
    }
    const half = ((count - 1) * pitch) / 2;
    house.block(first + half + 0.08, e * middle, half + 0.42, length / 2 + 0.12, floor);
  }
  const red = house.paint('#8c2f2a', { roughness: 1 });
  inner.box(27.4, 0.012, 0.9, red, chancel.x + 13.8, floor + 0.02, 0);
}

/**
 * The altar with its cloth, the panel behind it, and the rail in front.
 *
 * @param {Object} house - from createOpenHouse
 */
function placeAltar(house) {
  const { x0, chancel } = CHURCH_HALL;
  const { inner } = house;
  const floor = CHURCH_HALL.floor + chancel.height;
  const dark = house.paint('#453f3c', { roughness: 0.6 });
  const black = house.paint('#211f1e');
  const linen = house.paint('#eeeae0');
  const brass = house.paint('#b2924c', { metalness: 0.7, roughness: 0.35 });
  const panel = (X, z, w, h) => {
    inner.box(0.06, h, w, dark, X, floor, z);
    inner.box(0.1, 0.07, w + 0.06, dark, X, floor + h, z);
  };
  panel(x0 + 0.06, 0, 4.5, 1);
  for (let i = -5; i <= 5; i++) inner.box(0.03, 0.66, 0.26, black, x0 + 0.1, floor + 0.16, i * 0.39);
  const X = -14.2;
  inner.box(0.85, 0.95, 2.1, dark, X, floor, 0);
  for (let i = -3; i <= 3; i++) inner.box(0.03, 0.5, 0.2, black, X + 0.43, floor + 0.2, i * 0.28);
  inner.box(0.92, 0.03, 2.3, linen, X, floor + 0.95, 0);
  inner.box(0.012, 0.24, 2.3, linen, X + 0.46, floor + 0.73, 0);
  for (const e of [-1, 1]) inner.box(0.92, 0.5, 0.012, linen, X, floor + 0.48, e * 1.15);
  inner.box(0.05, 0.55, 0.05, brass, X - 0.2, floor + 0.98, 0);
  inner.box(0.05, 0.05, 0.32, brass, X - 0.2, floor + 1.32, 0);
  const stick = turned([
    [0.09, 0],
    [0.03, 0.04],
    [0.045, 0.14],
    [0.02, 0.2],
    [0.05, 0.28],
  ]);
  for (const e of [-1, 1]) {
    inner.add(stick.clone(), brass, X - 0.15, floor + 0.98, e * 0.72);
    inner.add(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 8), linen, X - 0.15, floor + 1.39, e * 0.72);
    inner.add(
      new THREE.SphereGeometry(0.13, 10, 8),
      house.paint('#c9b03e'),
      X - 0.05,
      floor + 1.22,
      e * 0.38,
    );
    inner.add(new THREE.CylinderGeometry(0.05, 0.035, 0.15, 10), brass, X - 0.05, floor + 1.05, e * 0.38);
  }
  inner.box(0.2, 0.03, 0.3, black, X + 0.15, floor + 0.99, 0.05, 0, 0, 0.2);
  house.block(X - 0.3, 0, 0.75, 1.3, floor - chancel.height);
  // the rail, open in the middle
  for (const e of [-1, 1]) {
    inner.box(0.16, 0.07, 1.5, dark, -13, floor + 0.68, e * 1.35);
    inner.box(0.3, 0.14, 1.5, house.paint('#6e2f3a', { roughness: 1 }), -12.75, floor, e * 1.35);
    for (let i = 0; i < 6; i++) inner.box(0.05, 0.68, 0.05, dark, -13, floor, e * (0.68 + i * 0.27));
    house.block(-12.95, e * 1.35, 0.25, 0.8, floor - chancel.height);
  }
}

/**
 * The pulpit in the west, with dark panels and pointed arches.
 *
 * @param {Object} house - from createOpenHouse
 */
function placePulpit(house) {
  const { chancel } = CHURCH_HALL;
  const floor = CHURCH_HALL.floor + chancel.height;
  const dark = house.paint('#453f3c', { roughness: 0.6 });
  const black = house.paint('#1f1d1c');
  const { box, block } = standHere(house, -12.95, -3.9, Math.PI / 2, floor);
  box(1.05, 0.35, 0.95, dark, 0, 0, 0);
  for (const e of [-1, 1]) box(0.06, 1.05, 0.95, dark, e * 0.5, 0.35, 0);
  box(1.05, 1.05, 0.06, dark, 0, 0.35, 0.46);
  for (const u of [-0.26, 0.26]) box(0.36, 0.7, 0.03, black, u, 0.52, 0.49);
  box(1.15, 0.06, 0.24, dark, 0, 1.4, 0.44);
  box(0.62, 0.55, 0.01, house.paint('#2f5a4a', { roughness: 1 }), 0, 0.92, 0.565);
  block(0.6, 0.55);
}

/**
 * A small organ in a case with pinnacles, in the east.
 *
 * @param {Object} house - from createOpenHouse
 */
function placeChurchOrgan(house) {
  const { chancel } = CHURCH_HALL;
  const floor = CHURCH_HALL.floor + chancel.height;
  const dark = house.paint('#4b4440', { roughness: 0.6 });
  const pale = house.paint('#a9a396');
  const { box, add, block } = standHere(house, -13.9, 4.35, Math.PI, floor);
  box(2, 1, 0.75, dark, 0, 0, 0);
  box(2.1, 0.06, 0.85, dark, 0, 1, 0);
  box(1.2, 0.05, 0.3, house.paint('#ece8da', { roughness: 0.4 }), 0, 0.78, 0.46);
  box(1.3, 0.05, 0.34, dark, 0, 0.72, 0.46);
  const pipe = house.paint('#b9bbb5', { metalness: 0.6, roughness: 0.35 });
  for (const u of [-0.98, -0.33, 0.33, 0.98]) {
    box(0.1, 1.75, 0.5, dark, u, 1.05, -0.08);
    add(new THREE.ConeGeometry(0.09, 0.4, 4), pale, u, 3, -0.08);
  }
  for (const u of [-0.655, 0, 0.655]) {
    const tall = u ? 1.2 : 1.45;
    for (let i = -2; i <= 2; i++) {
      const h = tall - Math.abs(i) * 0.12;
      add(new THREE.CylinderGeometry(0.045, 0.045, h, 10), pipe, u + i * 0.102, 1.1 + h / 2, 0.05);
    }
    add(new THREE.ConeGeometry(0.36, 0.45, 4), dark, u, 2.95, -0.08);
  }
  box(1.96, 1.75, 0.06, house.paint('#26221f'), 0, 1.05, -0.3);
  block(1.1, 0.6);
  placeBench(house, -13.9, 3.35, 0, 1.1, { floor });
}

/**
 * A chandelier of brass, with candles on curved arms.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 */
function hangChandelier(house, X) {
  const { inner } = house;
  const brass = house.paint('#b2924c', { metalness: 0.75, roughness: 0.3 });
  const y = CHURCH_HALL.floor + 3.2;
  const stem = turned([
    [0.02, 0],
    [0.12, 0.08],
    [0.16, 0.18],
    [0.1, 0.3],
    [0.035, 0.4],
    [0.08, 0.55],
    [0.03, 0.68],
    [0.05, 0.85],
    [0.015, 1],
  ]);
  inner.add(stem, brass, X, y, 0);
  inner.box(0.015, 11.2 - y - 1, 0.015, brass, X, y + 1, 0);
  for (const [arms, radius, from] of [
    [8, 0.62, 0.22],
    [6, 0.4, 0.6],
  ])
    for (let i = 0; i < arms; i++) {
      const turn = (2 * Math.PI * (i + from)) / arms;
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      const at = (r, h) => [X + cos * r, y + from + h, sin * r];
      inner.add(
        tube([at(0.05, 0), at(radius * 0.55, -0.12), at(radius, 0.02), at(radius, 0.1)], 0.012),
        brass,
        0,
        0,
        0,
      );
      const [a, b, c] = at(radius, 0.12);
      inner.add(new THREE.CylinderGeometry(0.045, 0.02, 0.03, 10), brass, a, b, c);
      inner.add(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), house.paint('#eeeae0'), a, b + 0.07, c);
      inner.add(new THREE.SphereGeometry(0.018, 8, 6), lampGlobe(house.name), a, b + 0.145, c);
    }
}

/**
 * Furnishes the church.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishChurchHall(house) {
  const { floor, half, posts } = CHURCH_HALL;
  placeChurchPews(house);
  placeAltar(house);
  placePulpit(house);
  placeChurchOrgan(house);
  hangChandelier(house, -9.8);
  hangChandelier(house, 0);
  const size = { width: 0.42, height: 0.62, y: 1.75, frame: '#2a2522' };
  hangPicture(house, posts[0] + 0.12, 3.2, Math.PI / 2, hymnBoard(['366', '214', '268', '99']), size);
  hangPicture(house, posts[0] + 0.12, -3.2, Math.PI / 2, hymnBoard(['12', '488', '701']), size);
  placeTable(house, 10.4, -3.9, 0, [1.4, 0.7, 0.76], { colour: '#6a4428', floor });
  for (let i = 0; i < 5; i++)
    house.inner.box(0.14, 0.05 + i * 0.03, 0.2, house.paint('#26221f'), 9.95 + i * 0.22, floor + 0.76, -3.9);
  for (const X of [9.6, 13]) placeBench(house, X, half - 0.3, Math.PI, 1.8, { floor });
}

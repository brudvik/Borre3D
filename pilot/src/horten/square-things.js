/**
 * @file The small things around Torget and in Lystlunden: the kiosk, the war memorial, the bust with its flower bed,
 * and the music pavilion.
 *
 * Places and sizes of the kiosk and the pavilion are from the aerial photo of 1954; what they looked like is assumed.
 */
import { signTexture } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { addHippedRoof } from '../houses/roofs.js';
import { shopGlass } from '../houses/shop-display.js';
import { startHouse } from './drawn-house.js';
import { STONE } from '../shading/masonry.js';

/** Granite. */
const GRANITE = paint('#8f8c86', { kind: STONE.granite });

/** Bronze that has darkened. */
const BRONZE = paint('#3f4438', { metalness: 0.45, roughness: 0.55 });

/** A kiosk with counters on two sides. */
function buildSquareKiosk() {
  const house = startHouse('HORTEN-056');
  const { build, length, width, eaves, ridge, trim, deep } = house;
  const boards = paint('#d9cda6', { kind: 1 });
  build.box(length, deep + 1, width, boards, 0, -deep, 0);
  build.box(length - 0.12, eaves - 1, width - 0.12, shopGlass('food'), 0, 1, 0);
  for (const X of [-1, -0.33, 0.33, 1])
    for (const Z of [-1, 1])
      build.box(0.12, eaves - 0.9, 0.12, trim, (X * (length - 0.1)) / 2, 0.95, (Z * (width - 0.1)) / 2);
  for (const Z of [-1, 1]) build.box(length, 0.06, 0.45, trim, 0, 0.98, Z * (width / 2 + 0.15));
  build.box(length + 0.04, 0.5, width + 0.04, trim, 0, eaves - 0.5, 0);
  addHippedRoof({
    ...{ ...house, overhang: 0.6, gutterMat: paint('#5b534b') },
    slope: (ridge - eaves) / (width / 2),
  });
  const sign = standardMaterial({
    map: signTexture('KIOSK', '#7a2f27', '#f1e7cd', 512, 96, '600 66px Georgia,serif', '#f1e7cd'),
  });
  for (const side of [-1, 1])
    build.add(
      new THREE.PlaneGeometry(2.6, 0.44),
      sign,
      0,
      eaves - 0.78,
      side * (width / 2 + 0.03),
      0,
      side > 0 ? 0 : Math.PI,
    );
  build.obstruct(0, 0, length / 2 + 0.3, width / 2 + 0.3);
}

/** «Appell»: a woman of bronze who calls out, on a plinth between two plates with names. */
function buildAppell() {
  const { build } = startHouse('HORTEN-032');
  build.box(3.8, 1.2, 2.4, GRANITE, 0, -1.1, 0);
  build.box(1.1, 1.5, 1.1, GRANITE, 0, 0.1, 0);
  for (const X of [-1.4, 1.4]) {
    build.box(0.9, 1.1, 0.24, GRANITE, X, 0.1, 0.3);
    build.box(0.74, 0.86, 0.03, paint('#55524d', { roughness: 0.5 }), X, 0.24, 0.43);
  }
  const text = standardMaterial({
    map: signTexture('ALT FOR NORGE', '#8f8c86', '#3a3835', 512, 96, '600 54px Georgia,serif'),
  });
  build.add(new THREE.PlaneGeometry(0.95, 0.18), text, 0, 1.2, 0.56);
  const outline = [
    [0.3, 0],
    [0.27, 0.35],
    [0.2, 0.75],
    [0.21, 0.95],
    [0.15, 1.12],
    [0.2, 1.38],
    [0.17, 1.5],
    [0.06, 1.55],
    [0.055, 1.62],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  build.add(new THREE.LatheGeometry(outline, 16), BRONZE, 0, 1.6, 0);
  build.add(new THREE.SphereGeometry(0.12, 14, 10), BRONZE, 0, 3.32, 0.02);
  build.add(new THREE.SphereGeometry(0.075, 10, 8), BRONZE, 0, 3.27, -0.1);
  // one arm lifted to the mouth, and the other along the body
  build.add(new THREE.CylinderGeometry(0.045, 0.05, 0.4, 8), BRONZE, 0.23, 2.98, 0.06, 0.5, 0, 0.5);
  build.add(new THREE.CylinderGeometry(0.04, 0.045, 0.34, 8), BRONZE, 0.2, 3.14, 0.18, 0.6, 0, -0.7);
  build.add(new THREE.CylinderGeometry(0.045, 0.05, 0.75, 8), BRONZE, -0.25, 2.72, 0, 0, 0, -0.12);
  build.obstruct(0, 0, 2, 1.3);
}

/** A dark bust on a plinth, with a low wall and a bed of red, white and pink flowers. */
function buildBust() {
  const { build } = startHouse('HORTEN-058');
  const random = createRandom(58);
  build.box(5.2, 1.15, 0.35, GRANITE, 0, -0.7, 0.9);
  build.box(0.8, 1.7, 0.7, GRANITE, 0, -0.1, 0.1);
  build.box(1, 0.6, 0.9, GRANITE, 0, -0.4, 0.1);
  build.add(new THREE.SphereGeometry(0.34, 16, 10, 0, 7, 0, 1.6), BRONZE, 0, 1.6, 0.1);
  build.add(new THREE.CylinderGeometry(0.1, 0.13, 0.2, 10), BRONZE, 0, 1.98, 0.1);
  build.add(new THREE.SphereGeometry(0.17, 14, 12), BRONZE, 0, 2.2, 0.12);
  build.box(5, 0.5, 1.5, paint('#4b3a2b'), 0, -0.36, 1.8);
  const [leaf, ...petals] = ['#4d6b35', '#b3352f', '#efece2', '#d98a9c'].map((colour) => paint(colour));
  for (let i = 0; i < 150; i++) {
    const [X, Z] = [(random() - 0.5) * 4.7, 1.8 + (random() - 0.5) * 1.3];
    const high = 0.12 + random() * 0.14;
    build.box(0.16, high, 0.16, leaf, X, 0.12, Z, 0, random() * 3, 0);
    build.box(
      0.11,
      0.07,
      0.11,
      petals[Math.floor((X + 2.4) * 1.3 + random()) % 3] ?? petals[0],
      X,
      0.12 + high,
      Z,
      0,
      random() * 3,
      0,
    );
  }
  build.obstruct(0, 1.2, 2.7, 1.4);
}

/** The music pavilion: a floor with eight posts and a pointed roof. */
function buildMusicPavilion() {
  const { build, length, eaves, trim, deep } = startHouse('HORTEN-057');
  const radius = length / 2;
  const eight = (top, bottom, high, mat, Y) =>
    build.add(new THREE.CylinderGeometry(top, bottom, high, 8), mat, 0, Y, 0, 0, Math.PI / 8);
  eight(radius, radius, deep + 0.9, paint('#d8d3c2', { kind: 1 }), 0.9 - (deep + 0.9) / 2);
  eight(radius + 0.12, radius + 0.12, 0.12, trim, 0.94);
  for (let i = 0; i < 8; i++) {
    const turn = (Math.PI * i) / 4;
    const [X, Z] = [Math.cos(turn) * (radius - 0.25), Math.sin(turn) * (radius - 0.25)];
    build.box(0.18, eaves - 0.9, 0.18, trim, X, 1, Z, 0, -turn, 0);
    if (i == 2) continue; // the way in
    const middle = turn + Math.PI / 8;
    const reach = (radius - 0.25) * Math.cos(Math.PI / 8);
    for (const Y of [1.35, 1.9])
      build.box(
        0.07,
        0.08,
        2 * (radius - 0.25) * Math.sin(Math.PI / 8),
        trim,
        Math.cos(middle) * reach,
        Y,
        Math.sin(middle) * reach,
        0,
        -middle,
        0,
      );
  }
  eight(radius + 0.35, radius + 0.35, 0.3, trim, eaves + 0.12);
  eight(0.35, radius + 0.7, 2.1, paint('#7c7f78', { kind: 3 }), eaves + 1.3);
  eight(0.05, 0.38, 0.9, trim, eaves + 2.8);
  build.obstruct(0, 0, radius, radius);
}

/**
 * Builds them all.
 */
export function buildSquareThings() {
  buildSquareKiosk();
  buildAppell();
  buildBust();
  buildMusicPavilion();
}

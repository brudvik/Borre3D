/**
 * @file The small things around Torget and in Lystlunden: the kiosk, the tub of flowers by the fountain and the
 * music pavilion.
 *
 * The kiosk is from aerial photos of 1964. The place of the pavilion is from the photo of 1954, and what it looked like
 * from a colour photo of 1958.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { shopGlass, windowPicturePane } from '../houses/shop-display.js';
import { startHouse } from './drawn-house.js';
import { STONE } from '../shading/masonry.js';

/** The kiosk by Storgata: upright boards in yellow and cream, a flat roof, and one hatch towards the square. */
function buildSquareKiosk() {
  const house = startHouse('HORTEN-061');
  const { build, length, width, eaves, trim, deep, wallMat, roofMat } = house;
  build.box(length, deep + eaves, width, wallMat, 0, -deep, 0);
  build.box(length + 1, 0.16, width + 1, trim, 0, eaves, 0);
  build.box(length + 0.9, 0.04, width + 0.9, roofMat, 0, eaves + 0.16, 0);
  const front = width / 2;
  // every second board is cream, on all four sides
  const cream = paint('#eee7d3', { kind: 1 });
  for (const side of [-1, 1]) {
    for (let X = 0.3 - length / 2; X < length / 2; X += 0.6)
      build.box(0.3, eaves - 0.2, 0.03, cream, X + 0.15, 0.15, side * (width / 2 + 0.005));
    for (let Z = 0.25 - width / 2; Z < width / 2; Z += 0.52)
      build.box(0.03, eaves - 0.2, 0.26, cream, side * (length / 2 + 0.005), 0.15, Z + 0.13);
  }
  build.box(length + 0.08, 0.16, width + 0.08, paint('#6f6a60'), 0, 0, 0);
  build.box(length - 1, 1.05, 0.06, trim, 0, 1, front + 0.02);
  const hatch = windowPicturePane(length - 1.16, 0.9, [61, 0, 0]);
  build.add(hatch, shopGlass('tobacco'), 0, 1.53, front + 0.06);
  build.box(length - 0.9, 0.05, 0.4, trim, 0, 0.98, front + 0.16);
  build.box(0.8, 1.95, 0.05, paint('#6b4a35', { kind: 1 }), 0.5, 0.05, -front - 0.01);
  build.obstruct(0, 0, length / 2 + 0.2, width / 2 + 0.2);
}

/** A tub of pale concrete with red, white and pink flowers. */
function plantFlowerTub() {
  const { build, length } = startHouse('HORTEN-058');
  const random = createRandom(58);
  const radius = length / 2;
  const tub = [
    [radius - 0.2, -0.35],
    [radius - 0.2, 0],
    [radius - 0.12, 0.06],
    [radius, 0.46],
    [radius - 0.09, 0.46],
    [radius - 0.12, 0.38],
    [0, 0.42],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  build.add(new THREE.LatheGeometry(tub, 28), paint('#b9b5aa', { roughness: 0.9 }), 0, 0, 0);
  build.add(new THREE.CircleGeometry(radius - 0.1, 24), paint('#4a3a2c'), 0, 0.43, 0, -Math.PI / 2);
  const colours = ['#4d6b35', '#5d7c3f', '#b3352f', '#efece2', '#d98a9c'];
  const [dark, pale, ...petals] = colours.map((colour) => paint(colour, { side: 2 }));
  for (let i = 0; i < 420; i++) {
    const [out, turn] = [Math.sqrt(random()) * (radius - 0.06), random() * Math.PI * 2];
    const [X, Z] = [Math.cos(turn) * out, Math.sin(turn) * out];
    const top = 0.44 + (1 - (out / radius) ** 2) * 0.26 + random() * 0.08;
    const isFlower = i % 3 == 0;
    const shape = isFlower
      ? new THREE.IcosahedronGeometry(0.035 + random() * 0.02, 0)
      : new THREE.CircleGeometry(0.075, 5).rotateX(-0.6 - random());
    const colour = isFlower ? petals[Math.floor(random() * 3)] : i % 2 ? dark : pale;
    build.add(shape, colour, X, top + (isFlower ? 0.05 : 0), Z, 0, random() * 6);
  }
  build.obstruct(0, 0, radius, radius);
}

/** The music pavilion: eight posts on a high floor with a parapet, under a dome of slates. */
function buildMusicPavilion() {
  const { build, length, eaves, ridge, trim, deep } = startHouse('HORTEN-057');
  const radius = length / 2;
  const [parapet, floor] = [1.85, 0.95];
  const wall = paint('#d9d5c8', { kind: 1, side: 2 });
  const eight = (top, bottom, high, mat, Y, isOpen = false) =>
    build.add(...[new THREE.CylinderGeometry(top, bottom, high, 8, 1, isOpen), mat, 0, Y, 0, 0, Math.PI / 8]);
  eight(radius - 0.1, radius - 0.1, deep + floor, paint('#8f8c86', { kind: STONE.hewn }), (floor - deep) / 2);
  eight(radius, radius, parapet - 0.35, wall, (parapet + 0.35) / 2, true);
  eight(radius - 0.08, radius - 0.08, parapet - 0.35, wall, (parapet + 0.35) / 2, true);
  const side = 2 * radius * Math.sin(Math.PI / 8);
  const reach = radius * Math.cos(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const turn = (Math.PI * i) / 4;
    const [X, Z] = [Math.cos(turn) * (radius - 0.06), Math.sin(turn) * (radius - 0.06)];
    build.box(0.2, eaves - parapet, 0.2, trim, X, parapet, Z, 0, -turn);
    const middle = turn + Math.PI / 8;
    const [east, south] = [Math.cos(middle) * reach, Math.sin(middle) * reach];
    build.box(0.16, 0.09, side + 0.06, trim, east, parapet, south, 0, -middle);
    build.box(0.22, 0.3, side + 0.1, trim, east, eaves - 0.3, south, 0, -middle);
  }
  const dome = new THREE.SphereGeometry(1, 8, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  dome.scale(radius + 0.35, ridge - eaves, radius + 0.35);
  const facets = dome.toNonIndexed();
  facets.computeVertexNormals();
  build.add(facets, paint('#8d9296', { kind: 3, side: 2 }), 0, eaves, 0);
  eight(0.12, 0.3, 0.35, trim, ridge + 0.1);
  build.obstruct(0, 0, radius, radius);
}

/**
 * Builds them all.
 */
export function buildSquareThings() {
  buildSquareKiosk();
  plantFlowerTub();
  buildMusicPavilion();
}

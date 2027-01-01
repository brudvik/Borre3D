/**
 * @file The oldest things in the navy museum, of stone and iron.
 */
import { tube, turned } from '../../church/rooms/church-shapes.js';
import { hangPicture } from '../../indoors/furniture.js';
import { signPicture } from './museum-pictures.js';

/**
 * The stone from Carthage, the fire basket of 1656 from Lindesnes, and an old gun on its carriage.
 *
 * @param {Object} house - from createOpenHouse
 */
export function showOldThings(house) {
  const build = house.inner;
  const { floor } = house.look;
  const marble = house.paint('#b9b09c', { roughness: 0.85 });
  const iron = house.paint('#2d2b29', { side: 2, roughness: 0.75 });
  const wood = house.paint('#6a4a30', { kind: 1 });
  const drum = Array.from({ length: 41 }, (_, i) => [0.46 + (i % 2 ? 0.02 : -0.02), i]);
  const shape = new THREE.Shape(
    drum.map(
      ([radius, i]) =>
        new THREE.Vector2(radius * Math.cos((i * Math.PI) / 20), radius * Math.sin((i * Math.PI) / 20)),
    ),
  );
  const column = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2);
  build.box(1.2, 0.12, 1.2, wood, 110.2, floor, 4.6);
  build.add(column, marble, 110.2, floor + 0.12, 4.6);
  house.block(110.2, 4.6, 0.75, 0.75, floor);
  const stone = signPicture(['Søylestykke fra Kartago'], [384, 64]);
  hangPicture(house, 110.2, 5.22, 0, stone, { width: 0.4, height: 0.07, y: 0.03 });
  // the basket for a fire of coal
  const basket = [109.6, -4.9];
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6;
    const at = (radius, y) => [basket[0] + radius * Math.cos(t), floor + y, basket[1] + radius * Math.sin(t)];
    build.add(tube([at(0.16, 0.75), at(0.27, 0.95), at(0.34, 1.45)], 0.014, 5, 6), iron, 0, 0, 0);
  }
  for (const [radius, y] of [
    [0.17, 0.76],
    [0.29, 1.05],
    [0.34, 1.44],
  ])
    build.add(
      new THREE.TorusGeometry(radius, 0.018, 6, 24).rotateX(Math.PI / 2),
      iron,
      basket[0],
      floor + y,
      basket[1],
    );
  build.add(new THREE.CylinderGeometry(0.035, 0.05, 0.76, 10), iron, basket[0], floor + 0.38, basket[1]);
  build.box(0.5, 0.05, 0.5, iron, basket[0], floor, basket[1]);
  house.block(...basket, 0.5, 0.5, floor);
  // a muzzle-loader from the days of sail
  const [X, Z] = [116.9, 3.6];
  const barrel = [
    [0.06, -0.14],
    [0.03, -0.08],
    [0.15, -0.02],
    [0.17, 0.02],
    [0.155, 0.5],
    [0.13, 0.55],
    [0.1, 1.45],
    [0.13, 1.52],
    [0.12, 1.6],
    [0.05, 1.6],
    [0.05, 1.3],
  ];
  build.add(
    turned(barrel, 20)
      .rotateZ(-Math.PI / 2)
      .translate(-0.6, 0, 0),
    iron,
    X,
    floor + 0.66,
    Z,
  );
  for (const e of [-1, 1]) {
    build.box(1.2, 0.2, 0.09, wood, X - 0.1, floor + 0.2, Z + e * 0.2);
    build.box(0.75, 0.22, 0.09, wood, X + 0.1, floor + 0.38, Z + e * 0.2);
    for (const u of [-0.5, 0.35]) {
      const wheel = new THREE.CylinderGeometry(0.15, 0.15, 0.09, 18).rotateX(Math.PI / 2);
      build.add(wheel, wood, X + u, floor + 0.15, Z + e * 0.31);
    }
  }
  for (const u of [-0.5, 0.35]) build.box(0.1, 0.1, 0.7, wood, X + u, floor + 0.12, Z);
  house.block(X, Z, 1, 0.6, floor);
}

/**
 * @file A Sikorsky H-19, as the factory overhauled for the air force. Its measures are those of the type: 12.8 metres
 * long and a rotor of 16.2 metres. The colours are assumed.
 */
import { standHere } from '../../indoors/furniture.js';
import { aircraftBody, aircraftWing, propeller, roundel, standWheel } from './aircraft-shapes.js';

/** The body, from the tail to the nose: X, height of the middle, half the width, half the height, and how square. */
const H19_BODY = [
  [-8.6, 2.95, 0.14, 0.2],
  [-6, 2.62, 0.26, 0.32],
  [-3.4, 2.3, 0.46, 0.58, 3],
  [-2.5, 2.02, 0.78, 1.0, 3.4],
  [-1.4, 1.84, 0.94, 1.28, 4],
  [0.7, 1.8, 0.96, 1.35, 4],
  [1.7, 1.78, 0.96, 1.33, 3.6],
  [2.35, 1.6, 0.92, 1.12, 3],
  [2.95, 1.38, 0.8, 0.86, 2.6],
  [3.35, 1.26, 0.56, 0.56, 2.3],
  [3.5, 1.22, 0.22, 0.22, 2],
];

/** The windows of the cockpit: the part of the body that they cover. */
const H19_COCKPIT = [
  [1.05, 1.8, 0.96, 1.35, 4],
  [1.7, 1.78, 0.96, 1.33, 3.6],
  [2.28, 1.62, 0.925, 1.14, 3.05],
];

/**
 * Puts a helicopter on the floor, with its nose along the direction.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn in radians
 * @param {{isStripped: boolean}} [options] - is its rotor off, and its nose open, so that the engine shows?
 */
export function standHelicopter(house, [X, Z, turn], { isStripped = false } = {}) {
  const stand = standHere(house, X, Z, turn);
  const skin = house.paint('#a9aea9', { roughness: 0.45, side: 2 });
  const dark = house.paint('#4b5250', { roughness: 0.6, side: 2 });
  const glass = house.paint('#22313a', { roughness: 0.15, side: 2 });
  const looks = { tyre: house.paint('#25272a'), hub: house.paint('#c2c4bf', { roughness: 0.5 }) };
  const put = (geometry, material) => stand.add(geometry, material, 0, 0, 0);
  put(aircraftBody(H19_BODY), skin);
  // the windows of the cockpit, high up over the engine, with their posts
  for (const [from, to] of [
    [0.12, 0.72],
    [Math.PI - 0.72, Math.PI - 0.12],
  ])
    put(aircraftBody(H19_COCKPIT, { from, to, out: 0.012 }), glass);
  put(aircraftBody(H19_COCKPIT.slice(1), { from: 0.84, to: Math.PI - 0.84, out: 0.014 }), glass);
  for (const Zs of [-0.3, 0.3]) stand.box(0.6, 0.03, 0.05, skin, 2, 2.96, Zs);
  // the wide door of the cabin, and small windows
  for (const s of [-1, 1]) {
    if (s > 0) stand.box(1.45, 1.45, 0.05, dark, 0.15, 0.78, 0.95);
    for (const u of s > 0 ? [-1.2] : [-1.2, -0.4, 0.4])
      stand.box(0.42, 0.42, 0.03, glass, u, 1.75, s * 0.965);
    const mark = new THREE.PlaneGeometry(0.62, 0.62);
    if (s < 0) mark.rotateY(Math.PI);
    stand.add(mark, roundel(), -2.15, 2.1, s * 0.93);
  }
  // the pylon with the small rotor, and the two tail fins
  put(
    aircraftWing(
      [
        [-7.7, 2.75, 0, 1.25, 0.24],
        [-8.35, 4.3, 0, 0.7, 0.16],
      ],
      true,
    ),
    skin,
  );
  for (const s of [-1, 1])
    put(
      aircraftWing([
        [-6.9, 2.6, s * 0.2, 0.8, 0.08],
        [-7.1, 2.1, s * 1.15, 0.6, 0.05],
      ]),
      skin,
    );
  for (const blade of propeller(2, 1.3, 0.2, 0.5))
    stand.add(blade.rotateY(Math.PI / 2), dark, -8.65, 4.2, 0.28);
  stand.add(new THREE.CylinderGeometry(0.07, 0.07, 0.35, 12).rotateX(Math.PI / 2), dark, -8.65, 4.2, 0.15);
  // four wheels on struts
  for (const [u, reach, radius] of [
    [2.1, 0.75, 0.24],
    [-1.75, 1.65, 0.33],
  ])
    for (const s of [-1, 1]) {
      standWheel(stand, [u, s * reach, radius, 0.17], looks);
      stand.box(0.08, 0.75, 0.08, dark, u, radius, s * (reach - 0.14));
      if (reach > 1) stand.box(0.08, 0.07, reach - 0.8, dark, u, 0.95, (s * (reach + 0.75)) / 2);
    }
  // the gear and the rotor on top
  put(
    aircraftBody([
      [-1.2, 3.2, 0.2, 0.15],
      [-0.5, 3.3, 0.55, 0.35],
      [0.5, 3.3, 0.5, 0.33],
      [1, 3.15, 0.2, 0.12],
    ]),
    skin,
  );
  stand.add(new THREE.CylinderGeometry(0.09, 0.14, 0.75, 14), dark, 0, 3.75, 0);
  stand.add(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 18), dark, 0, 4.08, 0);
  if (!isStripped)
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.BoxGeometry(7.4, 0.05, 0.42);
      // the blades hang a little when they are still
      blade
        .translate(4.2, 0, 0)
        .rotateZ(-0.035)
        .rotateY(0.35 + (i * 2 * Math.PI) / 3);
      stand.add(blade, dark, 0, 4.1, 0);
    }
  if (isStripped) {
    // the doors of the nose stand open, and the round engine shows
    for (const s of [-1, 1]) {
      const door = new THREE.BoxGeometry(0.95, 1.2, 0.05).translate(0.45, 0, 0);
      stand.add(door.rotateY(-s * 0.9), skin, 2.75, 1.25, s * 0.98);
    }
    stand.add(new THREE.TorusGeometry(0.5, 0.13, 10, 24).rotateY(Math.PI / 2), dark, 3.45, 1.28, 0);
    for (let i = 0; i < 9; i++) {
      const turnOf = (i * 2 * Math.PI) / 9;
      const cylinder = new THREE.CylinderGeometry(0.1, 0.1, 0.36, 10).translate(0, 0.34, 0).rotateX(turnOf);
      stand.add(cylinder, looks.hub, 3.5, 1.28, 0);
    }
  }
  const isAcross = Math.abs(Math.sin(turn)) > 0.7;
  const block = (u, half, wide) => {
    const [x, z] = stand.at(u, 0);
    house.block(x, z, isAcross ? wide : half, isAcross ? half : wide);
  };
  block(0.4, 3.1, 1.1);
}

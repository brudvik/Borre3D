/**
 * @file A Grumman Albatross, the flying boat that the factory overhauled for the air force. Its measures are those of
 * the HU-16B: 19 metres long and 29.5 metres from tip to tip. The colours are assumed.
 */
import { standHere } from '../../indoors/furniture.js';
import { aircraftBody, aircraftWing, propeller, roundel, standWheel } from './aircraft-shapes.js';

/** The hull, from the tail to the nose: X, height of the middle, half the width, half the height, and how square. */
const ALBATROSS_HULL = [
  [-9.6, 3.55, 0.12, 0.3],
  [-7.6, 3.2, 0.5, 0.75],
  [-5, 2.75, 0.95, 1.22, 2.8],
  [-2.2, 2.45, 1.2, 1.55, 3.2],
  [0.6, 2.3, 1.28, 1.72, 3.4],
  [3.4, 2.25, 1.28, 1.72, 3.2],
  [5.2, 2.28, 1.22, 1.72, 3],
  [6.3, 2.12, 1.1, 1.42, 2.8],
  [7.6, 2.0, 0.86, 1.05, 2.5],
  [8.5, 2.0, 0.62, 0.76, 2.3],
  [9.05, 2.02, 0.44, 0.5, 2],
  [9.35, 2.04, 0.22, 0.24, 2],
];

/** The windows of the cockpit. */
const ALBATROSS_COCKPIT = [
  [4.5, 2.27, 1.25, 1.72, 3.1],
  [5.2, 2.28, 1.22, 1.72, 3],
  [6.05, 2.16, 1.14, 1.5, 2.85],
];

/** Where the engines are out along the wing. */
const ENGINE_AT = 3.75;

/** Where the floats are out along the wing. */
const FLOAT_AT = 11.2;

/**
 * Builds one side: the wing, the engine with its propeller, the float and the wheel.
 *
 * @param {Object} stand - from standHere
 * @param {Object} looks - materials
 * @param {number} s - -1 or 1
 */
function buildAlbatrossSide(stand, looks, s) {
  const put = (geometry, material) => stand.add(geometry, material, 0, 0, 0);
  const { skin, dark, yellow } = looks;
  put(
    aircraftWing([
      [3.1, 4.05, 0, 4.1, 0.62],
      [3.1, 4.1, s * 5, 3.9, 0.56],
      [2.45, 4.35, s * 14, 2.3, 0.28],
      [1.9, 4.38, s * 14.7, 1.5, 0.14],
    ]),
    skin,
  );
  const Z = s * ENGINE_AT;
  const shift = (sections) => aircraftBody(sections).translate(0, 0, Z);
  put(
    shift([
      [-1.2, 4.1, 0.12, 0.12],
      [0.6, 4.1, 0.45, 0.5],
      [2.9, 4.1, 0.66, 0.7],
      [4.5, 4.1, 0.72, 0.72, 2],
      [4.95, 4.1, 0.62, 0.62, 2],
    ]),
    skin,
  );
  put(
    shift([
      [4.96, 4.1, 0.56, 0.56, 2],
      [5, 4.1, 0.54, 0.54, 2],
    ]),
    dark,
  );
  put(
    shift([
      [5, 4.1, 0.2, 0.2, 2],
      [5.35, 4.1, 0.13, 0.13, 2],
      [5.5, 4.1, 0.03, 0.03, 2],
    ]),
    looks.hub,
  );
  for (const blade of propeller(3, 1.67, 0.3, 0.6 + s * 0.4)) stand.add(blade, dark, 5.2, 4.1, Z);
  for (let i = 0; i < 3; i++) {
    const turn = 0.6 + s * 0.4 + (i * 2 * Math.PI) / 3;
    const tip = new THREE.BoxGeometry(0.06, 0.16, 0.28).translate(0, 1.58, 0).rotateX(turn);
    stand.add(tip, yellow, 5.2, 4.1, Z);
  }
  // the float under the wing, on its two struts
  const out = s * FLOAT_AT;
  const float = [
    [-1.2, 2.15, 0.08, 0.1],
    [0, 2.05, 0.3, 0.34],
    [1.6, 2, 0.34, 0.4],
    [2.8, 2.08, 0.18, 0.24],
    [3.2, 2.14, 0.04, 0.06],
  ];
  put(aircraftBody(float).translate(0, 0, out), skin);
  for (const u of [0.6, 1.9]) stand.box(0.22, 2, 0.06, skin, u, 2.3, out);
  // the wheel beside the hull
  standWheel(stand, [0.4, s * 1.72, 0.5, 0.3], looks);
  stand.box(0.14, 1.5, 0.14, dark, 0.4, 0.5, s * 1.46);
  standWheel(stand, [6.3, s * 0.22, 0.32, 0.18], looks);
  // the tailplane, and the marks
  put(
    aircraftWing([
      [-7, 4.9, 0, 2.3, 0.22],
      [-7.5, 5.05, s * 4.7, 1.4, 0.12],
    ]),
    skin,
  );
  const mark = new THREE.PlaneGeometry(1.1, 1.1);
  if (s < 0) mark.rotateY(Math.PI);
  stand.add(mark, looks.mark, -4.1, 2.75, s * 1.13);
  const above = new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2);
  stand.add(above, looks.mark, 1.2, 4.62, s * 9.4);
  for (const u of [-1.6, 1.3, 2.6])
    stand.add(new THREE.CircleGeometry(0.22, 18), looks.glass, u, 2.95, s * 1.27);
}

/**
 * Puts the flying boat on the floor on its wheels, with its nose along the direction.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn in radians
 */
export function standFlyingBoat(house, [X, Z, turn]) {
  const stand = standHere(house, X, Z, turn);
  const looks = {
    skin: house.paint('#b4b8b5', { roughness: 0.5, side: 2 }),
    dark: house.paint('#2f3435', { roughness: 0.6, side: 2 }),
    glass: house.paint('#22313a', { roughness: 0.15, side: 2 }),
    yellow: house.paint('#d1a531', { roughness: 0.6 }),
    tyre: house.paint('#25272a'),
    hub: house.paint('#c2c4bf', { roughness: 0.5 }),
    mark: roundel(),
  };
  const put = (geometry, material) => stand.add(geometry, material, 0, 0, 0);
  put(aircraftBody(ALBATROSS_HULL), looks.skin);
  put(aircraftBody(ALBATROSS_COCKPIT, { from: 0.72, to: Math.PI - 0.72, out: 0.014 }), looks.glass);
  for (const [from, to] of [
    [0.4, 0.66],
    [Math.PI - 0.66, Math.PI - 0.4],
  ])
    put(aircraftBody(ALBATROSS_COCKPIT, { from, to, out: 0.014 }), looks.glass);
  put(
    aircraftBody([
      [9.2, 2.05, 0.3, 0.3, 2],
      [9.62, 2.05, 0.28, 0.28, 2],
      [9.82, 2.05, 0.17, 0.17, 2],
      [9.88, 2.05, 0.04, 0.04, 2],
    ]),
    looks.dark,
  );
  // the tall fin, and the keel below the hull
  put(
    aircraftWing(
      [
        [-5.2, 3.6, 0, 4.3, 0.3],
        [-6.9, 5, 0, 2.9, 0.26],
        [-7.7, 7.75, 0, 1.8, 0.16],
      ],
      true,
    ),
    looks.skin,
  );
  stand.box(9, 0.1, 0.1, looks.dark, 2, 0.52, 0);
  for (const s of [-1, 1]) buildAlbatrossSide(stand, looks, s);
  const [x, z] = stand.at(0.5, 0);
  const isAcross = Math.abs(Math.sin(turn)) > 0.7;
  house.block(x, z, isAcross ? 1.9 : 8.6, isAcross ? 8.6 : 1.9);
}

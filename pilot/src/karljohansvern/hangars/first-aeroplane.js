/**
 * @file «Start» from 1912, the first aeroplane of Norway, a Rumpler Taube. Borreminne 1993, p. 21, tells that it hung
 * under the roof of the southern hangar from 1962 until 1966. Its measures and looks are those of the type.
 */
import { canvasTexture, standardMaterial } from '../../core/materials.js';
import { standHere } from '../../indoors/furniture.js';
import { aircraftBody, propeller, standWheel } from './aircraft-shapes.js';

/** Half the wing seen from above: metres from the middle, and metres ahead. The tip bends back like that of a bird. */
const DOVE_WING = [
  [0.35, 1.15],
  [2.5, 1.2],
  [5, 1.05],
  [6.3, 0.6],
  [7.1, -0.35],
  [7.15, -1.05],
  [6.7, -1.75],
  [5.8, -1.95],
  [5.1, -1.5],
  [3.4, -1.25],
  [0.35, -1.3],
];

/** The tail seen from above, like a fan. */
const DOVE_TAIL = [
  [0, -4.3],
  [0.5, -4.7],
  [1.35, -6.4],
  [1.3, -7.0],
  [0.9, -7.4],
  [0, -7.5],
];

/**
 * A thin, flat piece of linen over ribs, on both sides of the body.
 *
 * @param {number[][]} half - outline on one side: metres from the middle, and metres ahead
 * @param {number} thick - how thick it is
 */
function linenSurface(half, thick) {
  const edge = new THREE.SplineCurve(half.map(([aside, ahead]) => new THREE.Vector2(aside, ahead)));
  const smooth = edge.getPoints(44).map(({ x, y }) => [x, y]);
  const outline = [...smooth, ...[...smooth].reverse().map(([aside, ahead]) => [-aside, ahead])];
  const shape = new THREE.Shape(outline.map(([aside, ahead]) => new THREE.Vector2(ahead, aside)));
  const options = {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.03,
    bevelSegments: 2,
  };
  return new THREE.ExtrudeGeometry(shape, options).rotateX(Math.PI / 2);
}

/** The name on the side of the body. */
function startName() {
  const map = canvasTexture(256, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#2b2a28';
    c.font = '700 54px Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('START', w / 2, h / 2 + 2);
  });
  return standardMaterial({ map, alphaTest: 0.5, roughness: 0.9 });
}

/**
 * Hangs the aeroplane under the roof.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z, turn in radians, and the height of the wheels
 * @param {number} roof - the height where the wires are fastened
 */
export function hangStart(house, [X, Z, turn, low], roof) {
  const stand = standHere(house, X, Z, turn, low);
  const linen = house.paint('#d8ccaa', { roughness: 0.9, side: 2 });
  const rib = house.paint('#b8a67c', { roughness: 0.9 });
  const wood = house.paint('#8a6238', { roughness: 0.6, side: 2 });
  const iron = house.paint('#4a4e50', { roughness: 0.5 });
  const wire = house.paint('#77797a', { roughness: 0.5 });
  const deck = 1.75;
  stand.add(linenSurface(DOVE_WING, 0.05), linen, 0, deck + 0.05, 0);
  stand.add(linenSurface(DOVE_TAIL, 0.03), linen, 0, deck + 0.02, 0);
  // the ribs show through the linen
  for (const s of [-1, 1]) {
    for (let i = 1; i < 13; i++) {
      const aside = 0.35 + i * 0.47;
      stand.box(2.35, 0.012, 0.035, rib, -0.08, deck + 0.065, s * aside);
    }
    for (const ahead of [0.85, -0.55]) stand.box(0.05, 0.014, 6, rib, ahead, deck + 0.065, s * 3.4);
  }
  stand.add(
    aircraftBody([
      [-7.1, 1.72, 0.05, 0.1, 6],
      [-3, 1.6, 0.26, 0.3, 7],
      [0, 1.55, 0.42, 0.42, 7],
      [1.5, 1.5, 0.42, 0.42, 7],
      [2.3, 1.5, 0.32, 0.32, 6],
    ]),
    linen,
    0,
    0,
    0,
  );
  for (const s of [-1, 1]) {
    const name = new THREE.PlaneGeometry(1.3, 0.32);
    if (s < 0) name.rotateY(Math.PI);
    stand.add(name, startName(), -1.9, 1.58, s * 0.36);
  }
  // two open seats, the engine, the radiator and the propeller
  for (const u of [-0.9, 0.15]) stand.add(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 20), iron, u, 1.98, 0);
  for (let i = 0; i < 4; i++)
    stand.add(new THREE.CylinderGeometry(0.075, 0.085, 0.42, 12), iron, 1.35 + i * 0.22, 2.02, 0);
  stand.box(0.08, 0.5, 0.45, iron, 1.05, 1.9, 0);
  stand.add(new THREE.CylinderGeometry(0.06, 0.06, 0.35, 12).rotateZ(Math.PI / 2), iron, 2.45, 1.55, 0);
  for (const blade of propeller(2, 1.35, 0.2, 0.75)) stand.add(blade, wood, 2.58, 1.55, 0);
  // the wheels, the skid and the struts
  const looks = { tyre: house.paint('#5a564c', { roughness: 1 }), hub: wood };
  for (const s of [-1, 1]) {
    standWheel(stand, [0.95, s * 0.75, 0.33, 0.08], looks);
    for (const [from, tilt] of [
      [0.5, 0.35],
      [1.4, -0.35],
    ]) {
      const strut = new THREE.BoxGeometry(0.05, 1, 0.05).rotateZ(-tilt).rotateX(s * 0.2);
      stand.add(strut, wood, from + 0.2, 0.78, s * 0.52);
    }
  }
  stand.box(0.05, 0.05, 1.5, wood, 0.95, 0.31, 0);
  stand.box(0.04, 0.6, 0.04, wood, -5.9, 1.05, 0);
  // the posts over the wing with their wires, and the girder below it
  stand.box(0.06, 1.15, 0.06, wood, 0.55, deck, 0);
  const rope = (from, to, thick = 0.012) => {
    const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const reach = b.clone().sub(a);
    const piece = new THREE.CylinderGeometry(thick, thick, reach.length(), 5);
    const spin = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      reach.clone().normalize(),
    );
    const middle = a.add(b).multiplyScalar(0.5);
    stand.add(
      piece
        .applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(spin))
        .translate(middle.x, middle.y, middle.z),
      wire,
      0,
      0,
      0,
    );
  };
  for (const s of [-1, 1]) {
    for (const aside of [2.2, 4, 5.8])
      for (const ahead of [0.85, -0.55]) {
        rope([0.55, deck + 1.1, 0], [ahead, deck + 0.06, s * aside]);
        rope([0.95, 0.35, s * 0.6], [ahead, deck, s * aside]);
      }
    stand.box(0.06, 0.06, 5.4, wood, 0.1, deck - 0.75, s * 3.2);
    for (const aside of [1.4, 3.1, 4.8]) stand.box(0.05, 0.75, 0.05, wood, 0.1, deck - 0.75, s * aside);
  }
  // the wires that carry it
  const top = roof - low;
  for (const [ahead, aside] of [
    [0.85, 1.9],
    [0.85, -1.9],
    [-5.4, 0.3],
    [-5.4, -0.3],
  ])
    rope([ahead, deck, aside], [ahead * 0.9, top, aside * 1.1], 0.016);
}

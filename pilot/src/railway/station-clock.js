/**
 * @file The old station clocks at the stations. They show the real time in Norway.
 */
import { norwegianTime } from '../core/norwegian-time.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addMesh } from '../core/meshes.js';
import { scene } from '../core/stage.js';

/** The clock in Horten. */
const HORTEN_CLOCK = [1766.4, 3189.7, 6.25, 1.195, 0.3];

/**
 * Where the clocks hang: metres east and north, height of the middle above sea level, direction of the dials in
 * radians, and metres up to the roof.
 */
const CLOCKS = [
  // under the platform roof at Skoppum
  [-2609.9, 1154.7, 43.0, 1.459, 0.55],
  // under the platform roof at Borre
  [222.3, 187.9, 29.95, 0.15, 0.85],
  // by the corner of the station in Horten, as in the old photo
  HORTEN_CLOCK,
];

/** Radius of the dial in metres. */
const DIAL = 0.33;

/** Pairs of hands, for the hours and the minutes. */
const hands = [];

/** The second that was shown last. */
let shownSecond = -1;

/**
 * Draws a plain white dial with black marks.
 */
function dialTexture() {
  return canvasTexture(256, 256, (c, w) => {
    c.fillStyle = '#f2eedf';
    c.fillRect(0, 0, w, w);
    c.translate(w / 2, w / 2);
    c.fillStyle = '#191816';
    for (let minute = 0; minute < 60; minute++) {
      const isHour = minute % 5 == 0;
      if (isHour) c.fillRect(-5, -118, 10, minute % 15 ? 24 : 34);
      else c.fillRect(-1.5, -118, 3, 9);
      c.rotate(Math.PI / 30);
    }
  });
}

/**
 * Adds a dial with two hands to a clock.
 *
 * @param {THREE.Group} clock - the clock
 * @param {number} side - direction of the dial in radians
 * @param {THREE.Material} dial - the dial
 * @param {THREE.Material} black - the hands
 */
function addFace(clock, side, dial, black) {
  const face = new THREE.Group();
  face.rotation.y = side;
  const add = (geometry, material) => {
    const mesh = addMesh(geometry, material);
    face.add(mesh);
    return mesh;
  };
  add(new THREE.CircleGeometry(DIAL, 32).translate(0, 0, 0.083), dial);
  for (const [unit, length, width, front] of [
    ['hour', 0.19, 0.034, 0.09],
    ['minute', 0.29, 0.022, 0.095],
  ]) {
    const shape = new THREE.PlaneGeometry(width, length + 0.05).translate(0, length / 2 - 0.025, front);
    hands.push({ hand: add(shape, black), unit });
  }
  clock.add(face);
}

/**
 * Hangs a clock on a wall inside a house.
 *
 * @param {THREE.Group} parent - the inside of the house
 * @param {number[]} place - its middle, in the coordinates of the house
 * @param {number} turn - direction of the dial in radians
 */
export function addWallClock(parent, place, turn) {
  const black = paint('#1b1a18', { roughness: 0.5 });
  const clock = new THREE.Group();
  const rim = new THREE.CylinderGeometry(DIAL + 0.05, DIAL + 0.05, 0.12, 32).rotateX(Math.PI / 2);
  clock.add(addMesh(rim, black));
  addFace(clock, 0, clockDial(), black);
  clock.position.set(...place);
  clock.rotation.y = turn;
  parent.add(clock);
}

/** The dial that all clocks share. */
let sharedDial = null;

/** Makes the dial on first use. */
const clockDial = () => (sharedDial ??= standardMaterial({ map: dialTexture(), roughness: 0.6 }));

/**
 * Builds one clock with a dial on both sides.
 *
 * @param {number[]} place - from CLOCKS
 * @param {THREE.Material} dial - the dial
 */
function buildClock([x, y, z, angle, hanger], dial) {
  const black = paint('#1b1a18', { roughness: 0.5 });
  const clock = new THREE.Group();
  const add = (geometry, material, parent = clock) => {
    const mesh = addMesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };
  const turned = (geometry) => geometry.rotateX(Math.PI / 2);
  add(turned(new THREE.CylinderGeometry(DIAL + 0.05, DIAL + 0.05, 0.16, 32)), black);
  add(new THREE.CylinderGeometry(0.025, 0.025, hanger, 8).translate(0, DIAL + hanger / 2, 0), black);
  for (const side of [0, Math.PI]) addFace(clock, side, dial, black);
  clock.position.set(x, z, -y);
  // the dials look along the platform
  clock.rotation.y = angle + Math.PI / 2;
  scene.add(clock);
}

/**
 * Builds the clocks, and sets them.
 */
export function buildClocks() {
  for (const place of CLOCKS) buildClock(place, clockDial());
  updateClocks();
}

/**
 * What the clocks show: the angle of the hands clockwise from twelve, in radians.
 *
 * @param {number} time - seconds after midnight
 */
export function handAngles(time) {
  return { hour: ((time / 43200) % 1) * 2 * Math.PI, minute: ((time / 3600) % 1) * 2 * Math.PI };
}

/**
 * Moves the hands, once a second.
 */
export function updateClocks() {
  const time = norwegianTime();
  if (Math.floor(time) == shownSecond) return;
  shownSecond = Math.floor(time);
  const angles = handAngles(time);
  for (const { hand, unit } of hands) hand.rotation.z = -angles[unit];
}

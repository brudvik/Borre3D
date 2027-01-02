/**
 * @file The lanterns by the doors of Borre church: six panes in a case of copper, under a fan of flat iron.
 *
 * Drawn after a close photograph from 2026. A photo from 1950 and the shadow in a slide from 1964 show the same shape.
 */
import { paint } from '../core/materials.js';
import { outdoorLampGlass } from '../core/outdoor-lamps.js';

/** The iron of the bracket, and the copper of the case. */
const LANTERN_PARTS = {
  iron: paint('#2a2526', { metalness: 0.4, roughness: 0.7 }),
  copper: paint('#2b3130', { metalness: 0.4, roughness: 0.6, side: 2 }),
};

/** Half the width of the case, across its corners, and its height. */
const LANTERN_CASE = { radius: 0.125, high: 0.31 };

/**
 * The fan: arcs around the outer end of the bar, and spokes from there.
 *
 * @param {Object} front - from fromTheWest
 * @param {number} u - to the right
 * @param {number} y - height of the bar
 * @param {number} end - how far out the bar ends
 */
function forgeFan(front, u, y, end) {
  const { iron } = LANTERN_PARTS;
  for (const reach of [0.15, 0.25, 0.35, 0.45].map((share) => (share / 0.45) * (end - 0.03))) {
    const arc = new THREE.CylinderGeometry(reach, reach, 0.045, 12, 1, true, 0, Math.PI / 2 + 0.24);
    // from an upright cylinder to one that lies across the bar
    arc.rotateZ(Math.PI / 2).rotateX(Math.PI - 0.12);
    const both = [arc, arc.clone()];
    both[1].index.array.reverse();
    for (const side of both) front.add(side, iron, u, y, end);
  }
  for (const turn of [0.38, 0.8, 1.22]) {
    const spoke = new THREE.BoxGeometry(0.038, end - 0.02, 0.006);
    spoke.translate(0, -(end - 0.02) / 2, 0).rotateX(turn);
    front.add(spoke, iron, u, y, end);
  }
}

/**
 * Hangs a lantern on a wall.
 *
 * @param {Object} front - from fromTheWest
 * @param {number} u - to the right
 * @param {number} y - height of the bar it hangs from
 * @param {number} wall - the face of the wall
 * @returns {number[]} metres to the right, height and metres out from the wall of the middle of the glass
 */
export function hangLantern(front, u, y, wall) {
  const { iron, copper } = LANTERN_PARTS;
  const { radius, high } = LANTERN_CASE;
  const place = { box: front.box, add: (shape, mat, a, b, c) => front.add(shape, mat, a, b, c + wall) };
  const end = 0.46;
  forgeFan(place, u, y, end);
  const bar = new THREE.CylinderGeometry(0.011, 0.011, end + 0.04, 8).rotateX(Math.PI / 2);
  place.add(bar, iron, u, y, (end - 0.04) / 2);
  place.add(new THREE.CylinderGeometry(0.011, 0.011, 0.36, 8), iron, u, y - 0.17, end);
  place.add(new THREE.SphereGeometry(0.03, 12, 8), iron, u, y - 0.36, end);
  // the roof: a flat top, a slope, and an edge that hangs over
  const top = y - 0.385;
  const six = (above, below, tall, material, foot, isOpen = false) =>
    place.add(
      new THREE.CylinderGeometry(above, below, tall, 6, 1, isOpen).toNonIndexed(),
      material,
      u,
      foot + tall / 2,
      end,
    );
  six(0.09, 0.165, 0.055, copper, top - 0.055);
  six(0.165, 0.165, 0.008, copper, top - 0.063);
  const foot = top - 0.063 - high;
  six(radius - 0.012, radius - 0.022, high, outdoorLampGlass(), foot);
  six(radius, radius, 0.045, copper, foot + high - 0.045, true);
  six(radius - 0.003, radius - 0.005, 0.022, copper, foot + high - 0.1, true);
  six(radius - 0.006, radius - 0.01, 0.026, copper, foot, true);
  for (let i = 0; i < 6; i++) {
    const turn = (i / 6) * 2 * Math.PI;
    const [a, b] = [Math.sin(turn) * radius * 0.965, Math.cos(turn) * radius * 0.965];
    place.add(
      new THREE.BoxGeometry(0.026, high, 0.026).rotateY(turn),
      copper,
      u + a,
      foot + high / 2,
      end + b,
    );
    place.add(new THREE.CylinderGeometry(0.011, 0.011, 0.035, 6), copper, u + a, foot - 0.012, end + b);
  }
  return [u, foot + high / 2, end];
}

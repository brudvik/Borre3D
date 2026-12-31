/**
 * @file The stones around the west door of Borre church: the frame, the cornice, the foot and the step, all of
 * red-brown granite.
 *
 * They are measured in close photographs from 2026, and a slide from 1964 shows the same stones.
 */
import { canvasTexture, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { slopes } from './carved-faces.js';

/**
 * Stone with small grains, dark and pale, over a metre.
 */
function speckledStone() {
  const next = createRandom(1928);
  const map = canvasTexture(512, 512, (c, width, height) => {
    c.fillStyle = '#c4c4c4';
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < 15000; i++) {
      const shade = next();
      const tone = shade < 0.45 ? '70,62,62' : shade < 0.8 ? '255,250,246' : '175,150,145';
      c.fillStyle = `rgba(${tone},${0.15 + next() * 0.45})`;
      c.fillRect(next() * width, next() * height, 1 + next() * 3.4, 1 + next() * 3.4);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.6, 1.6);
  map.anisotropy = 8;
  return map;
}

/** The granite of the frame, the cornice, the foot and the step. */
export const redGranite = standardMaterial({
  map: speckledStone(),
  color: '#a5867d',
  roughness: 0.85,
  side: 2,
});

/** Width of the frame beside the door, its height over it, and how far it stands out from the wall of the niche. */
const DOOR_FRAME = { wide: 0.21, high: 0.25, out: 0.07 };

/** The mouldings of the cornice from below: how high each is, and how far it stands out. */
const CORNICE = [
  [0.025, 0.075],
  [0.04, 0.095],
  [0.045, 0.12],
  [0.015, 0.135],
  [0.045, 0.16],
];

/** Height of the whole cornice. */
export const CORNICE_HIGH = 0.17;

/**
 * A stone cut to a point, and a pair of narrow fillets. They take turns around the door.
 *
 * @param {Object} front - from fromTheWest
 * @param {number[]} place - to the right, and height of the middle
 * @param {number[]} size - width and height
 * @param {boolean} isUpright - are the fillets upright?
 */
function cutPoint(front, [u, y], [wide, high], isUpright) {
  const ridge = isUpright ? [wide * 0.22, 0.004] : [0.004, high * 0.12];
  front.add(
    slopes([-wide / 2, wide / 2, -high / 2, high / 2], 0, [-ridge[0], ridge[0], -ridge[1], ridge[1]], 0.042),
    redGranite,
    u,
    y,
    DOOR_FRAME.out,
  );
}

/**
 * Sets the frame around the door: a foot, the jambs, and the stone over them.
 *
 * @param {Object} front - from fromTheWest
 * @param {{half: number, low: number, top: number}} door - half its width, the threshold, and its top
 */
export function setDoorFrame(front, { half, low, top }) {
  const { wide, high, out } = DOOR_FRAME;
  const foot = low + 0.2;
  const depth = out + 0.14;
  for (const e of [-1, 1]) {
    const middle = e * (half - 0.012 + wide / 2);
    front.box(wide, top - foot, depth, redGranite, middle, foot, out - depth / 2);
    front.box(
      wide + 0.03,
      foot + 0.5,
      depth + 0.05,
      redGranite,
      middle + e * 0.005,
      -0.5,
      out + 0.05 - depth / 2,
    );
    // the carved band is at the outside, and a chamfer leads in to the door
    const band = e * (half + wide - 0.085);
    for (let i = 0; i < 6; i++) {
      const y = foot + 0.24 + i * 0.4;
      if (y < top - 0.05) {
        for (const k of [-1, 1]) front.box(0.15, 0.026, 0.044, redGranite, band, y + k * 0.032 - 0.013, out);
      }
      const point = y - 0.2 + (i ? 0 : 0.03);
      if (point < top - 0.1) cutPoint(front, [band, point], [0.16, i ? 0.27 : 0.2], false);
    }
    front.box(0.016, top - foot, 0.02, redGranite, e * (half + 0.03), foot, out);
  }
  front.box(2 * (half + wide) - 0.024, high, depth, redGranite, 0, top - 0.012, out - depth / 2);
  front.box(2 * half + 0.12, 0.016, 0.02, redGranite, 0, top + 0.055, out);
  const line = top + high - 0.095;
  for (const u of [-0.43, 0, 0.43])
    for (const k of [-1, 1]) front.box(0.026, 0.15, 0.044, redGranite, u + k * 0.032, line - 0.075, out);
  for (const u of [-0.645, -0.215, 0.215, 0.645]) cutPoint(front, [u, line], [0.3, 0.16], true);
  for (const e of [-1, 1])
    for (const k of [-1, 1])
      front.box(0.026, 0.15, 0.044, redGranite, e * (half + 0.1) + k * 0.032, line - 0.075, out);
}

/**
 * Lays the cornice over the door. It goes on along the sides of the niche and ends a little way out on the wall.
 *
 * @param {Object} front - from fromTheWest
 * @param {{half: number, y: number, deep: number}} niche - half its width, where the cornice lies, and its depth
 */
export function layCornice(front, { half, y, deep }) {
  let low = y;
  for (const [high, out] of CORNICE) {
    front.box(2 * half, high, out, redGranite, 0, low, out / 2);
    for (const e of [-1, 1]) {
      front.box(out, high, deep + out, redGranite, e * (half - out / 2), low, (deep + out) / 2);
      front.box(0.42 + out, high, out, redGranite, e * (half + 0.21 - out / 2), low, deep + out / 2);
    }
    low += high;
  }
}

/**
 * Lays the foot of granite along the sides of the niche and around its corners, and the step before the door.
 *
 * @param {Object} front - from fromTheWest
 * @param {{half: number, low: number, deep: number}} niche - half its width, the threshold, and its depth
 */
export function layFootAndStep(front, { half, low, deep }) {
  for (const e of [-1, 1])
    front.box(0.05, low + 0.7, deep + 0.03, redGranite, e * (half - 0.025), -0.5, deep / 2);
  front.box(2 * half, 0.5, deep + 0.36, redGranite, 0, low - 0.505, (deep + 0.36) / 2);
  front.box(1.52, 0.4, 0.46, redGranite, 0, low - 0.396, -0.2);
  front.box(2 * half + 0.6, 0.5, 0.36, redGranite, 0, low - 0.506, deep + 0.18);
}

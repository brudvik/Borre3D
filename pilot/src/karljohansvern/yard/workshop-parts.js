/**
 * @file What large workshops are made of: windows with many small panes, strips of glass on the roof, tall gates and
 * arched roofs. Used for the halls of the naval yard at Karljohansvern.
 */
import { canvasTexture, paint, standardMaterial } from '../../core/materials.js';
import { buildGeometry } from '../../core/meshes.js';

/** Paint of frames, gates, edges and sheets. */
export const SHOP_LOOKS = {
  frame: paint('#8b8d86', { roughness: 0.7 }),
  white: paint('#dedbd0', { kind: 5 }),
  gate: paint('#6d93ad', { kind: 1 }),
  sheets: paint('#8f9a9c', { kind: 1 }),
};

/** Glass in small panes, one metre of it in the texture, shared by all workshops. */
let paneGlass = null;

/** The glass with its bars, drawn the first time it is needed. */
export function smallPanes() {
  if (paneGlass) return paneGlass;
  const map = canvasTexture(64, 64, (c) => {
    c.fillStyle = '#5d6a6c';
    c.fillRect(0, 0, 64, 64);
    const shades = ['#66757a', '#54625f', '#75837f', '#4c5a5f'];
    for (let i = 0; i < 4; i++) {
      c.fillStyle = shades[i];
      c.fillRect((i % 2) * 32 + 2, i < 2 ? 2 : 34, 28, 28);
    }
    c.strokeStyle = '#a3a69c';
    c.lineWidth = 4;
    for (const at of [0, 32, 64]) {
      c.strokeRect(at, -4, 0.01, 72);
      c.strokeRect(-4, at, 72, 0.01);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  paneGlass = standardMaterial({ map, roughness: 0.3, metalness: 0.1, envMapIntensity: 0.9 });
  return paneGlass;
}

/** How far a wall is turned when it looks towards right, left, ahead and back in the measures of the house. */
const TURNS = { right: 0, left: Math.PI, ahead: Math.PI / 2, back: -Math.PI / 2 };

/**
 * Hangs a row of windows or gates on a wall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} row - `looks` which way, `wall` how far out, `at` the middle of each window on the wall, `wide`, the
 *   heights `low` and `high`, and `of`, the material when it is not glass
 */
export function hangPanes(build, { looks, wall, at, wide, low, high, of = smallPanes() }) {
  const turn = TURNS[looks];
  const sign = looks == 'right' || looks == 'ahead' ? 1 : -1;
  const alongX = looks == 'right' || looks == 'left';
  for (const middle of at) {
    const pane = new THREE.PlaneGeometry(wide, high - low);
    const uv = pane.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * wide, uv.getY(i) * (high - low));
    const out = sign * (wall + 0.05);
    build.add(pane, of, alongX ? middle : out, (low + high) / 2, alongX ? out : middle, 0, turn);
    const strip = (w, h, Y, aside) => {
      const [X, Z] = alongX ? [middle + aside, out] : [out, middle + aside];
      build.box(alongX ? w : 0.14, h, alongX ? 0.14 : w, SHOP_LOOKS.frame, X, Y, Z);
    };
    strip(wide + 0.3, 0.12, low - 0.12, 0);
    strip(wide + 0.1, 0.1, high, 0);
  }
}

/**
 * Evenly spread places along a wall.
 *
 * @param {number} from - the first
 * @param {number} to - the last
 * @param {number} count - how many
 * @returns {number[]} the places
 */
export const spread = (from, to, count) =>
  Array.from({ length: count }, (_, i) => from + ((to - from) * i) / Math.max(1, count - 1));

/**
 * Lays a strip of glass with two slopes on a flat roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} light - `at` its middle as X and Z, `long`, `wide`, `base` the height of the roof, `high` how much it
 *   rises, and `turned` when it lies across the house
 */
export function layRoofLight(build, { at: [X, Z], long, wide, base, high = 1.1, turned = false }) {
  const [l, w] = [long / 2, wide / 2];
  const sheet = (...corners) => {
    const order = [0, 1, 2, 0, 2, 3].slice(0, corners.length == 3 ? 3 : 6);
    const positions = order.flatMap((i) => corners[i].slice(0, 3));
    const uvs = order.flatMap((i) => [corners[i][3], corners[i][4]]);
    build.add(buildGeometry(positions, uvs), smallPanes(), X, base, Z, 0, turned ? Math.PI / 2 : 0);
  };
  const slope = Math.hypot(w, high);
  sheet([-l, 0, w, 0, 0], [l, 0, w, long, 0], [l, high, 0, long, slope], [-l, high, 0, 0, slope]);
  sheet([l, 0, -w, 0, 0], [-l, 0, -w, long, 0], [-l, high, 0, long, slope], [l, high, 0, 0, slope]);
  sheet([l, 0, w, 0, 0], [l, 0, -w, wide, 0], [l, high, 0, w, high]);
  sheet([-l, 0, -w, 0, 0], [-l, 0, w, wide, 0], [-l, high, 0, w, high]);
  const [a, b] = turned ? [0.16, long + 0.1] : [long + 0.1, 0.16];
  for (const side of [-1, 1])
    build.box(
      a,
      0.25,
      b,
      SHOP_LOOKS.frame,
      X + (turned ? side * w : 0),
      base - 0.12,
      Z + (turned ? 0 : side * w),
    );
}

/**
 * An arched roof of sheets along X, with the walls under both ends of the arch.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} arch - `Z` its middle line, `long`, `wide`, `base` the height where it starts, and `rise`
 * @param {{roof: THREE.Material, wall: THREE.Material}} looks - materials
 */
export function archRoof(build, { Z, long, wide, base, rise }, { roof, wall }) {
  const count = 12;
  const radius = (wide * wide) / 8 / rise + rise / 2;
  const reach = Math.asin(wide / 2 / radius);
  const pointAt = (i) => {
    const turn = -reach + (2 * reach * i) / count;
    return [Z + Math.sin(turn) * radius, base + Math.cos(turn) * radius - (radius - rise)];
  };
  for (let i = 0; i < count; i++) {
    const [[z0, y0], [z1, y1]] = [pointAt(i), pointAt(i + 1)];
    const tilt = Math.atan2(y1 - y0, z1 - z0);
    const piece = Math.hypot(z1 - z0, y1 - y0) + 0.03;
    build.box(long + 0.5, 0.1, piece, roof, 0, (y0 + y1) / 2 - 0.05, (z0 + z1) / 2, -tilt);
  }
  for (const end of [-1, 1]) {
    const edge = Array.from({ length: count + 1 }, (_, i) => pointAt(i)).map(([z, y]) => [
      (end * long) / 2,
      y,
      z,
    ]);
    build.face(wall, ...(end > 0 ? edge.reverse() : edge));
  }
}

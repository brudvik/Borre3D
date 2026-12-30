/**
 * @file The awning of Ludv. Amundsen's shop, of striped canvas that sags between its arms, and the slate in front of
 * the door.
 *
 * That the awning was red and white, and that slabs of slate lay in a straight line between the walls, is local
 * knowledge. Its place and size follow the picture from 1992. That the stripes ran down the cloth is assumed.
 */
import { paint } from '../core/materials.js';
import { STONE } from '../shading/masonry.js';

/** Red and white canvas. */
const CANVAS_STRIPES = ['#a32522', '#ebe4d2'].map((colour) => paint(colour, { side: 2, roughness: 1 }));

/** Tones of slate. */
const SLATE_TONES = ['#5c6165', '#666a6b', '#53595e', '#6d6e6a', '#5f6568'].map((colour) =>
  paint(colour, { roughness: 0.7 }),
);

/** Parts along the awning and down it, and along the hanging edge for each stripe. */
const [ALONG, DOWN, ROUND] = [4, 10, 8];

/** Length of the hanging edge in metres. */
const VALANCE = 0.2;

/**
 * A piece of cloth from a function that gives its points.
 *
 * @param {number} across - parts across
 * @param {number} down - parts down
 * @param {function(number, number): number[]} at - the point at two shares between 0 and 1
 */
function cloth(across, down, at) {
  const [points, uvs, faces] = [[], [], []];
  for (let j = 0; j <= down; j++)
    for (let i = 0; i <= across; i++) {
      points.push(...at(i / across, j / down));
      uvs.push(i / across, 1 - j / down);
      if (i == across || j == down) continue;
      const k = j * (across + 1) + i;
      faces.push(k, k + across + 1, k + 1, k + 1, k + across + 1, k + across + 2);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Hangs the awning: the roll in its box, the cloth, the hanging edge with round tongues, and the arms.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{from: number, to: number, stripes: number, top: number, low: number, back: number, out: number}} awning -
 *   where it starts and ends along the wall, the number of stripes, the heights at the wall and at the front, and how
 *   far out these are
 */
export function hangStripedAwning(build, { from, to, stripes, top, low, back, out }) {
  const steel = paint('#8f9394', { metalness: 0.6, roughness: 0.4 });
  const white = paint('#e9e5d8');
  const wide = to - from;
  // the cloth sags a little between the arms, and in the middle of its fall
  const surface = (s, t) => {
    const sag = 0.05 * Math.sin(Math.PI * t) + 0.018 * Math.sin(Math.PI * s) * t;
    const ripple = 0.006 * Math.sin(s * wide * 9) * t;
    return [from + s * wide, top + (low - top) * t - sag + ripple, back + (out - back) * t];
  };
  for (let i = 0; i < stripes; i++) {
    const at = (u) => (i + u) / stripes;
    build.add(
      cloth(ALONG, DOWN, (u, t) => surface(at(u), t)),
      CANVAS_STRIPES[i % 2],
      0,
      0,
      0,
    );
    const tongue = (u, t) => {
      const [x, y, z] = surface(at(u), 1);
      const long = VALANCE * (0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)));
      return [x, y - long * t, z + 0.012 * Math.sin(at(u) * wide * 5) * t];
    };
    build.add(cloth(ROUND, 2, tongue), CANVAS_STRIPES[i % 2], 0, 0, 0);
  }
  build.box(wide + 0.1, 0.15, 0.16, white, (from + to) / 2, top - 0.05, back - 0.02);
  build.add(
    new THREE.CylinderGeometry(0.022, 0.022, wide, 8).rotateZ(Math.PI / 2),
    steel,
    (from + to) / 2,
    low - 0.02,
    out - 0.01,
  );
  for (const x of [from + 0.06, to - 0.06]) {
    // each arm goes from the wall to the front bar, below the cloth
    const [y0, y1] = [low - 0.42, low - 0.03];
    const long = Math.hypot(out - back, y1 - y0);
    build.box(
      0.03,
      0.03,
      long,
      steel,
      x,
      (y0 + y1) / 2 - 0.015,
      (back + out) / 2,
      -Math.atan2(y1 - y0, out - back),
    );
    build.box(0.07, 0.16, 0.04, steel, x, y0 - 0.08, back - 0.02);
  }
}

/**
 * Lays slabs of slate in rows between two walls, with narrow joints, and an edge of granite towards the forecourt.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} area - west, east, the front of the shop, and the outer edge
 * @param {number} height - of the top of the slabs
 */
export function laySlate(build, [west, east, front, edge], height) {
  const rows = 3;
  const deep = (edge - 0.16 - front) / rows;
  const joint = 0.014;
  build.box(
    east - west,
    0.04,
    edge - front - 0.1,
    paint('#8b8880'),
    (west + east) / 2,
    height - 0.055,
    (front + edge) / 2,
  );
  for (let row = 0; row < rows; row++) {
    let x = west;
    for (let i = 0; x < east - 0.01; i++) {
      const wanted = 0.52 + (((row * 5 + i * 3) % 7) / 7) * 0.5;
      const long = east - x - wanted < 0.35 ? east - x : wanted;
      const tone = SLATE_TONES[(row * 3 + i * 2 + ((i * row) % 2)) % SLATE_TONES.length];
      const lift = ((i * 5 + row * 3) % 4) * 0.0015;
      build.box(
        long - joint,
        0.045,
        deep - joint,
        tone,
        x + long / 2,
        height - 0.045 + lift,
        front + (row + 0.5) * deep,
      );
      x += long;
    }
  }
  build.box(
    east - west,
    0.2,
    0.15,
    paint('#96938c', { kind: STONE.granite }),
    (west + east) / 2,
    height - 0.2,
    edge - 0.075,
  );
}

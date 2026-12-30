/**
 * @file The shell of a greenhouse: a low wall, white glazing bars, clear glass, open vents at the ridge, and a door
 * that stands open so that the visitor can go in. How they were built follows Widerøe's colour photo of 1960.
 */
import { paint, standardMaterial } from '../core/materials.js';
import { addMesh, buildGeometry, obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';

/** White woodwork: bars, sills and doors. */
export const GLAZING_WOOD = paint('#eceae0', { side: 2 });

/** The low wall of concrete. */
const LOW_WALL = paint('#bdb9ad', { side: 2 });

/** Metres between the bars, half the width of the door, and its height. */
const [BAR_STEP, DOOR_HALF, DOOR_HIGH] = [0.6, 0.45, 1.95];

/** Clear glass and whitewashed glass, made on first use. */
let glazing = null;

/** Glass that is clear seen straight through, and mirrors the sky at a slant. */
function clearPanes() {
  const material = standardMaterial({
    ...{ color: '#a9c2c4', roughness: 0.08, envMapIntensity: 1.3 },
    ...{ transparent: true, side: 2, depthWrite: false },
  });
  const patch = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'greenhouse glass';
  material.onBeforeCompile = (shader, renderer) => {
    patch.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
  float slant = 1. - abs(dot(normalize(normal), normalize(vViewPosition)));
  gl_FragColor.a = .10 + .62 * slant * slant * slant;`,
    );
  };
  return material;
}

/** Whitewashed glass. The light comes through the chalk, so it is as bright from the inside as from the outside. */
function chalkedPanes() {
  const material = standardMaterial({ color: '#f4f4f0', transparent: true, opacity: 0.93, side: 2 });
  const patch = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'whitewashed glass';
  material.onBeforeCompile = (shader, renderer) => {
    patch.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
  if (dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz) < 0.) normal = -normal;`,
    );
  };
  return material;
}

/** The materials of the panes: `clear`, and `white` that is painted with chalk against the sun. */
export function greenhouseGlass() {
  glazing ??= { clear: clearPanes(), white: chalkedPanes() };
  return glazing;
}

/**
 * A place to build a greenhouse in: `u` runs from one end to the other, `v` to the left and `h` up. It leans with the
 * ground, as such long houses do.
 *
 * @param {number[]} a - one end: metres east and north
 * @param {number[]} b - the other end
 * @returns {Object} the length, and functions that add parts and stop the visitor
 */
export function slopingSpace(a, b) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const [low, high] = [groundHeight(...a), groundHeight(...b)];
  const line = (u) => (low + high) / 2 + ((high - low) * u) / long;
  const place = (u, v) => [x + cos * u - sin * v, y + sin * u + cos * v];
  // the woodwork and the tables are level across, and stand no lower than the highest point of the ground under them
  let lift = 0;
  for (let u = -long / 2; u <= long / 2; u += 1)
    for (const v of [-1.5, 0, 1.5]) lift = Math.max(lift, groundHeight(...place(u, v)) - line(u));
  const level = (u) => line(u) + Math.min(lift, 0.35);
  const at = ([u, v, h]) => {
    const [east, north] = place(u, v);
    return [east, level(u) + h, -north];
  };
  const lists = new Map();
  const quad = (material, ...corners) => {
    if (!lists.has(material)) lists.set(material, []);
    const [p, q, r, s] = corners.map(at);
    lists.get(material).push(...p, ...q, ...r, ...p, ...r, ...s);
  };
  const prism = (material, first, second) => {
    first.forEach((_, i) => {
      const k = (i + 1) % first.length;
      quad(material, first[i], first[k], second[k], second[i]);
    });
    for (const ring of [first, second])
      for (let i = 1; i < ring.length - 1; i += 2)
        quad(material, ring[0], ring[i], ring[i + 1], ring[Math.min(i + 2, ring.length - 1)]);
  };
  return {
    long,
    place,
    level,
    quad,
    /** A box between two values of u, v and h. */
    beam: (material, [u0, u1], [v0, v1], [h0, h1]) => {
      const ring = (h) => [
        [u0, v0, h],
        [u1, v0, h],
        [u1, v1, h],
        [u0, v1, h],
      ];
      prism(material, ring(h0), ring(h1));
    },
    /** A round thing that stands up, with a radius below and one above. */
    drum: (material, [u, v], [h0, h1], [r0, r1], sides = 7) => {
      const ring = (h, r) =>
        Array.from({ length: sides }, (_, i) => {
          const turn = (i / sides) * Math.PI * 2;
          return [u + Math.cos(turn) * r, v + Math.sin(turn) * r, h];
        });
      prism(material, ring(h0, r0), ring(h1, r1));
    },
    /** A straight bar between two points. */
    bar: (material, p, q, thick) => {
      const along = new THREE.Vector3(...q).sub(new THREE.Vector3(...p)).normalize();
      const aside = new THREE.Vector3(...(Math.abs(along.x) > 0.8 ? [0, 1, 0] : [1, 0, 0]));
      const one = along.clone().cross(aside).normalize();
      const two = along.clone().cross(one);
      const ring = (point) =>
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([s, t]) =>
          new THREE.Vector3(...point)
            .addScaledVector(one, (s * thick) / 2)
            .addScaledVector(two, (t * thick) / 2)
            .toArray(),
        );
      prism(material, ring(p), ring(q));
    },
    /** Covers the ground between two values of u and v. It follows the ground, and lies a little above it. */
    carpet: (material, [u0, u1], [v0, v1], above) => {
      const [nu, nv] = [Math.ceil((u1 - u0) / 0.6), Math.ceil((v1 - v0) / 0.6)];
      const point = (i, j) => {
        const [u, v] = [u0 + ((u1 - u0) * i) / nu, v0 + ((v1 - v0) * j) / nv];
        return [u, v, groundHeight(...place(u, v)) - level(u) + above];
      };
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++)
          quad(material, point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1));
    },
    /** Stops the visitor between two values of u and v. */
    block: ([u0, u1], [v0, v1]) => {
      obstacles.push([...place((u0 + u1) / 2, (v0 + v1) / 2), angle, (u1 - u0) / 2, (v1 - v0) / 2]);
    },
    /** Puts all parts into the scene: one mesh for each material. */
    finish: () => {
      for (const [material, positions] of lists) {
        const uvs = new Array((positions.length / 3) * 2).fill(0);
        addMesh(buildGeometry(positions, uvs), material, !material.transparent);
      }
    },
  };
}

/**
 * Raises one gable with its glass, and the door when it has one.
 *
 * @param {Object} space - from slopingSpace
 * @param {number} end - -1 or 1
 * @param {Object} sizes - as for raiseShell
 * @param {boolean} hasDoor - whether the way in is here
 */
function raiseGable(space, end, { width, base, eaves, ridge }, hasDoor) {
  const { clear } = greenhouseGlass();
  const u = (end * space.long) / 2;
  const half = width / 2;
  const roof = (v) => ridge - (Math.abs(v) / half) * (ridge - eaves);
  const count = Math.max(1, Math.round((half - DOOR_HALF) / BAR_STEP));
  const side = Array.from({ length: count + 1 }, (_, i) => DOOR_HALF + ((half - DOOR_HALF) * i) / count);
  const stops = [...side.map((v) => -v).reverse(), 0, ...side];
  const foot = (v) => (hasDoor && Math.abs(v) < DOOR_HALF ? Math.min(DOOR_HIGH, roof(v) - 0.1) : base);
  stops.slice(1).forEach((v, i) => {
    const from = stops[i];
    const low = foot((v + from) / 2);
    space.quad(clear, [u, from, low], [u, v, low], [u, v, roof(v)], [u, from, roof(from)]);
  });
  for (const v of stops) {
    const low = v == 0 ? foot(0) : hasDoor && Math.abs(v) == DOOR_HALF ? 0 : base;
    space.bar(GLAZING_WOOD, [u, v, low], [u, v, roof(v)], Math.abs(v) == DOOR_HALF ? 0.08 : 0.045);
  }
  for (const s of [-1, 1]) {
    space.bar(GLAZING_WOOD, [u, s * half, eaves], [u, 0, ridge], 0.09);
    const near = hasDoor ? DOOR_HALF : 0;
    const across = s < 0 ? [-half, -near] : [near, half];
    space.beam(LOW_WALL, [u - 0.07, u + 0.07], across, [-0.6, base]);
    space.bar(GLAZING_WOOD, [u, s * half, base], [u, s * near, base], 0.08);
    space.block([u - 0.25, u + 0.25], across);
  }
  if (!hasDoor) return;
  const high = foot(0);
  space.bar(GLAZING_WOOD, [u, -DOOR_HALF, high], [u, DOOR_HALF, high], 0.08);
  // the door is turned out, and shows its edge to those who come
  const [hinge, tip] = [u + end * 0.05, u + end * 0.88];
  const leaf = [Math.min(hinge, tip), Math.max(hinge, tip)];
  space.beam(GLAZING_WOOD, leaf, [DOOR_HALF, DOOR_HALF + 0.04], [0.06, 0.75]);
  for (const x of leaf) space.bar(GLAZING_WOOD, [x, 0.47, 0.06], [x, 0.47, high - 0.03], 0.07);
  for (const h of [1.3, high - 0.05]) space.bar(GLAZING_WOOD, [leaf[0], 0.47, h], [leaf[1], 0.47, h], 0.06);
  space.quad(
    clear,
    [leaf[0], 0.47, 0.75],
    [leaf[1], 0.47, 0.75],
    [leaf[1], 0.47, high],
    [leaf[0], 0.47, high],
  );
}

/**
 * Raises the walls and the roof.
 *
 * @param {Object} space - from slopingSpace
 * @param {Object} sizes - `width`, and the heights `base`, `eaves` and `ridge`, in metres
 * @param {Object} options - `door`: which ends have one, `closed`: ends that stand against another house, and `white`:
 *   from and to where the roof is whitewashed, as shares of the length
 */
export function raiseShell(space, sizes, { door = [1], closed = [], white = [0, 0] }) {
  const { width, base, eaves, ridge } = sizes;
  const { clear, white: chalk } = greenhouseGlass();
  const [half, end] = [width / 2, space.long / 2];
  const count = Math.max(2, Math.round(space.long / BAR_STEP));
  const u = (share) => (share - 0.5) * space.long;
  for (const s of [-1, 1]) {
    const v = s * half;
    space.beam(LOW_WALL, [-end - 0.07, end + 0.07], [v - 0.07, v + 0.07], [-0.6, base]);
    space.bar(GLAZING_WOOD, [-end, v, base], [end, v, base], 0.09);
    space.bar(GLAZING_WOOD, [-end, v, eaves], [end, v, eaves], 0.09);
    space.quad(clear, [-end, v, base], [end, v, base], [end, v, eaves], [-end, v, eaves]);
    for (const [from, to, material] of [
      [0, white[0], clear],
      [white[0], white[1], chalk],
      [white[1], 1, clear],
    ])
      if (to > from)
        space.quad(material, [u(from), v, eaves], [u(to), v, eaves], [u(to), 0, ridge], [u(from), 0, ridge]);
    for (let i = 0; i <= count; i++) {
      const thick = i % 5 ? 0.035 : 0.065;
      space.bar(GLAZING_WOOD, [u(i / count), v, base], [u(i / count), v, eaves], thick);
      space.bar(GLAZING_WOOD, [u(i / count), v, eaves + 0.02], [u(i / count), 0, ridge + 0.02], thick);
    }
    space.block([-end - 0.2, end + 0.2], [v - 0.25, v + 0.25]);
  }
  space.bar(GLAZING_WOOD, [-end, 0, ridge], [end, 0, ridge], 0.11);
  // every fifth light at the ridge stands open to let the heat out, in turn to each side
  for (let i = 3, s = 1; i < count - 2; i += 5, s = -s) {
    const [from, to] = [u(i / count), u((i + 2) / count)];
    const [edge, high] = [s * half * 0.38, ridge + 0.04];
    space.quad(clear, [from, 0, high], [to, 0, high], [to, edge, high - 0.03], [from, edge, high - 0.03]);
    for (const x of [from, (from + to) / 2, to])
      space.bar(GLAZING_WOOD, [x, 0, high], [x, edge, high - 0.03], 0.045);
    space.bar(GLAZING_WOOD, [from, edge, high - 0.03], [to, edge, high - 0.03], 0.05);
  }
  for (const e of [-1, 1]) if (!closed.includes(e)) raiseGable(space, e, sizes, door.includes(e));
}

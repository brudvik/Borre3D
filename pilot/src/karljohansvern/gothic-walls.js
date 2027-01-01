/**
 * @file Brick walls with pointed windows, tracery, niches and buttresses, for walls in any direction.
 *
 * A wall goes from one corner to the next with the outside on the right, seen from above with X to the east and Z to
 * the south. Places along it are in metres from its first corner.
 */
import { buildGeometry } from '../core/meshes.js';
import { flatWall, rectangle, reveal } from '../church/rooms/church-shapes.js';

/**
 * The outline of an opening with a pointed arch.
 *
 * @param {number} middle - its middle along the wall
 * @param {number} half - half its width
 * @param {number[]} heights - the lower edge, where the arch starts, and its top
 * @param {number} [steps] - number of pieces in each half of the arch
 */
export function pointedOutline(middle, half, [low, spring, top], steps = 7) {
  const rise = top - spring;
  const radius = (half * half + rise * rise) / (2 * half);
  const full = Math.asin(Math.min(1, rise / radius));
  const turn = rise > radius ? Math.PI - full : full;
  const right = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (turn * i) / steps;
    return [half - radius + radius * Math.cos(t), spring + radius * Math.sin(t)];
  });
  const left = right.slice(0, -1).reverse();
  return [
    [middle - half, low],
    [middle + half, low],
    ...right.map(([u, y]) => [middle + u, y]),
    ...left.map(([u, y]) => [middle - u, y]),
  ];
}

/**
 * The outline of a rosette with round lobes, such as a trefoil or a quatrefoil.
 *
 * @param {number} u - its middle along the wall
 * @param {number} y - height of its middle
 * @param {number} size - from its middle to the edge of a lobe
 * @param {number} [lobes] - number of lobes
 */
export function foil(u, y, size, lobes = 4) {
  const [away, radius] = [size * 0.52, size * 0.48];
  return Array.from({ length: lobes * 8 }, (_, i) => {
    const turn = (i / (lobes * 8)) * 2 * Math.PI;
    const step = (2 * Math.PI) / lobes;
    const off = ((turn + step / 2) % step) - step / 2;
    const reach = away * Math.cos(off) + Math.sqrt(Math.max(0, radius ** 2 - (away * Math.sin(off)) ** 2));
    return [u + reach * Math.sin(turn), y + reach * Math.cos(turn)];
  });
}

/**
 * Puts pictures of a wall where the wall is. The wall lies along X, with its outside towards Z.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} from - first corner: X and Z
 * @param {number[]} to - next corner
 * @returns {{length: number, add: function(THREE.BufferGeometry, THREE.Material): void}}
 */
export function alongWall(build, [X0, Z0], [X1, Z1]) {
  const turn = Math.atan2(Z0 - Z1, X1 - X0);
  return {
    length: Math.hypot(X1 - X0, Z1 - Z0),
    add: (geometry, material) => build.add(geometry, material, X0, 0, Z0, 0, turn),
  };
}

/**
 * The thin stonework in a pointed window: lights with pointed heads, and rosettes above them.
 *
 * @param {number[][]} outline - the edge of the window
 * @param {number[][][]} holes - where one sees through
 * @param {number} at - where it is across the wall
 * @param {number} thick - how thick it is
 */
function tracery(outline, holes, at, thick) {
  const parts = [flatWall('l', at, outline, holes)];
  for (const hole of holes) parts.push(reveal('l', at, hole, at - thick, hole));
  return parts;
}

/**
 * The holes in the stonework of a window.
 *
 * @param {Object} window - `at`, `half`, `low`, `spring`, `top`, and the number of `lights`
 */
function lightsOf({ at, half, low, spring, top, lights = 2, rose = 4 }) {
  const edge = 0.07;
  const wide = (2 * half - edge) / lights;
  const holes = Array.from({ length: lights }, (_, i) => {
    const middle = at - half + edge / 2 + wide * (i + 0.5);
    const reach = wide / 2 - edge / 2;
    const isMiddle = lights % 2 && i == (lights - 1) / 2;
    const head = spring - (lights > 2 && !isMiddle ? 0.25 : 0);
    return pointedOutline(middle, reach, [low + edge, head, head + reach * 1.9], 4);
  });
  const middle = (spring + top) / 2 + 0.12 * (top - spring);
  if (rose) holes.push(foil(at, middle, Math.min(half * 0.5, (top - spring) * 0.3), rose));
  return holes;
}

/**
 * Builds a wall with its openings.
 *
 * @param {{outer: Object, inner: ?Object}} builds - builders from createBuilder, for outside and inside
 * @param {number[][]} corners - from one corner to the next: X and Z
 * @param {{low: number, high: number, outline: number[][], thickness: number}} size - the heights, or an `outline`
 *   with the same coordinates, and how thick the wall is where it has an inside
 * @param {Object[]} openings - each with `at`, `half`, `low`, `spring`, `top`, and `deep` to the glass. With `isNiche`
 *   it has a wall behind, with `isBare` nothing at all, and otherwise a window with `lights`
 * @param {Object} looks - materials `brick`, `edge`, `trace`, `glass`, `lead`, and `plaster` for the inside
 */
export function gothicWall({ outer, inner }, [from, to], size, openings, looks) {
  const { low = -0.8, high, thickness = 0.85 } = size;
  const outside = alongWall(outer, from, to);
  const inside = inner && alongWall(inner, from, to);
  const edgeOf = ({ at, half, low: a, spring, top, steps }, more = 0) =>
    pointedOutline(at, half + more, [a - more, spring, top + more * 1.3], steps);
  const wall = size.outline ?? rectangle(0, outside.length, low, high);
  const outlines = openings.map((opening) => edgeOf(opening));
  outside.add(flatWall('l', 0, wall, outlines), looks.brick);
  openings.forEach((opening, i) => {
    const { deep = 0.35, isNiche, isBare } = opening;
    const wide = edgeOf(opening);
    outside.add(reveal('l', 0, wide, -deep, wide), looks.edge);
    if (isNiche) return outside.add(flatWall('l', -deep, wide), opening.back ?? looks.brick);
    if (!isBare) {
      const holes = lightsOf(opening);
      for (const part of tracery(outlines[i], holes, -deep, 0.12)) outside.add(part, looks.trace);
      outside.add(flatWall('l', -deep - 0.06, outlines[i]), looks.glass);
      const { at, half, low: a, top } = opening;
      const crossing = [];
      for (let y = a + 0.5; y < top - 0.35; y += 0.5) crossing.push([at - half, at + half, y, y + 0.035]);
      for (const [u0, u1, y0, y1] of crossing)
        outside.add(flatWall('l', -deep - 0.03, rectangle(u0 + 0.05, u1 - 0.05, y0, y1)), looks.lead);
      if (inside) {
        for (const part of tracery(outlines[i], holes, -deep - 0.13, -0.05)) inside.add(part, looks.trace);
        for (const [u0, u1, y0, y1] of crossing)
          inside.add(flatWall('l', -deep - 0.1, rectangle(u0 + 0.05, u1 - 0.05, y0, y1)), looks.lead);
      }
    }
    if (!inside) return;
    const splay = edgeOf(opening, opening.splay ?? 0.18);
    inside.add(reveal('l', -deep, wide, -thickness, splay), looks.plaster);
  });
  if (!inside || size.isShell) return;
  const within = size.inside ?? rectangle(0, outside.length, low, high);
  const holes = openings
    .filter(({ isNiche }) => !isNiche)
    .map((opening) => edgeOf(opening, opening.splay ?? 0.18));
  inside.add(flatWall('l', -thickness, within, holes), looks.plaster);
}

/**
 * A block with a level foot and a sloping top, which stands out from a wall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the block
 * @param {number[]} place - X and Z where it meets the wall, and its direction out from there in radians from the east
 *   towards the south
 * @param {number[]} size - how far out, width, lower edge, upper edge in front, and how much higher it is by the wall
 */
export function slopedBlock(build, material, [X, Z, out], [deep, wide, low, high, rise]) {
  const profile = [
    [0, low],
    [deep, low],
    [deep, high],
    [0, high + rise],
  ];
  const shape = new THREE.Shape(profile.map(([u, y]) => new THREE.Vector2(u, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: wide, bevelEnabled: false });
  geometry.translate(0, 0, -wide / 2);
  build.add(geometry, material, X, 0, Z, 0, -out);
}

/**
 * A buttress that gets thinner in steps, each with a cover of stone.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{brick: THREE.Material, stone: THREE.Material}} looks - of the steps and their covers
 * @param {number[]} place - X, Z and direction, as in slopedBlock
 * @param {number} wide - width
 * @param {number[][]} steps - from below: how far out, and the height where the slope starts
 */
export function buttress(build, { brick, stone }, [X, Z, out], wide, steps) {
  let low = -0.8;
  steps.forEach(([deep, high], i) => {
    const behind = steps[i + 1]?.[0] ?? 0;
    const rise = (deep - behind) * 0.9;
    const at = [X + Math.cos(out) * (behind - 0.01), Z + Math.sin(out) * (behind - 0.01), out];
    slopedBlock(build, brick, [X, Z, out], [deep, wide, low, high, 0]);
    slopedBlock(build, stone, at, [deep - behind + 0.06, wide + 0.06, high, high + 0.07, rise]);
    low = high;
  });
}

/**
 * A flat piece of a roof. It faces upwards whichever way its corners are given.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the roof
 * @param {number[][]} corners - X, Y and Z, in order around the piece
 */
export function roofPiece(build, material, corners) {
  const [a, b, c] = corners.map((corner) => new THREE.Vector3(...corner));
  const normal = b.clone().sub(a).cross(c.clone().sub(a));
  build.face(material, ...(normal.y > 0 ? corners : [...corners].reverse()));
}

/**
 * A tube of triangles with any cross section, tapering to another one above it: shafts, pyramids and spires.
 *
 * @param {number[][]} foot - corners below: X and Z, in order around it
 * @param {number} low - height of the foot
 * @param {number[][]} head - corners above
 * @param {number} high - height of the head
 */
export function tapered(foot, low, head, high) {
  const positions = [];
  const uvs = [];
  const turnsRight =
    foot.reduce((sum, [X, Z], i) => {
      const [nextX, nextZ] = foot[(i + 1) % foot.length];
      return sum + X * nextZ - nextX * Z;
    }, 0) > 0;
  for (let i = 0; i < foot.length; i++) {
    const k = (i + 1) % foot.length;
    const corners = [
      [foot[i][0], low, foot[i][1]],
      [foot[k][0], low, foot[k][1]],
      [head[k][0], high, head[k][1]],
      [head[i][0], high, head[i][1]],
    ];
    if (turnsRight) corners.reverse();
    for (const j of [0, 1, 2, 0, 2, 3]) {
      positions.push(...corners[j]);
      uvs.push(j == 1 || j == 2 ? 1 : 0, corners[j][1]);
    }
  }
  return buildGeometry(positions, uvs);
}

/**
 * The corners of a regular shape.
 *
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} radius - from the middle to the corners
 * @param {number} count - number of corners
 * @param {number} [turn] - radians to the first corner
 */
export const ringOf = (X, Z, radius, count, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const t = turn + (i / count) * 2 * Math.PI;
    return [X + radius * Math.cos(t), Z + radius * Math.sin(t)];
  });

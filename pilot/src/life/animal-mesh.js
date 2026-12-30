/**
 * @file Builds the body of an animal as smooth skin around a skeleton. Each point knows which joints move it, and
 * animal-coat.js bends it on the graphics card.
 */
import { linearColour } from '../core/materials.js';

/** The parts of an animal, which move in different ways. The numbers are used in the shader too. */
export const PART = { body: 0, leg: 1, head: 2, ear: 3, horn: 4, tail: 5 };

/**
 * A smooth curve through rows of numbers.
 *
 * @param {number[][]} rows - rows that are equally long
 * @param {number} steps - new rows for each old one
 */
function smoothRows(rows, steps) {
  const all = [];
  for (let i = 0; i < rows.length - 1; i++) {
    const [a, b, c, d] = [
      rows[Math.max(0, i - 1)],
      rows[i],
      rows[i + 1],
      rows[Math.min(rows.length - 1, i + 2)],
    ];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      all.push(
        b.map(
          (value, j) =>
            value +
            0.5 *
              t *
              (c[j] -
                a[j] +
                t * (2 * a[j] - 5 * value + 4 * c[j] - d[j] + t * (3 * (value - c[j]) + d[j] - a[j]))),
        ),
      );
    }
  }
  return [...all, rows[rows.length - 1]];
}

/**
 * Collects the skin of one animal.
 *
 * `skin` and `lump` take a `look`: the `part` it belongs to, its `colour`, or no colour for the coat, the `side` in z,
 * the `leg` number, `mark`, how easily the coat is white there, and for legs the `root`: the middle, half the height
 * and half the width of the body where they grow out.
 */
export function createSkin() {
  const [positions, normals, colours, bones, marks] = [[], [], [], [], []];

  /** Adds a geometry with a joint weight for each point. */
  const add = (geometry, look, weights) => {
    const part = geometry.index ? geometry.toNonIndexed() : geometry;
    const { r, g, b } = linearColour(look.colour ?? '#ffffff');
    const at = part.attributes.position;
    positions.push(...at.array);
    for (let i = 0; i < at.count; i++) {
      const [first, second] = weights(at.getX(i), at.getY(i), at.getZ(i));
      const facing = [0, 1, 2].map((k) => part.attributes.normal.array[i * 3 + k]);
      // where a leg grows out of the body, the light falls on it as on the body
      if (look.root) {
        const [middle, high, wide] = look.root;
        const share = 1 - first;
        const round = [0, (at.getY(i) - middle) / high ** 2, at.getZ(i) / wide ** 2];
        const long = Math.hypot(...round);
        normals.push(...facing.map((value, k) => value * (1 - share) + (round[k] / long) * share));
      } else normals.push(...facing);
      colours.push(r, g, b);
      bones.push(look.part, first, second, look.leg ?? 0);
      const mark = typeof look.mark == 'function' ? look.mark(at.getX(i), at.getY(i)) : look.mark;
      marks.push(look.colour ? 0 : 1, mark ?? 0);
    }
  };

  /**
   * Skin around a line. Each row is `[x, y, up, down, half the width, first weight, second weight]`, and the weights
   * tell how much the two joints of the part move it.
   */
  const skin = (rows, look, around = 18, steps = 3) => {
    const smooth = smoothRows(
      rows.map((row) => [...row, 0, 0].slice(0, 7)),
      steps,
    );
    const points = [];
    const faces = [];
    smooth.forEach(([x, y, up, down, wide], i) => {
      const [before, after] = [smooth[Math.max(0, i - 1)], smooth[Math.min(smooth.length - 1, i + 1)]];
      const direction = Math.atan2(after[1] - before[1], after[0] - before[0]);
      for (let k = 0; k < around; k++) {
        const turn = (k / around) * 2 * Math.PI;
        const high = Math.sin(turn) * (Math.sin(turn) > 0 ? up : down);
        const [px, py] = [x - Math.sin(direction) * high, y + Math.cos(direction) * high];
        points.push(px, py, (look.side ?? 0) + Math.cos(turn) * wide);
        if (i == smooth.length - 1) continue;
        const [a, b] = [i * around + k, i * around + ((k + 1) % around)];
        faces.push(a, a + around, b, b, a + around, b + around);
      }
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();
    // which row a point came from is lost when the faces are split, so the weights are carried along
    const carried = smooth.flatMap(([, , , , , first, second]) =>
      Array.from({ length: around }, () => [first, second]),
    );
    let next = 0;
    add(geometry, look, () => carried[faces[next++]]);
  };

  /** A rounded lump: its middle, its three half axes, and how much it is turned. */
  const lump = ([x, y, z], [a, b, c], look, [rx, ry, rz] = [0, 0, 0], weights = [1, 1]) => {
    const ball = new THREE.SphereGeometry(1, 12, 8).scale(a, b, c);
    ball.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    add(ball, look, () => weights);
  };

  /** Makes the mesh data. */
  const finish = () => {
    const geometry = new THREE.BufferGeometry();
    for (const [name, values, size] of [
      ['position', positions, 3],
      ['normal', normals, 3],
      ['color', colours, 3],
      ['bone', bones, 4],
      ['mark', marks, 2],
    ])
      geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, size));
    return geometry;
  };
  return { skin, lump, finish };
}

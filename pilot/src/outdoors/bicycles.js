/**
 * @file Many bicycles in a row, in a simple shape that costs little to draw.
 */
import { linearColour, paint } from '../core/materials.js';
import { mergeGeometries, obstacles, sharedDummy } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';

/** Colours of the frames. */
const BICYCLE_COLOURS = ['#23272e', '#23272e', '#5b2021', '#23402c', '#2d4668', '#7d7b74'];

/** Metres between two bicycles. */
const BICYCLE_SPACING = 0.46;

/** Pipes of the frame, from one point to another in the plane of the bicycle, and their radius. */
const BICYCLE_PIPES = [
  [-0.12, 0.3, -0.24, 0.86, 0.018],
  [-0.12, 0.3, 0.35, 0.78, 0.018],
  [-0.21, 0.74, 0.34, 0.83, 0.018],
  [-0.53, 0.35, -0.12, 0.3, 0.012],
  [-0.53, 0.35, -0.2, 0.72, 0.012],
  [0.53, 0.35, 0.33, 0.98, 0.018],
];

/** The painted frame with its mudguards. */
function bicycleFrame() {
  const parts = BICYCLE_PIPES.map(([x1, y1, x2, y2, radius]) => {
    const pipe = new THREE.CylinderGeometry(radius, radius, Math.hypot(x2 - x1, y2 - y1), 4);
    pipe.rotateZ(Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2);
    return pipe.translate((x1 + x2) / 2, (y1 + y2) / 2, 0);
  });
  for (const wheel of [-0.53, 0.53])
    parts.push(
      new THREE.TorusGeometry(0.37, 0.022, 3, 8, Math.PI * 0.8).rotateZ(0.3).translate(wheel, 0.35, 0),
    );
  return mergeGeometries(parts.map((part) => part.toNonIndexed()));
}

/** Tyres, saddle, handlebar and carrier. */
function bicycleRubber() {
  const parts = [-0.53, 0.53].map((wheel) =>
    new THREE.TorusGeometry(0.33, 0.022, 4, 16).translate(wheel, 0.35, 0),
  );
  parts.push(
    new THREE.BoxGeometry(0.27, 0.06, 0.17).translate(-0.27, 0.9, 0),
    new THREE.BoxGeometry(0.03, 0.03, 0.54).translate(0.29, 1, 0),
    new THREE.BoxGeometry(0.42, 0.02, 0.13).translate(-0.6, 0.77, 0),
  );
  return mergeGeometries(parts.map((part) => part.toNonIndexed()));
}

/**
 * Parks bicycles side by side along a line, with the front wheels to the left of it.
 *
 * @param {number[]} from - metres east and north
 * @param {number[]} to - metres east and north
 */
export const parkBicycles = (from, to) => parkBicycleRows([[from, to]]);

/**
 * Parks bicycles along many lines. They are all drawn at once.
 *
 * @param {number[][][]} rows - both ends of each line, as in parkBicycles
 */
export function parkBicycleRows(rows) {
  const lines = rows.map(([from, to]) => {
    const [length, along] = [
      Math.hypot(to[0] - from[0], to[1] - from[1]),
      Math.atan2(to[1] - from[1], to[0] - from[0]),
    ];
    obstacles.push([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, along, length / 2, 0.95]);
    return { from, along, count: Math.floor(length / BICYCLE_SPACING) };
  });
  const total = lines.reduce((sum, { count }) => sum + count, 0);
  const shapes = [
    [bicycleFrame(), paint('#ffffff', { roughness: 0.5 })],
    [bicycleRubber(), paint('#1f1e1d')],
  ].map(([geometry, material]) => new THREE.InstancedMesh(geometry, material, total));
  let parked = 0;
  lines.forEach(({ from, along, count }, n) => {
    const chance = createRandom(1954 + n);
    for (let i = 0; i < count; i++, parked++) {
      const s = (i + 0.5) * BICYCLE_SPACING;
      const aside = (chance() - 0.5) * 0.3;
      const [x, y] = [
        from[0] + Math.cos(along) * s - Math.sin(along) * aside,
        from[1] + Math.sin(along) * s + Math.cos(along) * aside,
      ];
      sharedDummy.position.set(x, groundHeight(x, y), -y);
      const turn = along + Math.PI / 2 + (chance() - 0.5) * 0.3;
      sharedDummy.rotation.set((chance() - 0.5) * 0.24, turn, 0, 'YXZ');
      sharedDummy.scale.setScalar(0.92 + chance() * 0.1);
      sharedDummy.updateMatrix();
      for (const shape of shapes) shape.setMatrixAt(parked, sharedDummy.matrix);
      const colour = BICYCLE_COLOURS[Math.floor(chance() * BICYCLE_COLOURS.length)];
      shapes[0].setColorAt(parked, linearColour(colour));
    }
  });
  sharedDummy.rotation.set(0, 0, 0, 'XYZ');
  sharedDummy.scale.set(1, 1, 1);
  for (const shape of shapes) {
    shape.castShadow = shape.receiveShadow = true;
    shape.frustumCulled = false;
    scene.add(shape);
  }
}

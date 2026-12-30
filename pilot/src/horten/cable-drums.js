/**
 * @file The cable drums around the factory of Nordisk Metalaktieselskab by the harbour, and its brick chimney.
 *
 * The rows are where they lay in the aerial photo of 18 May 1964. The colours, most of them yellow, are from Widerøe's
 * colour photo of 30 September the same year. How many there were in each row is counted as well as the photos allow.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { mergeGeometries, obstacles } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';

/** Rows of drums: from and to in metres, how many side by side, how many rows, height of a drum, and the colours. */
const DRUM_ROWS = [
  [1853.5, 3213, 1843, 3187.5, 17, 1, 1.5, 'yellow'],
  [1831, 3168, 1821, 3143, 13, 1, 1.7, 'yellow'],
  [1816.5, 3138, 1802.5, 3107, 20, 2, 1.2, 'yellow'],
  [1826, 3122, 1816, 3096, 14, 2, 1.1, 'grey'],
  [1866, 3205.5, 1877, 3201, 7, 1, 1.6, 'yellow'],
  [1799, 3099.5, 1787.5, 3080.5, 12, 4, 1.3, 'yellow'],
  [1814.5, 3077.5, 1846, 3076, 22, 3, 1.2, 'yellow'],
  [1853, 3091, 1849, 3082, 6, 2, 1.3, 'red'],
  [1791, 3033, 1782, 3012, 9, 2, 1.5, 'yellow'],
  [1762, 3016, 1778, 3009, 10, 2, 1.1, 'yellow'],
  [1790, 3008, 1800, 3002, 8, 5, 1.1, 'yellow'],
  [1766, 2984, 1775, 2964, 11, 5, 1.4, 'yellow'],
];

/** Colours of the flanges, by the name of the row. */
const FLANGES = {
  yellow: ['#d39a1c', '#dca92a', '#c08f2c', '#cf961f', '#a8843a', '#d8ac3f'],
  grey: ['#b9b6ab', '#c9c6bb', '#8f887a', '#a39a86', '#d3cfc2'],
  red: ['#c4623a', '#b95a34', '#cdaa45', '#c86b41'],
};

/** Middle of the chimney, which stands by itself west of the factory, and how high it is. */
const FACTORY_CHIMNEY = { x: 1829.6, y: 3130.6, angle: 1.245, high: 14.5 };

/**
 * A number between 0 and 1 that is always the same for the same place.
 *
 * @param {number} seed - number of the drum
 */
function shareOf(seed) {
  const value = Math.sin(seed * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * All drums as places: x, y, radius, direction and colour.
 *
 * @returns {Array} one for each drum
 */
function placeDrums() {
  const drums = [];
  let seed = 0;
  for (const [x0, y0, x1, y1, count, rows, high, name] of DRUM_ROWS) {
    const [dx, dy] = [x1 - x0, y1 - y0];
    const long = Math.hypot(dx, dy);
    for (let row = 0; row < rows; row++)
      for (let i = 0; i < count; i++) {
        seed++;
        if (rows > 1 && shareOf(seed * 3) < 0.12) continue; // someone fetched it
        const along = (i + 0.5 + (shareOf(seed) - 0.5) * 0.3) / count;
        const across = row * high * 1.25 + (shareOf(seed * 7) - 0.5) * 0.4;
        const size = (high / 2) * (0.82 + shareOf(seed * 5) * 0.3);
        const colours = FLANGES[name];
        drums.push({
          x: x0 + dx * along + (dy / long) * across,
          y: y0 + dy * along - (dx / long) * across,
          size,
          turn: Math.atan2(dy, dx) + (shareOf(seed * 11) - 0.5) * 0.35,
          colour: colours[Math.floor(shareOf(seed * 13) * colours.length)],
        });
      }
  }
  return drums;
}

/**
 * The shape of a drum that stands on its rims, one metre in radius: two flanges, and between them the cable.
 *
 * @returns {{flanges: THREE.BufferGeometry, cable: THREE.BufferGeometry}} the parts, with the axle along x
 */
function drumShape() {
  const disc = (radius, thick, X, sides) =>
    new THREE.CylinderGeometry(radius, radius, thick, sides)
      .rotateZ(Math.PI / 2)
      .translate(X, 0, 0)
      .toNonIndexed();
  return {
    flanges: mergeGeometries([disc(1, 0.12, -0.52, 18), disc(1, 0.12, 0.52, 18)]),
    cable: disc(0.8, 0.94, 0, 14),
  };
}

/** Lays out the drums, and lets the visitor walk around the rows, not through them. */
function layDrums() {
  const drums = placeDrums();
  const { flanges, cable } = drumShape();
  const wood = new THREE.InstancedMesh(flanges, paint('#ffffff', { roughness: 0.85 }), drums.length);
  const wound = new THREE.InstancedMesh(cable, paint('#2b2a2a', { roughness: 0.6 }), drums.length);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  drums.forEach(({ x, y, size, turn, colour }, i) => {
    dummy.position.set(x, groundHeight(x, y) + size - 0.03, -y);
    dummy.rotation.set(0, turn, 0);
    dummy.scale.setScalar(size);
    dummy.updateMatrix();
    wood.setMatrixAt(i, dummy.matrix);
    wood.setColorAt(i, tint.set(colour));
    wound.setMatrixAt(i, dummy.matrix);
  });
  for (const mesh of [wood, wound]) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
  for (const [x0, y0, x1, y1, , rows, high] of DRUM_ROWS) {
    const [dx, dy] = [x1 - x0, y1 - y0];
    const long = Math.hypot(dx, dy);
    const middle = ((rows - 1) * high * 1.25) / 2;
    obstacles.push([
      (x0 + x1) / 2 + (dy / long) * middle,
      (y0 + y1) / 2 - (dx / long) * middle,
      Math.atan2(dy, dx),
      long / 2 + 0.2,
      middle + high / 2 + 0.2,
    ]);
  }
}

/** The square chimney of brick. */
function raiseChimney() {
  const { x, y, angle, high } = FACTORY_CHIMNEY;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  build.box(1.9, high + 0.6, 1.7, paint('#b5745c', { kind: 6 }), 0, -0.6, 0);
  build.box(2.05, 0.3, 1.85, paint('#8d8880', { kind: 5 }), 0, high, 0);
  build.obstruct(0, 0, 1.2, 1.1);
  build.finish();
}

/** Builds what stands in the yard of the factory. */
export function fillFactoryYard() {
  layDrums();
  raiseChimney();
}

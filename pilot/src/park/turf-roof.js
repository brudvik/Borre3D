/**
 * @file The turf on the roof of the house in Borreparken: a thick layer of earth, with grass and straw growing on it.
 *
 * It follows Dagbladet's photos from the early 1960s, where the grass stands up along the whole edge of the roof.
 */
import { canvasTexture, foliageMaterial, linearColour, paint, standardMaterial } from '../core/materials.js';
import { createRandom } from '../core/random.js';

/** Thickness of the turf in metres. */
const TURF_THICKNESS = 0.17;

/** Tufts of grass on every square metre. */
const TUFTS = 42;

/** Colours of the grass: fresh, dry and withered. */
const GRASS_COLOURS = ['#6f8a3a', '#7f8f45', '#5c7433', '#a39558', '#b7a468'].map(linearColour);

/** Random numbers for the turf, so that it does not disturb the rest of the village. */
const turfRandom = createRandom(1963);

/**
 * The ground between the straws: moss, earth and withered grass in patches.
 *
 * @param {function(): number} [random] - where the random numbers come from
 */
export function turfGround(random = turfRandom) {
  const map = canvasTexture(512, 512, (c, W) => {
    c.fillStyle = '#5d5b33';
    c.fillRect(0, 0, W, W);
    // drawn on all sides of the edges too, so that the repeats do not show
    const patch = (colour, x, y, radius) => {
      c.fillStyle = colour;
      for (const dx of [-W, 0, W])
        for (const dy of [-W, 0, W]) {
          c.beginPath();
          c.arc(x + dx, y + dy, radius, 0, 7);
          c.fill();
        }
    };
    const colours = [
      'rgba(96,112,48,.16)',
      'rgba(112,82,48,.16)',
      'rgba(70,82,36,.18)',
      'rgba(150,134,82,.13)',
    ];
    for (let i = 0; i < 420; i++) patch(colours[i % 4], random() * W, random() * W, 8 + random() * 34);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = ['rgba(124,138,66,.5)', 'rgba(48,46,26,.5)', 'rgba(158,142,90,.45)'][i % 3];
      c.fillRect(random() * W, random() * W, 1.5, 2 + random() * 6);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(0.28, 0.28);
  return standardMaterial({ map, side: 2, roughness: 1 });
}

/**
 * Straws of grass as one mesh. Each is a thin triangle that leans a little.
 *
 * @param {number} long - half the length of the roof
 * @param {number} wide - from the ridge to the edge, along the ground
 * @param {function(number): number} topAt - height of the turf across the house
 */
function grassStraws(long, wide, topAt) {
  const positions = [],
    colours = [],
    normals = [];
  const straw = (x, z, tall) => {
    const turn = turfRandom() * 6.3,
      [dx, dz] = [Math.cos(turn) * 0.014, Math.sin(turn) * 0.014],
      y = topAt(z) - 0.02,
      colour = GRASS_COLOURS[Math.floor(turfRandom() * GRASS_COLOURS.length)],
      lean = () => (turfRandom() - 0.5) * tall * 0.7;
    positions.push(x - dx, y, z - dz, x + dx, y, z + dz, x + lean(), y + tall, z + lean());
    for (const light of [0.45, 0.45, 1]) {
      colours.push(colour.r * light, colour.g * light, colour.b * light);
      normals.push(0, 0.92, Math.sign(z) * 0.38);
    }
  };
  const count = 4 * long * wide * TUFTS;
  for (let i = 0; i < count; i++) {
    const x = (turfRandom() * 2 - 1) * long,
      z = (turfRandom() * 2 - 1) * wide,
      // it grows in patches
      lush = 0.5 + 0.28 * Math.sin(x * 1.7 + z) + 0.24 * Math.sin(z * 2.3 - x * 0.6);
    if (turfRandom() > lush + 0.25) continue;
    for (let k = 0; k < 3; k++)
      straw(
        x + turfRandom() * 0.07,
        z + turfRandom() * 0.07 * -Math.sign(z),
        0.07 + turfRandom() * 0.17 * lush,
      );
  }
  // the grass is longest along the edges and the ridge
  for (let x = -long; x < long; x += 0.022)
    for (const z of [-wide + 0.03, wide - 0.03, 0.02, -0.02])
      straw(x + turfRandom() * 0.02, z, 0.1 + turfRandom() * 0.22);
  const geometry = new THREE.BufferGeometry();
  for (const [name, values] of [
    ['position', positions],
    ['normal', normals],
    ['color', colours],
  ])
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 3));
  return geometry;
}

/**
 * Lays the turf on a gable roof.
 *
 * @param {Object} build - builder from createBuilder, in the coordinates of the house
 * @param {number} long - half the length of the roof, with its overhang
 * @param {number} wide - half the width of the roof, with its overhang
 * @param {number} low - height of the roof boards at the edge
 * @param {number} ridge - height of the roof boards at the ridge
 * @returns {{geometry: THREE.BufferGeometry, material: THREE.Material}} the grass, to be placed like the house
 */
export function layTurf(build, long, wide, low, ridge) {
  const ground = turfGround(),
    earth = paint('#4a4029'),
    top = (z) => ridge + ((low - ridge) * Math.abs(z)) / wide + TURF_THICKNESS;
  for (const side of [-1, 1]) {
    const edge = side * wide;
    build.face(
      ground,
      [-long, top(edge), edge],
      [long, top(edge), edge],
      [long, top(0), 0],
      [-long, top(0), 0],
    );
    build.box(2 * long, TURF_THICKNESS, 0.05, earth, 0, low, edge);
  }
  return {
    geometry: grassStraws(long, wide, top),
    material: foliageMaterial({ vertexColors: true, side: 2 }),
  };
}

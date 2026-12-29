/**
 * @file Birds: gulls by the sea and over the fields, crows around the church, and swallows at the crossroads.
 */
import { linearColour } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { patchMaterial } from '../shading/patch-material.js';
import { sharedUniforms } from '../shading/uniforms.js';

/** What all gulls have in common. */
const GULL = { isGull: true, speed: 8, span: 1.25, beats: 2.6, glide: 0.6, colour: '#e9e9e6' };

/**
 * The flocks: middle in metres east and north, height above the ground, radius, speed in metres per second,
 * wing span in metres, wing beats per second, and how much of the time they glide.
 */
const FLOCKS = [
  { ...GULL, count: 9, at: [575, -530], height: 17, radius: 42 },
  { ...GULL, count: 5, at: [-30, -235], height: 19, radius: 48 },
  {
    count: 8,
    at: [78, -8],
    height: 27,
    radius: 26,
    speed: 8,
    span: 0.9,
    beats: 3.6,
    glide: 0.25,
    colour: '#1c1d20',
  },
  {
    count: 9,
    at: [2, -14],
    height: 9,
    radius: 30,
    speed: 12,
    span: 0.33,
    beats: 7,
    glide: 0.45,
    colour: '#1a2130',
  },
  // the harbour in Åsgårdstrand
  { ...GULL, count: 8, at: [492, -3592], height: 15, radius: 46 },
  // the ferry quay in Horten
  { ...GULL, count: 7, at: [1925, 3286], height: 18, radius: 44 },
];

/** Where the gulls are now: metres east, north and up. Empty while they sleep. */
export const gulls = [];

/** The meshes with what is needed to move them. */
const flocks = [];

/** Helper for the matrices. */
const bird = new THREE.Object3D();
bird.rotation.order = 'YXZ';

/**
 * A bird with its beak along x: a slim body, a tail, and wings that the graphics card moves.
 */
function birdGeometry() {
  const p = [];
  const triangle = (...corners) => p.push(...corners.flat());
  for (const s of [-1, 1]) {
    triangle([0.24, 0, 0], [-0.2, 0.03, 0], [0, 0.0, s * 0.055]);
    triangle([0.24, 0, 0], [-0.2, -0.045, 0], [0, 0.0, s * 0.055]);
    triangle([-0.17, 0, 0], [-0.36, 0, s * 0.07], [-0.32, 0, 0]);
    triangle([0.11, 0.01, 0], [-0.08, 0.01, 0], [0.13, 0.01, s * 0.25]);
    triangle([-0.08, 0.01, 0], [0.13, 0.01, s * 0.25], [-0.05, 0.01, s * 0.25]);
    triangle([0.13, 0.01, s * 0.25], [-0.05, 0.01, s * 0.25], [-0.09, 0.01, s * 0.5]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const up = p.map((_, i) => (i % 3 == 1 ? 1 : 0));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3));
  return geometry;
}

/**
 * Lets the birds out.
 */
export function buildBirds() {
  const random = createRandom(4711);
  for (const flock of FLOCKS) {
    const geometry = birdGeometry();
    const phases = Float32Array.from({ length: flock.count }, random);
    geometry.setAttribute('phase', new THREE.InstancedBufferAttribute(phases, 1));
    const material = patchMaterial(
      new THREE.MeshLambertMaterial({ color: linearColour(flock.colour), side: THREE.DoubleSide }),
      {
        vertexHead: 'attribute float phase;',
        vertexBody: `
  float gliding = smoothstep(${(1 - flock.glide - 0.1).toFixed(2)}, ${(1.1 - flock.glide).toFixed(2)},
    .5 + .5 * sin(uTime * .8 + phase * 40.));
  float beat = sin(uTime * ${(flock.beats * 6.283).toFixed(1)} + phase * 60.) * (1. - gliding * .92) + gliding * .25;
  transformed.y += abs(position.z) * beat * .75;
  transformed.z *= 1. - .16 * abs(beat);
`,
      },
    );
    const mesh = new THREE.InstancedMesh(geometry, material, flock.count);
    mesh.frustumCulled = false;
    scene.add(mesh);
    const paths = Array.from({ length: flock.count }, () => ({
      start: random() * 100,
      size: 0.45 + random() * 0.6,
      height: (random() - 0.5) * flock.height * 0.5,
      turn: random() < 0.5 ? -1 : 1,
      east: (random() - 0.5) * flock.radius * 0.5,
      north: (random() - 0.5) * flock.radius * 0.5,
    }));
    flocks.push({ ...flock, mesh, paths, ground: Math.max(0, groundHeight(...flock.at)) });
  }
}

/**
 * Where a bird is: an uneven loop around the middle of the flock.
 *
 * @param {Object} flock - from FLOCKS
 * @param {Object} path - what is special for this bird
 * @param {number} time - seconds
 * @returns {number[]} metres east, north and above the sea
 */
function birdAt(flock, path, time) {
  const radius = flock.radius * path.size;
  const angle = path.start + (time * flock.speed * path.turn) / radius;
  return [
    flock.at[0] + path.east + Math.cos(angle) * radius + Math.sin(angle * 2.3) * radius * 0.25,
    flock.at[1] + path.north + Math.sin(angle) * radius * 0.8 + Math.cos(angle * 1.7) * radius * 0.2,
    flock.ground + flock.height + path.height + Math.sin(angle * 1.9 + path.start) * flock.height * 0.16,
  ];
}

/**
 * Moves the birds. They sleep when it is dark.
 *
 * @param {number} time - seconds
 * @param {boolean} visible - false while the aerial photo is shown
 */
export function updateBirds(time, visible) {
  const awake = visible && sharedUniforms.daylight.value > 0.45;
  gulls.length = 0;
  for (const flock of flocks) {
    flock.mesh.visible = awake;
    if (!awake) continue;
    flock.paths.forEach((path, i) => {
      const [x, y, z] = birdAt(flock, path, time);
      const [x2, y2, z2] = birdAt(flock, path, time + 0.2);
      if (flock.isGull) gulls.push([x, y, z]);
      bird.position.set(x, z, -y);
      bird.rotation.y = Math.atan2(y2 - y, x2 - x);
      bird.rotation.z = Math.atan2(z2 - z, Math.hypot(x2 - x, y2 - y));
      bird.rotation.x = -0.35 * path.turn;
      bird.scale.setScalar(flock.span);
      bird.updateMatrix();
      flock.mesh.setMatrixAt(i, bird.matrix);
    });
    flock.mesh.instanceMatrix.needsUpdate = true;
  }
}

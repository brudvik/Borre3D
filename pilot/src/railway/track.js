/**
 * @file Ballast, rails, sleepers, platform and the level crossing.
 */
import { vec3 } from '../core/helpers.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addBox } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { scene } from '../core/stage.js';
import { RAILWAY } from './alignment.js';
import { RAVEIEN_CROSSING } from './crossings.js';
import { sweepAlongTrack } from './sweep.js';
import { layPlatformFloor } from './platform-floor.js';

/** Where sleepers are laid from, north of Skoppum. */
const SLEEPERS_FROM = [-2577, 1370];

/**
 * Ballast coloured from the 1970 pictures, sleepers, and rails with a polished head.
 *
 * @param {Object[]} tracks - from createTrack
 */
export function layRails(tracks) {
  const pk = canvasTexture(256, 256, (c, w) => {
    c.fillStyle = '#7b7167';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = ['#8f887e', '#645a50', '#a39c92', '#57493d', '#837567'][i % 5];
      c.beginPath();
      c.ellipse(random() * w, random() * w, randomBetween(2, 6), randomBetween(2, 5), random() * 3, 0, 7);
      c.fill();
    }
  });
  pk.wrapS = pk.wrapT = 1000;
  const ballastMat = standardMaterial({ map: pk, side: 2, kind: 4 });
  const rustMat = paint('#6e4a35', { side: 2 }),
    railHeadMat = paint('#a9a7a3', { metalness: 0.7, roughness: 0.32, envMapIntensity: 1, side: 2 });
  for (const track of tracks)
    for (const [from, to, step] of railPieces(track)) {
      const sweep = (profile, material) => sweepAlongTrack(profile, from, to, step, material, false, track);
      sweep(
        [
          [2.7, -0.55],
          [1.65, 0.13],
          [-1.65, 0.13],
          [-2.7, -0.55],
        ],
        ballastMat,
      );
      for (const e of [-0.752, 0.752]) {
        const side = [
          [0.07, 0.2],
          [0.012, 0.24],
          [0.012, 0.33],
          [0.036, 0.345],
          [0.036, 0.375],
        ];
        sweep(
          side.map(([v, h]) => [e + v, h]),
          rustMat,
        );
        sweep(side.map(([v, h]) => [e - v, h]).reverse(), rustMat);
        sweep(
          [
            [e + 0.036, 0.375],
            [e - 0.036, 0.375],
          ],
          railHeadMat,
        );
      }
    }
}

/** Metres of rails on each side of the crossing on Raveien that are drawn in short steps, close to the asphalt. */
const NEAR_CROSSING = 60;

/**
 * The pieces that the rails of a track are drawn in: from, to and the length of a step, in metres.
 *
 * @param {Object} track - from createTrack
 */
function railPieces(track) {
  if (track != RAILWAY) return [[0, track.length, 6]];
  const crossing = track.distanceAt(...RAVEIEN_CROSSING.at);
  const [from, to] = [crossing - NEAR_CROSSING, crossing + NEAR_CROSSING];
  return [
    [0, from, 6],
    [from, to, 1],
    [to, track.length, 6],
  ];
}

/**
 * Lays the sleepers of one track. They are drawn in pieces, so that only those in view cost time.
 *
 * @param {THREE.Object3D} dummy - helper for instance matrices
 * @param {Object} track - from createTrack
 */
export function laySleepers(dummy, track) {
  const isHortenLine = track == RAILWAY;
  const from = isHortenLine ? track.distanceAt(...SLEEPERS_FROM) : 0;
  const to = track.length;
  for (let a = from; a < to; a += SLEEPER_PIECE)
    laySleeperPiece(dummy, track, a, Math.min(to, a + SLEEPER_PIECE));
  dummy.rotation.set(0, 0, 0);
}

/** Metres of track in one piece of sleepers. */
const SLEEPER_PIECE = 204;

/**
 * Lays one piece of sleepers.
 *
 * @param {THREE.Object3D} dummy - helper for instance matrices
 * @param {Object} track - from createTrack
 * @param {number} a - start along the track in metres
 * @param {number} b - end along the track in metres
 */
function laySleeperPiece(dummy, track, a, b) {
  const [middleX, middleY, middleZ] = track.at((a + b) / 2),
    n = Math.floor((b - a) / 0.68),
    instances = new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.16, 2.5), paint('#4a3d33'), n),
    tint = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const [x, y, z, r] = track.at(a + i * 0.68);
    dummy.position.set(x - middleX, z + 0.125 - middleZ, middleY - y);
    dummy.rotation.set(0, r + randomBetween(-0.012, 0.012), 0);
    dummy.updateMatrix();
    instances.setMatrixAt(i, dummy.matrix);
    instances.setColorAt(i, tint.setHSL(0.07, randomBetween(0.05, 0.2), randomBetween(0.6, 1)));
  }
  instances.receiveShadow = true;
  // three.js measures the first sleeper only, so the sphere around the whole piece is given here
  instances.geometry.boundingSphere = new THREE.Sphere(vec3(0, 0, 0), SLEEPER_PIECE / 2 + 4);
  instances.position.set(middleX, middleZ, -middleY);
  scene.add(instances);
}

/**
 * Platform to the right of the track: a stone edge towards the track, worn gravel behind it.
 *
 * @param {boolean} isIsland - true when the ground behind it is as high as the platform
 * @param {Object} track - from createTrack
 * @param {number} a - start along the track in metres
 * @param {number} b - end along the track in metres
 */
export function buildPlatform(isIsland, track, a, b) {
  buildPlatformSide(isIsland ? 'island' : 'slope', -1, track, a, b);
}

/**
 * Platform to the left of the track, paved up to the station building.
 *
 * @param {Object} track - from createTrack
 * @param {number} a - start along the track in metres
 * @param {number} b - end along the track in metres
 */
export function buildLeftPlatform(track, a, b) {
  buildPlatformSide('wide', 1, track, a, b);
}

/**
 * The low gravel platform of a halt, with an edge of concrete.
 *
 * @param {number} side - 1 to the left of the track, and -1 to the right
 * @param {Object} track - from createTrack
 * @param {number} a - start along the track in metres
 * @param {number} b - end along the track in metres
 */
export function buildHaltPlatform(side, track, a, b) {
  buildPlatformSide('slope', side, track, a, b);
}

/**
 * The narrow platform between two tracks, to the left of one of them.
 *
 * @param {Object} track - from createTrack
 * @param {number} a - start along the track in metres
 * @param {number} b - end along the track in metres
 */
export function buildNarrowPlatform(track, a, b) {
  buildPlatformSide('narrow', 1, track, a, b);
}

/** Cross sections behind the stone edge: metres from the middle of the track, and height. */
const BEHIND_EDGE = {
  island: [
    [2.5, 0.5],
    [4.6, 0.52],
    [5.2, 0.3],
  ],
  slope: [
    [2.5, 0.5],
    [3.6, 0.44],
    [5, 0.1],
    [5.6, -0.25],
  ],
  narrow: [
    [2.5, 0.5],
    [4.3, 0.5],
    [4.31, -0.4],
  ],
  wide: [
    [2.5, 0.5],
    [10.6, 0.54],
    [11.1, 0.1],
    [11.6, -0.4],
  ],
};

/** Middle and width of the walls at the ends, for the platforms where they are wider. */
const END_WALLS = { wide: [4.8, 6.1], narrow: [3.02, 2.58] };

/**
 * Platform on one side of a track.
 *
 * @param {string} shape - cross section, from BEHIND_EDGE
 * @param {number} side - 1 to the left of the track, and -1 to the right
 * @param {Object} track - from createTrack
 * @param {number} a - start along the track in metres
 * @param {number} b - end along the track in metres
 */
function buildPlatformSide(shape, side, track, a, b) {
  const isIsland = shape != 'slope';
  const eaves = paint('#a7a39a', { kind: 4, side: 2 }),
    gr = canvasTexture(128, 128, (c, w) => {
      c.fillStyle = isIsland ? '#a1957e' : '#5d554c';
      c.fillRect(0, 0, w, w);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = (isIsland ? ['#b3a78f', '#8f8570', '#a89a80'] : ['#6b6258', '#4b443c', '#7a7065'])[
          i % 3
        ];
        c.fillRect(random() * w, random() * w, randomBetween(1, 4), randomBetween(1, 3));
      }
    });
  gr.wrapS = gr.wrapT = 1000;
  sweepAlongTrack(
    [
      [side * 1.72, -0.4],
      [side * 1.72, 0.5],
      [side * 2.5, 0.5],
    ],
    a,
    b,
    2,
    eaves,
    true,
    track,
  );
  sweepAlongTrack(
    BEHIND_EDGE[shape].map(([across, height]) => [side * across, height]),
    a,
    b,
    2,
    standardMaterial({ map: gr, side: 2 }),
    false,
    track,
  );
  layPlatformFloor([[1.72, 0.5], ...BEHIND_EDGE[shape]], side, track, a, b);
  for (let s = a + 1.1; s < b; s += 1.1) {
    const [x, y, z, r] = track.at(s);
    addBox(
      x - Math.sin(r) * 2.11 * side,
      y + Math.cos(r) * 2.11 * side,
      z + 0.499,
      0.025,
      0.006,
      0.78,
      r,
      paint('#5f5b54'),
      false,
    );
  }
  for (const s of [a, b]) {
    const [x, y, z, r] = track.at(s);
    const [middle, width] = END_WALLS[shape] ?? [2.9, 2.3];
    addBox(
      x - Math.sin(r) * middle * side,
      y + Math.cos(r) * middle * side,
      z - 0.4,
      0.2,
      0.88,
      width,
      r,
      eaves,
    );
  }
}

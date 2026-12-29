/**
 * @file Groups of boats that are drawn as one mesh. Those afloat rock a little on the waves, with their ropes.
 */
import { linearColour } from '../core/materials.js';
import { addMesh, buildGeometry, mergeGeometries } from '../core/meshes.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { patchMaterial } from '../shading/patch-material.js';

/** Colours by their CSS name. They take the place of materials in a builder. */
const TONES = new Map();

/**
 * A colour for a part of a boat.
 *
 * @param {string} css - CSS colour
 */
export function tone(css) {
  if (!TONES.has(css)) TONES.set(css, { colour: linearColour(css), userData: {} });
  return TONES.get(css);
}

/** The material of all boats: painted or varnished wood, wet and green along the water. */
const BOAT_MATERIAL = patchMaterial(
  new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.52, envMapIntensity: 0.5 }),
  {
    vertexHead: `
  // where the boat lies, its direction, and how much it moves
  attribute vec4 berth;
  uniform float uWind;
  varying vec2 vPlank;`,
    vertexBody: `
  vPlank = uv;
  if (berth.w > 0.) {
    vec3 ahead = vec3(cos(berth.z), 0., -sin(berth.z)), side = vec3(-ahead.z, 0., ahead.x);
    vec3 from = position - vec3(berth.x, ${SEA_LEVEL.toFixed(2)}, berth.y);
    float own = berth.x * .37 + berth.y * .23, swing = berth.w * mix(.5, 1.7, clamp(uWind / 16., 0., 1.));
    float roll = (sin(uTime * 1.55 + own) + .5 * sin(uTime * 2.3 + own * 1.7)) * .024 * swing;
    float pitch = sin(uTime * 1.2 + own * 2.1) * .009 * swing;
    float heave = (sin(uTime * 1.05 + own * 1.3) + .4 * sin(uTime * 1.9 + own)) * .016 * swing;
    transformed += side * (-roll * from.y) + ahead * (-pitch * from.y + .05 * swing * sin(uTime * .31 + own));
    transformed.y += heave + roll * dot(from, side) + pitch * dot(from, ahead);
  }`,
    fragmentHead: 'varying vec2 vPlank;',
    mapCode: `
  {
    float grain = texture2D(noiseMap, vPlank * vec2(.07, 2.6)).g, worn = texture2D(noiseMap, vWorld.xz * .11).r;
    diffuseColor.rgb *= .84 + .2 * grain + .14 * worn;
    float wet = 1. - smoothstep(.0, .13, vWorld.y - ${(SEA_LEVEL + 0.03).toFixed(2)} + (grain - .5) * .1);
    diffuseColor.rgb *= mix(vec3(1.), vec3(.42, .47, .33), wet);
  }`,
  },
);

/**
 * Geometry of a rope that hangs between two points. The first number of `uv` runs from 0 to 1 along it.
 *
 * @param {number[]} from - metres east and north, and height
 * @param {number[]} to - the other end
 * @param {number} sag - how far down it hangs in the middle, in metres
 * @param {number} [thick] - radius in metres
 */
export function ropeGeometry(from, to, sag, thick = 0.012) {
  const [positions, uvs, indices] = [[], [], []];
  const pieces = 9;
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const across = [-(to[1] - from[1]) / long, (to[0] - from[0]) / long];
  for (let i = 0; i <= pieces; i++) {
    const t = i / pieces;
    const [x, y, z] = [0, 1, 2].map((k) => from[k] + (to[k] - from[k]) * t);
    const height = Math.max(z - 4 * sag * t * (1 - t), SEA_LEVEL - 0.25);
    for (let k = 0; k < 3; k++) {
      const turn = (k * Math.PI * 2) / 3;
      const out = Math.cos(turn) * thick;
      positions.push(x + across[0] * out, height + Math.sin(turn) * thick, -(y + across[1] * out));
      uvs.push(t, k);
      if (!i) continue;
      const [a, b] = [i * 3 + k, i * 3 + ((k + 1) % 3)];
      indices.push(a - 3, b - 3, b, a - 3, b, a);
    }
  }
  return buildGeometry(positions, uvs, indices);
}

/**
 * Starts a group of boats.
 */
export function createFleet() {
  const all = [];
  /** Keeps a geometry with its colour and how it moves. */
  const keep = (geometry, { colour }, [x, y, angle], amountAt) => {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    const { count } = flat.attributes.position;
    const [colours, berths] = [new Float32Array(count * 3), new Float32Array(count * 4)];
    for (let i = 0; i < count; i++) {
      colours.set([colour.r, colour.g, colour.b], i * 3);
      berths.set([x, -y, angle, amountAt(flat.attributes.uv.getX(i))], i * 4);
    }
    flat.setAttribute('color', new THREE.BufferAttribute(colours, 3));
    flat.setAttribute('berth', new THREE.BufferAttribute(berths, 4));
    all.push(flat);
  };
  return {
    /**
     * Adds the parts of one boat, which are in place.
     *
     * @param {Map} parts - geometries by colour
     * @param {number[]} place - metres east and north, and direction in radians
     * @param {number} amount - how much it moves: 0 on land, and 1 for a small boat
     */
    add(parts, place, amount) {
      for (const [colour, geometries] of parts)
        for (const geometry of geometries) keep(geometry, colour, place, () => amount);
    },
    /**
     * Ties a boat to something that stands still.
     *
     * @param {number[]} place - of the boat
     * @param {number[]} from - on the boat: metres east and north, and height
     * @param {number[]} to - on land
     * @param {number} sag - metres
     */
    tie(place, from, to, sag) {
      keep(ropeGeometry(from, to, sag), tone('#8d8265'), place, (t) => 1 - t);
    },
    /** Draws them. */
    finish() {
      const extra = [
        ['color', 3],
        ['berth', 4],
      ];
      return addMesh(mergeGeometries(all, extra), BOAT_MATERIAL);
    },
  };
}

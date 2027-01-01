/**
 * @file Grass that follows the visitor.
 */
import { SCENE } from '../core/helpers.js';
import { canvasTexture, foliageMaterial } from '../core/materials.js';
import { addMesh } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { isMobile } from '../core/stage.js';
import { state } from '../core/state.js';
import { insideNear, insidePark } from '../core/terrain.js';
import { westTile } from '../core/west-tiles.js';
import { churchWalkGlsl } from '../church/flagstones.js';
import { churchCellars } from '../church/rooms/church-plan.js';
import { PLOT_GRASS_GLSL } from '../shading/plot-ground.js';
import { SHORE_GRASS_GLSL } from '../shading/shore-ground.js';
import { bareFloors } from './bare-floors.js';
import { cellarGlsl, gridArea } from './terrain-mesh.js';

/** An area with nothing in it. */
const NOWHERE = new THREE.Vector4(1e6, 1e6, 1, 1);

/**
 * What a carpet needs to know about the ground.
 *
 * @param {Object} grid - terrain grid
 * @param {THREE.Texture} picture - picture of the ground
 * @param {THREE.Texture} roads - the road mask
 */
export function grassGround(grid, picture, roads) {
  const heights = new THREE.DataTexture(
    Float32Array.from(grid.H, (v) => v / 100),
    grid.nx,
    grid.ny,
    THREE.RedFormat,
    THREE.FloatType,
  );
  heights.needsUpdate = true;
  return { heights, picture, roads, area: gridArea(grid), size: new THREE.Vector3(grid.nx, grid.ny, grid.d) };
}

/**
 * Lays a carpet on another ground.
 *
 * @param {THREE.Mesh} carpet - from createGrass
 * @param {Object} ground - from grassGround
 * @param {THREE.Vector4} [without] - an area where another carpet lies
 */
function layCarpet(carpet, ground, without = NOWHERE) {
  const { heightMap, groundMap, roadMask, area, size, bare } = carpet.material.userData.u;
  heightMap.value = ground.heights;
  groundMap.value = ground.picture;
  roadMask.value = ground.roads;
  area.value = ground.area;
  size.value = ground.size;
  bare.value = without;
}

/** The ground of the tiles on the way to Skoppum. */
let westGrounds = [];

/**
 * Lays the carpets: the village, Borreparken, and two that move from tile to tile on the way to Skoppum.
 *
 * @param {Object} village - from grassGround
 * @param {Object} park - from grassGround
 * @param {Object[]} west - from grassGround, with the tile
 */
export function layGrass(village, park, west) {
  westGrounds = west;
  let seed;
  state.grassFields = [village, park, west[0], west[1]].map((ground, i) => {
    const carpet = createGrass(i > 0);
    layCarpet(carpet, ground, i ? village.area : NOWHERE);
    if (i == 1) seed = state.randomSeed;
    return carpet;
  });
  // what is built after this looks the same, however many carpets there are
  state.randomSeed = seed;
}

/**
 * Shows the carpets where the visitor is.
 *
 * @param {boolean} isLow - false when the visitor is too high up to see grass
 */
export function showGrass(isLow) {
  const [village, park, ...moving] = state.grassFields;
  const { x, y } = state;
  village.visible = isLow && insideNear(x, y, -28);
  park.visible = isLow && insidePark(x, y, -28);
  const here = isLow && westTile(x, y, -28, true) ? westGrounds : [];
  const tile = westTile(x, y, 0, true);
  const current = here.find((ground) => ground.tile == tile);
  const near = SCENE.westTiles.filter((other) => !other.fine && other != tile);
  const next = here.find(
    (ground) =>
      near.includes(ground.tile) &&
      x > ground.area.x - 28 &&
      x < ground.area.x + ground.area.z + 28 &&
      y < ground.area.y + 28 &&
      y > ground.area.y - ground.area.w - 28,
  );
  // the second carpet stops where the first one, or the one in the village, begins
  const villageArea = gridArea(SCENE.nearTerrain);
  [current, next].forEach((ground, i) => {
    moving[i].visible = !!ground;
    if (ground) layCarpet(moving[i], ground, i && current ? current.area : villageArea);
  });
}

/**
 * Grass: a carpet that follows the visitor, coloured and lifted by the ground below.
 *
 * @param {boolean} isOpen - true outside the village, where there are no contact shadows
 */
function createGrass(isOpen) {
  const REACH = isMobile ? 17 : 27,
    N = isMobile ? 15000 : 62000,
    g = new THREE.InstancedBufferGeometry(),
    p = [],
    u = [],
    n = [];
  for (let k = 0; k < 2; k++) {
    const c = k ? 0 : 1,
      s = k ? 1 : 0;
    for (const [a, b] of [
      [-0.5, 0],
      [0.5, 0],
      [0.5, 1],
      [-0.5, 0],
      [0.5, 1],
      [-0.5, 1],
    ]) {
      p.push(a * c, b, a * s);
      u.push(a + 0.5, b);
      n.push(0, 1, 0);
    }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  const f = new Float32Array(N * 4);
  for (let i = 0; i < N * 4; i++) f[i] = random();
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(f, 4));
  g.instanceCount = N;
  const gt = canvasTexture(128, 128, (x, w, h) => {
    x.fillStyle = '#000';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) {
      const a = randomBetween(8, w - 8),
        b = randomBetween(-16, 16),
        t = randomBetween(0.35, 0.98) * h;
      x.fillStyle = '#fff';
      x.beginPath();
      x.moveTo(a - 2.6, h);
      x.quadraticCurveTo(a - 1, h - t * 0.6, a + b, h - t);
      x.quadraticCurveTo(a + 2, h - t * 0.55, a + 2.6, h);
      x.fill();
    }
  });
  gt.encoding = THREE.LinearEncoding;
  const m = foliageMaterial(
    { alphaMap: gt, alphaTest: 0.3, alphaToCoverage: true, side: 2 },
    {
      extraUniforms: 1,
      translucent: 1,
      open: isOpen,
      vertexHead: `
  attribute vec4 seed;
  uniform sampler2D heightMap;
  uniform sampler2D groundMap;
  uniform sampler2D roadMask;
  uniform sampler2D contactMap;
  uniform sampler2D noiseMap;
  uniform vec3 uCamera;
  uniform vec4 area, bare;
  uniform vec3 size;
  varying vec3 vGrass;
  float heightAt(vec2 q) {
    vec2 i = floor(q), f = q - i;
    float a = texture2D(heightMap, (i + .5) / size.xy).r, b = texture2D(heightMap, (i + vec2(1.5, .5)) / size.xy).r,
      c = texture2D(heightMap, (i + vec2(.5, 1.5)) / size.xy).r, d = texture2D(heightMap, (i + 1.5) / size.xy).r;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  ${SHORE_GRASS_GLSL}
`,
      vertexBody: `
  {
    float S0 = ${(REACH * 2).toFixed(1)};
    vec2 q = mod(seed.xy * S0 - uCamera.xz + S0 * .5, S0) - S0 * .5;
    float d = length(q);
    q += uCamera.xz;
    vec2 uv2 = vec2(q.x - area.x, area.w - area.y - q.y) / area.zw;
    vec2 away = vec2(q.x - bare.x, q.y + bare.y);
    vec3 k = pow(texture2D(groundMap, uv2).rgb, vec3(2.2));
    ${isOpen ? '' : PLOT_GRASS_GLSL}
    float gr = smoothstep(.006, .035, k.g - max(k.r, k.b)) * ${isOpen ? '1.' : 'step(.55,texture2D(contactMap,uv2).r)'};
    vec3 road = texture2D(roadMask, uv2).rgb;
    // none on a road, but some between the wheel tracks, where the ground picture is green
    float crown = step(.5, road.r) * step(road.g, .1) * (1. - smoothstep(.06, .2, road.b));
    gr *= max(1. - smoothstep(.36, .46, max(road.r, road.g)), crown * .7);
    gr *= step(0., uv2.x) * step(uv2.x, 1.) * step(0., uv2.y) * step(uv2.y, 1.);
    gr *= 1. - step(0., away.x) * step(away.x, bare.z) * step(0., away.y) * step(away.y, bare.w);
    float st = gr * (1. - smoothstep(S0 * .34, S0 * .5, d)) * mix(.5, 1.25, seed.z), v = seed.w * 6.283;
    // long and short patches, and long grass along the walls where the scythe does not reach
    st *= mix(.62, 1.45, smoothstep(.3, .8, texture2D(noiseMap, q * .021).r));
    ${isOpen ? '' : 'st *= mown;'}
    // lawns and the football pitch are mown: there the blue channel is .2
    ${isOpen ? 'st *= 1. - .62 * smoothstep(.13, .17, road.b) * (1. - smoothstep(.23, .27, road.b));' : ''}
    // rough places and the sides of old roads are not mown at all: there it is .5. In the village they are
    st *= 1. + 1.5 * smoothstep(.37, .47, road.b) * (.6 + .8 * seed.y) * step(road.r, .5)
      ${isOpen ? '' : '* step(60., q.x)'};
    ${isOpen ? '' : 'float close = 1. - texture2D(contactMap, uv2).r;\n    st *= 1. + .8 * smoothstep(.06, .3, close);'}
    ${(isOpen ? bareFloors() : churchCellars())
      .map((floor) => `if ${cellarGlsl(floor, 'q')} st = 0.;`)
      .join('\n')}
    ${isOpen ? '' : churchWalkGlsl('q', 'st')}
    vec3 b =
      vec3(position.x * cos(v) - position.z * sin(v), position.y, position.x * sin(v) + position.z
      * cos(v)) * vec3(.34, .24, .34) * st;
    float vi = sin(uTime * 1.7 + q.x * .35 + q.y * .2) * .5 + sin(uTime * 3.3 + q.x * 1.3) * .25;
    b.x += vi * .07 * position.y * st;
    float ground = heightAt(vec2(q.x - area.x, area.y + q.y) / size.z);
    transformed = vec3(q.x, ground - .02, q.y) + b * growsAt(ground);
    vGrass = k * vec3(.98, 1.2, .74) * mix(.62, 1.75, position.y) * mix(.85, 1.2, seed.z);
    if (seed.z > .985 && position.y > .5) vGrass = vec3(.75, .55, .05);
  }
`,
      fragmentHead: 'varying vec3 vGrass;',
      mapCode: 'diffuseColor.rgb=vGrass;',
    },
  );
  const names = ['heightMap', 'groundMap', 'roadMask', 'area', 'size', 'bare'];
  m.userData.u = Object.fromEntries(names.map((name) => [name, { value: null }]));
  const o = addMesh(g, m, false);
  o.frustumCulled = false;
  return o;
}

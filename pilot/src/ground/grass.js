/**
 * @file Grass that follows the visitor.
 */
import { SCENE } from '../core/helpers.js';
import { canvasTexture, foliageMaterial, imageTexture } from '../core/materials.js';
import { addMesh } from '../core/meshes.js';
import { random, randomBetween } from '../core/random.js';
import { isMobile } from '../core/stage.js';
import { glslFloat } from '../core/terrain.js';

/**
 * Grass: a carpet that follows the visitor, coloured and lifted by the ground below.
 *
 * @param {Object} grid - terrain grid
 * @param {HTMLImageElement} groundImage - picture of the ground
 * @param {boolean} isPark - true for the park, false for the village
 */
export function createGrass(grid, groundImage, isPark) {
  // the park carpet stops where the detailed terrain of the village begins
  const near = SCENE.nearTerrain,
    outsideVillage = isPark
      ? `* (1. - step(${glslFloat(near.x0)}, q.x) * step(q.x, ${glslFloat(near.x0 + (near.nx - 1) * near.d)})
      * step(q.y, ${glslFloat(-(near.y0 - (near.ny - 1) * near.d))}))`
      : '';
  const [NEAR_X, NEAR_Y, NEAR_WIDTH, NEAR_DEPTH, D] = [
      grid.x0,
      grid.y0,
      (grid.nx - 1) * grid.d,
      (grid.ny - 1) * grid.d,
      grid.d,
    ],
    REACH = isMobile ? 17 : 27,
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
  const ht = new THREE.DataTexture(
    Float32Array.from(grid.H, (v) => v / 100),
    grid.nx,
    grid.ny,
    THREE.RedFormat,
    THREE.FloatType,
  );
  ht.needsUpdate = true;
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
      park: isPark,
      vertexHead: `
  attribute vec4 seed;
  uniform sampler2D heightMap;
  uniform sampler2D groundMap;
  uniform sampler2D contactMap;
  uniform vec3 uCamera;
  varying vec3 vGrass;
  float heightAt(vec2 q) {
    vec2 i = floor(q), f = q - i;
    float a = texture2D(heightMap, (i + .5) / vec2(${glslFloat(grid.nx)}, ${glslFloat(grid.ny)})).r, b =
      texture2D(heightMap, (i + vec2(1.5, .5)) / vec2(${glslFloat(grid.nx)}, ${glslFloat(grid.ny)})).r, c =
      texture2D(heightMap, (i + vec2(.5, 1.5)) / vec2(${glslFloat(grid.nx)}, ${glslFloat(grid.ny)})).r, d =
      texture2D(heightMap, (i + 1.5) / vec2(${glslFloat(grid.nx)}, ${glslFloat(grid.ny)})).r;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
`,
      vertexBody: `
  {
    float S0 = ${(REACH * 2).toFixed(1)};
    vec2 q = mod(seed.xy * S0 - uCamera.xz + S0 * .5, S0) - S0 * .5;
    float d = length(q);
    q += uCamera.xz;
    vec2 uv2 = vec2((q.x - (${glslFloat(NEAR_X)})) / ${glslFloat(NEAR_WIDTH)},
      (${glslFloat(NEAR_DEPTH - NEAR_Y)} - q.y) / ${glslFloat(NEAR_DEPTH)});
    vec3 k = pow(texture2D(groundMap, uv2).rgb, vec3(2.2));
    float gr = smoothstep(.006, .035, k.g - max(k.r, k.b)) * ${isPark ? '1.' : 'step(.55,texture2D(contactMap,uv2).r)'};
    gr *= step(0., uv2.x) * step(uv2.x, 1.) * step(0., uv2.y) * step(uv2.y, 1.) ${outsideVillage};
    float st = gr * (1. - smoothstep(S0 * .34, S0 * .5, d)) * mix(.5, 1.25, seed.z), v = seed.w * 6.283;
    vec3 b =
      vec3(position.x * cos(v) - position.z * sin(v), position.y, position.x * sin(v) + position.z
      * cos(v)) * vec3(.34, .24, .34) * st;
    float vi = sin(uTime * 1.7 + q.x * .35 + q.y * .2) * .5 + sin(uTime * 3.3 + q.x * 1.3) * .25;
    b.x += vi * .07 * position.y * st;
    transformed = vec3(q.x, heightAt(vec2((q.x - (${glslFloat(NEAR_X)})) / ${glslFloat(D)},
      (${glslFloat(NEAR_Y)} + q.y) / ${glslFloat(D)})) - .02, q.y) + b;
    vGrass = k * vec3(.98, 1.2, .74) * mix(.62, 1.75, position.y) * mix(.85, 1.2, seed.z);
    if (seed.z > .985 && position.y > .5) vGrass = vec3(.75, .55, .05);
  }
`,
      fragmentHead: 'varying vec3 vGrass;',
      mapCode: 'diffuseColor.rgb=vGrass;',
    },
  );
  m.userData.u = { heightMap: { value: ht }, groundMap: { value: imageTexture(groundImage) } };
  const o = addMesh(g, m, false);
  o.frustumCulled = false;
  return o;
}

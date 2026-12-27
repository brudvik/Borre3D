/**
 * @file The ground: terrain meshes with a shader for grass, gravel, asphalt and setts.
 */
import { addMesh, buildGeometry } from '../core/meshes.js';
import {
  NEAR_DEPTH,
  NEAR_WIDTH,
  NEAR_X,
  NEAR_Y,
  PARK_DEPTH,
  PARK_WIDTH,
  PARK_X,
  PARK_Y,
  glslFloat,
} from '../core/terrain.js';
import { patchMaterial } from '../shading/patch-material.js';
import { WORN_ASPHALT_GLSL } from '../shading/weathering.js';

/**
 * Builds one terrain mesh. Coarse meshes are lowered where a finer one covers them.
 *
 * @param {Object} grid - terrain grid
 * @param {THREE.Texture} texture - picture of the ground
 * @param {boolean} isOuter - true for the coarse outer grids
 * @param {boolean} [isPark] - true for the park, false for the village
 * @param {Function} [lowerBy] - how far to lower the ground at a point
 */
export function buildTerrain(grid, texture, isOuter, isPark = false, lowerBy = null) {
  const [Nx, Ny, Bx, By] = isPark
      ? [PARK_X, PARK_Y, PARK_WIDTH, PARK_DEPTH]
      : [NEAR_X, NEAR_Y, NEAR_WIDTH, NEAR_DEPTH],
    mk = isPark ? 'roadMaskPark' : 'roadMaskNear';
  const positions = [],
    uvs = [],
    indices = [];
  for (let j = 0; j < grid.ny; j++)
    for (let i = 0; i < grid.nx; i++) {
      const x = grid.x0 + i * grid.d,
        y = grid.y0 - j * grid.d;
      let h = grid.H[j * grid.nx + i] / 100;
      if (lowerBy) h -= lowerBy(x, y);
      positions.push(x, h, -y);
      uvs.push(i / (grid.nx - 1), 1 - j / (grid.ny - 1));
    }
  for (let j = 0; j < grid.ny - 1; j++)
    for (let i = 0; i < grid.nx - 1; i++) {
      const k = j * grid.nx + i;
      indices.push(k, k + grid.nx, k + 1, k + 1, k + grid.nx, k + grid.nx + 1);
    }
  const m = patchMaterial(
    new THREE.MeshStandardMaterial({ map: texture, roughness: 1, envMapIntensity: 0.2 }),
    {
      ground: 1,
      detailed: !isOuter,
      park: isPark,
      fragmentHead: `
  uniform sampler2D roadMaskPark;
  float greenness = 0.;
  uniform sampler2D contactMap;
  vec3 cobbles(vec2 p) {
    p = mat2(.719, .695, -.695, .719) * p;
    p /= vec2(.21, .145);
    float r = floor(p.y);
    p.x += mod(r, 2.) * .5 + sin(r * 12.9) * .12;
    vec2 c = vec2(floor(p.x), r), f = fract(p), h =
      fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5);
    float d = min(min(f.x, 1. - f.x) * 1.45, min(f.y, 1. - f.y));
    return vec3(smoothstep(.04, .24, d + (h.x - .5) * .05), h);
  }
  ${isOuter ? '' : WORN_ASPHALT_GLSL}
`,
      mapCode: `
  ${isOuter ? '' : 'vec3 gravelNormal=vec3(0.);'}
  {
    vec3 k0 = diffuseColor.rgb;
    greenness = smoothstep(.004, .04, k0.g - max(k0.r, k0.b));
    float kd = distance(vWorld, cameraPosition), a1 = texture2D(noiseMap, vWorld.xz * 1.3).g,
      a2 = texture2D(noiseMap, vWorld.xz * .045).r, a3 = texture2D(noiseMap, vWorld.xz * .31).g,
      a4 = texture2D(noiseMap, vWorld.xz * .012).r;
    diffuseColor.rgb *= 1. + ((a1 - .5) * mix(.5, .7, 1. - greenness) + (a3 - .5) * .35)
      * (1. - smoothstep(5., 90., kd)) + (a2 - .5) * .22;
    diffuseColor.rgb *= mix(.80, .88, greenness);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.98, 1.08, .72), greenness * .75);
    // the meadow: dry straw, clover and dandelions in patches
    diffuseColor.rgb =
      mix(diffuseColor.rgb, diffuseColor.rgb
      * mix(vec3(1.22, 1.10, .80), vec3(.80, .94, .74),
      smoothstep(.3, .7, a4 * .6 + a2 * .4)), greenness * .6);
    ${
      isOuter
        ? ''
        : `
  vec2 vu = vec2((vWorld.x - (${glslFloat(Nx)})) / ${glslFloat(Bx)},
    (${glslFloat(By - Ny)} - vWorld.z) / ${glslFloat(By)});
  vec3 vm = texture2D(${mk}, vu).rgb;
  // the mask is the distance to the road edge: .5 is the edge, the whole scale spans 3 m
  float ka = (a3 - .5) * .10 + (a1 - .5) * .075, gd = vm.r + ka, ad = vm.g + (a3 - .5) * .022
    + (a1 - .5) * .012, gr = smoothstep(.478, .522, gd), as = smoothstep(.488, .512, ad);
  bool crossing = ${isPark ? 'false' : 'vWorld.x>-36.&&vWorld.x<25.&&vWorld.z>3.&&vWorld.z<42.'};
  float cobble = crossing ? smoothstep(.485, .515, vm.b + (a1 - .5) * .03) * (1. - as) : 0.,
    sp = crossing ? 0. : smoothstep(.45, .95, vm.b), median = crossing ? 0. : 1.
    - smoothstep(.06, .2, vm.b);
  // bare soil outside the edge: darkest close to the road, thinning out into the grass
  {
    float bareSoil = smoothstep(.27, .47, gd + (a1 - .5) * .16) * (1. - gr) * (1. - as);
    diffuseColor.rgb =
      mix(diffuseColor.rgb, mix(vec3(.092, .066, .042), vec3(.140, .103, .066), a1)
      * mix(.8, 1.15, a3), bareSoil * .86);
    greenness *= 1. - bareSoil * .9;
  }
  if (gr + as > .02) {
    float earth = smoothstep(.35, .75, a3 * .5 + a2 * .5);
    vec3 gk = mix(vec3(.330, .268, .196), vec3(.235, .183, .128), earth * .8);
    gk = mix(gk, gk * .72, sp * .8 * (1. - as));
    ${
      isPark
        ? ''
        : `
  gk =
    mix(gk, mix(vec3(.262, .246, .218), vec3(.215, .200, .176), a2),
    (1. - smoothstep(34., 52., distance(vWorld.xz, vec2(16., 18.)))) * .85);
`
    }
    vec3 ak = mix(vec3(.128, .126, .126), vec3(.172, .165, .155), a2 * .6 + a3 * .3);
    ak *= 1. - .13 * sp;
    // darker, wetter gravel next to the grass, and dust and grit along the asphalt edge
    gk = mix(gk, gk * vec3(.60, .55, .50), (1. - smoothstep(.5, .66, gd + (a1 - .5) * .08)) * .85);
    gk *= mix(1., .62, smoothstep(.44, .495, ad) * (1. - as));
    ak = mix(ak, vec3(.205, .172, .132), (1. - smoothstep(.5, .60, ad + (a1 - .5) * .09)) * .55);
    float n1 = 1. - smoothstep(5., 20., kd), n2 = 1. - smoothstep(16., 60., kd);
    vec2 g1 = vWorld.xz * 46. + (a1 - .5) * 3., g2 = vWorld.xz * 13. + (a3 - .5) * 4.;
    if (kd < 60.) {
      vec2 s1 = kd < 30. ? pebble(g1) : vec2(.3, .5), s2 = pebble(g2 + 3.7);
      float loose = mix(1., .35, sp), large = step(.80, s2.y) * smoothstep(.05, .16, s2.x) * loose;
      float fine = mix(.76, 1.26, s1.y) * mix(.80, 1., smoothstep(.0, .18, s1.x));
      gk *= mix(1., fine, n1 * loose);
      vec3 sk = mix(vec3(.40, .37, .33), vec3(.25, .20, .17), fract(s2.y * 9.))
        * mix(.75, 1.15, fract(s2.y * 23.));
      gk = mix(gk, sk * mix(.55, 1., smoothstep(.05, .3, s2.x)), large * n2 * .85);
      if (as > .05) {
        ak = wornAsphalt(ak, vWorld.xz, sp, a1, a3);
        vec2 s3 = kd < 14. ? pebble(vWorld.xz * 70.) : vec2(.3, .5);
        ak *= mix(1., mix(.84, 1.18, s3.y), 1. - smoothstep(4., 14., kd)) * (1. + (a1 - .5) * .16);
        ak = mix(ak, ak * .82, smoothstep(.62, .68, a4) * .5);
      }
      if (kd < 16.) {
        float e = .012;
        vec2 sx = pebble(g1 + vec2(e * 46., 0.)), sy = pebble(g1 + vec2(0., e * 46.));
        gravelNormal = vec3(min(s1.x, .3) - min(sx.x, .3), 0., min(s1.x, .3) - min(sy.x, .3)) * .55
          * (1. - smoothstep(4., 13., kd)) * gr * loose * (1. - as);
      }
    }
    gk *= 1. + (a3 - .5) * .30 + (a1 - .5) * .22;
    float lum0 = dot(k0, vec3(.3, .6, .1));
    gk *= clamp(.72 + lum0 * .85, .7, 1.2);
    // tufts of grass in the middle of narrow gravel roads and along the edge
    float ku =
      max(smoothstep(.70, .9, a1 * .55 + a3 * .45) * (1. - smoothstep(.52, .62, gd)),
      smoothstep(.40, .66, a1 * .6 + a3 * .4) * median) * (1. - sp) * (1. - as) * gr;
    diffuseColor.rgb = mix(diffuseColor.rgb, gk, gr * (1. - as) * .92 * (1. - ku * .6));
    diffuseColor.rgb = mix(diffuseColor.rgb, ak, as * .88);
    // the paved area between Raveien and Sandeveien: setts in rows, with gravel in the joints
    if (cobble > .01) {
      float nb = 1. - smoothstep(12., 42., kd);
      vec3 b = kd < 44. ? cobbles(vWorld.xz) : vec3(.8, .5, .5);
      vec3 groundMap = mix(vec3(.262, .250, .232), vec3(.330, .300, .262), a2 * .6 + a4 * .4)
        * mix(1., mix(.74, 1.24, b.y) * mix(.52, 1.06, b.x), nb) * (1. + (a3 - .5) * .22);
      groundMap = mix(groundMap, groundMap * vec3(1.08, .97, .88), step(.7, b.z) * nb);
      diffuseColor.rgb = mix(diffuseColor.rgb, groundMap, cobble * .94);
      gravelNormal *= 1. - cobble;
      if (kd < 24.) {
        float e = .014;
        gravelNormal += vec3(b.x - cobbles(vWorld.xz + vec2(e, 0.)).x, 0., b.x
          - cobbles(vWorld.xz + vec2(0., e)).x) * .42 * (1. - smoothstep(8., 24., kd)) * cobble;
      }
    }
    greenness *= 1. - max(gr * (1. - ku), as);
  }
  ${isPark ? '' : 'diffuseColor.rgb*=mix(.42,1.,texture2D(contactMap,vu).r);'}
`
    }
  }
`,
    },
  );
  addMesh(buildGeometry(positions, uvs, indices), m, false);
}

/**
 * @file The ground: terrain meshes with a shader for grass, gravel, asphalt and setts.
 */
import { addMesh, buildGeometry } from '../core/meshes.js';
import { patchMaterial } from '../shading/patch-material.js';
import { WORN_ASPHALT_GLSL } from '../shading/weathering.js';

/** Setts laid in arcs across the street, as in the film from Horten in 1958. */
const SETTS_IN_ARCS = `
    float arc = fract(p.x / 1.5) * 2. - 1.;
    p.y -= .5 * (1. - arc * arc);
`;

/**
 * West and north edge, width and depth of a terrain grid in metres.
 *
 * @param {Object} grid - terrain grid
 */
export function gridArea(grid) {
  return new THREE.Vector4(grid.x0, grid.y0, (grid.nx - 1) * grid.d, (grid.ny - 1) * grid.d);
}

/**
 * GLSL that asks whether a point is inside a house with rooms below the ground.
 *
 * @param {number[]} cellar - metres east and north, angle, half length and half width
 * @param {string} point - GLSL for the point: x to the east, and y to the south
 */
export function cellarGlsl([x, y, angle, halfLength, halfWidth], point) {
  const list = (...values) => `vec2(${values.map((value) => value.toFixed(5)).join(', ')})`;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const along = `dot(${point} - ${list(x, -y)}, ${list(cos, -sin)})`;
  const across = `dot(${point} - ${list(x, -y)}, ${list(sin, cos)})`;
  return `(abs(${along}) < ${halfLength.toFixed(3)} && abs(${across}) < ${halfWidth.toFixed(3)})`;
}

/**
 * Builds one terrain mesh. Coarse meshes are lowered where a finer one covers them.
 *
 * @param {Object} grid - terrain grid
 * @param {THREE.Texture} texture - picture of the ground
 * @param {Object} [options] - how it is drawn
 * @param {THREE.Texture} [options.mask] - the road mask, or nothing for the coarse outer grids
 * @param {boolean} [options.isVillage] - true for the village, which has setts and contact shadows
 * @param {boolean} [options.hasSetts] - true where the blue channel of the mask is setts everywhere, as in Horten
 * @param {Function} [options.lowerBy] - how far to lower the ground at a point
 * @param {number[][]} [options.cellars] - houses with rooms below the ground: middle, angle, half length and half width
 * @param {THREE.Vector4} [options.area] - what the pictures cover, when it is more than the grid
 */
export function buildTerrain(
  grid,
  texture,
  { mask, isVillage = false, hasSetts = false, lowerBy, cellars = [], area = gridArea(grid) } = {},
) {
  const isOuter = !mask,
    isPark = !isVillage;
  const positions = [],
    uvs = [],
    indices = [];
  for (let j = 0; j < grid.ny; j++)
    for (let i = 0; i < grid.nx; i++) {
      const x = grid.x0 + i * grid.d,
        y = grid.y0 - j * grid.d;
      positions.push(x, grid.H[j * grid.nx + i] / 100, -y);
      uvs.push((x - area.x) / area.z, 1 - (area.y - y) / area.w);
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
      village: isVillage,
      extraUniforms: 1,
      fragmentHead: `
  uniform sampler2D roadMask;
  uniform vec4 maskArea;
  float greenness = 0.;
  uniform sampler2D contactMap;
  vec3 cobbles(vec2 p) {
    p = mat2(.719, .695, -.695, .719) * p;
    ${hasSetts ? SETTS_IN_ARCS : ''}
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
  ${cellars.map((cellar) => `if ${cellarGlsl(cellar, 'vWorld.xz')} discard;`).join('\n')}
  ${isOuter ? '' : 'vec3 gravelNormal=vec3(0.);'}
  vec3 turfNormal = vec3(0.);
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
    {
      // tufts and straw, near and in the middle distance; the large copy hides that the small one repeats
      vec3 turf = photo(10., vWorld.xz / 2.3), tufts = photo(10., mat2(.8, .6, -.6, .8) * vWorld.xz / 13.);
      float far = smoothstep(12., 45., kd);
      float blades = mix(turf.r, tufts.r, .35 + .5 * far);
      diffuseColor.rgb *= mix(1., .30 + 1.4 * blades, greenness * (1. - .55 * smoothstep(120., 500., kd)));
      turfNormal = vec3(turf.g - .5, 0., turf.b - .5) * 1.5 * greenness;
      // seen from afar, the grass hides its own shadows: darker where it is long
      float longGrass = smoothstep(.35, .75, texture2D(noiseMap, vWorld.xz * .021).r);
      diffuseColor.rgb *= mix(1., mix(.92, .70, longGrass), greenness);
      diffuseColor.rgb *= mix(vec3(1.), vec3(.98, .94, .78), greenness);
      // clover and dandelions, one in each little square where they grow
      if (kd < 40. && greenness > .3) {
        vec2 g = vWorld.xz / .27, cell = floor(g);
        vec3 h = fract(sin(vec3(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)),
          dot(cell, vec2(419.2, 371.9)))) * 43758.5);
        float grows = smoothstep(.52, .75, texture2D(noiseMap, vWorld.xz * .037 + .2).r);
        float flower = 1. - smoothstep(.05, .10, length(fract(g) - .2 - .6 * h.xy) * (.7 + .6 * h.y));
        vec3 colour = h.x > .55 ? vec3(.62, .60, .52) : vec3(.72, .47, .03);
        diffuseColor.rgb = mix(diffuseColor.rgb, colour, flower * step(h.z, grows * .45)
          * greenness * (1. - smoothstep(22., 40., kd)));
      }
    }
    ${
      isOuter
        ? ''
        : `
  vec2 vu = vec2(vWorld.x - maskArea.x, maskArea.w - maskArea.y - vWorld.z) / maskArea.zw;
  vec3 vm = texture2D(roadMask, vu).rgb;
  // nobody paves an embankment, but a road keeps its edge beside one
  vm.rg *= smoothstep(.70, .80, normalize(vWorldNormal).y);
  // the mask is the distance to the road edge: .5 is the edge, the whole scale spans 3 m
  float ka = (a3 - .5) * .06 + (a1 - .5) * .05, gd = vm.r + ka, ad = vm.g + (a3 - .5) * .022
    + (a1 - .5) * .012, gr = smoothstep(.478, .522, gd), as = smoothstep(.488, .512, ad);
  bool crossing = ${hasSetts ? 'true' : isPark ? 'false' : 'vWorld.x>-36.&&vWorld.x<25.&&vWorld.z>3.&&vWorld.z<42.'};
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
    // fine, grey gravel in a yard, where the ground picture is bluer than it is red
    float greyness = smoothstep(1.18, 1.34, k0.b / max(k0.r, .01));
    gk = mix(gk, mix(vec3(.235, .228, .216), vec3(.180, .176, .168), a2 * .6 + a3 * .4), greyness * .9);
    vec3 ak = mix(vec3(.128, .126, .126), vec3(.172, .165, .155), a2 * .6 + a3 * .3);
    ak *= 1. - .13 * sp;
    // darker, wetter gravel next to the grass, and dust and grit along the asphalt edge
    gk = mix(gk, gk * vec3(.60, .55, .50), (1. - smoothstep(.5, .66, gd + (a1 - .5) * .08)) * .85);
    gk *= mix(1., .62, smoothstep(.44, .495, ad) * (1. - as));
    ak = mix(ak, vec3(.205, .172, .132), (1. - smoothstep(.5, .60, ad + (a1 - .5) * .09)) * .55);
    float n1 = 1. - smoothstep(5., 20., kd), n2 = 1. - smoothstep(16., 60., kd);
    vec2 g2 = vWorld.xz * 13. + (a3 - .5) * 4.;
    if (kd < 60.) {
      vec3 stones = photo(7., vWorld.xz / 2.8);
      vec2 s2 = pebble(g2 + 3.7);
      float loose = mix(1., .35, sp), large = step(.80, s2.y) * smoothstep(.05, .16, s2.x) * loose;
      float fine = .1 + 1.8 * stones.r;
      gk *= mix(1., fine, n1 * loose);
      vec3 sk = mix(vec3(.40, .37, .33), vec3(.25, .20, .17), fract(s2.y * 9.))
        * mix(.75, 1.15, fract(s2.y * 23.));
      gk = mix(gk, sk * mix(.55, 1., smoothstep(.05, .3, s2.x)), large * n2 * .85);
      if (as > .05) {
        ak = wornAsphalt(ak, vWorld.xz, sp, a1, a3);
        vec3 tar = photo(6., vWorld.xz / 1.5);
        ak *= (.3 + 1.4 * tar.r) * (1. + (a1 - .5) * .16);
        gravelNormal += vec3(tar.g - .5, 0., tar.b - .5) * .9 * as;
        ak = mix(ak, ak * .82, smoothstep(.62, .68, a4) * .5);
      }
      gravelNormal += vec3(stones.g - .5, 0., stones.b - .5) * 1.7 * gr * loose * (1. - as);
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
  m.userData.u = { roadMask: { value: mask ?? null }, maskArea: { value: area } };
  const geometry = buildGeometry(positions, uvs, indices);
  // lowered after the normals are found, so that no shadow shows where the ground goes down below a finer mesh
  const at = geometry.attributes.position;
  if (lowerBy) for (let i = 0; i < at.count; i++) at.setY(i, at.getY(i) - lowerBy(at.getX(i), -at.getZ(i)));
  geometry.computeBoundingSphere();
  addMesh(geometry, m, false);
}

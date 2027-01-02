/**
 * @file The ground: terrain meshes with a shader for grass, gravel, asphalt and setts.
 */
import { patchMaterial } from '../shading/patch-material.js';
import { FIND_PLOT_GLSL, MEADOW_GLSL, PLOT_GLSL, PLOT_HEAD_GLSL } from '../shading/plot-ground.js';
import { FIND_YARD_GLSL, ROAD_HEAD_GLSL, YARD_GLSL, roadGlsl } from '../shading/road-surface.js';
import { ROCK_GLSL } from '../shading/rock-ground.js';
import { shoreGlsl } from '../shading/shore-ground.js';
import { layBlocks } from './ground-blocks.js';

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
 * GLSL that asks whether a point is inside an outline without inward corners, such as a dry dock.
 *
 * @param {number[][]} outline - corners in metres, counter-clockwise
 * @param {string} point - GLSL for the point: x to the east, and y to the south
 */
function outlineGlsl(outline, point) {
  const sides = outline.map(([x, y], i) => {
    const [nextX, nextY] = outline[(i + 1) % outline.length];
    const [dx, dy] = [nextX - x, nextY - y].map((value) => value.toFixed(3));
    return `(${dx}) * (-${point}.y - (${y.toFixed(3)})) - (${dy}) * (${point}.x - (${x.toFixed(3)})) > 0.`;
  });
  return `(${sides.join(' && ')})`;
}

/**
 * GLSL that asks whether a point is in a round pit, such as the moat of a fort.
 *
 * @param {number[]} round - metres east and north, and the radius
 */
const roundGlsl = ([x, y, radius]) =>
  `(distance(vWorld.xz, vec2(${x.toFixed(2)}, ${(-y).toFixed(2)})) < ${radius.toFixed(2)})`;

/** GLSL that leaves out the ground in a cellar, a dock or a moat. */
const cutHoleGlsl = (hole) => {
  if (hole.round) return `if ${roundGlsl(hole.round)} discard;`;
  return `if ${hole.outline ? outlineGlsl(hole.outline, 'vWorld.xz') : cellarGlsl(hole, 'vWorld.xz')} discard;`;
};

/**
 * Builds the terrain of one grid. Coarse meshes are lowered where a finer one covers them.
 *
 * @param {Object} grid - terrain grid
 * @param {THREE.Texture} texture - picture of the ground
 * @param {Object} [options] - how it is drawn
 * @param {THREE.Texture} [options.mask] - the road mask, or nothing for the coarse outer grids
 * @param {boolean} [options.isVillage] - true for the village, which has gardens and contact shadows
 * @param {boolean} [options.hasSetts] - true where the blue channel of the mask is setts everywhere, as in Horten
 * @param {boolean} [options.hasSettRoad] - true where the mask has the setts of Raveien, as asphalt without blue
 * @param {boolean} [options.hasYards] - true where light places in the picture are gravel, and not fields
 * @param {boolean} [options.hasMeadows] - true where the grass goes on into that of the village
 * @param {boolean} [options.hasRock] - true where bare places are rock, and not gravel
 * @param {Function} [options.lowerBy] - how far to lower the ground at a point
 * @param {Array} [options.cellars] - houses with rooms below the ground: middle, angle, half length and half width, or
 *   an object with the `outline` of a dry dock, or a `round` pit
 * @param {THREE.Vector4} [options.area] - what the pictures cover, when it is more than the grid
 */
export function buildTerrain(
  grid,
  texture,
  {
    mask,
    isVillage = false,
    hasSetts = false,
    hasSettRoad = false,
    hasYards = false,
    hasMeadows = false,
    hasRock = false,
    lowerBy,
    cellars = [],
    area = gridArea(grid),
  } = {},
) {
  const isOuter = !mask;
  const count = grid.nx * grid.ny;
  const [positions, uvs] = [new Float32Array(count * 3), new Float32Array(count * 2)];
  const indices = new Uint32Array((grid.nx - 1) * (grid.ny - 1) * 6);
  for (let j = 0, at = 0; j < grid.ny; j++)
    for (let i = 0; i < grid.nx; i++) {
      const k = j * grid.nx + i,
        x = grid.x0 + i * grid.d,
        y = grid.y0 - j * grid.d;
      positions.set([x, grid.H[k] / 100, -y], k * 3);
      uvs.set([(x - area.x) / area.z, 1 - (area.y - y) / area.w], k * 2);
      if (i == grid.nx - 1 || j == grid.ny - 1) continue;
      indices.set([k, k + grid.nx, k + 1, k + 1, k + grid.nx, k + grid.nx + 1], at);
      at += 6;
    }
  const m = patchMaterial(
    new THREE.MeshStandardMaterial({ map: texture, roughness: 1, envMapIntensity: 0.2 }),
    {
      ground: 1,
      detailed: !isOuter,
      village: isVillage,
      yards: hasYards,
      meadows: hasMeadows,
      extraUniforms: 1,
      fragmentHead: `
  uniform sampler2D roadMask;
  uniform vec4 maskArea;
  float greenness = 0.;
  uniform sampler2D contactMap;
  vec3 cobbles(vec2 p) {
    p = mat2(.719, .695, -.695, .719) * p;
    ${hasSetts || hasSettRoad ? SETTS_IN_ARCS : ''}
    p /= vec2(.21, .145);
    float r = floor(p.y);
    p.x += mod(r, 2.) * .5 + sin(r * 12.9) * .12;
    vec2 c = vec2(floor(p.x), r), f = fract(p), h =
      fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5);
    float d = min(min(f.x, 1. - f.x) * 1.45, min(f.y, 1. - f.y));
    return vec3(smoothstep(.04, .24, d + (h.x - .5) * .05), h);
  }
  ${isOuter ? '' : ROAD_HEAD_GLSL}
  ${isVillage ? PLOT_HEAD_GLSL : ''}
`,
      mapCode: `
  ${cellars.map(cutHoleGlsl).join('\n')}
  ${isOuter ? '' : 'vec3 gravelNormal=vec3(0.);'}
  vec3 turfNormal = vec3(0.);
  {
    vec3 k0 = diffuseColor.rgb;
    float kd = distance(vWorld, cameraPosition), a1 = texture2D(noiseMap, vWorld.xz * 1.3).g,
      a2 = texture2D(noiseMap, vWorld.xz * .045).r, a3 = texture2D(noiseMap, vWorld.xz * .31).g,
      a4 = texture2D(noiseMap, vWorld.xz * .012).r;
    ${hasYards ? FIND_YARD_GLSL : ''}
    ${isVillage ? FIND_PLOT_GLSL : ''}
    ${hasMeadows ? MEADOW_GLSL : ''}
    greenness = smoothstep(.004, .04, k0.g - max(k0.r, k0.b))${hasYards ? ' * (1. - yard)' : ''};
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
      ${isVillage ? 'longGrass *= 1. - lawn;' : ''}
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
    ${hasYards ? YARD_GLSL : ''}
    ${isVillage ? PLOT_GLSL : ''}
    ${shoreGlsl(!isOuter)}
    ${hasRock ? ROCK_GLSL : ''}
    ${
      isOuter
        ? ''
        : `
  ${roadGlsl({ isVillage, hasYards, hasSetts, hasSettRoad })}
  ${isVillage ? 'diffuseColor.rgb*=mix(.42,1.,texture2D(contactMap,vu).r);' : ''}
`
    }
  }
`,
    },
  );
  m.userData.u = { roadMask: { value: mask ?? null }, maskArea: { value: area } };
  const points = new THREE.BufferGeometry();
  points.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  points.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  points.setIndex(new THREE.BufferAttribute(indices, 1));
  points.computeVertexNormals();
  // lowered after the normals are found, so that no shadow shows where the ground goes down below a finer mesh
  const lowered = new Float32Array(count);
  for (let i = 0; lowerBy && i < count; i++) {
    lowered[i] = lowerBy(positions[i * 3], -positions[i * 3 + 2]);
    positions[i * 3 + 1] -= lowered[i];
  }
  layBlocks(grid, points, m, lowered);
}

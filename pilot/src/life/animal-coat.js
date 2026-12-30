/**
 * @file The coat of the animals, and the bending of their joints, both on the graphics card. Every animal has its own
 * pattern, so no two cows are alike.
 */
import { linearColour } from '../core/materials.js';
import { patchMaterial } from '../shading/patch-material.js';

/**
 * Bends an animal. `aPace` is how far it is in its step, how long the step is, and how the neck and the head are
 * turned. `aTurn` is the neck to the side, the tail, the ears, and how far it lies down.
 */
const POSE_GLSL = `
  attribute vec4 bone;
  attribute vec2 mark;
  attribute vec4 aPace;
  attribute vec4 aTurn;
  attribute vec4 aCoat;
  uniform vec4 uHips;
  uniform vec4 uKnees;
  uniform vec4 uNeck;
  uniform float uDrop;
  vec2 spin(vec2 p, float turn) {
    float c = cos(turn), s = sin(turn);
    return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  }
  void bend(inout vec3 p, inout vec3 n, vec2 joint, float turn) {
    p.xy = joint + spin(p.xy - joint, turn);
    n.xy = spin(n.xy, turn);
  }
  void poseAnimal(inout vec3 p, inout vec3 n) {
    float lie = aTurn.w;
    if (bone.x > .5 && bone.x < 1.5) {
      // hind left, fore left, hind right, fore right: the feet fall in this order
      float fore = mod(bone.w, 2.);
      vec2 hip = mix(uHips.xy, uHips.zw, fore);
      vec2 knee = mix(uKnees.xy, uKnees.zw, fore);
      float t = fract(aPace.x - bone.w * .25);
      float swing = t < .62 ? 1. - 2. * t / .62 : -1. + 2. * smoothstep(.62, 1., t);
      float lift = t < .62 ? 0. : sin((t - .62) / .38 * 3.14159);
      float hipTurn = mix(aPace.y * (swing + lift * mix(.25, .4, fore)), mix(1.2, 1.32, fore), lie);
      float kneeTurn = mix(aPace.y * lift * mix(1.3, -2.6, fore), mix(.32, -2.65, fore), lie);
      bend(p, n, knee, kneeTurn * bone.z);
      bend(p, n, hip, hipTurn * bone.y);
      p.z += sign(p.z) * bone.y * lie * mix(.14, .02, fore) * uDrop * 1.6;
    } else if (bone.x > 4.5) {
      p.z += (aTurn.y * bone.y * bone.y + .5 * aTurn.y * bone.y) * uDrop * .55;
      p.x -= abs(aTurn.y) * bone.y * .05 + lie * bone.y * .1;
      p.y += lie * bone.y * .5 * uDrop;
    } else if (bone.x > 1.5) {
      if (bone.x > 3.5) p = mix(vec3(uNeck.zw, p.z * .3), p, step(.45, fract(aCoat.w * 7.31)));
      if (bone.x > 2.5 && bone.x < 3.5) {
        float flick = aTurn.z * bone.w;
        p.x -= max(flick, 0.) * abs(p.z) * .45;
        p.y -= abs(flick) * abs(p.z) * .2;
      }
      bend(p, n, uNeck.zw, aPace.w * bone.z);
      bend(p, n, uNeck.xy, aPace.z * bone.y);
      float yaw = aTurn.x * bone.y;
      p.xz = vec2(uNeck.x, 0.) + spin(p.xz - vec2(uNeck.x, 0.), yaw);
      n.xz = spin(n.xz, yaw);
    }
    // the body rises twice in each round of steps
    p.y += aPace.y * .035 * uDrop * (cos(aPace.x * 12.566) - 1.) * (bone.x > .5 && bone.x < 1.5 ? 1. - bone.y : 1.);
    p.y -= lie * uDrop;
  }
`;

/** Soft spots in three directions. */
const SPOTS_GLSL = `
  varying vec3 vRest;
  varying vec4 vCoat;
  varying vec2 vMark;
  uniform float uPatches;
  uniform float uFleece;
  uniform vec4 uHips;
  float dice(vec3 p) {
    p = fract(p * .3183099 + .1) * 17.;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float spots(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(mix(dice(i), dice(i + vec3(1., 0., 0.)), f.x),
      mix(dice(i + vec3(0., 1., 0.)), dice(i + vec3(1., 1., 0.)), f.x), f.y),
      mix(mix(dice(i + vec3(0., 0., 1.)), dice(i + vec3(1., 0., 1.)), f.x),
      mix(dice(i + vec3(0., 1., 1.)), dice(i + vec3(1., 1., 1.)), f.x), f.y), f.z);
  }
`;

/** Colours the coat: white patches, lighter and darker hair, and dirt on the legs. */
const COAT_GLSL = `
  #include <color_fragment>
  {
    float shape = spots(vRest * vec3(2.3, 2.6, 3.) + vCoat.w * 61.) * .72 + spots(vRest * 6.1 + vCoat.w * 23.) * .28;
    float isWhite = smoothstep(-.02, .02, shape + vMark.y + (fract(vCoat.w * 3.7) - .5) * .3 - uPatches);
    vec3 coat = mix(vCoat.rgb, vec3(.62, .57, .48), isWhite);
    // brown horses have dark legs
    if (uPatches > 2. && uFleece < .5) coat *= mix(.22, 1., smoothstep(.3, .62, vRest.y / uHips.y));
    float hair = spots(vRest * mix(vec3(38., 120., 90.), vec3(34.), uFleece));
    coat *= mix(.86, 1.16, hair) * mix(.88, 1.14, spots(vRest * 4.7 + 9.));
    diffuseColor.rgb = mix(diffuseColor.rgb, coat, vMark.x);
    float clean = smoothstep(-.05, .3, vRest.y / uHips.y + spots(vRest * 14.) * .1);
    diffuseColor.rgb *= mix(vec3(.6, .52, .42), vec3(1.), clean);
  }
`;

/** Lets the light catch the hair and the curls of the wool. */
const HAIR_GLSL = `
  #include <normal_fragment_maps>
  {
    float curls = spots(vRest * 27.) * .7 + spots(vRest * 61.) * .3;
    float hair = spots(vRest * vec3(30., 110., 80.));
    float near = 1. - smoothstep(6., 28., length(vViewPosition));
    float height = mix(hair * .0007, curls * .009, uFleece) * vMark.x * near;
    vec3 across = dFdx(-vViewPosition), along = dFdy(-vViewPosition);
    vec3 a = cross(along, normal), b = cross(normal, across);
    float size = dot(across, a);
    vec3 slope = sign(size) * (dFdx(height) * a + dFdy(height) * b);
    normal = normalize(abs(size) * normal - slope);
  }
`;

/**
 * The material of one species, and the one that draws its shadow.
 *
 * @param {Object} species - joints, from cow-shape.js and the others
 * @param {number} patches - how rare white patches are: about .7 gives some, and more than 2 gives none
 * @param {number} fleece - 1 for wool, and 0 for hair
 */
export function coatMaterials({ neck, poll, hips, knees, drop }, patches, fleece) {
  const uniforms = {
    uHips: { value: new THREE.Vector4(...hips) },
    uKnees: { value: new THREE.Vector4(...knees) },
    uNeck: { value: new THREE.Vector4(...neck, ...poll) },
    uDrop: { value: drop },
    uPatches: { value: patches },
    uFleece: { value: fleece },
  };
  const coat = patchMaterial(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: fleece ? 0.95 : 0.62,
      envMapIntensity: 0.4,
    }),
    {},
  );
  const dress = coat.onBeforeCompile;
  coat.customProgramCacheKey = () => 'animal-coat';
  coat.onBeforeCompile = (shader) => {
    dress(shader);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\n${POSE_GLSL}\nvarying vec3 vRest;\nvarying vec4 vCoat;\nvarying vec2 vMark;`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        [
          'vec3 posed = position;',
          'vec3 objectNormal = normal;',
          'poseAnimal(posed, objectNormal);',
          'vRest = position;',
        ]
          .concat(['vCoat = aCoat;', 'vMark = mark;'])
          .join('\n'),
      )
      .replace('#include <begin_vertex>', 'vec3 transformed = posed;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${SPOTS_GLSL}`)
      .replace('#include <color_fragment>', COAT_GLSL)
      .replace('#include <normal_fragment_maps>', HAIR_GLSL);
  };
  const shadow = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  shadow.customProgramCacheKey = () => 'animal-shadow';
  shadow.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${POSE_GLSL}`)
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed = position;\nvec3 unused = normal;\nposeAnimal(transformed, unused);',
      );
  };
  return { coat, shadow };
}

/**
 * The colour of a coat, in linear light.
 *
 * @param {string} colour - CSS colour
 * @param {number} shade - lighter or darker, about 1
 */
export function coatColour(colour, shade) {
  const { r, g, b } = linearColour(colour);
  return [r * shade, g * shade, b * shade];
}

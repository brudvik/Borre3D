/**
 * @file The sky dome with sun, moon, stars and clouds, and the environment map made from it.
 */
import './noise.js';
import { CLOUD_LOOKUP_GLSL } from './clouds.js';
import { HORIZON, cloudUniforms, sharedUniforms, skyUniforms } from './uniforms.js';

/** Sky: gradient, sun, moon and stars, with the clouds from their own map. */
export const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(2600, 48, 32),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: { ...sharedUniforms, ...skyUniforms, ...cloudUniforms, horizon: { value: HORIZON } },
    vertexShader: `
  varying vec3 vD;
  void main() {
    vD = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`,
    fragmentShader: `
  varying vec3 vD;
  uniform float uTime;
  uniform sampler2D noiseMap;
  uniform vec3 sunDir;
  uniform vec3 horizon;
  uniform vec3 moonDir;
  uniform float daylight;
  uniform float goldenHour;
  uniform float redness;
  uniform float envScale;
  uniform float uGrey;
  uniform float uMist;
  uniform vec3 uHaze;
  ${CLOUD_LOOKUP_GLSL}
  float hs(vec3 p) {
    p = fract(p * .3183099 + .1);
    p *= 17.;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float s1(vec2 p) {
    return texture2DLodEXT(noiseMap, p, 0.).r;
  }
  void main() {
    vec3 d = normalize(vD);
    float y = max(d.y, 0.), sd = max(dot(d, sunDir), 0.), sv =
      dot(normalize(d.xz + 1e-4), normalize(sunDir.xz)) * .5 + .5;
    vec3 haze =
      mix(vec3(.80, .79, .80), mix(horizon, vec3(.98, .86, .70), smoothstep(.55, 1., sv)),
      smoothstep(0., .75, sv));
    haze = mix(haze, vec3(.80, .86, .91), (1. - goldenHour) * .85);
    haze =
      mix(haze, mix(vec3(.60, .56, .64), vec3(1., .56, .32), smoothstep(.45, 1., sv)), redness * .85);
    vec3 c =
      mix(haze, mix(vec3(.36, .54, .74), vec3(.24, .42, .66), smoothstep(.2, .9, y)),
      pow(smoothstep(0., .75, y), .62));
    c += mix(vec3(1., .80, .50), vec3(1., .52, .24), redness)
      * (pow(sd, 16000.) * 3. + pow(sd, 1100.) * .42 + pow(sd, 60.) * .18 + pow(sd, 9.) * .07)
      * smoothstep(-.14, .01, sunDir.y) * (1. - uGrey);
    // night: dark sky, stars and moon
    if (daylight < 1.) {
      vec3 night = mix(vec3(.070, .095, .155), vec3(.014, .022, .052), smoothstep(0., .6, y));
      vec3 g = d * 190., ce = floor(g);
      float h = hs(ce), st = step(.9965, h) * smoothstep(.5, .05, length(fract(g) - .5))
        * (.55 + .45 * sin(uTime * (1. + h * 3.) + h * 900.));
      night += vec3(.9, .94, 1.) * st * smoothstep(.03, .22, d.y) * fract(h * 7919.);
      float md = dot(d, moonDir);
      night += vec3(.93, .92, .84) * smoothstep(.99984, .99989, md) * (.80 + .28 * s1(d.xy * 9. + .3))
        + vec3(.24, .28, .38) * (pow(max(md, 0.), 700.) * .5 + pow(max(md, 0.), 24.) * .16);
      c = mix(night, c, daylight);
    }
    // the glow that stays where the sun went down
    float glow = redness * smoothstep(-.17, -.02, sunDir.y) * (1. - smoothstep(.02, .16, sunDir.y));
    c += vec3(.40, .15, .04) * glow * pow(sv, 5.) * exp(-y * 8.);
    vec4 clouds = cloudsAt(d);
    c = c * clouds.a + clouds.rgb;
    // thin veils high up
    if (d.y > .04) {
      vec2 p = d.xz / d.y;
      float w = s1(p * vec2(.11, .035) + vec2(uTime * .0004, .2)) * .6 + s1(p * vec2(.31, .09) + .4)
        * .4;
      c =
        mix(c, mix(vec3(.93, .92, .93), vec3(1., .88, .72), sv) * mix(.13, 1., daylight),
        smoothstep(.58, .95, w) * (1. - uGrey) * .34 * smoothstep(.04, .25, d.y));
    }
    c = mix(c, uHaze, max(uGrey * exp(-max(d.y, 0.) * 7.), uMist * (1. - .25 * y)));
    gl_FragColor = vec4(c, 1.);
    // the environment map is stored as RGBE
    if (envScale > 0.) {
      vec3 q = max(c, vec3(.001)) * envScale;
      float e = ceil(log2(max(q.r, max(q.g, q.b))));
      gl_FragColor = vec4(q / exp2(e), (e + 128.) / 255.);
    }
  }
`,
  }),
);

skyDome.renderOrder = -1;

skyDome.frustumCulled = false;

/** Prefilters the environment map for rough surfaces. */
let pmremGenerator = null;

/**
 * Renders the sky to an environment map for reflections.
 *
 * @param {THREE.WebGLRenderer} webgl - renderer
 */
export function renderEnvironment(webgl) {
  const s = new THREE.Scene(),
    g = pmremGenerator || (pmremGenerator = new THREE.PMREMGenerator(webgl));
  s.add(skyDome);
  skyUniforms.envScale.value = 1;
  const t = g.fromScene(s, 0, 0.1, 3000);
  skyUniforms.envScale.value = 0;
  s.remove(skyDome);
  return t;
}

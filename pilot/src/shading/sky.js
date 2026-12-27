/**
 * @file The sky dome with sun, moon, stars and clouds, and the environment map made from it.
 */
import './noise.js';
import { HORIZON, sharedUniforms, skyUniforms } from './uniforms.js';

/** Sky: gradient, sun and clouds ray marched through a 350 m thick layer. */
export const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(2600, 48, 32),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: { ...sharedUniforms, ...skyUniforms, horizon: { value: HORIZON } },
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
  uniform float uCloudSteps;
  uniform sampler2D noiseMap;
  uniform vec3 sunDir;
  uniform vec3 horizon;
  uniform vec3 uCamera;
  uniform vec3 moonDir;
  uniform float daylight;
  uniform float goldenHour;
  uniform float redness;
  uniform float envScale;
  uniform vec2 uCloudDrift;
  uniform float uCloudCover;
  uniform float uGrey;
  uniform float uMist;
  uniform vec3 uHaze;
  float hs(vec3 p) {
    p = fract(p * .3183099 + .1);
    p *= 17.;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float s1(vec2 p) {
    return texture2DLodEXT(noiseMap, p, 0.).r;
  }
  float cloudCover(vec2 p) {
    p = p * .00062 + uCloudDrift;
    return uCloudCover + s1(p) * .55 + s1(p * 2.3 + .37) * .27 + s1(p * 5.1 + .71) * .18;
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
      * (pow(sd, 1400.) * 2.2 + pow(sd, 60.) * .18 + pow(sd, 9.) * .07)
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
    if (d.y > .02) {
      float t0 = 900. / d.y, t1 = t0 + min(85. / d.y, 420.), T = 1.;
      vec3 L = vec3(0.);
      float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
      vec3 lit =
        mix(vec3(1., .95, .88), vec3(1., .86, .66), smoothstep(.4, 1., sv) * (1. - y * .6)),
        shaded = mix(vec3(.56, .60, .70), vec3(.62, .56, .60), smoothstep(.3, 1., sv) * (1. - y));
      lit = mix(lit, vec3(.99, .99, .98), (1. - goldenHour) * .7);
      shaded = mix(shaded, vec3(.66, .70, .77), (1. - goldenHour) * .7);
      lit = mix(lit, vec3(1., .62, .42), redness * .8);
      shaded = mix(shaded, vec3(.42, .36, .46), redness * .8);
      // under a grey sky the light comes from everywhere, and the clouds differ only a little from each other
      float lump = s1(uCamera.xz * .00031 + d.xz / d.y * .29 + uCloudDrift * .5) * .6
        + s1(d.xz / d.y * .83 + uCloudDrift * 1.3) * .4;
      vec3 grey = mix(vec3(.47, .51, .57), vec3(.74, .77, .80), lump);
      lit = mix(lit, grey * 1.05, uGrey);
      shaded = mix(shaded, grey * .92, uGrey);
      lit = mix(vec3(.13, .155, .22), lit, daylight);
      shaded = mix(vec3(.040, .052, .088), shaded, daylight);
      for (int i = 0; i < 18; i++) {
        if (float(i) >= uCloudSteps || T < .03) break;
        float h = (float(i) + j) / uCloudSteps;
        vec2 p = uCamera.xz + d.xz * mix(t0, t1, h);
        float tr = .60 + .20 * h * h;
        vec2 s0 = vec2(h * .31, h * .17);
        float n = cloudCover(p) - (abs(s1(p * .0021 + s0 * .4) - .5) * 2. - .5) * .10
          - (s1(p * .0052 - s0 * .6) - .5) * .055 - (s1(p * .013 + s0) - .5) * .022;
        float e = smoothstep(0., .17, n - tr);
        if (e > 0.) {
          float sk = exp(-max(0., cloudCover(p + sunDir.xz * 130.) - tr + .04) * 7.);
          vec3 k = mix(shaded, lit, clamp(sk * .8 + h * .4, 0., 1.));
          k += vec3(.34, .22, .10) * pow(sd, 7.) * sk * daylight;
          float a = 1. - exp(-e * 17. / uCloudSteps);
          L += T * a * k;
          T *= 1. - a;
        }
      }
      float fj = exp(-t0 / 5200.) * smoothstep(.03, .13, d.y);
      c = mix(c, L + c * T, fj);
    }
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

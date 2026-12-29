/**
 * @file The clouds, drawn to a round map of the sky that the sky dome reads.
 *
 * A cloud takes many lookups, but it moves slowly. The map is therefore drawn tile by tile over some frames, and the
 * sky moves it with the wind and the visitor in between. Two finished maps are blended, so that changes are soft.
 */
import './noise.js';
import { cloudUniforms, sharedUniforms, skyUniforms } from './uniforms.js';

/** Height of the clouds in metres: the flat bottom, how thick they are at most, and the middle of what one sees. */
const CLOUD_LAYER = { bottom: 900, thick: 300, middle: 980 };

/** Pixels along the side of the map, the tiles along the side, and lookups through a cloud. */
const CLOUD_MAP = {
  desktop: { size: 2048, tiles: 8, steps: 56 },
  mobile: { size: 1024, tiles: 8, steps: 28 },
};

/** The scale of the noise that forms the clouds: how many times it is repeated for each metre. */
const NOISE_SCALE = 0.00062;

/** Metres in one frame that are a leap to another place. The clouds come along, until the next map is drawn. */
const CLOUD_JUMP = 400;

/** Tiles for each frame while the light or the weather changes. */
const CLOUD_HURRY = 6;

/** What a map depends on. All tiles use the values from when the first one was drawn. */
const DEPENDS_ON = {
  sunDir: skyUniforms.sunDir,
  goldenHour: skyUniforms.goldenHour,
  redness: skyUniforms.redness,
  uGrey: skyUniforms.uGrey,
  daylight: sharedUniforms.daylight,
  uCamera: sharedUniforms.uCamera,
  uCloudDrift: sharedUniforms.uCloudDrift,
  uCloudCover: sharedUniforms.uCloudCover,
};

/** Finds a place in the map, which shows the sky as a circle with the zenith in the middle. */
export const CLOUD_LOOKUP_GLSL = `
  uniform sampler2D cloudsBefore;
  uniform sampler2D cloudsNow;
  uniform vec2 cloudShiftBefore;
  uniform vec2 cloudShiftNow;
  uniform float cloudBlend;
  vec4 cloudsIn(sampler2D map, vec3 d, vec2 shift) {
    vec3 o = normalize(vec3(d.x / d.y + shift.x, 1., d.z / d.y + shift.y));
    return texture2D(map, o.xz / (1. + o.y) * .5 + .5);
  }
  // the colour of the clouds, and how much of the sky one sees through them
  vec4 cloudsAt(vec3 d) {
    if (d.y < .02) return vec4(0., 0., 0., 1.);
    return mix(cloudsIn(cloudsBefore, d, cloudShiftBefore), cloudsIn(cloudsNow, d, cloudShiftNow), cloudBlend);
  }
`;

/** Marches through the layer of clouds. */
const CLOUD_MARCH_GLSL = `
  varying vec2 v;
  uniform sampler2D noiseMap;
  uniform vec3 sunDir;
  uniform vec3 uCamera;
  uniform float daylight;
  uniform float goldenHour;
  uniform float redness;
  uniform vec2 uCloudDrift;
  uniform float uCloudCover;
  uniform float uGrey;
  // the coarser the level, the fewer small details, which would stand up as pillars through the cloud
  float s1(vec2 p, float level) {
    return texture2DLodEXT(noiseMap, p, level).r;
  }
  // how much cloud there is above a place: wide banks, and the heaps in them
  float cloudCover(vec2 p) {
    p = p * .00062 + uCloudDrift;
    return uCloudCover + s1(p * .43, 2.5) * .50 + s1(p * 1.27 + .37, 4.) * .36 + s1(p * 3.1 + .71, 5.) * .16;
  }
  // noise that also changes upwards: a blend of two places in the texture
  float s3(vec3 p) {
    float i = floor(p.z), f = p.z - i;
    f = f * f * (3. - 2. * f);
    vec2 o = vec2(.381, .167);
    return mix(s1(p.xy + i * o, 4.), s1(p.xy + (i + 1.) * o, 4.), f);
  }
  // how thick the cloud is at a place, h = 0 at the flat bottom and 1 at the highest top
  float cloudBody(vec2 p, float h) {
    float n = cloudCover(p) - .588 - h * h * .17 - .07 * (1. - smoothstep(0., .14, h));
    if (n < -.09) return 0.;
    // round lumps along the edges, as high as they are wide
    float z = h * CLOUD_THICK;
    float lumps = abs(s3(vec3(p * .0017, z * .0136)) - .5) * 1.2 + abs(s3(vec3(p * .0043 + .3, z * .034)) - .5) * .8
      + abs(s3(vec3(p * .0105 + .6, z * .084)) - .5) * .42;
    return smoothstep(0., .075, n - (.46 - lumps) * .22);
  }
  void main() {
    vec2 m = v * 2. - 1.;
    vec3 d = vec3(2. * m.x, 1. - dot(m, m), 2. * m.y) / (1. + dot(m, m));
    gl_FragColor = vec4(0., 0., 0., 1.);
    float y = max(d.y, 0.), sd = max(dot(d, sunDir), 0.), sv =
      dot(normalize(d.xz + 1e-4), normalize(sunDir.xz)) * .5 + .5;
    // the glow that stays where the sun went down
    float glow = redness * smoothstep(-.17, -.02, sunDir.y) * (1. - smoothstep(.02, .16, sunDir.y));
    if (d.y > .02) {
      float t0 = CLOUD_BOTTOM / d.y, t1 = t0 + min(CLOUD_THICK / d.y, 1300.), T = 1.;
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
      float lump = s1(uCamera.xz * .00031 + d.xz / d.y * .29 + uCloudDrift * .5, 0.) * .6
        + s1(d.xz / d.y * .83 + uCloudDrift * 1.3, 0.) * .4;
      vec3 grey = mix(vec3(.47, .51, .57), vec3(.74, .77, .80), lump);
      lit = mix(lit, grey * 1.05, uGrey);
      shaded = mix(shaded, grey * .92, uGrey);
      lit = mix(vec3(.13, .155, .22), lit, daylight);
      shaded = mix(vec3(.040, .052, .088), shaded, daylight);
      for (int i = 0; i < CLOUD_STEPS; i++) {
        if (T < .03) break;
        float h = (float(i) + j) / float(CLOUD_STEPS);
        float away = mix(t0, t1, h), high = (away * d.y - CLOUD_BOTTOM) / CLOUD_THICK;
        vec2 p = uCamera.xz + d.xz * away;
        float e = cloudBody(p, high);
        if (e > 0.) {
          // light is lost on the way through the cloud towards the sun
          float inside = cloudBody(p + sunDir.xz * 60., high + .16) * .6 + cloudBody(p + sunDir.xz * 170., high + .4);
          float sk = exp(-inside * 1.25);
          vec3 k = mix(shaded, lit, clamp(sk * .84 + high * .42, 0., 1.));
          k += vec3(.34, .22, .10) * pow(sd, 7.) * sk * daylight;
          // a low sun lights the clouds from below
          k += vec3(.42, .15, .05) * glow * (1. - .6 * high) * (.25 + .75 * sv);
          float a = 1. - exp(-e * (t1 - t0) / float(CLOUD_STEPS) * .018);
          L += T * a * k;
          T *= 1. - a;
        }
      }
      // clouds far away disappear in the haze
      float seen = exp(-t0 / 5200.) * smoothstep(.03, .13, d.y);
      gl_FragColor = vec4(L * seen, 1. - seen + T * seen);
    }
  }
`;

/** The maps: the two that are shown, and the one that is being drawn. */
let maps = null;

/** The next tile to draw. */
let nextTile = 0;

/** Draws one tile of a map. */
let cloudPass = null;

/**
 * Makes the maps the first time.
 *
 * @param {boolean} isLight - a coarser map, for phones and tablets
 */
function createCloudMaps(isLight) {
  const { size, tiles, steps } = isLight ? CLOUD_MAP.mobile : CLOUD_MAP.desktop;
  const uniforms = { noiseMap: sharedUniforms.noiseMap };
  for (const [name, { value }] of Object.entries(DEPENDS_ON))
    uniforms[name] = { value: value.clone?.() ?? value };
  const material = new THREE.ShaderMaterial({
    uniforms,
    defines: {
      CLOUD_STEPS: steps,
      CLOUD_BOTTOM: CLOUD_LAYER.bottom.toFixed(1),
      CLOUD_THICK: CLOUD_LAYER.thick.toFixed(1),
    },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: CLOUD_MARCH_GLSL,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  cloudPass = { size, tiles, uniforms, scene: new THREE.Scene().add(quad), camera: new THREE.Camera() };
  maps = [0, 1, 2].map(() => ({
    target: new THREE.WebGLRenderTarget(size, size, { depthBuffer: false }),
    place: new THREE.Vector3(),
    drift: new THREE.Vector2(),
  }));
}

/** Keeps the values that the next map depends on. */
function startCloudMap() {
  nextTile = 0;
  for (const [name, { value }] of Object.entries(DEPENDS_ON))
    if (value.isVector2 || value.isVector3) cloudPass.uniforms[name].value.copy(value);
    else cloudPass.uniforms[name].value = value;
  maps[2].place.copy(sharedUniforms.uCamera.value);
  maps[2].drift.copy(sharedUniforms.uCloudDrift.value);
}

/**
 * Draws a part of the map that is not shown yet.
 *
 * @param {THREE.WebGLRenderer} webgl - renderer
 * @param {number} x - left edge in pixels
 * @param {number} y - lower edge in pixels
 * @param {number} side - width and height in pixels
 */
function drawCloudTile(webgl, x, y, side) {
  const { target } = maps[2];
  const before = webgl.getRenderTarget();
  target.scissor.set(x, y, side, side);
  target.scissorTest = true;
  webgl.setRenderTarget(target);
  webgl.render(cloudPass.scene, cloudPass.camera);
  webgl.setRenderTarget(before);
}

/** Shows the map that was drawn last, and starts the next one in the place of the oldest. */
function finishCloudMap() {
  maps = [maps[1], maps[2], maps[0]];
  cloudUniforms.cloudsBefore.value = maps[0].target.texture;
  cloudUniforms.cloudsNow.value = maps[1].target.texture;
  startCloudMap();
}

/** Moves the maps with the wind and with the visitor. */
function moveClouds() {
  const [now, wind] = [sharedUniforms.uCamera.value, sharedUniforms.uCloudDrift.value];
  for (const [shift, { place, drift }] of [
    [cloudUniforms.cloudShiftBefore, maps[0]],
    [cloudUniforms.cloudShiftNow, maps[1]],
  ])
    shift.value
      .set(
        now.x - place.x + (wind.x - drift.x) / NOISE_SCALE,
        now.z - place.z + (wind.y - drift.y) / NOISE_SCALE,
      )
      .divideScalar(CLOUD_LAYER.middle);
}

/**
 * Draws the whole sky at once, for a new time of day or a new place.
 *
 * @param {THREE.WebGLRenderer} webgl - renderer
 * @param {boolean} isLight - a coarser map, for phones and tablets
 */
export function drawAllClouds(webgl, isLight) {
  if (!maps) createCloudMaps(isLight);
  startCloudMap();
  drawCloudTile(webgl, 0, 0, cloudPass.size);
  finishCloudMap();
  // nothing of the sky before is left
  cloudUniforms.cloudsBefore.value = maps[1].target.texture;
  maps[0].place.copy(maps[1].place);
  maps[0].drift.copy(maps[1].drift);
  cloudUniforms.cloudBlend.value = 1;
  moveClouds();
}

/**
 * Draws the next tile, and moves the clouds. Runs once for each frame.
 *
 * @param {THREE.WebGLRenderer} webgl - renderer
 * @param {boolean} isLight - a coarser map, for phones and tablets
 */
export function updateClouds(webgl, isLight) {
  if (!maps) return drawAllClouds(webgl, isLight);
  const here = sharedUniforms.uCamera.value;
  if (maps[1].place.distanceTo(here) > CLOUD_JUMP) for (const { place } of maps) place.copy(here);
  const { size, tiles, uniforms } = cloudPass;
  const side = size / tiles;
  // the clouds hurry when the light or the weather changes
  const turned = 1 - uniforms.sunDir.value.dot(skyUniforms.sunDir.value);
  const changed = Math.abs(uniforms.uCloudCover.value - sharedUniforms.uCloudCover.value);
  for (let left = turned > 2e-4 || changed > 0.02 ? CLOUD_HURRY : 1; left > 0; left--) {
    drawCloudTile(webgl, (nextTile % tiles) * side, Math.floor(nextTile / tiles) * side, side);
    nextTile++;
    if (nextTile == tiles * tiles) finishCloudMap();
  }
  cloudUniforms.cloudBlend.value = nextTile / (tiles * tiles);
  moveClouds();
}

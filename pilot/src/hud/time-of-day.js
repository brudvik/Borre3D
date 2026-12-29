/**
 * @file Time of day: moves sun and moon, and changes light, fog and lamps.
 */
import { byId, smoothstep } from '../core/helpers.js';
import { srgb } from '../core/materials.js';
import { isMobile, renderer, scene, skyLight, sunLight } from '../core/stage.js';
import { state } from '../core/state.js';
import { windowMaterials } from '../core/window-glass.js';
import { drawAllClouds } from '../shading/clouds.js';
import { renderEnvironment, skyDome } from '../shading/sky.js';
import { weather } from '../weather/conditions.js';
import { sharedUniforms, skyUniforms, sunDirection } from '../shading/uniforms.js';

/**
 * Time of day in hours. The sun follows its path over Borre (59.39° N) on 20 August. The full moon is
 * imagined.
 */
export let timeOfDay = 16.5;

/** Time of day the environment map was made for. */
let environmentTime = 16.5;

/** When the environment map was last made. */
let environmentUpdated = 0;

/** Materials that glow after dark. */
let lampMaterials = null;

/** Colours of thin wires, which fade at night. */
const wireColours = [];

/**
 * Direction to a celestial body from its hour angle and declination.
 *
 * @param {number} hourAngle - hour angle in radians
 * @param {number} declination - declination in degrees
 * @param {Object} target - receives the result
 */
function celestialDirection(hourAngle, declination, target) {
  const f = (59.39 * Math.PI) / 180,
    d = (declination * Math.PI) / 180;
  return target
    .set(
      -Math.cos(d) * Math.sin(hourAngle),
      Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(hourAngle),
      -(Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(hourAngle)),
    )
    .normalize();
}

/**
 * Blends between colour stops.
 *
 * @param {Object} target - receives the result
 * @param {Array} stops - pairs of position and colour
 * @param {number} position - position between the stops
 */
function blendStops(target, stops, position) {
  for (let i = 1; i < stops.length; i++)
    if (position <= stops[i][0] || i == stops.length - 1) {
      const [a, p] = stops[i - 1],
        [b, q] = stops[i];
      return target.copy(p).lerp(q, Math.max(0, Math.min(1, (position - a) / (b - a))));
    }
}

/** Colour of the sunlight by height of the sun in degrees. */
const SUN_COLOURS = [
  [0, srgb('#ff8348')],
  [9, srgb('#ffb36e')],
  [22, srgb('#ffd7a0')],
  [42, srgb('#fff0d6')],
];

/** Colour of the haze by height of the sun in degrees. */
const FOG_COLOURS = [
  [-9, new THREE.Color(0.045, 0.062, 0.105)],
  [-3, new THREE.Color(0.27, 0.27, 0.35)],
  [2, new THREE.Color(0.72, 0.55, 0.49)],
  [12, new THREE.Color(0.845, 0.74, 0.65)],
  [22, new THREE.Color(0.845, 0.8, 0.745)],
  [42, new THREE.Color(0.79, 0.835, 0.865)],
];

/** Colour of the haze in grey weather by day. */
const GREY_DAY = new THREE.Color(0.7, 0.735, 0.765);

/** Colour of the haze in grey weather by night. */
const GREY_NIGHT = new THREE.Color(0.05, 0.06, 0.085);

/**
 * Sets the clock, and updates light, sky, fog and lamps.
 *
 * @param {number} hours - time of day in hours
 * @param {boolean} immediate - skip the gradual change
 */
export function setTimeOfDay(hours, immediate) {
  const isLeap = immediate && Math.abs(hours - timeOfDay) > 0.5;
  timeOfDay = ((hours % 24) + 24) % 24;
  const H = ((timeOfDay - 12.35) * Math.PI) / 12,
    s = celestialDirection(H, 12.4, skyUniforms.sunDir.value),
    e = (Math.asin(s.y) * 180) / Math.PI,
    daylight = smoothstep(-9, 7, e),
    m = celestialDirection(H + Math.PI, -4, skyUniforms.moonDir.value);
  sharedUniforms.daylight.value = daylight;
  const colourful = 1 - weather.grey;
  skyUniforms.goldenHour.value = (1 - smoothstep(24, 46, e)) * colourful;
  skyUniforms.redness.value = (1 - smoothstep(1, 14, e)) * colourful;
  skyUniforms.uGrey.value = weather.grey;
  skyUniforms.uMist.value = weather.mist;
  // the sun gives light until it is below the horizon, then the moon takes over
  const moonlit = e < -2.5;
  sunDirection.copy(moonlit ? m : s);
  if (sunDirection.y < 0.05) {
    sunDirection.y = 0.05;
    sunDirection.normalize();
  }
  sunLight.intensity = moonlit
    ? 0.34 * smoothstep(-2.5, -9, e) * smoothstep(0.02, 0.2, m.y)
    : e < 24
      ? 2.2 * smoothstep(-2.5, 15, e)
      : 2.2 + 0.4 * smoothstep(24, 46, e);
  sunLight.intensity *= weather.sun;
  if (moonlit) sunLight.color.set('#a9bfee');
  else blendStops(sunLight.color, SUN_COLOURS, e);
  // in grey weather all the light comes from the sky
  skyLight.intensity = 0.13 + (0.38 + 0.3 * weather.grey) * daylight + 0.1 * smoothstep(24, 46, e);
  skyLight.intensity *= weather.sky;
  skyLight.color.set('#7f97cf').lerp(srgb('#bccff0'), daylight);
  skyLight.groundColor.set('#30343f').lerp(srgb('#5f594a'), daylight);
  renderer.toneMappingExposure = 1.12 - 0.3 * daylight;
  blendStops(scene.fog.color, FOG_COLOURS, e);
  scene.fog.color.lerp(GREY_NIGHT.clone().lerp(GREY_DAY, daylight), weather.grey * 0.9);
  sharedUniforms.uHaze.value.copy(scene.fog.color);
  // light in the windows: faint at midday, clear at dusk, and most go out late at night
  if (!lampMaterials) {
    const u = new Set();
    scene.traverse((o) => {
      if (o.isLine) {
        const c = o.material.color.clone();
        wireColours.push([o.material.color, c]);
      }
      if (o.material)
        for (const q of [].concat(o.material))
          if (
            !q.userData.followsRoom &&
            q.emissiveIntensity > 0 &&
            q.emissive &&
            q.emissive.r + q.emissive.g + q.emissive.b > 0
          )
            u.add(q);
    });
    lampMaterials = [...u].map((q, i) => [
      q,
      q.emissiveIntensity,
      windowMaterials && windowMaterials.includes(q) ? windowMaterials.indexOf(q) : -1,
    ]);
  }
  for (const [c, b] of wireColours) c.copy(b).multiplyScalar(0.12 + 0.88 * daylight);
  const lateNight = timeOfDay > 23 || timeOfDay < 5.4;
  for (const [q, b, i] of lampMaterials)
    q.emissiveIntensity =
      b *
      (e > 24 ? 1 - 0.7 * smoothstep(24, 46, e) * colourful : 0.72 + 0.28 * daylight) *
      (lateNight && i >= 0 && i != 3 ? 0.03 : 1);
  if (isLeap) drawAllClouds(renderer, isMobile);
  const na = performance.now();
  if (immediate || (Math.abs(timeOfDay - environmentTime) > 0.2 && na - environmentUpdated > 200)) {
    environmentTime = timeOfDay;
    environmentUpdated = na;
    const p = skyDome.position.clone();
    skyDome.position.set(0, 0, 0);
    const g = state.environmentTarget;
    state.environmentTarget = renderEnvironment(renderer);
    scene.environment = state.environmentTarget.texture;
    g.dispose();
    skyDome.position.copy(p);
    scene.add(skyDome);
  }
  const T = Math.floor(timeOfDay * 60 + 0.01) % 1440,
    block = String(Math.floor(T / 60)).padStart(2, '0') + '.' + String(T % 60).padStart(2, '0');
  if (byId('clock').textContent != block) {
    byId('clock').textContent = block;
    byId('time-slider').value = timeOfDay;
    byId('time-slider').className = skyUniforms.sunDir.value.y < -0.02 ? 'night' : '';
    byId('time-slider').setAttribute('aria-valuetext', 'Klokka ' + block);
  }
}

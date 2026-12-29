/**
 * @file The weather: changes softly, by hand or by itself, and has a menu in the top bar.
 */
import { byId } from '../core/helpers.js';
import { isMobile, reducedMotion, renderer, scene, view } from '../core/stage.js';
import { state } from '../core/state.js';
import { setTimeOfDay, timeOfDay } from '../hud/time-of-day.js';
import { drawAllClouds } from '../shading/clouds.js';
import { sharedUniforms, skyUniforms } from '../shading/uniforms.js';
import { CONDITIONS, approach, changingWeather, soak, weather } from './conditions.js';
import { updateRain } from './rain.js';

/** Names in the address, and what they mean. `skiftende` changes by itself. */
const ADDRESS_NAMES = {
  klart: 'clear',
  lettskyet: 'scattered',
  overskyet: 'overcast',
  regn: 'rain',
  taake: 'fog',
  skiftende: 'changing',
};

/** What the visitor has chosen: a key in CONDITIONS, or `changing`. */
let chosen = 'scattered';

/** Minutes since the changing weather started. */
let minutes = 0;

/** True while the weather is on its way to something else. */
let isChanging = false;

/** Seconds since the reflections were last made. */
let sinceReflections = 0;

/**
 * Opens or closes the menu.
 *
 * @param {boolean} open - true to open
 */
function showMenu(open) {
  byId('weather').hidden = !open;
  byId('weather-button').setAttribute('aria-expanded', open);
}

/**
 * Chooses the weather.
 *
 * @param {string} name - a key in CONDITIONS, or `changing`
 * @param {boolean} [immediate] - skip the gradual change
 */
export function setWeather(name, immediate = false) {
  chosen = name;
  minutes = 0;
  isChanging = true;
  for (const button of document.querySelectorAll('#weather button')) {
    const isChosen = button.dataset.weather == name;
    button.setAttribute('aria-pressed', isChosen);
    if (isChosen) byId('weather-icon').innerHTML = button.querySelector('svg').innerHTML;
  }
  if (!immediate) return;
  const target = CONDITIONS[name] ?? CONDITIONS[changingWeather(0)];
  approach(weather, target, 1);
  weather.wet = target.rain;
  isChanging = false;
  sharedUniforms.uCloudCover.value = weather.cover;
  skyUniforms.uGrey.value = weather.grey;
  drawAllClouds(renderer, isMobile);
  setTimeOfDay(timeOfDay, true);
}

/**
 * Moves the weather for one frame: light, clouds, sight, wet ground and rain.
 *
 * @param {number} dt - time step in seconds
 */
export function updateWeather(dt) {
  let target = CONDITIONS[chosen];
  if (!target) {
    minutes += dt / 60;
    target = CONDITIONS[changingWeather(minutes)];
    isChanging = true;
  }
  if (isChanging) {
    const before = weather.sun + weather.cover + weather.grey;
    isChanging = !approach(weather, target, 1 - Math.exp(-dt / (chosen == 'changing' ? 7 : 1.6)));
    sinceReflections += dt;
    if (before != weather.sun + weather.cover + weather.grey) {
      // making the reflections takes time, so they follow a little behind
      const isDue = !isChanging || sinceReflections > 0.8;
      if (isDue) sinceReflections = 0;
      setTimeOfDay(timeOfDay, isDue);
    }
  }
  soak(weather, dt);
  const { uCloudDrift, uCloudCover, uWet } = sharedUniforms;
  if (!reducedMotion) {
    uCloudDrift.value.x += weather.wind * 0.91 * dt * 0.00062;
    uCloudDrift.value.y += weather.wind * 0.41 * dt * 0.00062;
  }
  uCloudCover.value = weather.cover;
  sharedUniforms.uWind.value = weather.wind;
  uWet.value = state.photoMode ? 0 : weather.wet;
  if (!state.photoMode) {
    // from the air one looks through less of the fog
    const height = state.orbiting ? 110 : state.hover;
    const sight = weather.sight * (1 + height / 60);
    scene.fog.far = Math.min(scene.fog.far, sight);
    scene.fog.near = Math.min(scene.fog.near, sight * 0.04);
  }
  updateRain(dt);
}

/**
 * Connects the menu, and reads the weather from `?vaer=` in the address.
 */
export function initWeather() {
  byId('weather-button').onclick = () => showMenu(byId('weather').hidden);
  view.addEventListener('pointerdown', () => showMenu(false));
  for (const button of document.querySelectorAll('#weather button'))
    button.onclick = () => {
      setWeather(button.dataset.weather);
      showMenu(false);
      view.focus();
    };
  const name = ADDRESS_NAMES[new URLSearchParams(location.search).get('vaer')];
  setWeather(name ?? 'scattered', true);
}

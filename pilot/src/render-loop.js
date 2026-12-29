/**
 * @file Draws one frame: movement, light, sky, compass and bloom.
 */
import { footing } from './core/bridges.js';
import { aimFarShadows, endFarShadows } from './core/far-shadows.js';
import { SCENE, byId, vec3 } from './core/helpers.js';
import { updateIndoorLight } from './core/indoor-light.js';
import { camera, isMobile, reducedMotion, renderer, scene, sunLight } from './core/stage.js';
import { state } from './core/state.js';
import { groundHeight } from './core/terrain.js';
import { showGrass } from './ground/grass.js';
import { drawCompass } from './hud/compass.js';
import { setSimpleGraphics, simpleGraphics } from './hud/graphics-quality.js';
import { setTimeOfDay, timeOfDay } from './hud/time-of-day.js';
import { updateTown } from './houses/town-houses.js';
import { updateStones } from './outdoors/stones.js';
import { waveFlags } from './landmarks/flags.js';
import { updateParkForest } from './park/park-forest.js';
import { createBloom } from './shading/bloom.js';
import { createCornerShade } from './shading/corner-shade.js';
import { updateClouds } from './shading/clouds.js';
import { skyDome } from './shading/sky.js';
import { sharedUniforms, sunDirection } from './shading/uniforms.js';
import { churchShadowView, updateChurchLight } from './church/rooms/church-rooms.js';
import { updateClearGlass } from './core/clear-glass.js';
import { updateOpenHouses } from './indoors/open-house.js';
import { updateLife } from './life/life.js';
import { updateClocks } from './railway/station-clock.js';
import { updateFerry } from './ferry/ferry.js';
import { showEastShore } from './ferry/east-shore.js';
import { updateFerryRide } from './ferry/ferry-riding.js';
import { updateBus } from './bus/moving-bus.js';
import { updateBusDoor } from './bus/bus-riding.js';
import { updateTrain } from './railway/moving-train.js';
import { updateDoors } from './railway/riding.js';
import { updateAmbience } from './sound/ambience.js';
import { updateChurchBell } from './sound/church-bell.js';
import { updateBusSound } from './sound/bus-sound.js';
import { updateCrossingBells } from './sound/crossing-bell.js';
import { updateHarbourSound } from './sound/harbour-sound.js';
import { updateTrainSound } from './sound/train-sound.js';
import { weather } from './weather/conditions.js';
import { updateWeather } from './weather/weather.js';
import { updateTraffic } from './traffic/traffic.js';
import { gait, updateGait } from './visitor/gait.js';
import { carryPassenger } from './visitor/passenger.js';
import { keys, moveFlying, moveOrbiting, moveWalking, stick } from './visitor/movement.js';

/** Time of the last frame. */
let lastFrame = 0;

renderer.info.autoReset = false;

/** Draws the bloom on top of the frame. */
const renderBloom = createBloom(renderer);

/** Draws a frame with soft shade in the corners. */
const renderShaded = createCornerShade(renderer, isMobile);

/**
 * Draws one frame, and asks for the next.
 *
 * @param {number} now - time in milliseconds
 */
export function renderFrame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  requestAnimationFrame(renderFrame);
  if (!state.ready) return;
  const K = SCENE.camera;
  showGrass(!state.photoMode && !state.orbiting && state.hover < 25);
  if (updateParkForest)
    updateParkForest(
      state.photoMode ? -40 : state.orbiting ? state.orbitX : state.x,
      state.photoMode ? 30 : state.orbiting ? state.orbitY : state.y,
      state.hover > 25 || state.orbiting,
    );
  if (state.frameProbe) {
    state.frameProbe.n++;
    state.frameProbe.t += dt;
    if (state.frameProbe.n == 150) {
      if (state.frameProbe.t / 150 > 0.036) setSimpleGraphics(true);
      state.frameProbe = null;
    }
  }
  // the train and the bus move first, so that those who ride along keep their place in them
  updateTrain(dt);
  updateBus(dt);
  updateFerry(dt);
  if (state.photoMode) {
    camera.position.set(K.p[0], K.p[2], -K.p[1]);
    camera.rotation.set(K.pitch, -K.yaw, K.roll);
    scene.fog.near = 700;
    scene.fog.far = 3200;
  } else if (state.orbiting) {
    moveOrbiting(dt);
  } else {
    scene.fog.near = 140 + Math.min(360, state.hover * 6);
    scene.fog.far = 3600 + Math.min(3900, state.hover * 50) + seaView() * 7000;
    let f = (keys.w || 0) - (keys.s || 0) - stick.y,
      s = (keys.d || 0) - (keys.a || 0) + stick.x;
    if ((f || s) && !state.flying) byId('hint').style.opacity = 0;
    state.yaw += ((keys.q || 0) - (keys.e || 0)) * 1.7 * dt;
    const n = Math.hypot(f, s);
    if (!carryPassenger({ forward: f, sideways: s, isFast: !!keys.shift }, dt)) {
      if (state.flying) moveFlying(n, f, s, dt);
      else moveWalking(dt, n, f, s);
      if (!state.passenger) placeEyes(dt);
    }
    updateGait(dt);
    camera.position.set(
      state.x + Math.cos(gait.yaw) * gait.shift,
      state.eyeHeight + gait.rise,
      -state.y - Math.sin(gait.yaw) * gait.shift,
    );
    camera.rotation.set(gait.pitch, gait.yaw, 0);
  }
  updateWeather(dt);
  updateDoors(dt);
  updateBusDoor(dt);
  updateFerryRide();
  showEastShore();
  updateOpenHouses(dt);
  updateClearGlass(dt);
  updateIndoorLight(sharedUniforms.daylight.value);
  updateChurchLight();
  updateClocks();
  updateTraffic(dt);
  updateLife(dt);
  aimSun();
  updateTown(camera.position);
  updateStones(camera.position);
  sharedUniforms.uCamera.value.copy(camera.position);
  if (!reducedMotion) {
    sharedUniforms.uTime.value += dt;
    if (!state.photoMode) waveFlags(sharedUniforms.uTime.value, dt, camera.position.x, -camera.position.z);
  }
  // under a grey sky the light is even
  const clouds = sharedUniforms.daylight.value * (1 - 0.6 * weather.grey);
  sharedUniforms.uCloudShadow.value = state.photoMode ? 0 : clouds;
  skyDome.position.set(
    camera.position.x,
    state.photoMode ? camera.position.y + 250 : camera.position.y,
    camera.position.z,
  );
  if (state.timeRunning) {
    setTimeOfDay(timeOfDay + dt * 0.12);
  }
  updateChurchBell(dt);
  updateTrainSound(dt);
  updateCrossingBells(dt);
  updateBusSound(dt);
  updateAmbience(dt);
  updateHarbourSound(dt);
  drawCompass();
  renderer.info.reset();
  updateClouds(renderer, isMobile);
  const isPlain = state.photoMode || simpleGraphics;
  if (isPlain || !renderShaded) {
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  } else renderShaded(scene, camera);
  endFarShadows();
  if (!isPlain) renderBloom();
}

/**
 * How far out towards the open fjord the visitor is, from 0 to 1. The air is clear there, and one sees the other side.
 */
function seaView() {
  return Math.max(0, Math.min(1, (state.x - 1500) / 380));
}

/** Where the visitor was in the last frame. */
let lastPlace = [0, 0];

/**
 * Finds the height of the eyes of a visitor on foot or in the air.
 *
 * @param {number} dt - time step in seconds
 */
function placeEyes(dt) {
  const feet = state.flying ? 0 : footing(state.x, state.y, state.eyeHeight - 1.7 - state.hover);
  const eyes = (state.flying ? groundHeight(state.x, state.y) : feet) + 1.7 + state.hover;
  // those who step up or down do not jump, but those who go to another place do
  const step = Math.abs(eyes - state.eyeHeight);
  const isWalking = !state.flying && Math.hypot(state.x - lastPlace[0], state.y - lastPlace[1]) < 1;
  lastPlace = [state.x, state.y];
  if (isWalking && state.stepDown === null && step > 0.12 && step < 2.5) state.stepDown = state.eyeHeight;
  if (state.stepDown !== null) state.stepDown += (eyes - state.stepDown) * (1 - Math.exp(-dt * 9));
  if (
    state.stepDown === null ||
    Math.abs(state.stepDown - eyes) < 0.02 ||
    Math.abs(state.stepDown - eyes) > 4
  )
    state.stepDown = null;
  state.eyeHeight = state.stepDown ?? eyes;
}

/** Metres from the middle of the sharp shadow map to its edge. The wide map goes on from there. */
const NEAR_REACH = isMobile ? 85 : 60;

/** Bias of the shadows outdoors, where the map is coarse. */
const WIDE_BIAS = -0.0006;

/** Bias of the shadows in the church. */
const SHARP_BIAS = -0.00009;

/**
 * Moves the shadow map along with the visitor.
 */
function aimSun() {
  const close = state.photoMode || state.orbiting ? null : churchShadowView();
  if (close) return aimShadows(close.middle, close.reach, SHARP_BIAS);
  aimFarShadows(camera.position.x, -camera.position.z, groundHeight(camera.position.x, -camera.position.z));
  const m = state.photoMode
      ? vec3(-40, 30, 0)
      : state.orbiting
        ? vec3(state.orbitX, groundHeight(state.orbitX, state.orbitY), -state.orbitY)
        : vec3(
            state.x - Math.sin(state.yaw) * (NEAR_REACH / 2 + Math.min(120, state.hover)),
            state.hover > 25 ? groundHeight(state.x, state.y) : state.eyeHeight,
            -state.y - Math.cos(state.yaw) * (NEAR_REACH / 2 + Math.min(120, state.hover)),
          ),
    u = state.photoMode || state.orbiting || state.hover > 25 ? 230 : NEAR_REACH;
  m.x = Math.round(m.x / 4) * 4;
  m.z = Math.round(m.z / 4) * 4;
  aimShadows(m, u, WIDE_BIAS);
}

/**
 * Sets what the shadow map covers.
 *
 * @param {THREE.Vector3} middle - the middle of it
 * @param {number} reach - metres from the middle to its edge
 * @param {number} bias - how far a shadow is moved away from what casts it, as a share of the depth
 */
function aimShadows(middle, reach, bias) {
  sunLight.target.position.copy(middle);
  sunLight.position.copy(middle).addScaledVector(sunDirection, 220);
  sunLight.shadow.bias = bias;
  if (sunLight.shadow.camera.right == reach) return;
  Object.assign(sunLight.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach });
  sunLight.shadow.camera.updateProjectionMatrix();
}

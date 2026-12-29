/**
 * @file The stage: renderer, scene, camera, fog and the two lights.
 */
import { byId } from './helpers.js';
import { state } from './state.js';
import { changeDaylight } from '../shading/daylight-chunks.js';
import { renderEnvironment, skyDome } from '../shading/sky.js';

changeDaylight();

/** The canvas. */
export const view = byId('view');

/** The WebGL renderer. */
export const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true });

renderer.outputEncoding = THREE.sRGBEncoding;

renderer.shadowMap.enabled = true;

renderer.shadowMap.type = THREE.PCFSoftShadowMap;

/** True on phones and tablets, which get lighter graphics. */
export const isMobile = matchMedia('(pointer:coarse)').matches;

renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));

/** The three.js scene. x is east, y is up, and z is south. */
export const scene = new THREE.Scene();

scene.fog = new THREE.Fog(new THREE.Color(0.845, 0.8, 0.745), 150, 4200);

renderer.toneMapping = THREE.ACESFilmicToneMapping;

renderer.toneMappingExposure = 0.92;

state.environmentTarget = renderEnvironment(renderer);

scene.environment = state.environmentTarget.texture;

scene.add(skyDome);

/** The visitor's eyes. */
export const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 14000);

camera.rotation.order = 'YXZ';

/** Soft light from the sky and the ground. */
export const skyLight = new THREE.HemisphereLight('#c9d8f0', '#8f8262', 0.56);

scene.add(skyLight);

/** Light from the sun, or from the moon at night. */
export const sunLight = new THREE.DirectionalLight('#ffd7a0', 1.85);

sunLight.castShadow = true;

sunLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);

Object.assign(sunLight.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 1, far: 420 });

sunLight.shadow.bias = -0.0006;

sunLight.shadow.normalBias = 0.12;

scene.add(sunLight, sunLight.target);

/** True when the visitor has asked the system for less motion. */
export const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;

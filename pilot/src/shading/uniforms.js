/**
 * @file Uniforms shared by all patched materials and the sky.
 */
import { NEAR_LAMPS } from './outdoor-light.js';

/** Direction to the sun. */
export const sunDirection = new THREE.Vector3(-0.8, 0.42, 0.46).normalize();

/** Colour of the horizon. */
export const HORIZON = new THREE.Color(0.89, 0.815, 0.735);

/** Uniforms shared by all patched materials. */
export const sharedUniforms = {
  uTime: { value: 0 },
  /** How far the wind has moved the clouds, in the scale of the noise. */
  uCloudDrift: { value: new THREE.Vector2() },
  /** More or less cloud than on a day with scattered clouds. */
  uCloudCover: { value: 0 },
  /** Metres per second. */
  uWind: { value: 9 },
  /** How wet the ground is, 0..1. */
  uWet: { value: 0 },
  /** Colour of the haze, as shown on the screen. */
  uHaze: { value: new THREE.Color() },
  /** Photographed surfaces in layers. */
  surfaceMap: { value: null },
  uCloudShadow: { value: 1 },
  noiseMap: { value: null },
  contactMap: { value: null },
  sunDir: { value: sunDirection },
  uCamera: { value: new THREE.Vector3() },
  daylight: { value: 1 },
  /** The nearest lamps outside doors: where, and how strong. */
  uDoorLamps: { value: Array.from({ length: NEAR_LAMPS }, () => new THREE.Vector4(0, 0, 0, 0)) },
  /** How much they are lit, 0..1. */
  uDoorLampLit: { value: 0 },
};

/** Uniforms that only the sky uses. */
export const skyUniforms = {
  sunDir: { value: sunDirection.clone() },
  moonDir: { value: new THREE.Vector3(0, 0.5, 1).normalize() },
  goldenHour: { value: 1 },
  redness: { value: 0 },
  envScale: { value: 0 },
  /** How grey the sky is, 0..1. */
  uGrey: { value: 0 },
  /** How much the fog hides the sky, 0..1. */
  uMist: { value: 0 },
};

/** The two maps of the clouds that are shown, how far they have moved, and how much of the second one is seen. */
export const cloudUniforms = {
  cloudsBefore: { value: null },
  cloudsNow: { value: null },
  cloudShiftBefore: { value: new THREE.Vector2() },
  cloudShiftNow: { value: new THREE.Vector2() },
  cloudBlend: { value: 1 },
};

/**
 * @file Uniforms shared by all patched materials and the sky.
 */

/** Direction to the sun. */
export const sunDirection = new THREE.Vector3(-0.8, 0.42, 0.46).normalize();

/** Colour of the horizon. */
export const HORIZON = new THREE.Color(0.89, 0.815, 0.735);

/** Uniforms shared by all patched materials. */
export const sharedUniforms = {
  roadMaskNear: { value: null },
  roadMaskPark: { value: null },

  uTime: { value: 0 },
  uCloudShadow: { value: 1 },
  uCloudSteps: { value: 14 },
  noiseMap: { value: null },
  contactMap: { value: null },
  sunDir: { value: sunDirection },
  uCamera: { value: new THREE.Vector3() },
  daylight: { value: 1 },
};

/** Uniforms that only the sky uses. */
export const skyUniforms = {
  sunDir: { value: sunDirection.clone() },
  moonDir: { value: new THREE.Vector3(0, 0.5, 1).normalize() },
  goldenHour: { value: 1 },
  redness: { value: 0 },
  envScale: { value: 0 },
};

/**
 * @file The light from lamps outside doors, for the materials of three.js.
 */

/** How many lamps can shine at the same time. */
export const NEAR_LAMPS = 2;

/** Declarations. The fourth number of a lamp is how strong it is. */
export const OUTDOOR_HEAD_GLSL = `
  uniform vec4 uDoorLamps[${NEAR_LAMPS}];
  uniform float uDoorLampLit;
`;

/**
 * Adds the light to what the sun and the sky give. Runs after the lights of three.js.
 *
 * @param {string} normal - GLSL for the direction the surface faces, in the world
 */
export const OUTDOOR_LIGHT_GLSL = (normal) => `
  if (uDoorLampLit > 0.) {
    vec3 facing = ${normal};
    for (int i = 0; i < ${NEAR_LAMPS}; i++) {
      vec3 towards = uDoorLamps[i].xyz - vWorld;
      float away = dot(towards, towards);
      if (away > 500.) continue;
      float faced = max(dot(facing, towards / sqrt(away + .001)) * .88 + .12, 0.);
      float edge = 1. - away / 500.;
      reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1., .72, .40) * uDoorLampLit * uDoorLamps[i].w
        * 5. * faced * edge * edge / (away + 3.);
    }
  }
`;

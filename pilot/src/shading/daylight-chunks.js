/**
 * @file Changes to the light in all materials of three.js, so that near and far, and sun and shade, are told apart.
 *
 * - The sun has two shadow maps: a sharp one around the visitor, and a wide one for all that is farther away.
 * - The sky gives less light than the sun, and it is a little blue, so that the shade is cooler.
 * - The haze begins near and grows evenly, and is bluer half way than at the horizon.
 */

/** The shadow of the sun. The first map is the sharp one, and the second goes on where it ends. */
const SUN_SHADOW_GLSL = `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  float sunShadow() {
    DirectionalLightShadow near = directionalLightShadows[0];
    #if NUM_DIR_LIGHT_SHADOWS > 1
      DirectionalLightShadow far = directionalLightShadows[1];
      vec3 p = abs(vDirectionalShadowCoord[0].xyz - .5);
      float edge = smoothstep(.44, .49, max(p.x, max(p.y, p.z)));
      float light = 1.;
      if (edge < 1.) light = getShadow(directionalShadowMap[0], near.shadowMapSize, near.shadowBias,
        near.shadowRadius, vDirectionalShadowCoord[0]);
      if (edge > 0.) light = mix(light, getShadow(directionalShadowMap[1], far.shadowMapSize, far.shadowBias,
        far.shadowRadius, vDirectionalShadowCoord[1]), edge);
      return light;
    #else
      return getShadow(directionalShadowMap[0], near.shadowMapSize, near.shadowBias, near.shadowRadius,
        vDirectionalShadowCoord[0]);
    #endif
  }
#endif
`;

/** The light of the sun. The second light only carries the wide shadow map, and gives no light. */
const SUN_GLSL = `
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  getDirectionalDirectLightIrradiance( directionalLights[0], geometry, directLight );
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? sunShadow() : 1.0;
  #endif
  RE_Direct( directLight, geometry, material, reflectedLight );
#endif
`;

/** The haze. In thick weather the edge of the sight is near, and the fog is grey all the way. */
const HAZE_GLSL = `
#ifdef USE_FOG
  float away = clamp((fogDepth - fogNear) / (fogFar - fogNear), 0., 1.);
  float isClear = smoothstep(900., 2600., fogFar);
  float fogFactor = mix(away * away * (3. - 2. * away), (1. - exp(-2.2 * away)) / .8892, isClear);
  vec3 hazeColour = mix(fogColor * vec3(.80, .90, 1.05), fogColor, max(1. - isClear, smoothstep(.3, .95, fogFactor)));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColour, fogFactor);
#endif
`;

/** How much of the light from the sky map reaches a surface, by colour. Walls see only half of the sky. */
const SKY_SHARE =
  'vec3(.66, .72, .82) * mix(.5, 1.15, smoothstep(-.1, .9, inverseTransformDirection(geometry.normal, viewMatrix).y))';

/**
 * Replaces a part of a shader, and stops when it is not found.
 *
 * @param {string} name - name of the chunk in three.js
 * @param {string} from - start of the part
 * @param {string} to - what follows the part
 * @param {string} text - the new part
 */
function replacePart(name, from, to, text) {
  const chunk = THREE.ShaderChunk[name];
  const start = chunk.indexOf(from);
  const end = to ? chunk.indexOf(to, start) : start + from.length;
  if (start < 0 || end < 0) throw new Error(`${name} is not as expected`);
  THREE.ShaderChunk[name] = chunk.slice(0, start) + text + chunk.slice(end);
}

/**
 * Makes the changes. This must come before the first material is drawn.
 */
export function changeDaylight() {
  THREE.ShaderChunk.shadowmap_pars_fragment += SUN_SHADOW_GLSL;
  replacePart(
    'lights_fragment_begin',
    '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )',
    '#if ( NUM_RECT_AREA_LIGHTS > 0 )',
    SUN_GLSL,
  );
  replacePart(
    'shadowmask_pars_fragment',
    'DirectionalLightShadow directionalLight;',
    '#endif',
    'shadow *= receiveShadow ? sunShadow() : 1.0;\n\t',
  );
  replacePart(
    'lights_fragment_maps',
    'getLightProbeIndirectIrradiance(',
    '',
    `${SKY_SHARE} * getLightProbeIndirectIrradiance(`,
  );
  THREE.ShaderChunk.fog_fragment = HAZE_GLSL;
}

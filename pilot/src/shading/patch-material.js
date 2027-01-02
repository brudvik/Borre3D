/**
 * @file Adds cloud shadows, surface relief, wind and custom colour code to three.js materials.
 */
import { WEATHERING_GLSL } from './weathering.js';
import { CLOUD_GLSL, PEBBLE_GLSL, RELIEF_GLSL, WET_GLSL } from './shader-chunks.js';
import {
  CLEAR_GLASS_HEAD_GLSL,
  CLEAR_GLASS_LIGHT_GLSL,
  GLASS_LIGHT_GLSL,
  GLASS_NORMAL_GLSL,
} from './glass.js';
import { MASONRY_GLSL } from './masonry.js';
import { OUTDOOR_HEAD_GLSL, OUTDOOR_LIGHT_GLSL } from './outdoor-light.js';
import { PHOTO_GLSL } from './photo-surface.js';
import { sharedUniforms } from './uniforms.js';
import { SURF_GLSL, WATER_GLSL, WAVE_GLSL } from './waves.js';
import { BASIN_GLSL, DROP_RINGS_GLSL } from './drop-rings.js';

/**
 * Hooks extra GLSL into a material. The options decide which parts are added.
 *
 * @param {THREE.Material} material - material
 * @param {Object} [options] - settings
 */
export function patchMaterial(material, options = {}) {
  const hasPhoto = options.kind || options.baked || options.ground || options.bark;
  // what shines at night is not darkened by the clouds
  const isLit = options.glows || options.glass ? ' * daylight' : '';
  const n = JSON.stringify(options);
  material.customProgramCacheKey = () => n + material.type;
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sharedUniforms, options.extraUniforms ? material.userData.u : {});
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
  uniform float uTime;
  varying vec3 vWorld;
  varying vec3 vWorldNormal;
  varying vec3 vBaked;
  varying float vHeight;
  ${options.baked ? 'attribute vec3 baked;' : ''}
  ${options.mixed ? 'attribute vec4 mixedPaint; varying vec3 vPaint;' : ''}
  ${options.vertexHead || ''}
`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  ${options.baked ? 'vBaked=baked;' : 'vBaked=vec3(0.);'}
  ${options.mixed ? 'vPaint = mixedPaint.rgb;' : ''}
  vHeight = ${options.baked ? 'baked.y' : 'uv.y'};
  ${
    options.sway
      ? `#ifdef USE_INSTANCING
  vec2 rootPos = instanceMatrix[3].xz;
  float vh = position.y * position.y;
  transformed.x += (sin(uTime * .9 + rootPos.x * .21 + rootPos.y * .13) * .011
    + sin(uTime * 2.1 + rootPos.x) * .004) * vh;
  transformed.z += sin(uTime * 1.1 + rootPos.y * .3) * .007 * vh;
  ${
    options.sway > 1
      ? `
  transformed += vec3(sin(uTime * 3.7 + position.x * 47. + rootPos.x),
    sin(uTime * 4.3 + position.z * 53.), cos(uTime * 3.1 + position.y * 41.)) * .0035;
`
      : ''
  }
#endif
`
      : ''
  }
  ${options.vertexBody || ''}
`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
  {
    vec4 w4 = vec4(transformed, 1.);
    vec3 n4 = objectNormal;
#ifdef USE_INSTANCING
    w4 = instanceMatrix * w4;
    n4 = mat3(instanceMatrix) * n4;
#endif
    vWorld = (modelMatrix * w4).xyz;
    vWorldNormal = mat3(modelMatrix) * n4;
  }
`,
      );
    // leaves and grass are nearly as light on the side away from the sun
    if (options.translucent)
      s.vertexShader = s.vertexShader.replace(
        '#include <lights_lambert_vertex>',
        `#include <lights_lambert_vertex>
#ifdef DOUBLE_SIDED
  vLightBack = mix(vLightBack, vLightFront, .8);
  vIndirectBack = mix(vIndirectBack, vIndirectFront, .8);
#endif
`,
      );
    let f = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
  varying vec3 vWorld;
  varying vec3 vWorldNormal;
  varying vec3 vBaked;
  varying float vHeight;
  ${options.mixed ? 'varying vec3 vPaint;' : ''}
  ${CLOUD_GLSL}
  ${WET_GLSL}
  ${RELIEF_GLSL}
  ${options.isIndoors ? '' : OUTDOOR_HEAD_GLSL}
  ${hasPhoto ? PHOTO_GLSL : ''}
  ${options.kind || options.baked ? WEATHERING_GLSL + MASONRY_GLSL : ''}
  ${options.detailed ? PEBBLE_GLSL : ''}
  ${options.translucent ? 'uniform vec3 uCamera;' : ''}
  ${options.water ? WAVE_GLSL + SURF_GLSL : ''}
  ${options.isBasin ? 'uniform vec3 basinFoot;' + DROP_RINGS_GLSL : ''}
  ${options.isClear ? CLEAR_GLASS_HEAD_GLSL : ''}
  ${options.fragmentHead || ''}
`,
      )
      .replace(
        '#include <tonemapping_fragment>',
        `
  ${options.ground ? 'gl_FragColor.rgb = mirrorSky(gl_FragColor.rgb, vWorld);' : ''}
  ${options.isIndoors ? '' : `gl_FragColor.rgb *= mix(vec3(1.), vec3(.50, .56, .67), cloudShade(vWorld.xz)${isLit});`}
#include <tonemapping_fragment>
`,
      );
    // the colours are stored as their square roots, see mixed-paint.js
    if (options.mixed) f = f.replace('#include <map_fragment>', 'diffuseColor.rgb = vPaint * vPaint;');
    // a card of leaves that is seen from its edge would be a streak
    if (options.cards)
      f = f.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
  {
    // near by, a pixel is too small to find the slope of the card
    float away = distance(vWorld, uCamera);
    vec3 across = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    float edge = smoothstep(.06, .34, abs(dot(across, (vWorld - uCamera) / away)));
    diffuseColor.a *= mix(1., edge, smoothstep(3., 7., away));
  }
`,
      );
    if (!options.isIndoors) {
      const facing = material.isMeshStandardMaterial
        ? 'inverseTransformDirection(normal, viewMatrix)'
        : 'normalize(vWorldNormal) * (gl_FrontFacing ? 1. : -1.)';
      f = f.replace('#include <aomap_fragment>', OUTDOOR_LIGHT_GLSL(facing) + '#include <aomap_fragment>');
    }
    if (options.lightCode)
      f = f.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + options.lightCode);
    if (options.mapCode)
      f = f.replace('#include <map_fragment>', '#include <map_fragment>\n' + options.mapCode);
    if (material.isMeshStandardMaterial && (hasPhoto || options.water || options.glass))
      f = f.replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
  {
    float kd2 = distance(vWorld, cameraPosition), mk = 1.;
    vec3 nw = normalize(vWorldNormal);
    ${
      options.water
        ? WATER_GLSL(options.water, options.isSea) + (options.isBasin ? BASIN_GLSL : '')
        : options.ground
          ? `
  float gs = 1. - greenness;
  float ff = 1. - smoothstep(4., 45., kd2);
  vec2 q = vWorld.xz;
  float h0 = texture2D(noiseMap, q * .8).g;
  vec3 ti =
    vec3(h0 - texture2D(noiseMap, q * .8 + vec2(.01, 0.)).g, 0., h0
    - texture2D(noiseMap, q * .8 + vec2(0., .01)).g) * mix(1.1, .8, gs) * ff;
  ti += turfNormal * (1. - gs) * ff;
  ${options.detailed ? 'ti+=gravelNormal;' : ''}
  wetGround(diffuseColor.rgb, roughnessFactor, ti, vWorld, gs, kd2);
`
          : options.glass
            ? GLASS_NORMAL_GLSL
            : options.bark
              ? `
  vec3 ti = barkSurface(diffuseColor.rgb, vWorld, nw, vUv, ${options.bark.map((v) => v.toFixed(2))});
  wetWall(diffuseColor.rgb, roughnessFactor, nw);
`
              : `
  if (!gl_FrontFacing) nw = -nw;
  float kindOf = ${options.baked ? 'vBaked.x' : options.kind.toFixed(1)};
  vec3 ti = relief(kindOf, vWorld, nw, kd2, mk);
  ti = ti * 1.3 + 1.45 * photoSurface(kindOf, diffuseColor.rgb, roughnessFactor, vWorld,
    kindOf > 10.5 ? mainAxis(nw) : nw, vHeight, kd2);
  ti += masonry(kindOf, diffuseColor.rgb, roughnessFactor, vWorld, nw, kd2);
  diffuseColor.rgb = weather(kindOf, diffuseColor.rgb, vWorld, nw, vHeight, kd2);
  shoreline(kindOf, diffuseColor.rgb, roughnessFactor, vWorld, nw, kd2);
  wetWall(diffuseColor.rgb, roughnessFactor, nw);
`
    }
    ${
      options.baked
        ? `
  if (vBaked.x < 2.5 && vBaked.x > .5) mk *= mix(.62, 1., smoothstep(0., .85, vBaked.z))
    * mix(.72, 1., smoothstep(-.1, .55, vBaked.y));
`
        : ''
    }
    diffuseColor.rgb *= mk;
    normal = normalize(normal + mat3(viewMatrix) * ti);
  }
`,
      );

    if (options.glass)
      f = f.replace(
        '#include <emissivemap_fragment>',
        options.isClear ? CLEAR_GLASS_LIGHT_GLSL : GLASS_LIGHT_GLSL,
      );
    if (options.translucent)
      f = f.replace(
        '#include <envmap_fragment>',
        `#include <envmap_fragment>
  {
    // three.js does not set cameraPosition for this kind of material
    vec3 vv = normalize(vWorld - uCamera);
    // some branches are yellower and some are darker
    float tone = texture2D(noiseMap, vWorld.xz * .19 + vWorld.y * .07).g * .55
      + texture2D(noiseMap, vWorld.xz * .71 + vWorld.y * .43).g * .45;
    outgoingLight *= mix(vec3(.60, .67, .74), vec3(1.26, 1.18, .94), tone);
    outgoingLight += diffuseColor.rgb * vec3(1., .86, .46) * pow(max(dot(vv, sunDir), 0.), 3.) * .55
      * daylight;
    // the eye sees less colour in the moonlight
    float seen = dot(outgoingLight, vec3(.3, .6, .1));
    outgoingLight = mix(seen * vec3(.84, .95, 1.12), outgoingLight, mix(.35, 1., daylight));
  }
`,
      );
    s.fragmentShader = f;
  };
  return material;
}

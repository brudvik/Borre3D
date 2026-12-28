/**
 * @file The light inside the church: daylight through the three windows, lamps with candles, and beams from the sun and
 * the moon through the stained glass.
 *
 * The sky does not shine straight into the room, so the soft light of the materials is replaced. The sun and the moon
 * still come in through the windows, with shadows, and take on the colours of the glass. The beams are found by going
 * from the eye to what it sees, and asking the shadow map at some points on the way. So bars, trees and lamps cut into
 * them.
 */
import { CHURCH_WINDOWS, SACRISTY, SACRISTY_PANE } from '../church/rooms/church-plan.js';
import { isMobile, sunLight } from '../core/stage.js';

/** The most lamps. */
export const MOST_LAMPS = 20;

/** Uniforms that the materials in the church share. */
export const churchUniforms = {
  /** From the world to the coordinates of the church. */
  uChurch: { value: new THREE.Matrix4() },
  /** The light of the sky in the windows. */
  uPaneLight: { value: new THREE.Color() },
  /** Where each lamp is, and how strong it is. */
  uLamp: { value: Array.from({ length: MOST_LAMPS }, () => new THREE.Vector4(0, 0, 0, 0)) },
  /** The light of all lamps. */
  uLampLight: { value: new THREE.Color() },
  /** What is thrown back from the walls. */
  uBounce: { value: new THREE.Color() },
  /** The picture of the stained glass. */
  uGlass: { value: null },
  /** Direction to the sun or the moon, in the coordinates of the church. */
  uSunIn: { value: new THREE.Vector3(0, 1, 0) },
  /** How much stronger the moon looks to eyes that are used to the dark. */
  uSunBoost: { value: 1 },
  /** Light that the dust in the air throws back, for each metre. */
  uBeam: { value: new THREE.Color() },
  /** From the world to the shadow map. */
  uShadowPlace: { value: sunLight.shadow.matrix },
};

/** GLSL that runs some code for each window, with its number, its middle and its half size. */
const forEachWindow = (code) =>
  CHURCH_WINDOWS.map(({ X, y, width, height, outer }, i) => {
    const list = (values) => values.map((value) => value.toFixed(3)).join(', ');
    return `{
      const float number = ${i}.;
      const vec3 pane = vec3(${list([X, y + height / 2, outer])});
      const vec2 size = vec2(${list([width / 2, height / 2])});
      ${code}
    }`;
  }).join('\n');

/** The middle of the glass in the door of the sacristy, for GLSL. */
const SACRISTY_GLASS = [SACRISTY_PANE.X, SACRISTY_PANE.y, SACRISTY_PANE.Z]
  .map((value) => value.toFixed(3))
  .join(', ');

/** Declarations for the light in the church. */
export const CHURCH_HEAD_GLSL = `
  uniform mat4 uChurch;
  uniform vec3 uPaneLight;
  uniform vec4 uLamp[${MOST_LAMPS}];
  uniform vec3 uLampLight;
  uniform vec3 uBounce;
  uniform sampler2D uGlass;
  uniform vec3 uSunIn;
  uniform float uSunBoost;
  uniform vec3 uBeam;
  uniform mat4 uShadowPlace;

  /** The room a point is in: 0 is the porch, 1 the nave, 2 the chancel, and 3 the sacristy. */
  float roomAt(float x) {
    return step(-8.4, x) + step(8.95, x) + step(${(SACRISTY.west - 0.12).toFixed(3)}, x);
  }

  /** The light at a point in the church, in its own coordinates. */
  vec3 churchLight(vec3 P, vec3 N) {
    float room = roomAt(P.x);
    // beneath the galleries it is darker, and the lamps there do not shine on what is above
    float deep = room == 1. ? max(smoothstep(-2.7, -3.5, P.z), smoothstep(-4.52, -5.3, P.x)) : 0.;
    float under = P.y < 2.5 ? deep : 0.;
    float above = deep - under;
    vec3 light = uBounce * (.74 + .26 * N.y) * (1. - .45 * under) * (room == 0. ? .5 : room == 3. ? .75 : 1.);
    ${forEachWindow(`
      vec3 d = pane - P;
      float away = dot(d, d);
      vec3 l = d / sqrt(away);
      float same = room == (number == 2. ? 2. : 1.) ? 1. : room == 0. || room == 3. ? 0. : .12;
      float area = 4. * size.x * size.y;
      light += uPaneLight * same * area * max(l.z, 0.) * max(dot(N, l) * .8 + .2, 0.) / (away + 1.6);
    `)}
    if (room == 3.) {
      // the only daylight comes through the glass in the door, and is thrown around between the white walls
      vec3 d = vec3(${SACRISTY_GLASS}) - P;
      float away = dot(d, d);
      float facing = max(dot(N, d / sqrt(away)) * .7 + .3, 0.);
      light += uPaneLight * 1.6 * max(d.z / sqrt(away), 0.) * facing / (away + 1.6);
    }
    for (int i = 0; i < ${MOST_LAMPS}; i++) {
      vec4 lamp = uLamp[i];
      vec3 d = lamp.xyz - P;
      float away = dot(d, d);
      float between = abs(roomAt(lamp.x) - room);
      bool open = room > 0. && room < 3. && lamp.x > -8.4 && lamp.x < ${SACRISTY.west.toFixed(3)};
      float same = between == 0. ? 1. : between == 1. && open ? .22 : .02;
      same *= 1. - above * step(lamp.y, 2.4);
      same *= 1. - .6 * under * step(2.4, lamp.y);
      light += uLampLight * lamp.w * same * max(dot(N, d / sqrt(away)) * .82 + .18, 0.) / (away + .1);
    }
    return light;
  }

  /** The colour of sunlight at a point, after it has gone through the glass. */
  vec3 throughGlass(vec3 P, float blur) {
    if (uSunIn.z < .03) return vec3(1.);
    ${forEachWindow(`
      float way = (pane.z - P.z) / uSunIn.z;
      vec2 q = (P.xy + uSunIn.xy * way - pane.xy) / size;
      if (abs(q.x) < 1. && abs(q.y) < 1. && way > 0.) {
        vec2 at = q * .5 + .5;
        vec3 glass = texture2DLodEXT(uGlass, vec2((number + at.x) / 3., at.y), clamp(blur + way * .3, 0., 5.)).rgb;
        glass = pow(glass, vec3(.7));
        return mix(vec3(dot(glass, vec3(.33))), glass, 1.7) * 1.25;
      }
    `)}
    return vec3(1.);
  }
`;

/** Replaces the soft light from outside, and adds the beams. Runs after the lights of three.js. */
export const CHURCH_LIGHT_GLSL = `
  {
    vec3 inChurch = (uChurch * vec4(vWorld, 1.)).xyz;
    vec3 light = churchLight(inChurch, normalize(mat3(uChurch) * inverseTransformDirection(normal, viewMatrix)));
    // the sun does not reach the sacristy
    vec3 tint = throughGlass(inChurch, 1.) * uSunBoost * step(roomAt(inChurch.x), 2.5);
    reflectedLight.directDiffuse *= tint;
    reflectedLight.directSpecular *= tint;
    reflectedLight.indirectDiffuse = diffuseColor.rgb * light;
    // what is polished mirrors the light in the room, and not the sky
    float shine = 1. - roughnessFactor;
    vec3 mirrored = reflect(-geometry.viewDir, geometry.normal);
    float upwards = .5 + .5 * inverseTransformDirection(mirrored, viewMatrix).y;
    reflectedLight.indirectSpecular = material.specularColor * light * shine * (.5 + 2.6 * metalnessFactor
      * smoothstep(.15, .95, upwards) * (.6 + .8 * smoothstep(.5, .9, sin(mirrored.x * 7.) * .5 + .5)));
  }
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if (uSunIn.z > .06 && uBeam.g > .00005) {
    vec3 eye = (uChurch * vec4(cameraPosition, 1.)).xyz;
    vec3 ray = (uChurch * vec4(vWorld, 1.)).xyz - eye;
    float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    float phase = .55 + 1.5 * pow(max(dot(normalize(ray), uSunIn), 0.), 4.);
    vec3 beams = vec3(0.);
    ${forEachWindow(`
      // where the ray goes in and out of the beam, as shares of its length
      vec2 slope = uSunIn.xy / uSunIn.z;
      vec2 start = eye.xy + slope * (pane.z - eye.z) - pane.xy;
      vec2 change = ray.xy - slope * ray.z;
      change += step(abs(change), vec2(1e-5)) * 1e-5;
      vec2 a = (-size - start) / change, b = (size - start) / change;
      float depth = abs(ray.z) < 1e-5 ? 1e-5 : ray.z;
      float c = (-5.7 - eye.z) / depth, d = (pane.z - .1 - eye.z) / depth;
      float first = max(max(min(a.x, b.x), min(a.y, b.y)), max(min(c, d), 0.));
      float last = min(min(max(a.x, b.x), max(a.y, b.y)), min(max(c, d), 1.));
      if (last > first) {
        vec3 sum = vec3(0.);
        const int STEPS = ${isMobile ? 5 : 11};
        for (int i = 0; i < STEPS; i++) {
          float share = mix(first, last, (float(i) + dither) / float(STEPS));
          vec3 place = mix(cameraPosition, vWorld, share);
          vec4 shadow = uShadowPlace * vec4(place, 1.);
          float lit = texture2DCompare(directionalShadowMap[0], shadow.xy, shadow.z - .0001);
          float dust = texture2D(noiseMap, place.xz * .11 + vec2(place.y * .13 - uTime * .004, uTime * .003)).g;
          sum += lit * (.45 + 1.1 * dust) * throughGlass(eye + ray * share, 2.5);
        }
        beams += sum / float(STEPS) * (last - first) * length(ray);
      }
    `)}
    totalEmissiveRadiance += beams * uBeam * phase;
  }
#endif
`;

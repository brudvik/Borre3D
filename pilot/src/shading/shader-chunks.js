/**
 * @file GLSL functions that are inserted into the standard materials.
 */

/** Clouds: how dense they are above a point, and the shadow they cast. */
export const CLOUD_GLSL = `
  uniform float uTime;
  uniform float uCloudShadow;
  uniform sampler2D noiseMap;
  uniform vec3 sunDir;
  uniform float daylight;
  float cloudCover(vec2 p) {
    p = p * .00062 + uTime * vec2(.0011, .0005);
    return texture2D(noiseMap, p).r * .55 + texture2D(noiseMap, p * 2.3 + .37).r * .27
      + texture2D(noiseMap, p * 5.1 + .71).r * .18;
  }
  float cloudShade(vec2 p) {
    return smoothstep(.55, .74, cloudCover(p + sunDir.xz / max(sunDir.y, .18) * 820.)) * uCloudShadow;
  }
`;

/** Surface relief for boards, cladding, tiles and masonry, and how much it darkens. */
export const RELIEF_GLSL = `
  vec3 relief(float k, vec3 P, vec3 N, float d, out float m) {
    m = 1.;
    float f = 1. - smoothstep(12., 60., d);
    if (k < .5 || f <= 0.) return vec3(0.);
    vec3 T = abs(N.y) > .98 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), N)), B = cross(N, T);
    float s = dot(P, T), r = dot(P, B);
    vec3 t = vec3(0.);
    if (k < 1.5) {
      float x = fract(s / .17) - .5, a = exp(-x * x * 90.);
      t = T * x * a * 7.;
      m = 1. - .3 * smoothstep(.1, .17, abs(x)) * (1. - smoothstep(.17, .26, abs(x)));
    }
    else if (k < 2.5) {
      float y = fract(r / .145);
      t = -B * .16;
      m = 1. - .38 * (1. - smoothstep(0., .17, y));
    }
    else if (k < 3.5) {
      float x = fract(s / .23), y = fract(r / .33);
      t = T * cos(x * 6.2832) * .5 - B * .12;
      m = (1. - .42 * (1. - smoothstep(0., .16, y))) * (.86 + .14 * sin(x * 6.2832) * .5 + .14);
      vec2 c = floor(vec2(s / .23, r / .33));
      m *= .9 + .2 * fract(sin(dot(c, vec2(12.9, 78.2))) * 43758.5);
    }
    else {
      vec2 q = vec2(s, r);
      float h = texture2D(noiseMap, q * .35).g;
      t =
        (T * (h - texture2D(noiseMap, q * .35 + vec2(.012, 0.)).g) + B
        * (h - texture2D(noiseMap, q * .35 + vec2(0., .012)).g)) * (k > 4.5 ? .24 : .9);
      m = .95 + .1 * h;
    }
    m = mix(1., m, f);
    return t * f;
  }
`;

/** Pebbles for gravel roads. */
export const PEBBLE_GLSL = `
  uniform sampler2D roadMaskNear;
  vec2 h2(vec2 p) {
    vec3 a = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
    a += dot(a, a.yzx + 33.33);
    return fract((a.xx + a.yz) * a.zy);
  }
  // stones: x = distance to the edge of the stone, y = the stone's own brightness
  vec2 pebble(vec2 p) {
    vec2 i = floor(p), f = p - i;
    float a = 9., b = 9., v = 0.;
    for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
      vec2 g = vec2(float(x), float(y)), o = h2(i + g), q = g + o * .86 + .07 - f;
      float d = dot(q, q);
      if (d < a) {
        b = a;
        a = d;
        v = fract(o.x * 7.3 + o.y * 3.1);
      }
      else b = min(b, d);
    }
    return vec2(sqrt(b) - sqrt(a), v);
  }
`;

/**
 * @file GLSL that makes surfaces look used: faded paint, splashes, moss on the roofs and patches in the road.
 *
 * How worn each house is, is imagined. The pattern only depends on the place, so it is the same every time.
 */

/** Wear on boards (1 and 2), roof tiles (3) and masonry (4 and up). `h` is the height above the foot of the wall. */
export const WEATHERING_GLSL = `
  vec3 weather(float k, vec3 c, vec3 P, vec3 N, float h, float d) {
    if (k < .5) return c;
    vec3 T = abs(N.y) > .98 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), N));
    float s = dot(P, T), north = .5 - .5 * N.z;
    float big = texture2D(noiseMap, vec2(s, P.y) * .045 + P.xz * .003).r;
    float fine = texture2D(noiseMap, vec2(s, P.y) * 1.7).g;
    // some houses were painted last year, and some long ago
    float age = smoothstep(.15, .85, texture2D(noiseMap, P.xz * .0083).r);
    if (k < 2.5) {
      // the sun bleaches the south side, and rain draws lines downwards
      vec3 bleached = mix(c, vec3(dot(c, vec3(.3, .6, .1))), .4) * 1.1 + .012;
      c = mix(c, bleached, smoothstep(.3, .85, big) * (.15 + .5 * age) * (1. - .7 * north));
      float streak = texture2D(noiseMap, vec2(s * .55, P.y * .035)).g;
      c *= 1. - .11 * smoothstep(.55, .95, streak) * (.3 + .8 * age);
      // splashes from the ground, and algae in the shade
      float splash = 1. - smoothstep(.05, .45 + .6 * big, h);
      c *= mix(vec3(1.), vec3(.68, .61, .50), splash * .7);
      float algae = smoothstep(.45, .9, big) * (1. - smoothstep(.4, 2.6, h)) * north * north;
      c *= mix(vec3(1.), vec3(.76, .86, .66), algae * .8);
    }
    else if (k < 3.5) {
      // moss grows where the sun does not dry the tiles, and lichen makes light spots
      float a = texture2D(noiseMap, P.xz * .21).g, b = texture2D(noiseMap, P.xz * .06).r;
      float moss = smoothstep(.56, .86, a * .5 + b * .3 + fine * .12 + north * .22 + age * .14 - .1);
      // glazed tiles and slate, which are bluish, stay clean
      moss *= 1. - smoothstep(.002, .008, c.b - c.r);
      // the light sheets of fibre cement were new in 1960
      moss *= 1. - .85 * smoothstep(.2, .28, dot(c, vec3(.3, .6, .1)));
      c = mix(c, vec3(.088, .098, .040) * (.65 + .7 * fine), moss * .72);
      float lichen = smoothstep(.9, .97, texture2D(noiseMap, P.xz * 1.9 + .4).g) * (1. - smoothstep(15., 50., d));
      c = mix(c, c * 1.35 + .02, lichen * .6);
      c *= .86 + .28 * b;
    }
    else {
      c *= .84 + .3 * big;
      c *= mix(vec3(1.), vec3(.78, .84, .68), smoothstep(.6, .95, fine * .4 + big * .6) * north * .7);
    }
    // what the sea reaches is dark, with green slime
    float tide = P.y + (fine - .5) * .22 + (big - .5) * .2;
    c *= mix(vec3(.46, .46, .40), vec3(1.), smoothstep(.5, .95, tide));
    return mix(vec3(.034, .044, .018), c, .3 + .7 * smoothstep(.44, .62, tide));
  }
`;

/** Wheel tracks, cracks and mended holes in the asphalt. `tracks` is 1 where the wheels run. */
export const WORN_ASPHALT_GLSL = `
  vec3 wornAsphalt(vec3 c, vec2 p, float tracks, float fine, float middle) {
    // the wheels polish the stones, and oil drips between them
    c *= mix(1., 1.13, tracks) * mix(vec3(1.), vec3(.86, .86, .87), (1. - tracks) * smoothstep(.55, .9, middle));
    // one square in four has a patch
    vec2 q = mat2(.79, .61, -.61, .79) * p / vec2(8.5, 6.);
    vec2 cell = floor(q), at = fract(q);
    vec4 r = fract(sin(vec4(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)),
      dot(cell, vec2(419.2, 371.9)), dot(cell, vec2(72.7, 97.1)))) * 43758.5);
    if (r.x < .26) {
      vec2 size = vec2(.06, .055) + vec2(.11, .10) * r.yz;
      vec2 e = abs(at - (.3 + .4 * r.zw)) - size + (fine - .5) * .014;
      float edge = max(e.x, e.y);
      c = mix(c, vec3(.080, .079, .081) * (.8 + .4 * fine), (1. - smoothstep(-.012, .012, edge)) * .55);
      c *= 1. - .2 * (1. - smoothstep(.002, .014, abs(edge)));
    }
    // thin cracks where two kinds of noise meet
    float n = texture2D(noiseMap, p * .037).r - texture2D(noiseMap, p * .061 + .5).g * .35 - .32;
    float crack = (1. - smoothstep(.0, .009, abs(n))) * smoothstep(.45, .7, texture2D(noiseMap, p * .011).r);
    return c * (1. - .5 * crack * smoothstep(.2, .6, fine));
  }
`;

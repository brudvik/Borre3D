/**
 * @file GLSL for gardens and fields: mown grass, meadow, dug kitchen gardens and sown fields. The texture is made in
 * `ground/plots.js`. Where they are is read off the aerial photo. What grew in each row is assumed.
 */

/** Colour of mown grass in the ground picture. */
const LAWN_COLOUR = 'vec3(.160, .246, .106)';

/** Colour of grass that nobody has cut yet this year. */
const MEADOW_COLOUR = 'vec3(.232, .272, .122)';

/** Colour of young corn. */
const CROP_COLOUR = 'vec3(.098, .188, .046)';

/** Functions for the soil. They need `noiseMap`, `photo` and `squareNumbers`. */
export const PLOT_HEAD_GLSL = `
  // dug or sown ground at a point with metres to the east and to the north, and what has come up in the rows
  vec3 soilColour(vec2 p, vec4 land, float fine, float wide, float middle, float d, out vec3 tilt, out float green) {
    float code = floor(land.a * 255. + .5), field = step(127.5, code);
    float turn = (code - field * 128. - 4.) / 119. * 3.14159;
    vec2 along = vec2(cos(turn), sin(turn));
    float across = dot(p, vec2(-along.y, along.x)), forward = dot(p, along);
    vec3 c = mix(vec3(.192, .145, .106), vec3(.122, .089, .064), wide * .6 + middle * .4);
    green = 0.;
    // trodden hard and dry by those who play there
    if (code < 1.) {
      vec3 dust = photo(7., p / 3.1);
      tilt = vec3(dust.g - .5, 0., dust.b - .5) * .5 * (1. - smoothstep(8., 30., d));
      return mix(vec3(.318, .272, .208), vec3(.236, .198, .148), middle * .6 + fine * .4) * (.8 + .4 * dust.r);
    }
    float near = 1. - smoothstep(8., 46., d);
    vec3 crumbs = photo(7., p / 2.3);
    c *= mix(1., .42 + 1.16 * crumbs.r, near) * (1. + (fine - .5) * .30);
    tilt = vec3(crumbs.g - .5, 0., crumbs.b - .5) * 1.2 * near;
    vec3 sideways = vec3(-along.y, 0., -along.x);
    if (field > .5) {
      // the harrow and the drill went to and fro, two and a half metres wide
      float bout = across / 2.5 + (middle - .5) * .12;
      c *= mix(.90, 1.09, step(.5, fract(bout * .5)));
      c *= 1. - .22 * (1. - smoothstep(.05, .13, abs(fract(bout) - .5))) * smoothstep(.25, .6, wide + fine * .3);
      float drill = .5 + .5 * cos(across * 6.283 / .25), seen = 1. - smoothstep(6., 26., d);
      c *= mix(1., mix(.80, 1.12, drill), seen);
      green = land.g * (.45 + 1.1 * middle) * mix(1., .25 + 1.5 * smoothstep(.35, .85, drill), seen);
      return mix(c, ${CROP_COLOUR} * (.62 + .76 * fine), clamp(green, 0., .92));
    }
    // raked beds with earthed-up rows. Each strip of three metres has something else in it
    float phase = across * 6.283 / .62 + (middle - .5) * .9, seen = 1. - smoothstep(16., 70., d);
    float ridge = .5 + .5 * cos(phase);
    c *= mix(1., mix(.58, 1.20, ridge), seen);
    tilt += sideways * sin(phase) * .55 * seen;
    vec4 strip = squareNumbers(vec2(floor(across / 3.1), code));
    vec2 q = vec2(forward / mix(.24, .55, strip.y), floor(across / .62 + .5));
    vec4 r = squareNumbers(floor(q) + 3.);
    vec2 e = vec2((fract(q.x) - .5 - (r.x - .5) * .3) * mix(.24, .55, strip.y), (fract(across / .62 + .5) - .5) * .62);
    float size = mix(.05, .15, strip.z) * (.6 + .8 * r.y);
    float plant = (1. - smoothstep(size * .7, size, length(e) + (fine - .5) * .06)) * step(.15, r.z);
    green = step(strip.x, .62) * mix(.14, plant, seen);
    return mix(c, mix(vec3(.075, .150, .040), vec3(.130, .190, .070), r.w) * (.7 + .6 * fine), green);
  }
`;

/** GLSL for how much of the colour of a meadow the green places in the ground picture get. */
const MEADOW_SHARE = '.55 * smoothstep(.004, .03, k0.g - max(k0.r, k0.b))';

/** GLSL that gives the grass outside the village the same colour as the meadows in it. */
export const MEADOW_GLSL = `
    k0 = mix(k0, ${MEADOW_COLOUR} * (.72 + .5 * a2), ${MEADOW_SHARE});
    diffuseColor.rgb = k0;
`;

/** GLSL that reads the kinds of ground, and changes the colour in the ground picture where people mow. */
export const FIND_PLOT_GLSL = `
    vec2 pu = vec2(vWorld.x - maskArea.x, maskArea.w - maskArea.y - vWorld.z) / maskArea.zw;
    vec4 land = texture2D(contactMap, pu);
    vec3 beside = texture2D(roadMask, pu).rgb;
    float offRoad = 1. - smoothstep(.40, .47, max(beside.r, beside.g));
    float worn = (1. - step(.004, land.a)) * step(.01, land.b);
    float tilled = mix(smoothstep(.36, .64, land.b + (a1 - .5) * .34),
      smoothstep(.30, .72, land.b + (a1 - .5) * .75 + (a3 - .5) * .55) * .9, worn);
    float lawn = smoothstep(.36, .64, land.g + (a1 - .5) * .30) * (1. - tilled) * offRoad;
    k0 = mix(k0, ${LAWN_COLOUR} * (.90 + .2 * a3), lawn * .86);
    k0 = mix(k0, ${MEADOW_COLOUR} * (.72 + .5 * a2), ${MEADOW_SHARE} * (1. - lawn) * offRoad);
    diffuseColor.rgb = k0;
`;

/** GLSL that lays the soil over the grass. */
export const PLOT_GLSL = `
    if (tilled > .01) {
      vec3 tilt;
      float green;
      vec3 soil = soilColour(vec2(vWorld.x, -vWorld.z), land, a1, a2, a3, kd, tilt, green);
      diffuseColor.rgb = mix(diffuseColor.rgb, soil, tilled);
      greenness *= 1. - tilled;
      turfNormal *= 1. - tilled;
      gravelNormal += tilt * tilled * (1. - .6 * green);
    }
`;

/** GLSL for the grass that follows the visitor: short on lawns, none on soil, and thin rows of corn in the fields. */
export const PLOT_GRASS_GLSL = `
    vec4 land = texture2D(contactMap, uv2);
    float lawn = smoothstep(.4, .6, land.g) * step(land.b, .5), tilled = step(.4, land.b);
    k = mix(k, ${LAWN_COLOUR}, lawn * .86);
    k = mix(k, ${MEADOW_COLOUR}, .55 * (1. - lawn) * smoothstep(.004, .03, k.g - max(k.r, k.b)));
    float corn = tilled * step(.5, land.a) * step(.25, land.g);
    if (corn > .5) {
      float turn = (floor(land.a * 255. + .5) - 132.) / 119. * 3.14159;
      corn *= step(abs(fract(dot(q, vec2(-sin(turn), -cos(turn))) / .5) - .5), .17);
      k = ${CROP_COLOUR} * 1.15;
    }
    float mown = mix(1.12, .46, lawn) * mix(1., .5 * corn, tilled);
`;

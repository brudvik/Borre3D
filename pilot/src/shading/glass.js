/**
 * @file Old window glass: a room behind it, curtains, things on the sill, and panes that are not quite flat.
 *
 * What is behind the windows is imagined. Every window gets its own numbers from where it is.
 */

/** Finds where on the window a point is, how large the window is, and four numbers of its own. */
export const PANE_GLSL = `
  varying vec2 vPane;
  varying vec3 vPlace;
  uniform mat4 modelMatrix;
  // position in metres from the lower middle of the window, and the size of the window
  vec2 paneAt = vec2(0.);
  vec2 paneSize = vec2(1.);
  vec3 paneRight = vec3(1., 0., 0.);
  vec3 paneUp = vec3(0., 1., 0.);
  vec4 paneRandom = vec4(.5);
  void measurePane() {
    // how the place changes with the picture coordinates gives the directions and the size
    vec2 ux = dFdx(vPane), uy = dFdy(vPane);
    float det = ux.x * uy.y - uy.x * ux.y;
    if (abs(det) < 1e-12) return;
    // found from the place in the building, for numbers in the world are too coarse some kilometres from the origin
    vec3 lx = dFdx(vPlace), ly = dFdy(vPlace);
    vec3 px = mat3(modelMatrix) * lx, py = mat3(modelMatrix) * ly;
    vec3 U = (px * uy.y - py * ux.y) / det, V = (py * ux.x - px * uy.x) / det;
    paneSize = clamp(vec2(length(U), length(V)), .1, 8.);
    paneRight = normalize(U);
    paneUp = normalize(V);
    paneAt = vec2((vPane.x - .5) * paneSize.x, vPane.y * paneSize.y);
    vec3 middle = vPlace - (lx * uy.y - ly * ux.y) / det * (vPane.x - .5)
      - (ly * ux.x - lx * uy.x) / det * (vPane.y - .5);
    vec2 key = vec2(dot(middle, vec3(.113, .047, .071)), dot(middle, vec3(-.059, .083, .101)));
    paneRandom = vec4(texture2D(noiseMap, key).rg, texture2D(noiseMap, key.yx + .37).rg);
  }
`;

/** Curtains to the sides and a valance on top, 6 cm behind the glass. Some windows have none. */
export const CURTAIN_GLSL = `
  vec3 hangCurtains(vec3 c, vec3 d, float lamp) {
    vec4 r = paneRandom;
    vec3 k = vec3(paneAt, 0.) + d * (.06 / d.z);
    float edge = paneSize.x * .5 - abs(k.x), above = paneSize.y - k.y;
    float wide = paneSize.x * (.10 + .13 * r.z) * (.75 + .35 * smoothstep(0., paneSize.y, abs(k.y - paneSize.y * .35)));
    float folds = .74 + .26 * sin(k.x * 95. + sin(k.y * 3. + r.x * 9.) * 1.2);
    float cloth = max(step(edge, wide), step(above, (.09 + .07 * r.w) * (1. + .10 * sin(k.x * 60.))));
    if (paneSize.y < .55 || r.w < .12) cloth = 0.;
    vec3 linen = mix(vec3(.80, .77, .69), mix(vec3(.62, .30, .20), vec3(.34, .45, .52), step(.6, r.x)), step(.68, r.y));
    return mix(c, linen * folds * (vec3(.75, .84, .92) * daylight * .42 + vec3(1., .56, .22) * lamp * .7), cloth);
  }
`;

/** Options for patchMaterial. The room is a box behind the window, and the shader finds what the eye meets in it. */
export const GLASS_OPTIONS = {
  glass: 1,
  vertexHead: `
  varying vec2 vPane;
  varying vec3 vPlace;
`,
  vertexBody: `
  vPane = uv;
  vPlace = position;
`,
  fragmentHead: `
  ${PANE_GLSL}${CURTAIN_GLSL}
  vec3 roomBehind(vec3 eye, float lamp) {
    vec3 into = cross(paneUp, paneRight);
    vec3 d = vec3(dot(eye, paneRight), dot(eye, paneUp), max(dot(eye, into), .02));
    vec4 r = paneRandom;
    // walls, floor and ceiling
    float half_ = paneSize.x * .5 + .5 + r.x * 1.4, top = paneSize.y + .4, floor_ = -.85, deep = 2.6 + r.y * 1.6;
    float tx = (half_ * sign(d.x) - paneAt.x) / (abs(d.x) < 1e-3 ? 1e-3 : d.x);
    float ty = ((d.y > 0. ? top : floor_) - paneAt.y) / (abs(d.y) < 1e-3 ? 1e-3 : d.y);
    float tz = deep / d.z, t = min(tz, min(abs(tx), abs(ty)));
    vec3 p = vec3(paneAt, 0.) + d * t;
    vec3 paper = mix(vec3(.46, .40, .28), mix(vec3(.30, .38, .32), vec3(.48, .33, .27), step(.5, r.z)), .75);
    vec3 c = paper;
    if (t == tz) {
      c *= .9 + .1 * step(.5, fract(p.x * 5.));
      // a cupboard and a picture on the wall opposite the window
      vec2 q = p.xy - vec2((r.w - .5) * half_, 0.);
      c = mix(c, vec3(.15, .085, .045) * (.8 + .4 * step(.03, abs(q.x))), step(abs(q.x), .55) * step(q.y, .45));
      vec2 f = abs(p.xy - vec2((.5 - r.w) * half_ * 1.2, 1.05)) - vec2(.26, .2);
      c = mix(c, vec3(.13, .09, .05), step(max(f.x, f.y), .035));
      c = mix(c, vec3(.34, .38, .33), step(max(f.x, f.y), 0.));
    }
    else if (t == abs(ty)) c = d.y > 0. ? vec3(.62, .60, .54) : vec3(.20, .12, .065);
    // lamplight from the middle of the ceiling, and daylight that fades into the room
    vec3 bulb = vec3(0., top - .55, deep * .5);
    float near = 1. / (1. + 1.1 * dot(p - bulb, p - bulb));
    vec3 light = vec3(1., .56, .22) * lamp * (.42 + 2.7 * near)
      + vec3(.80, .92, 1.) * daylight * .30 / (1. + p.z * p.z * .7);
    c *= light;
    // things on the sill, 12 cm behind the glass
    vec3 s = vec3(paneAt, 0.) + d * (.12 / d.z);
    float outside = daylight * .30 + lamp * .16;
    if (r.y > .45 && paneSize.x < 2.6 && paneSize.y > .7) {
      vec2 q = s.xy - vec2((r.x - .5) * paneSize.x * .5, 0.);
      float pot = step(abs(q.x), .055 + q.y * .22) * step(q.y, .13);
      float leaves = step(length((q - vec2(0., .27)) * vec2(1., .8)),
        .10 + .028 * sin(atan(q.y - .27, q.x) * 7. + r.w * 20.)
        + .022 * sin(atan(q.y - .27, q.x) * 17. + r.x * 30.) + .03 * r.z);
      c = mix(c, vec3(.045, .080, .026) * (outside * 2.4 + .05)
        * (.6 + .9 * texture2D(noiseMap, q * 2.3).g), leaves);
      c = mix(c, vec3(.32, .12, .06) * (outside * 1.8 + .04), pot);
    }
    c = hangCurtains(c, d, lamp);
    // the wall is thick, so the edges of the opening are in shade
    vec2 rim = vec2(paneSize.x * .5 - abs(paneAt.x), min(paneAt.y, paneSize.y - paneAt.y));
    return c * mix(.45, 1., smoothstep(0., .09, min(rim.x, rim.y)));
  }
`,
};

/** Bends the reflections: each pane sits a little differently, and drawn glass is wavy. */
export const GLASS_NORMAL_GLSL = `
  measurePane();
  float near2 = 1. - smoothstep(14., 40., kd2);
  vec2 wave = vec2(texture2D(noiseMap, paneAt * vec2(.42, .21) + paneRandom.xy).r,
    texture2D(noiseMap, paneAt * vec2(.33, .27) + paneRandom.zw).r) - .5;
  vec2 paneTilt = (paneRandom.xz - .5) * .035
    + (fract(sin(floor(vPane * vec2(2., 3.)) * 78.2 + paneRandom.y * 9.) * 437.5) - .5) * .03;
  vec3 ti = paneRight * (paneTilt.x + wave.x * .10 * near2) + paneUp * (paneTilt.y + wave.y * .07 * near2);
`;

/** Puts the room in place of the glow. */
export const GLASS_LIGHT_GLSL = `
  totalEmissiveRadiance = roomBehind(normalize(vWorld - cameraPosition), totalEmissiveRadiance.r);
`;

/**
 * More options for glass with a real room behind it. With `uVeil` at 1 the glass shows the imagined room, and at 0 it
 * is clear, and only mirrors what is outside.
 */
export const CLEAR_GLASS_OPTIONS = { isClear: 1, extraUniforms: 1 };

/** Declares the uniforms of clear glass. */
export const CLEAR_GLASS_HEAD_GLSL = 'uniform float uVeil;uniform float uLit;';

/** The same for clear glass: it hides more of the room when one looks along it. */
export const CLEAR_GLASS_LIGHT_GLSL = `
  {
    vec3 eye = normalize(vWorld - cameraPosition);
    float along = 1. - abs(dot(eye, normalize(vWorldNormal)));
    totalEmissiveRadiance = uVeil < .004 ? vec3(0.) : uVeil * roomBehind(eye, totalEmissiveRadiance.r * uLit);
    diffuseColor.a = mix(mix(.03, .16, daylight) + .8 * pow(along, 5.), 1., uVeil);
  }
`;

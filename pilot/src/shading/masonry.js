/**
 * @file GLSL for walls of stone and concrete: every stone has its own colour and rounded edges, with joints between
 * them, lichen in the sun, moss in the shade, and weed and barnacles where the sea reaches.
 *
 * The pattern follows the place in the world, so it runs on from one box to the next.
 */

/**
 * `kind` of the materials here. The lower numbers are in `photo-surface.js`.
 */
export const STONE = {
  /** Field stones of all shapes, laid without order. */
  rubble: 7,
  /** The same with pale lime mortar between the stones, large and small among each other. */
  limedRubble: 7.3,
  /** The same indoors, where nothing grows on it. */
  limedRubbleInside: 7.4,
  /** Hewn stones in courses, as in foundations. */
  hewn: 8,
  /** Large blocks of granite, as in quays. */
  blocks: 9,
  /** Concrete that shows the boards it was cast in. */
  concrete: 10,
  /** The same two in a dry dock, which the sea does not reach although it lies below it. */
  dryBlocks: 9.2,
  dryConcrete: 10.2,
  /** One piece of granite with flat sides: a slab or a step. */
  granite: 11,
  /** The same, but cut so lately that nothing grows on it, or washed by running water. */
  freshGranite: 11.3,
  /** A round stone: a boulder, or one of the stones in a wall. */
  boulder: 12,
};

/**
 * `masonry` gives the tilt of the surface, and changes its colour and roughness. `shoreline` is what the sea leaves.
 */
export const MASONRY_GLSL = `
  float stoneHash(vec2 p) {
    vec3 a = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
    a += dot(a, a.yzx + 33.33);
    return fract((a.x + a.y) * a.z);
  }
  // a round stone gets its grain from the side it is nearest to, so that the picture does not stretch
  vec3 mainAxis(vec3 N) {
    vec3 a = abs(N);
    return a.y > max(a.x, a.z) ? vec3(0., sign(N.y), 0.) : a.x > a.z ? vec3(sign(N.x), 0., 0.)
      : vec3(0., 0., sign(N.z));
  }
  // grey granite, some of it reddish and some of it dark
  vec3 stoneTint(float v) {
    vec3 t = v < .22 ? vec3(1.10, .97, .88) : v < .42 ? vec3(.90, .96, 1.02) : vec3(1.02, 1., .96);
    return t * (.66 + .62 * fract(v * 7.13));
  }
  // grains, and now and then a light vein
  vec3 granite(vec3 c, vec2 q, float near) {
    float grain = texture2D(noiseMap, q * 3.1).g;
    c *= 1. + (grain - .5) * .34 * near;
    float line = abs(texture2D(noiseMap, q * .37 + .2).r - .5);
    float vein = (1. - smoothstep(.004, .016, line)) * smoothstep(.6, .75, texture2D(noiseMap, q * .11 + .6).r);
    return mix(c, vec3(.42, .39, .35), vein * .55 * near);
  }
  vec3 masonry(float k, inout vec3 c, inout float rough, vec3 P, vec3 N, float d) {
    if (k < 6.5) return vec3(0.);
    float north = .5 - .5 * N.z, up = N.y;
    if (k > 10.5) N = mainAxis(N);
    bool flat_ = abs(N.y) > .9;
    vec3 T = flat_ ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), N)), B = cross(N, T);
    vec2 q = vec2(dot(P, T), dot(P, B));
    float pixel = max(length(fwidth(q)) * .7, .0005);
    float near = 1. - smoothstep(12., 45., d);
    bool isFresh = k > 11.2 && k < 11.5, isIndoors = k > 7.35 && k < 7.5;
    // steps and slabs are single stones, seen from above
    if (flat_ && k < 9.5) k = 11.;
    float joint = 0.;
    vec3 tilt = vec3(0.);
    if (k < 7.5) {
      bool isLimed = k > 7.25;
      vec2 size = isLimed ? vec2(.44, .27) : vec2(.47, .31), p = q / size;
      p += (texture2D(noiseMap, q * (isLimed ? .021 : .19)).rg - .5) * .9;
      vec2 cell = floor(p), f = p - cell, away = vec2(0.);
      float a = 9., b = 9., own = 0.;
      for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
        vec2 g = vec2(float(x), float(y)), i = cell + g;
        float h = stoneHash(i);
        vec2 to = g + .12 + .76 * vec2(h, fract(h * 57.31)) - f;
        float r = dot(to, to) + (isLimed ? .42 * fract(h * 91.7) : 0.);
        if (r < a) { b = a; a = r; away = -to; own = h; }
        else b = min(b, r);
      }
      float edge = (sqrt(b) - sqrt(a)) * .34, seen = 1. - smoothstep(.06, .2, pixel);
      joint = (1. - smoothstep(.012, .03 + pixel, edge)) * seen;
      tilt = (T * away.x + B * away.y) * (1. - smoothstep(.0, .13, edge)) * 1.5 * seen;
      c *= mix(vec3(1.), stoneTint(own), .25 + .75 * seen);
      c = granite(c, q + own * 9., near);
      if (isLimed) {
        // some stones are of dark lava, and some of them are red
        float kindOf = fract(own * 37.7);
        c *= mix(vec3(1.), kindOf < .2 ? vec3(.58, .50, .52) : kindOf < .32 ? vec3(1.22, .93, .82) : vec3(1.), seen);
        float mortar = (1. - smoothstep(.006, .022 + pixel, edge)) * seen;
        c = mix(c, c * .25 + vec3(.20, .185, .16) * (.8 + .4 * texture2D(noiseMap, q * 2.1).g), mortar);
        joint *= .3;
      }
      else c *= 1. - .68 * joint;
    }
    else if (k < 9.5) {
      vec2 size = k < 8.5 ? vec2(.74, .31) : vec2(1.45, .56);
      float row = floor(q.y / size.y), x = q.x / size.x + stoneHash(vec2(row, 3.)) * 7.;
      float i = floor(x);
      // the joints are not above each other, and the stones have different lengths
      float left = i + .55 * (stoneHash(vec2(i, row)) - .5);
      float right = i + 1. + .55 * (stoneHash(vec2(i + 1., row)) - .5);
      if (x < left) { right = left; i -= 1.; left = i + .55 * (stoneHash(vec2(i, row)) - .5); }
      else if (x > right) { left = right; i += 1.; right = i + 1. + .55 * (stoneHash(vec2(i + 1., row)) - .5); }
      float own = stoneHash(vec2(i + .5, row + 11.));
      float over = q.y - row * size.y, u = (x - left) * size.x, v = (right - x) * size.x;
      float across = min(u, v), upright = min(over, size.y - over), edge = min(across, upright);
      // a hewn stone is never quite straight
      edge -= .012 * (texture2D(noiseMap, q * .9 + own).g - .5);
      float seen = 1. - smoothstep(.05, .22, pixel), wide = k < 8.5 ? .008 : .011;
      joint = (1. - smoothstep(wide, wide + .012 + pixel, edge)) * seen;
      float rim = (1. - smoothstep(.0, k < 8.5 ? .045 : .07, edge)) * seen;
      tilt = (across < upright ? T * (u < v ? -1. : 1.) : B * (over < size.y * .5 ? -1. : 1.)) * rim * .75;
      // the face was split with wedges, and bulges
      vec2 rocky = vec2(texture2D(noiseMap, q * .55 + own).g, texture2D(noiseMap, q * .55 + own + .37).g) - .5;
      tilt += (T * rocky.x + B * rocky.y) * .55 * near;
      c *= mix(vec3(1.), stoneTint(own), .2 + .6 * seen);
      c = granite(c, q + own * 9., near);
      // lime mortar between the small ones, and shadow between the blocks
      c = mix(c, k < 8.5 ? c * .35 + vec3(.075, .070, .060) : c * .3, joint);
    }
    else if (k < 10.5) {
      float grain = texture2D(noiseMap, q * vec2(.9, 2.7)).g;
      c *= .93 + .14 * texture2D(noiseMap, q * .13).r;
      if (!flat_) {
        // the boards of the mould, and a seam for each day of casting
        float w = max(fwidth(q.y), .001), fade = 1. - smoothstep(.03, .1, w);
        float board = q.y / .15, s = seam(board, w / .15, .07) * fade;
        c *= (1. - .22 * s) * (1. + .09 * (stoneHash(vec2(floor(board), floor(q.x / 3.4))) - .5) * fade);
        c *= 1. - .30 * seam(q.y / .9 + .2, w / .9, .022) * (.4 + grain);
        tilt += B * (fract(board) - .5) * -.10 * fade;
        // water has run down and left lime and dirt
        float run = texture2D(noiseMap, vec2(q.x * .47, q.y * .03)).g;
        c *= 1. - .22 * smoothstep(.62, .95, run);
        c = mix(c, vec3(.44, .43, .39), .28 * smoothstep(.9, .99, 1. - run));
      }
      // cracks, and small holes from air in the concrete
      float crack = abs(texture2D(noiseMap, q * .083 + .4).r + (grain - .5) * .03 - .5);
      joint = (1. - smoothstep(.0012, .005 + pixel * .02, crack)) * near * .8;
      c *= 1. - .55 * joint;
      c *= 1. - .35 * smoothstep(.90, .97, texture2D(noiseMap, q * 2.3).g) * near;
    }
    else {
      float own = texture2D(noiseMap, P.xz * .37).g;
      c = granite(c, q + own, near);
      // a stone that is cut flat has only the small marks of the chisel
      float marks = isFresh ? 5. : .8;
      vec2 rocky = vec2(texture2D(noiseMap, q * marks).g, texture2D(noiseMap, q * marks + .37).g) - .5;
      tilt += (T * rocky.x + B * rocky.y) * (isFresh ? .16 : .38) * near;
    }
    // moss grows in the joints, on the side away from the sun and where it is damp
    if (k > 11.5) q = P.xz + P.y * vec2(.7, .5); // goes on around the edges of a round stone
    float damp = texture2D(noiseMap, q * .29 + .5).r;
    float moss = smoothstep(.50, .80, damp * .55 + north * .30 + joint * .34 + smoothstep(.2, .8, up) * .10);
    if (k > 9.5 && k < 10.5) moss *= .4;
    if (isFresh) moss *= .12;
    if (isIndoors) moss = 0.;
    c = mix(c, vec3(.066, .082, .026) * (.6 + .9 * texture2D(noiseMap, q * 2.9).g), moss * .62 * step(1., P.y));
    // lichen makes grey spots in the light, and yellow ones near the sea
    float dry = (1. - .75 * north) * (1. - joint) * smoothstep(1., 1.5, P.y);
    float spot = texture2D(noiseMap, q * .93 + .1).g * .62 + texture2D(noiseMap, q * .17 + .3).r * .38;
    float lichen = smoothstep(.70, .77, spot) * dry * (isFresh || isIndoors ? 0. : k > 9.5 && k < 10.5 ? .45 : 1.);
    float yellow = smoothstep(.55, .7, texture2D(noiseMap, q * .41).r) * (1. - smoothstep(2.6, 4.5, P.y));
    c = mix(c, mix(vec3(.33, .34, .28), vec3(.46, .25, .035), yellow), lichen * .58);
    // stone drinks the rain, and dries first where it bulges
    c *= mix(1., .80 - .12 * joint, uWet);
    rough = mix(rough, 1., max(moss, lichen) * .6);
    return tilt * mix(1., .6, uWet * .3);
  }
  void shoreline(float k, inout vec3 c, inout float rough, vec3 P, vec3 N, float d) {
    // the last part of the number tells that the sea is kept out
    if (k < 3.5 || P.y > 1.4 || abs(fract(k) - .2) < .05) return;
    bool lies = abs(N.y) > .7;
    vec3 T = lies ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), N));
    float s = dot(P, T);
    vec2 q = lies ? P.xz : vec2(s, P.y);
    float uneven = texture2D(noiseMap, lies ? P.xz * .21 : vec2(s * .21, .5)).g;
    float close = 1. - smoothstep(25., 90., d);
    // wet up to the splashes
    rough = mix(rough, .38, .7 * (1. - smoothstep(.55, .85 + .25 * uneven, P.y)));
    // barnacles sit in a light belt above the weed
    float belt = smoothstep(.40, .52, P.y + .08 * uneven) * (1. - smoothstep(.62, .80, P.y - .08 * uneven));
    float shells = smoothstep(.60, .74, texture2D(noiseMap, q * 2.6).g);
    c = mix(c, vec3(.40, .385, .33), belt * mix(.16, shells * .62, close));
    // bladder wrack hangs down in brown strands
    float strands = texture2D(noiseMap, lies ? P.xz * vec2(.7, .8) : vec2(s * 1.35, P.y * .16)).g;
    float top = .50 + .17 * uneven + .10 * strands;
    float weed = (1. - smoothstep(top - .03, top, P.y)) * smoothstep(.30, .46, strands * .6 + uneven * .4);
    c = mix(c, mix(vec3(.030, .026, .008), vec3(.105, .082, .022), strands), weed * .9);
    rough = mix(rough, .42, weed);
  }
`;

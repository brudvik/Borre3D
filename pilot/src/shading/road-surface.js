/**
 * @file GLSL for what people walk and drive on: worn asphalt, gravel with wheel tracks and holes, and trodden paths.
 *
 * The road mask tells the distance to the edge of the road, so its slope points towards the middle. That gives the road
 * its rounded surface, and the ditch beside it, without more triangles. How worn each place is, is imagined.
 */

/** Functions for the roads. They need `noiseMap`, `photo` and `pebble`. */
export const ROAD_HEAD_GLSL = `
  // numbers for a square in a grid, and where the point is in it
  vec4 squareNumbers(vec2 cell) {
    return fract(sin(vec4(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)),
      dot(cell, vec2(419.2, 371.9)), dot(cell, vec2(72.7, 97.1)))) * 43758.5);
  }

  // towards the middle of the road, about 1 long beside its edge, from one channel of the mask
  vec2 inwards(vec2 uv, vec2 size, vec3 channel) {
    vec2 e = .45 / size;
    vec3 east = texture2D(roadMask, uv + vec2(e.x, 0.)).rgb - texture2D(roadMask, uv - vec2(e.x, 0.)).rgb;
    vec3 south = texture2D(roadMask, uv - vec2(0., e.y)).rgb - texture2D(roadMask, uv + vec2(0., e.y)).rgb;
    return vec2(dot(east, channel), dot(south, channel)) * 3.3;
  }

  // zero along the long cracks
  float crackNoise(vec2 p) {
    return texture2D(noiseMap, p * .037).r - texture2D(noiseMap, p * .061 + .5).g * .35 - .32;
  }

  // asphalt: polished by wheels, mended, cracked, and with grit that the wheels sweep to the side
  vec3 asphaltColour(vec2 p, float inside, float tracks, float fine, float middle, float wide, float d, out vec3 tilt) {
    vec3 c = mix(vec3(.112, .103, .091), vec3(.168, .156, .137), wide * .55 + middle * .4);
    c *= mix(1., 1.10, tracks) * (1. - .16 * (1. - tracks) * smoothstep(.9, 1., inside) * smoothstep(.35, .8, middle));
    // stones in the tar, seen near
    float near = 1. - smoothstep(6., 34., d);
    vec3 tar = photo(6., p / .8), rough = photo(6., mat2(.8, .6, -.6, .8) * p / 2.7);
    c *= mix(1., (.55 + .9 * tar.r) * (.8 + .4 * rough.r), near);
    tilt = vec3(tar.g - .5, 0., tar.b - .5) * .34 * near;
    // one square in four has a patch, newer and darker
    vec2 q = mat2(.79, .61, -.61, .79) * p / vec2(8.5, 6.);
    vec4 r = squareNumbers(floor(q));
    if (r.x < .27) {
      vec2 e = abs(fract(q) - (.3 + .4 * r.zw)) - vec2(.05, .05) - vec2(.11, .10) * r.yz + (fine - .5) * .014;
      float edge = max(e.x, e.y);
      c = mix(c, vec3(.074, .071, .068) * (.8 + .4 * fine), (1. - smoothstep(-.012, .012, edge)) * .6);
      c *= 1. - .3 * (1. - smoothstep(.002, .014, abs(edge)));
    }
    // long cracks where two kinds of noise meet, and a net of small ones near the edge
    float n = crackNoise(p);
    float crack = (1. - smoothstep(.0, .010, abs(n))) * smoothstep(.58, .76, texture2D(noiseMap, p * .011).r);
    if (crack > .01) {
      // where the noise is nearly level, the crack would curl up into small rings
      vec2 steep = vec2(crackNoise(p + vec2(.3, 0.)), crackNoise(p + vec2(0., .3))) - n;
      crack *= smoothstep(.030, .055, length(steep));
    }
    if (d < 22.) {
      float tired = smoothstep(.50, .66, texture2D(noiseMap, p * .043 + .3).r) * (1. - smoothstep(.72, .95, inside));
      crack = max(crack, (1. - smoothstep(.015, .055, pebble(p * 3.1 + (fine - .5) * .35).x)) * tired * near);
    }
    c *= 1. - .4 * crack;
    // sand and grit along the edge
    float grit = (1. - smoothstep(.5, .74, inside + (middle - .5) * .30 + (fine - .5) * .10)) * .75;
    return mix(c, vec3(.215, .188, .150) * (.75 + .5 * tar.r), grit);
  }

  // gravel: hard and smooth where the wheels run, loose and coarse between them, with holes that hold damp sand
  vec3 gravelColour(vec2 p, float inside, float tracks, float fine, float middle, float wide, float d, out vec3 tilt) {
    float blotch = texture2D(noiseMap, p * .11).g;
    // about a quarter as light as a white wall, like the gravel in the colour photos of 1963
    vec3 c = mix(vec3(.222, .203, .181), vec3(.158, .142, .124), smoothstep(.25, .8, wide * .45 + blotch * .55));
    // wheels keep a metre from the edge, and the stones they throw lie in a ridge outside them
    float away = (inside - .5) * 3. + (middle - .5) * .5;
    float rut = exp(-pow((away - .95) / .24, 2.)), ridge = exp(-pow((away - .38) / .16, 2.));
    tracks = max(tracks, rut * smoothstep(.25, .6, blotch));
    c *= mix(.90, 1.16, tracks);
    float loose = 1. - .7 * tracks;
    tilt = vec3(0.);
    float n1 = 1. - smoothstep(8., 40., d), n2 = 1. - smoothstep(14., 48., d), n3 = 1. - smoothstep(3., 11., d);
    // seen from afar, large patches of coarse and of fine gravel
    vec3 rough = photo(7., mat2(.8, .6, -.6, .8) * p / 9.);
    c *= mix(1., .55 + .9 * rough.r, .75);
    if (d < 48.) {
      vec3 stones = photo(7., p / 1.7);
      c *= mix(1., .22 + 1.56 * stones.r, n1 * (.45 + .55 * loose));
      tilt += vec3(stones.g - .5, 0., stones.b - .5) * 2.1 * loose * n1;
      // single stones, lighter or darker than the sand they lie in, each with a shadow at its foot
      vec2 s = pebble(p * 11. + (middle - .5) * 4.);
      float large = step(.86 - .22 * ridge + .10 * tracks, s.y) * smoothstep(.05, .13, s.x);
      vec3 stone = mix(vec3(.262, .250, .235), vec3(.135, .120, .109), fract(s.y * 9.));
      stone = mix(stone, vec3(.170, .118, .098), step(.82, fract(s.y * 31.)));
      c *= 1. - .5 * n2 * step(.86 - .22 * ridge, s.y) * (1. - smoothstep(.0, .09, s.x));
      c = mix(c, stone * mix(.6, 1.12, smoothstep(.05, .32, s.x)), large * n2 * .8);
      if (n3 > 0.) {
        vec2 grit = pebble(p * 37.);
        c *= mix(1., mix(.62, 1.42, grit.y) * mix(.55, 1.08, smoothstep(.02, .22, grit.x)), n3 * (1. - large));
      }
    }
    // holes: one square in five has one
    vec2 q = mat2(.62, .78, -.78, .62) * p / 3.4;
    vec4 r = squareNumbers(floor(q) + 7.);
    if (r.x < .2 && inside > .68) {
      vec2 e = (fract(q) - (.3 + .4 * r.yz)) * 3.4 / (.16 + .26 * r.w);
      float away = length(e * vec2(1., 1.3)) + (fine - .5) * .3 + (middle - .5) * .4;
      float deep = 1. - smoothstep(.45, 1., away);
      c = mix(c, vec3(.066, .056, .045), deep * .72);
      c *= 1. + .16 * smoothstep(.85, 1.05, away) * (1. - smoothstep(1.1, 1.6, away));
      tilt -= vec3(e.x, 0., e.y) * deep * (1. - deep) * 1.3;
    }
    c *= 1. + (middle - .5) * .22 + (fine - .5) * .12;
    // damp earth next to the grass
    return mix(c, c * vec3(.70, .64, .57), (1. - smoothstep(.5, .62, inside + (fine - .5) * .10)) * .7);
  }

  // a path that feet have made: packed soil, dry leaves, needles, and roots that cross it
  vec3 pathColour(vec2 p, float inside, float fine, float middle, float d, out vec3 tilt) {
    float blotch = texture2D(noiseMap, p * .19).g;
    vec3 c = mix(vec3(.092, .066, .043), vec3(.170, .130, .088), blotch * .55 + middle * .45);
    c *= mix(.80, 1.12, smoothstep(.5, .7, inside)) * (.82 + .36 * fine);
    tilt = vec3(0.);
    float near = 1. - smoothstep(7., 28., d);
    if (near > 0.) {
      vec3 soil = photo(7., p / 3.1);
      c *= mix(1., .62 + .76 * soil.r, near);
      tilt += vec3(soil.g - .5, 0., soil.b - .5) * .55 * near;
      // leaves of last year, most of them along the sides
      vec2 g = p / .085, cell = floor(g);
      vec4 r = squareNumbers(cell);
      vec2 e = fract(g) - .25 - .5 * r.yz;
      float turn = r.w * 6.3;
      e = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * e;
      float leaf = 1. - smoothstep(.16, .24, length(e * vec2(1., 1.9)));
      vec3 dry = mix(vec3(.225, .135, .062), vec3(.115, .070, .040), fract(r.x * 17.));
      dry = mix(dry, vec3(.26, .205, .10), step(.8, fract(r.x * 31.)));
      c = mix(c, dry, leaf * step(r.x, mix(.34, .10, smoothstep(.52, .70, inside)) * (.4 + 1.2 * blotch)) * near * .85);
      // roots
      float n = texture2D(noiseMap, p * vec2(.17, .13)).r - texture2D(noiseMap, p * .29 + .6).g * .3 - .36;
      float root = (1. - smoothstep(.004, .015, abs(n))) * smoothstep(.55, .7, texture2D(noiseMap, p * .031).r);
      c = mix(c, vec3(.135, .105, .078) * (.7 + .6 * soil.r), root * .85);
    }
    return c;
  }
`;

/**
 * GLSL that finds the yards and quays outside the road mask, where the ground picture is light and not green. That is
 * only so in Åsgårdstrand. In Borre, the light places are fields.
 *
 * The picture has one pixel for each metre in some places, so its edges are soft. Here each point is either gravel or
 * grass, with a ragged edge between them. `yard` is 1 on gravel, and `k0` gets the colour of grass on the other side.
 */
export const FIND_YARD_GLSL = `
    float pale = smoothstep(.17, .25, k0.r) * smoothstep(.54, .62, k0.b / max(k0.r, .01));
    float yard = pale * smoothstep(-.004, .008, k0.r - k0.g + (a1 - .5) * .030 + (a3 - .5) * .045);
    k0 = mix(k0, vec3(.118, .148, .062) * (.8 + .4 * a3), smoothstep(.13, .21, k0.r) * (1. - yard)
      * smoothstep(.040, .0, k0.r - k0.g) * smoothstep(.50, .58, k0.b / max(k0.r, .01)));
    diffuseColor.rgb = k0;
`;

/** GLSL that paints the yards found by `FIND_YARD_GLSL` with gravel. */
export const YARD_GLSL = `
    if (yard > .01) {
      vec3 tilt;
      vec3 stones = gravelColour(vWorld.xz, 1.1, .35 * a2, a1, a3, a2, kd, tilt);
      stones *= clamp(.62 + dot(k0, vec3(.3, .6, .1)) * 1.1, .7, 1.15);
      // weeds grow where nobody walks
      float weeds = smoothstep(.60, .74, a1 * .35 + a3 * .4 + a2 * .25) * .7;
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(stones, vec3(.075, .098, .038) * (.6 + .8 * a1), weeds), yard);
      gravelNormal += tilt * yard * (1. - weeds);
    }
`;

/**
 * GLSL that paints the roads over the ground, in the shader of the terrain.
 *
 * @param {Object} options - how the roads are drawn
 * @param {boolean} options.isVillage - true for the village, with grey gravel at the crossroads
 * @param {boolean} options.hasYards - true where `FIND_YARD_GLSL` has found the yards
 * @param {string} options.settsArea - GLSL that is true where the blue channel of the mask is setts
 */
export const roadGlsl = ({ isVillage, hasYards, settsArea }) => `
  vec2 vu = vec2(vWorld.x - maskArea.x, maskArea.w - maskArea.y - vWorld.z) / maskArea.zw;
  vec3 vm = texture2D(roadMask, vu).rgb;
  // nobody paves an embankment, but a road keeps its edge beside one
  vm.rg *= smoothstep(.70, .80, normalize(vWorldNormal).y);
  // a path of trodden earth, where the ground picture is brown
  float trodden = smoothstep(2.1, 2.7, k0.r / max(k0.b, .004)) * (1. - smoothstep(.002, .012, k0.g - k0.r));
  float a5 = texture2D(noiseMap, vWorld.xz * .13).g;
  // the mask is the distance to the road edge: .5 is the edge, the whole scale spans 3 m
  float gd = vm.r + (a3 - .5) * .08 + (a1 - .5) * .06 + trodden * ((a5 - .5) * .24 + (a3 - .5) * .10),
    ad = vm.g + (a3 - .5) * .034 + (a1 - .5) * .030,
    gr = mix(smoothstep(.470, .530, gd), smoothstep(.40, .62, gd), trodden), as = smoothstep(.486, .514, ad);
  bool crossing = ${settsArea};
  float cobble = crossing ? smoothstep(.485, .515, vm.b + (a1 - .5) * .03) * (1. - as) : 0.,
    sp = crossing ? 0. : smoothstep(.45, .95, vm.b), median = crossing ? 0. : 1.
    - smoothstep(.06, .2, vm.b);
  // bare soil outside the edge: darkest close to the road, thinning out into the grass
  {
    // straw hangs over the soil, so the edge is ragged
    float straw = mix(.5, photo(10., vWorld.xz / 1.5).r, 1. - smoothstep(20., 60., kd));
    float bareSoil = smoothstep(.36, .45, gd + (straw - .5) * .22 + (a1 - .5) * .12 + (a5 - .5) * .16);
    bareSoil *= (1. - gr) * (1. - as)${hasYards ? ' * (1. - yard)' : ''};
    diffuseColor.rgb =
      mix(diffuseColor.rgb, mix(vec3(.092, .066, .042), vec3(.140, .103, .066), a1)
      * mix(.8, 1.15, a3), bareSoil * mix(.62, .45, trodden));
    greenness *= 1. - bareSoil * mix(.70, .5, trodden);
  }
  // the road is round, its edge is a small step, and the ground beside it falls to a ditch and rises again
  if (kd < 90. && vm.r > .02 && vm.r < .995) {
    float away = (vm.r - .5) * 3., seen = 1. - smoothstep(30., 90., kd);
    float slope = away > 0. ? .13 * (1. - away / 1.5) : -.34 * sin(clamp(-away / 1.45, 0., 1.) * 6.28);
    slope = mix(slope, away > 0. ? -.16 * (1. - away / 1.5) : 0., trodden);
    gravelNormal -= vec3(1., 0., 1.) * inwards(vu, maskArea.zw, vec3(1., 0., 0.)).xxy * slope * seen;
    if (vm.g > .3 && vm.g < .7) gravelNormal -= vec3(1., 0., 1.) * inwards(vu, maskArea.zw, vec3(0., 1., 0.)).xxy
      * .45 * (1. - smoothstep(.0, .035, abs(ad - .5))) * seen;
  }
  if (gr + as > .02) {
    vec3 tilt = vec3(0.), gk;
    if (trodden > .5) gk = pathColour(vWorld.xz, gd, a1, a3, kd, tilt);
    else {
      gk = gravelColour(vWorld.xz, gd, sp, a1, a3, a2, kd, tilt);
      ${
        isVillage
          ? `
  gk =
    mix(gk, gk * vec3(.96, 1.0, 1.01),
    (1. - smoothstep(34., 52., distance(vWorld.xz, vec2(16., 18.)))) * .85);
`
          : ''
      }
      // fine, grey gravel in a yard, where the ground picture is bluer than it is red
      float greyness = smoothstep(1.18, 1.34, k0.b / max(k0.r, .01));
      gk = mix(gk, mix(vec3(.205, .200, .192), vec3(.155, .151, .145), a2 * .6 + a3 * .4), greyness * .9);
      gk *= mix(1., .66, smoothstep(.44, .495, ad) * (1. - as));
      gk *= clamp(.72 + dot(k0, vec3(.3, .6, .1)) * .85, .7, 1.2);
      // redder or browner gravel, where the ground picture is that
      vec3 hue = vec3(k0.r, min(k0.g, k0.r * .84), k0.b);
      gk *= clamp(hue / max(hue.g, .01) / vec3(1.19, 1., .81), vec3(.95, .72, .72), vec3(1.2, 1.2, 1.02));
    }
    gravelNormal += tilt * gr * (1. - as);
    // tufts of grass in the middle of narrow gravel roads and along the edge
    float ku =
      max(smoothstep(.62, .82, a1 * .5 + a3 * .5) * (1. - smoothstep(.54, .68, gd)),
      smoothstep(.36, .62, a1 * .5 + a3 * .2 + a5 * .3) * median) * (1. - sp) * (1. - as) * gr * (1. - trodden);
    // an old road where few drive has a strip of grass: there the ground picture is green
    float strip = median * smoothstep(-.004, .016, k0.g - k0.r) * gr * (1. - trodden);
    ku = max(ku, strip * smoothstep(.30, .46, a1 * .55 + a3 * .45));
    diffuseColor.rgb = mix(diffuseColor.rgb, gk, gr * (1. - as) * .94 * (1. - ku * .9));
    if (as > .01) {
      vec3 ak = asphaltColour(vWorld.xz, ad, sp, a1, a3, a2, kd, tilt);
      diffuseColor.rgb = mix(diffuseColor.rgb, ak, as * .94);
      gravelNormal += tilt * as;
    }
    // the paved area between Raveien and Sandeveien: setts in rows, with gravel in the joints
    if (cobble > .01) {
      float nb = 1. - smoothstep(12., 42., kd);
      vec3 b = kd < 44. ? cobbles(vWorld.xz) : vec3(.8, .5, .5);
      vec3 groundMap = mix(vec3(.262, .250, .232), vec3(.330, .300, .262), a2 * .6 + a4 * .4)
        * mix(1., mix(.74, 1.24, b.y) * mix(.52, 1.06, b.x), nb) * (1. + (a3 - .5) * .22);
      groundMap = mix(groundMap, groundMap * vec3(1.08, .97, .88), step(.7, b.z) * nb);
      diffuseColor.rgb = mix(diffuseColor.rgb, groundMap, cobble * .94);
      gravelNormal *= 1. - cobble;
      if (kd < 24.) {
        float e = .014;
        gravelNormal += vec3(b.x - cobbles(vWorld.xz + vec2(e, 0.)).x, 0., b.x
          - cobbles(vWorld.xz + vec2(0., e)).x) * .42 * (1. - smoothstep(8., 24., kd)) * cobble;
      }
    }
    greenness *= 1. - max(gr * (1. - ku), as);
  }
`;

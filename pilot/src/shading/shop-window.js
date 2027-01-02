/**
 * @file Glass of a shop window: goods close behind it, a second row further in, and the shop itself with its shelves, a
 * counter and sometimes someone behind it. Every window gets its own numbers from where it is, so no two are alike.
 */

/** Where the two rows of goods stand behind the glass, and how high their floors are, in metres. */
const GOODS_STEPS = { front: [0.28, 0.02], back: [0.85, 0.3] };

/** Options for patchMaterial. `shopGoods` is the picture of the goods: the front row above, and the other below it. */
export const SHOP_WINDOW_OPTIONS = {
  glass: 1,
  extraUniforms: 1,
  vertexHead: `
  varying vec2 vPane;
  varying vec3 vPlace;
`,
  vertexBody: `
  vPane = uv;
  vPlace = position;
`,
  fragmentHead: `
  uniform sampler2D shopGoods;
  varying vec2 vPane;
  varying vec3 vPlace;
  vec2 paneAt = vec2(0.);
  vec2 paneSize = vec2(1.);
  vec3 paneRight = vec3(1., 0., 0.);
  vec3 paneUp = vec3(0., 1., 0.);
  vec4 paneRandom = vec4(.5);
  // the picture coordinates hold the place in metres, and besides it the width of the pane and its number, as
  // windowPicturePane in shop-display.js writes them. The slope of the place is too coarse so far from the origin
  void measurePane() {
    paneSize = vec2(floor(vPane.x / 8.) / 20., 2.3);
    paneAt = vec2(mod(vPane.x, 8.) - 4., mod(vPane.y, 8.) - 1.);
    float number = floor(vPane.y / 8.);
    paneRight = normalize(cross(paneUp, vWorldNormal));
    paneRandom = fract(number * vec4(.6180, .7549, .5698, .8192) + vec4(.13, .41, .77, .29));
  }
  // the goods at a place in metres, with row 0 in front and row 1 behind, and how much they cover
  vec4 goodsAt(vec2 q, float row) {
    vec4 t = texture2D(shopGoods, vec2(q.x / 3.2, .5 - .5 * row + .5 * clamp(q.y / 1.5, .004, .996)));
    float inside = step(0., q.y) * step(q.y, 1.49);
    return vec4(pow(t.rgb / max(t.a, .01), vec3(2.2)), t.a * inside);
  }
  // someone in the shop: in a white coat behind the counter, or in a coat and a hat in front of it
  void standSomeone(inout vec3 c, vec2 q, float isCustomer, vec3 coat) {
    float bodily = step(abs(q.x), .22 - .05 * smoothstep(1., 1.45, q.y) + .03 * isCustomer) * step(q.y, 1.46);
    float shoulders = step(length((q - vec2(0., 1.36)) * vec2(1., 1.5)), .235);
    c = mix(c, coat * (.75 + .25 * step(.012, abs(q.x))), max(bodily, shoulders));
    c = mix(c, vec3(.50, .30, .20), step(length((q - vec2(0., 1.62)) * vec2(1.25, 1.)), .125));
    c = mix(c, vec3(.10, .065, .04), step(length((q - vec2(0., 1.66)) * vec2(1.15, 1.)), .125) * step(1.665, q.y));
    c = mix(c, coat * .7, isCustomer * step(abs(q.x), .2) * step(abs(q.y - 1.72), .02));
  }
  vec3 roomBehind(vec3 eye, float lamp) {
    vec3 into = cross(paneUp, paneRight);
    vec3 d = vec3(dot(eye, paneRight), dot(eye, paneUp), max(dot(eye, into), .02));
    vec4 r = paneRandom;
    vec3 from = vec3(paneAt, 0.);
    float night = 1. - smoothstep(.12, .5, daylight);
    // the shop: walls, floor and ceiling, and shelves along the wall opposite
    float half_ = paneSize.x * .5 + .8 + r.x * 1.6, top = paneSize.y + .3, floor_ = -.55, deep = 3.2 + r.y * 1.4;
    float tx = (half_ * sign(d.x) - paneAt.x) / (abs(d.x) < 1e-3 ? 1e-3 : d.x);
    float ty = ((d.y > 0. ? top : floor_) - paneAt.y) / (abs(d.y) < 1e-3 ? 1e-3 : d.y);
    float tz = deep / d.z, t = min(tz, min(abs(tx), abs(ty)));
    vec3 p = from + d * t;
    vec3 c = mix(vec3(.50, .47, .36), vec3(.38, .46, .42), step(.5, r.z));
    if (t == tz) {
      vec4 goods = goodsAt(vec2(p.x + r.w * 3.2, p.y - floor_ - .75), 1.);
      c = mix(c, goods.rgb * .85, goods.a);
      c = mix(c, vec3(.16, .09, .05), step(p.y - floor_, .75));
    }
    else if (t == abs(ty)) {
      c = d.y > 0. ? vec3(.66, .64, .58) : vec3(.22, .17, .12) * (.8 + .4 * step(.5, fract(p.x * 2.)));
      // round lamps under the ceiling
      if (d.y > 0.) c += vec3(1.9, 1.6, 1.1) * (.5 + night)
        * (1. - smoothstep(.11, .14, length(vec2(fract(p.x * .7 + r.x) / .7 - .7, mod(p.z, 1.5) - .75))));
    }
    c *= vec3(1., .78, .5) * (.22 + .8 * night) + vec3(.80, .92, 1.) * daylight * .22 / (1. + p.z * p.z * .35);
    // the counter, with someone behind it in some of the shops, and a customer in others
    vec3 indoors = vec3(1., .80, .54) * (.24 + .62 * night) + vec3(.8, .92, 1.) * daylight * .07;
    float counter = deep - 1.15;
    vec3 k = from + d * ((counter + .45) / d.z);
    if (r.z > .38 && t * d.z > counter + .45)
      standSomeone(c, vec2(k.x - (r.w - .5) * half_, k.y - floor_), 0., vec3(.80, .79, .74) * indoors);
    k = from + d * (counter / d.z);
    if (t * d.z > counter && k.y - floor_ < .95)
      c = mix(vec3(.25, .15, .08), vec3(.52, .40, .26), step(.9, k.y - floor_)) * indoors;
    k = from + d * ((counter - .6) / d.z);
    if (r.y > .55 && t * d.z > counter - .6)
      standSomeone(c, vec2(k.x - (.5 - r.x) * half_, k.y - floor_), 1.,
        mix(vec3(.16, .22, .30), vec3(.42, .16, .12), step(.5, fract(r.w * 7.))) * indoors);
    // the floor of the window, on two steps
    vec3 lit = vec3(.80, .90, 1.) * daylight * .36 + vec3(1.25, .98, .62) * (.10 + .95 * night);
    vec3 cloth = mix(vec3(.62, .58, .48), vec3(.40, .48, .46), step(.55, r.x)) * lit * .8;
    for (int i = 1; i >= 0; i--) {
      float row = float(i);
      vec2 place = i == 1 ? vec2(${GOODS_STEPS.back}) : vec2(${GOODS_STEPS.front});
      vec3 q = from + d * (place.x / d.z);
      // the edge of the step below the goods, and its top when one looks down on it
      if (q.y < place.y) c = cloth * .7;
      float down = (place.y - paneAt.y) / min(d.y, -1e-3);
      float z = down * d.z;
      if (d.y < 0. && z > place.x - .3 && z < place.x + .3 && down > 0.) c = cloth;
      if (i == 1 && r.w < .42) continue;
      vec4 goods = goodsAt(vec2(q.x + fract(r.x * 3. + row * .37) * 3.2, q.y - place.y), row);
      c = mix(c, goods.rgb * lit * (1. - .35 * row), goods.a);
    }
    vec2 rim = vec2(paneSize.x * .5 - abs(paneAt.x), min(paneAt.y, paneSize.y - paneAt.y));
    return c * mix(.5, 1., smoothstep(0., .07, min(rim.x, rim.y)));
  }
`,
};

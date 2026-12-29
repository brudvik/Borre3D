/**
 * @file Drawn textures for leaves and bark.
 */
import { canvasTexture } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { state } from '../core/state.js';

/**
 * Draws one leaf with a point, a midrib and one side in shade. Petals and needles are plain ellipses.
 *
 * @param {CanvasRenderingContext2D} x - drawing context, placed in the middle of the leaf
 * @param {number} length - half the length
 * @param {number} width - half the width
 * @param {boolean} asMask - true when only the outline counts
 */
function drawLeaf(x, length, width, asMask) {
  const isPlain = width > length * 0.75 || width < length * 0.3;
  x.beginPath();
  if (isPlain) x.ellipse(0, 0, length, width, 0, 0, 7);
  else {
    x.moveTo(-length, 0);
    x.bezierCurveTo(-length * 0.6, -width * 1.35, length * 0.35, -width * 1.15, length * 1.1, 0);
    x.bezierCurveTo(length * 0.35, width * 1.15, -length * 0.6, width * 1.35, -length, 0);
  }
  x.fill();
  if (asMask || isPlain) return;
  x.save();
  x.clip();
  x.fillStyle = '#0a140622';
  x.fillRect(-length, 0, length * 2.2, width * 1.4);
  x.strokeStyle = '#f4f6c03c';
  x.lineWidth = length * 0.07;
  x.beginPath();
  x.moveTo(-length, 0);
  x.lineTo(length, 0);
  for (let k = -2; k < 3; k++)
    for (const side of [-1, 1]) {
      x.moveTo(k * length * 0.3, 0);
      x.lineTo((k + 1.1) * length * 0.3, side * width * 0.85);
    }
  x.stroke();
  x.restore();
}

/** The twigs carry this many times more leaves than `leafCount`, and each is this much smaller than `leafRadius`. */
const [MORE_LEAVES, SMALLER_LEAVES] = [2.3, 0.72];

/**
 * Draws twigs with leaves: one colour texture and one mask.
 *
 * @param {Object} species - species from TREE_TYPES
 */
export function foliageTextures(species) {
  const isLeafy = !species.bare && species.leafFlatness > 0.3,
    leafCount = species.leafCount * (isLeafy ? MORE_LEAVES : 1),
    leafRadius = species.leafRadius * (isLeafy ? SMALLER_LEAVES : 1);
  const roofColour = (asMask) =>
    canvasTexture(512, 512, (x) => {
      // drawn as if it were 256 wide
      const w = 256;
      x.scale(2, 2);
      x.fillStyle = asMask ? '#000' : species.leafColours[0];
      x.fillRect(0, 0, w, w);
      const s0 = state.randomSeed;
      state.randomSeed = 77 + species.seed;
      if (!asMask)
        for (let i = 0; i < 60; i++) {
          x.fillStyle = species.leafColours[i % species.leafColours.length];
          x.globalAlpha = 0.5;
          x.beginPath();
          x.arc(random() * w, random() * w, 30, 0, 7);
          x.fill();
        }
      x.globalAlpha = 1;
      state.randomSeed = 901 + species.seed;
      const drawTwig = (X, Y, a, l, d) => {
        const X1 = X + Math.cos(a) * l,
          Y1 = Y + Math.sin(a) * l;
        x.strokeStyle = asMask ? '#fff' : species.barkColour;
        x.lineWidth = species.bare ? 1.6 + d * 1.3 : 1 + d * 0.7;
        x.beginPath();
        x.moveTo(X, Y);
        x.lineTo(X1, Y1);
        x.stroke();
        if (!species.bare || d == 0)
          for (let i = 0; i < leafCount; i++) {
            const u = random(),
              b = a + randomBetween(-1.3, 1.3),
              q = leafRadius * randomBetween(0.7, 1.3),
              cx = X + (X1 - X) * u + Math.cos(b) * q,
              cy = Y + (Y1 - Y) * u + Math.sin(b) * q,
              leafColour = species.leafColours[Math.floor(random() * species.leafColours.length)],
              ly = random();
            x.save();
            x.translate(cx, cy);
            x.rotate(b);
            if (asMask) x.fillStyle = '#fff';
            else {
              const g = x.createLinearGradient(-q, 0, q, 0);
              g.addColorStop(0, leafColour);
              g.addColorStop(1, ly < 0.5 ? species.leafColours[1] : species.leafColours[2]);
              x.fillStyle = g;
            }
            drawLeaf(x, q, q * species.leafFlatness, asMask);
            if (!asMask && isLeafy) {
              // some leaves lie in the shadow of others
              x.fillStyle = `rgba(10,22,6,${0.5 * ((ly * 7.3) % 1) ** 1.5})`;
              drawLeaf(x, q, q * species.leafFlatness, true);
            }
            x.restore();
          }
        if (d > 0)
          for (let i = 0; i < 4; i++)
            drawTwig(
              X + (X1 - X) * (0.25 + i * 0.24),
              Y + (Y1 - Y) * (0.25 + i * 0.24),
              a + (i % 2 ? -1 : 1) * randomBetween(0.45, 0.95),
              l * randomBetween(0.45, 0.62),
              d - 1,
            );
      };
      drawTwig(128, 250, -Math.PI / 2, 150, 2);
      state.randomSeed = s0;
    });
  const a = roofColour(false),
    b = roofColour(true);
  b.encoding = THREE.LinearEncoding;
  return [a, b];
}

/**
 * Draws the colour of bark, with dark marks for birch. The furrows come from photographs.
 *
 * @param {string} colour - CSS colour
 * @param {boolean} isBirch - true for the pattern of birch bark
 */
export function barkTexture(colour, isBirch) {
  const t = canvasTexture(128, 256, (x, w, h) => {
    x.fillStyle = colour;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < (isBirch ? 70 : 260); i++) {
      x.fillStyle = isBirch
        ? `rgba(30,26,24,${randomBetween(0.4, 0.9)})`
        : `rgba(${random() < 0.5 ? '20,15,10' : '190,175,155'},${random() * 0.1})`;
      if (isBirch) {
        // marks with thin ends, lying across the stem
        const [left, top] = [random() * w, random() * h];
        const [length, height] = [randomBetween(6, 34), randomBetween(1, 5)];
        x.beginPath();
        x.ellipse(left + length / 2, top, length / 2, height / 2, 0, 0, 7);
        x.fill();
      } else x.fillRect(random() * w, random() * h, randomBetween(1, 4), randomBetween(12, 60));
    }
  });
  t.wrapS = t.wrapT = 1000;
  return t;
}

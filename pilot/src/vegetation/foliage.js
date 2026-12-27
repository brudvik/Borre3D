/**
 * @file Drawn textures for leaves and bark.
 */
import { canvasTexture } from '../core/materials.js';
import { random, randomBetween } from '../core/random.js';
import { state } from '../core/state.js';

/**
 * Draws twigs with leaves: one colour texture and one mask.
 *
 * @param {Object} species - species from TREE_TYPES
 */
export function foliageTextures(species) {
  const roofColour = (asMask) =>
    canvasTexture(256, 256, (x, w) => {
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
          for (let i = 0; i < species.leafCount; i++) {
            const u = random(),
              b = a + randomBetween(-1.3, 1.3),
              q = species.leafRadius * randomBetween(0.7, 1.3),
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
            x.beginPath();
            x.ellipse(0, 0, q, q * species.leafFlatness, 0, 0, 7);
            x.fill();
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
 * Draws bark, with dark marks for birch.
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
        : `rgba(${random() < 0.5 ? '20,15,10' : '190,175,155'},${random() * 0.28})`;
      isBirch
        ? x.fillRect(random() * w, random() * h, randomBetween(6, 34), randomBetween(1, 5))
        : x.fillRect(random() * w, random() * h, randomBetween(1, 4), randomBetween(12, 60));
    }
  });
  t.wrapS = t.wrapT = 1000;
  return t;
}

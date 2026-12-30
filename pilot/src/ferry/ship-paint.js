/**
 * @file Colours of the rooms on the ferry.
 *
 * A newspaper of 1956 says that the cafeteria of Bastø I was grey and black, and that the rooms were painted in light
 * colours. Which parts were light and which were dark is from a photo of the saloon of her sister in Moss Avis,
 * 29 May 1961. The photo is black and white: the colours of seats, curtains and floor are assumed.
 */
import { indoorPaint } from '../core/indoor-light.js';
import { linearColour, standardMaterial } from '../core/materials.js';

/** The lamps of the ferry. */
export const SHIP_LAMPS = 'ferga';

/** Colours and how much they shine. */
const SHIP_COLOURS = {
  panel: ['#efeadb', { roughness: 0.42 }],
  joint: ['#a8a598', { roughness: 0.5 }],
  ceiling: ['#f6f3ea', { roughness: 0.6 }],
  grey: ['#9fa39f', { roughness: 0.4 }],
  black: ['#1c1f21', { roughness: 0.16, envMapIntensity: 1 }],
  edge: ['#c9cbc7', { metalness: 0.65, roughness: 0.28 }],
  tube: ['#b9bbb7', { metalness: 0.8, roughness: 0.2 }],
  sofa: ['#c4bfae', { roughness: 0.75 }],
  yellow: ['#c5a95d', { roughness: 0.75 }],
  green: ['#87a096', { roughness: 0.75 }],
  curtain: ['#35504f', { roughness: 0.95 }],
  mirror: ['#dfe6e6', { metalness: 1, roughness: 0.04, envMapIntensity: 1 }],
  leaf: ['#3f6a37', { roughness: 0.8, side: 2 }],
  china: ['#f3f1ea', { roughness: 0.25 }],
  red: ['#a92a20', { roughness: 0.35 }],
  brown: ['#5a3322', { roughness: 0.5 }],
  orange: ['#c8782c', { roughness: 0.35 }],
  blue: ['#38507a', { roughness: 0.4 }],
};

/**
 * Paint for something in the rooms of the ferry.
 *
 * @param {string} name - one of SHIP_COLOURS
 */
export const shipPaint = (name) => indoorPaint(SHIP_LAMPS, ...SHIP_COLOURS[name]);

/** What has been painted with the light of the kitchen. */
const kitchenLight = new Map();

/**
 * Paint for something that stands in the light of the kitchen, which burns by day too.
 *
 * @param {string} colour - CSS colour
 * @param {number} strength - how strong the light is
 */
export function kitchenPaint(colour, strength) {
  const key = colour + strength;
  if (!kitchenLight.has(key)) {
    const [color, emissive] = [linearColour(colour), linearColour(colour)];
    const material = standardMaterial({ color, emissive, emissiveIntensity: strength, glows: 1 });
    // time-of-day.js leaves it alone
    material.userData.followsRoom = true;
    kitchenLight.set(key, material);
  }
  return kitchenLight.get(key);
}

/** Glass of display cases. */
export const shipGlass = () =>
  indoorPaint(SHIP_LAMPS, '#b9cccf', { transparent: true, opacity: 0.22, roughness: 0.05, side: 2 });

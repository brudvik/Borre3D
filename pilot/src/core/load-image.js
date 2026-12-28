/**
 * @file Loads pictures.
 */
import { countPicture } from './loading-screen.js';

/**
 * Loads an image, and lets the loading screen count it.
 *
 * @param {string} source - address of the image
 * @returns {Promise<HTMLImageElement>} fails if the image cannot be fetched
 */
export async function loadImage(source) {
  const image = new Image();
  image.src = source;
  await countPicture(image.decode());
  return image;
}

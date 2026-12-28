/**
 * @file Loads pictures.
 */

/**
 * Loads an image.
 *
 * @param {string} source - address of the image
 * @returns {Promise<HTMLImageElement>} fails if the image cannot be fetched
 */
export async function loadImage(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}
